// POST /api/waitlist — nimmt das Formular entgegen und verschickt die
// Bestaetigungsmail.
//
// Hier wird nichts gespeichert. Die Angaben wandern verschluesselt in den
// Bestaetigungslink; erst wenn dieser Link geklickt wird, entsteht in
// /api/confirm die Lead-Mail an unser Postfach. Ein Eintrag, der nie bestaetigt
// wird, hinterlaesst folglich nirgends eine Spur — nicht in einer Datenbank,
// nicht in einem Postfach.
//
// Drei Leitgedanken bestimmen den Aufbau:
//
// 1. Bots erfahren nichts. Fangfeld und Zeitfalle fuehren nicht zu einer
//    Fehlermeldung, sondern zu einem freundlichen, folgenlosen "ok". Wer
//    keine Rueckmeldung bekommt, kann seinen Bot nicht nachbessern.
//
// 2. Keine Adress-Ausforschung. Weil nichts gespeichert wird, gibt es auch
//    keinen Zustand, den man abfragen koennte: dieselbe Adresse zweimal
//    eingetragen ergibt zweimal dieselbe Antwort.
//
// 3. Das Formular verschickt Post an Adressen, die ein Fremder eingibt. Es
//    darf deshalb nicht zum Werkzeug werden, mit dem jemand ein fremdes
//    Postfach zuschuettet oder unser Mailkontingent leert. Dagegen stehen die
//    Bremsen weiter unten: je Absender, je Postfach, je Domain und insgesamt,
//    dazu ein Token, das sich nur einmal einloesen laesst, und die Pruefung,
//    dass die Anfrage von unserer eigenen Seite kommt.
//
// Die Kernlogik steckt in handleWaitlist(req, res, deps) — mit ausgelagerten
// Abhaengigkeiten, damit sie ohne Mailversand und ohne DNS testbar ist. Der
// Default-Export bindet die echten Abhaengigkeiten an.

import { createHash } from 'node:crypto';
import { resolveMx as dnsResolveMx } from 'node:dns/promises';
import { isIPv4, isIPv6 } from 'node:net';

import { isFreemailDomain } from './_lib/freemail.js';
import { cleanText, normalizeEmail, offerCode } from './_lib/input.js';
import { sendConfirmationMail } from './_lib/mail.js';
import { decryptToken, encryptToken, tokenId } from './_lib/token.js';

// --- Grenzwerte -------------------------------------------------------------
const MAX_BODY_BYTES = 8 * 1024;      // Fuenf Felder brauchen kein Kilobyte mehr.
const MAX_COMPANY_LEN = 200;
const MIN_FILL_MS = 2000;             // Schneller fuellt kein Mensch ein Formular.
const MAX_CHALLENGE_AGE_MS = 6 * 60 * 60 * 1000;
const MX_TIMEOUT_MS = 3000;
const DEFAULT_SITE_URL = 'https://kisuno.ai';

// Bremsen, alle auf eine Stunde gerechnet.
const RATE_WINDOW_MS = 60 * 60 * 1000;
const RATE_MAX_PER_HOUR = 5;          // Versuche je IP-Adresse
const RCPT_MAX_PER_HOUR = 3;          // Bestaetigungsmails an dasselbe Postfach
const DOMAIN_MAX_PER_HOUR = 10;       // Bestaetigungsmails an dieselbe Domain
const TOTAL_MAX_PER_HOUR = 100;       // Bestaetigungsmails insgesamt
const TOTAL_KEY = 'alle';

// Obergrenze je Zaehlwerk und Abstand zwischen zwei Aufraeumgaengen. Ohne
// beides wuechse die Tabelle mit jeder neuen Gegenstelle, und jede Anfrage
// muesste sie einmal ganz durchlaufen.
const MAX_TRACKED_KEYS = 5000;
const SWEEP_EVERY_MS = 60 * 1000;

const ALLOWED_INTEREST = new Set(['', 'hosted', 'selfhost', 'both']);
// Gedankenstrich, nicht Bindestrich — genau die Werte aus dem Formular.
const ALLOWED_TEAM_SIZE = new Set(['', '1', '2–10', '11–50', '51–200', '200+']);
const ALLOWED_LANG = new Set(['de', 'en', 'fr', 'it', 'es']);

/**
 * Zaehlwerk mit gleitendem Zeitfenster, absichtlich nur im Arbeitsspeicher.
 *
 * Das ist Best-Effort und kein Bollwerk: Vercel haelt eine Instanz nur so
 * lange warm, wie Verkehr da ist, und mehrere Instanzen wissen nichts
 * voneinander. Fuer den Zweck reicht es trotzdem. Es bremst den Wiederholer,
 * der in einer Minute dreissig Mal abschickt, und es begrenzt, was ueber eine
 * warme Instanz hinausgeht. Wer eine harte Grenze ueber alle Instanzen hinweg
 * braucht, legt sie in der Vercel-Firewall an, siehe README.
 *
 * Der Preis fuer diese Einfachheit: kein Redis, kein Datenbanktisch, keine
 * gespeicherte IP-Adresse, die irgendwann jemand auswerten koennte.
 */
function createCounter(windowMs) {
  const hits = new Map();
  let lastSweep = 0;

  const fresh = (stamps, nowMs) => stamps.filter((t) => nowMs - t < windowMs);

  function sweep(nowMs) {
    lastSweep = nowMs;
    for (const [key, stamps] of hits) {
      const kept = fresh(stamps, nowMs);
      if (kept.length === 0) hits.delete(key);
      else hits.set(key, kept);
    }
  }

  return {
    /** Wie viele Eintraege liegen fuer diesen Schluessel im Fenster? */
    count(key, nowMs) {
      const stamps = hits.get(key);
      return stamps ? fresh(stamps, nowMs).length : 0;
    },

    /** Merkt einen Eintrag vor. */
    add(key, nowMs) {
      if (nowMs - lastSweep >= SWEEP_EVERY_MS || hits.size >= MAX_TRACKED_KEYS) sweep(nowMs);
      // Notbremse: ist die Tabelle trotz Aufraeumen voll, faellt der aelteste
      // Schluessel. Map behaelt die Einfuegereihenfolge.
      while (hits.size >= MAX_TRACKED_KEYS && !hits.has(key)) {
        hits.delete(hits.keys().next().value);
      }
      const stamps = fresh(hits.get(key) || [], nowMs);
      stamps.push(nowMs);
      hits.set(key, stamps);
    },

    /** Nimmt genau die Vormerkung von add(key, nowMs) wieder zurueck. */
    undo(key, nowMs) {
      const stamps = hits.get(key);
      if (!stamps) return;
      const i = stamps.lastIndexOf(nowMs);
      if (i !== -1) stamps.splice(i, 1);
      if (stamps.length === 0) hits.delete(key);
    },

    clear() {
      hits.clear();
      lastSweep = 0;
    }
  };
}

const ipHits = createCounter(RATE_WINDOW_MS);
const mailboxHits = createCounter(RATE_WINDOW_MS);
const domainHits = createCounter(RATE_WINDOW_MS);
const totalHits = createCounter(RATE_WINDOW_MS);
// Eingeloeste Challenge-Token. Gemerkt werden sie so lange, wie ein Token
// ueberhaupt gilt; danach weist ihn schon die Altersgrenze ab.
const usedChallenges = createCounter(MAX_CHALLENGE_AGE_MS);

/** Nur fuer Tests: setzt alle Zaehlwerke zurueck. */
export function _resetRateLimit() {
  for (const counter of [ipHits, mailboxHits, domainHits, totalHits, usedChallenges]) counter.clear();
}

/** Antwortet mit JSON und verhindert, dass Zwischenspeicher etwas festhalten. */
function json(res, status, payload) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(payload);
}

/** Kuerzt und trimmt einen Eingabewert; alles Nicht-Textliche wird zu ''. */
function str(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

/** Liest eine Kopfzeile als Text, auch wenn die Laufzeit eine Liste liefert. */
function header(req, name) {
  const value = (req.headers || {})[name];
  if (Array.isArray(value)) return String(value[0] ?? '');
  return value == null ? '' : String(value);
}

/** Abdruck statt Klartext: im Zaehlwerk steht nie eine Adresse. */
function fingerprint(text) {
  return createHash('sha256').update(text).digest('hex');
}

/**
 * Macht aus einer IP-Adresse den Schluessel, unter dem gezaehlt wird.
 *
 * IPv4 zaehlt je Adresse. Bei IPv6 gehoert einem einzelnen Anschluss in aller
 * Regel ein ganzes /64-Netz, also mehr Adressen, als sich je zaehlen liessen;
 * wer je Adresse zaehlt, bremst dort niemanden. Deshalb zaehlt das Netz.
 */
function ipKey(raw) {
  const ip = String(raw).replace(/^\[|\]$/g, '').split('%')[0].toLowerCase();
  if (isIPv4(ip)) return ip;
  // Was sich nicht als Adresse lesen laesst, zaehlt als es selbst.
  if (!isIPv6(ip)) return ip.slice(0, 64);

  // Auf acht Gruppen ausschreiben. Eine IPv4-Schreibweise am Ende steht fuer
  // zwei Gruppen.
  const toGroups = (part) => {
    const out = [];
    for (const piece of part ? part.split(':') : []) {
      if (piece.includes('.')) {
        const [a, b, c, d] = piece.split('.').map(Number);
        out.push(a * 256 + b, c * 256 + d);
      } else {
        out.push(parseInt(piece, 16));
      }
    }
    return out;
  };
  const [head, tail] = ip.split('::');
  const front = toGroups(head);
  const back = toGroups(tail);
  const gap = Array(Math.max(0, 8 - front.length - back.length)).fill(0);
  const groups = [...front, ...gap, ...back];

  // IPv4 in IPv6-Schreibweise zaehlt als die IPv4-Adresse, die es ist.
  if (groups.slice(0, 5).every((g) => g === 0) && groups[5] === 0xffff) {
    return [groups[6] >> 8, groups[6] & 255, groups[7] >> 8, groups[7] & 255].join('.');
  }
  return groups.slice(0, 4).map((g) => g.toString(16)).join(':') + '::/64';
}

/**
 * Schluessel der Gegenstelle fuer die Zaehlung.
 *
 * Vercel setzt diese Kopfzeilen selbst aus der Verbindung und ueberschreibt,
 * was ein Besucher mitschickt. Im Normalfall nennen alle drei dieselbe Adresse
 * und es entsteht genau ein Schluessel. Gezaehlt wird trotzdem unter jedem
 * Wert, der vorkommt: sollte sich eine der Kopfzeilen je von aussen setzen
 * lassen, haelt die Bremse ueber die anderen weiter, statt mit dem gefaelschten
 * Wert in eine frische Schublade zu wechseln.
 */
function clientKeys(req) {
  const keys = new Set();
  for (const name of ['x-forwarded-for', 'x-real-ip', 'x-vercel-forwarded-for']) {
    const parts = header(req, name).split(',').map((part) => part.trim()).filter(Boolean);
    if (parts.length === 0) continue;
    keys.add(ipKey(parts[0]));
    keys.add(ipKey(parts[parts.length - 1]));
  }
  if (keys.size === 0) keys.add('unbekannt');
  return [...keys];
}

/** Zaehlt einen Versuch und sagt, ob das Stundenkontingent aufgebraucht ist. */
function rateLimited(keys, nowMs) {
  if (keys.some((key) => ipHits.count(key, nowMs) >= RATE_MAX_PER_HOUR)) return true;
  for (const key of keys) ipHits.add(key, nowMs);
  return false;
}

function hostOf(url) {
  try {
    return new URL(url).host.toLowerCase();
  } catch {
    return '';
  }
}

/**
 * Kommt die Anfrage von unserer eigenen Seite?
 *
 * Ohne diese Pruefung koennte jede fremde Website den Browser ihrer Besucher
 * das Formular abschicken lassen. Jeder dieser Besucher braechte eine eigene
 * IP-Adresse mit, und die Bremse je Absender liefe ins Leere.
 *
 * Sec-Fetch-Site setzt der Browser selbst; ein Skript kann die Kopfzeile nicht
 * faelschen. Aeltere Browser kennen sie nicht, dort zaehlt der Vergleich von
 * Origin und Host. Fehlt beides, ist es kein Browser, und dann gibt es auch
 * keinen Besucher, der missbraucht wuerde: ein Skript ohne Browser kann ohnehin
 * jede Kopfzeile setzen, es wird von den uebrigen Stufen gebremst.
 */
function isOwnPage(req, env) {
  const site = header(req, 'sec-fetch-site').trim().toLowerCase();
  if (site) return site === 'same-origin';

  const origin = header(req, 'origin').trim();
  if (!origin) return true;

  // "null" (abgeschottete Rahmen) und Unlesbares ergeben keinen Host.
  const originHost = hostOf(origin);
  if (!originHost) return false;

  const own = [
    header(req, 'x-forwarded-host'),
    header(req, 'host'),
    hostOf(env.SITE_URL || DEFAULT_SITE_URL)
  ].map((h) => h.trim().toLowerCase()).filter(Boolean);

  return own.includes(originHost);
}

/**
 * Nur JSON. Der Punkt ist nicht die Form, sondern der Browser: ein fremdes
 * HTML-Formular kann text/plain und urlencoded ohne Rueckfrage quer ueber
 * Websites schicken, application/json dagegen nur nach einer Voranfrage, und
 * die beantwortet diese Schnittstelle nicht.
 */
function isJsonRequest(req) {
  return header(req, 'content-type').split(';')[0].trim().toLowerCase() === 'application/json';
}

/**
 * Nimmt den Rumpf entgegen, egal in welchem Zustand ihn die Laufzeit liefert.
 * Bei application/json hat Vercel bereits geparst; String oder Buffer kommen
 * in anderen Laufzeiten vor. Der Zugriff selbst kann werfen: Vercel parst erst
 * beim Lesen von req.body und meldet kaputtes JSON als Ausnahme.
 * @returns {object|null} null bei kaputtem oder untauglichem Rumpf.
 */
function readBody(req) {
  let raw;
  try {
    raw = req.body;
  } catch {
    return null;
  }
  if (raw == null) return null;
  if (typeof raw === 'object' && !Buffer.isBuffer(raw)) {
    return Array.isArray(raw) ? null : raw;
  }
  const text = Buffer.isBuffer(raw) ? raw.toString('utf8') : String(raw);
  if (text.length > MAX_BODY_BYTES) return null;
  try {
    const parsed = JSON.parse(text);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Schluessel fuer "dasselbe Postfach".
 *
 * name+irgendwas@firma.ch und n.a.m.e@firma.ch landen bei den grossen
 * Mailanbietern im selben Postfach wie name@firma.ch. Zaehlte jede Schreibweise
 * fuer sich, liesse sich ein Postfach ueber solche Varianten trotzdem fluten.
 */
function mailboxOf(mail) {
  const local = mail.local.toLowerCase().split('+')[0].replace(/\./g, '');
  return `${local}@${mail.domain}`;
}

/**
 * Hat die Domain ueberhaupt einen Mailserver?
 *
 * Faengt Tippfehler in der Endung ab, die die Syntaxpruefung durchlaesst
 * ("@firma.hc"). Bei Zeitueberschreitung oder DNS-Stoerung lassen wir bewusst
 * durch: ein wackliger Resolver darf keine echte Anmeldung kosten. Der Preis
 * ist, dass in dem Fall eine unzustellbare Adresse durchgeht — die faellt
 * spaetestens auf, weil die Bestaetigungsmail nie geklickt wird.
 *
 * Als Absage zaehlen deshalb nur die Antworten, die eine Aussage ueber die
 * Domain sind. Alles andere ist eine Aussage ueber den Resolver.
 */
const MX_MEANS_NO_MAIL = new Set(['ENOTFOUND', 'ENODATA', 'EBADNAME']);

async function hasMx(domain, resolveMx) {
  let timer = null;
  try {
    const timeout = new Promise((resolve) => {
      timer = setTimeout(() => resolve('timeout'), MX_TIMEOUT_MS);
    });
    const result = await Promise.race([resolveMx(domain), timeout]);
    if (result === 'timeout') return true;
    // Ein einzelner Eintrag mit leerem Ziel ("MX 0 .") ist die amtliche Form
    // von "diese Domain nimmt keine Post an" (RFC 7505) und zaehlt nicht.
    return Array.isArray(result) && result.some((mx) => mx && mx.exchange && mx.exchange !== '.');
  } catch (err) {
    // "Domain gibt es nicht" (ENOTFOUND) und "keine MX-Records" (ENODATA)
    // bedeuten dasselbe: an diese Domain laesst sich nichts zustellen. Ein
    // Resolver, der gerade nicht antwortet oder einen Fehler meldet
    // (ESERVFAIL, ETIMEOUT, ECONNREFUSED), sagt dagegen nichts ueber die
    // Domain. Dann geht die Anmeldung durch, statt einem echten Menschen
    // "Adresse ungueltig" zu melden.
    return !MX_MEANS_NO_MAIL.has(err && err.code);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Die eigentliche Verarbeitung.
 *
 * @param {object} req
 * @param {object} res
 * @param {{
 *   sendMail: Function,
 *   resolveMx?: Function,
 *   now?: () => number,
 *   env?: Record<string, string|undefined>,
 *   log?: (...args: any[]) => void
 * }} deps
 */
export async function handleWaitlist(req, res, deps) {
  const {
    sendMail,
    resolveMx = dnsResolveMx,
    now = () => Date.now(),
    env = process.env,
    log = console.error
  } = deps;

  // --- a) Methode, Herkunft, Rumpf, Felder ---------------------------------
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return json(res, 405, { ok: false, error: 'method_not_allowed' });
  }

  if (!isOwnPage(req, env)) {
    return json(res, 403, { ok: false, error: 'forbidden' });
  }

  if (!isJsonRequest(req)) {
    return json(res, 415, { ok: false, error: 'unsupported_media_type' });
  }

  // Grober Riegel vor dem Parsen: was zu gross angekuendigt wird, sehen wir
  // uns gar nicht erst an.
  const declaredLen = Number(header(req, 'content-length') || 0);
  if (declaredLen > MAX_BODY_BYTES) {
    return json(res, 400, { ok: false, error: 'invalid_input' });
  }

  const body = readBody(req);
  if (!body) return json(res, 400, { ok: false, error: 'invalid_input' });

  // Der Firmenname ist das einzige freie Textfeld. Er wird auf eine einzelne
  // Zeile ohne Steuer- und unsichtbare Zeichen gebracht, bevor er in den Token
  // und spaeter in die Lead-Mail wandert.
  const company = cleanText(body.company, MAX_COMPANY_LEN);
  const interest = str(body.interest, 20);
  const teamSize = str(body.teamSize, 20);
  // Auswahl aus dem Preisrechner, nur feste Werte (siehe offerCode).
  const offer = offerCode(body.offer);
  const langRaw = str(body.lang, 5).toLowerCase();
  // Die Sprache ist eine Anzeigeentscheidung, kein Nutzereingabefeld: was wir
  // nicht kennen, wird still zu Deutsch, statt die Anmeldung scheitern zu lassen.
  const lang = ALLOWED_LANG.has(langRaw) ? langRaw : 'de';

  if (!ALLOWED_INTEREST.has(interest) || !ALLOWED_TEAM_SIZE.has(teamSize)) {
    return json(res, 400, { ok: false, error: 'invalid_input' });
  }

  // --- b) Challenge-Token ---------------------------------------------------
  const challenge = decryptToken(body.challenge, env);
  if (!challenge || challenge.typ !== 'challenge' || !Number.isFinite(Number(challenge.iat))) {
    return json(res, 400, { ok: false, error: 'invalid_input' });
  }

  const nowMs = now();
  const age = nowMs - Number(challenge.iat);
  const challengeId = tokenId(body.challenge);

  // Ein Token gilt fuer genau eine Antwort "ok". Sonst holte sich ein Bot
  // einmal einen Token, wartete zwei Sekunden und schickte damit sechs Stunden
  // lang beliebig viele Anmeldungen ab: die Zeitfalle waere nach dem ersten
  // Warten wirkungslos. Die Antwort ist dieselbe wie bei einer zu alten Seite,
  // denn auch die Abhilfe ist dieselbe: neu laden.
  if (usedChallenges.count(challengeId, nowMs) > 0) {
    return json(res, 400, { ok: false, error: 'expired' });
  }
  // Zu alt heisst: Seite lag lange offen. Das ist kein Bot, sondern ein
  // Mensch, dem wir sagen koennen, was zu tun ist — deshalb ein echter Fehler.
  if (age > MAX_CHALLENGE_AGE_MS) return json(res, 400, { ok: false, error: 'expired' });

  // --- c) Fangfeld und Zeitfalle: stilles OK --------------------------------
  // Das Fangfeld ist im Formular unsichtbar. Ein Mensch kann es gar nicht
  // ausfuellen, ein Bot fuellt reflexhaft alles aus. Und schneller als in zwei
  // Sekunden fuellt kein Mensch ein Formular; ein negatives Alter (Uhr der
  // Instanz laeuft vor) faellt in denselben Fall. Wer hier haengen bleibt,
  // bekommt dieselbe freundliche Antwort wie ein Erfolg, und wir verschicken
  // nichts.
  //
  // Der Token ist danach verbraucht, genau wie nach einer echten Mail. Bliebe
  // er gueltig, waere er ein Pruefstein: wer ihn ein zweites Mal schickte,
  // saehe an der Antwort, ob beim ersten Mal wirklich eine Mail hinausging
  // ("expired") oder ob die Anfrage still verschluckt wurde (wieder "ok").
  const hpFilled = typeof body.hp === 'string' ? body.hp.trim() !== '' : body.hp != null;
  if (hpFilled || age < MIN_FILL_MS) {
    usedChallenges.add(challengeId, nowMs);
    return json(res, 200, { ok: true });
  }

  // --- d) Rate-Begrenzung je Absender --------------------------------------
  if (rateLimited(clientKeys(req), nowMs)) {
    return json(res, 429, { ok: false, error: 'rate_limited' });
  }

  // --- e) Adresse: Schreibweise und Anbieter ------------------------------
  const mail = normalizeEmail(body.email);
  if (!mail) return json(res, 400, { ok: false, error: 'invalid_email' });

  if (isFreemailDomain(mail.domain)) {
    return json(res, 400, { ok: false, error: 'free_email' });
  }

  // --- f) Hat die Domain einen Mailserver? --------------------------------
  if (!(await hasMx(mail.domain, resolveMx))) {
    return json(res, 400, { ok: false, error: 'invalid_email' });
  }

  // --- g) Versandbremsen ---------------------------------------------------
  // Ab hier bis zum Versand gibt es kein await mehr: pruefen und vormerken
  // geschehen in einem Zug, damit zwei gleichzeitige Anfragen nicht beide
  // durch dieselbe Luecke kommen.
  const sendAt = now();
  const mailboxKey = fingerprint(mailboxOf(mail));
  const domainKey = fingerprint(mail.domain);

  // Waehrend der MX-Abfrage kann eine zweite Anfrage denselben Token
  // eingeloest haben; deshalb hier noch einmal, diesmal verbindlich.
  if (usedChallenges.count(challengeId, sendAt) > 0) {
    return json(res, 400, { ok: false, error: 'expired' });
  }

  // Dasselbe Postfach hat in dieser Stunde schon genug Post von uns. Nach
  // aussen bleibt es beim "ok" (Leitgedanke 2): die Antwort verraet nicht, ob
  // eine Adresse kuerzlich eingetragen wurde, und wer ein fremdes Postfach
  // fluten will, merkt nicht, dass nichts mehr ankommt. Auch hier ist der
  // Token danach verbraucht, aus demselben Grund wie beim Fangfeld.
  if (mailboxHits.count(mailboxKey, sendAt) >= RCPT_MAX_PER_HOUR) {
    usedChallenges.add(challengeId, sendAt);
    return json(res, 200, { ok: true });
  }

  // Die beiden folgenden Bremsen antworten sichtbar und nicht still. Wer hier
  // haengen bleibt, kann ein echter Mensch sein, und der soll es spaeter noch
  // einmal versuchen koennen, statt auf eine Mail zu warten, die nie kommt.
  // Der Token bleibt dabei gueltig: der zweite Versuch geht von derselben
  // Seite aus.
  if (domainHits.count(domainKey, sendAt) >= DOMAIN_MAX_PER_HOUR) {
    log('Versandbremse: Stundengrenze fuer eine einzelne Empfaengerdomain erreicht.');
    return json(res, 429, { ok: false, error: 'rate_limited' });
  }
  if (totalHits.count(TOTAL_KEY, sendAt) >= TOTAL_MAX_PER_HOUR) {
    log('Versandbremse: Stundengrenze fuer Bestaetigungsmails insgesamt erreicht.');
    return json(res, 429, { ok: false, error: 'rate_limited' });
  }

  usedChallenges.add(challengeId, sendAt);
  mailboxHits.add(mailboxKey, sendAt);
  domainHits.add(domainKey, sendAt);
  totalHits.add(TOTAL_KEY, sendAt);

  // Scheitert der Versand, soll die Person es von derselben Seite aus noch
  // einmal probieren koennen: Token und Postfachzaehler werden wieder frei.
  const releaseAttempt = () => {
    usedChallenges.undo(challengeId, sendAt);
    mailboxHits.undo(mailboxKey, sendAt);
  };
  // Eine Mail, die sicher nie hinausging, verbraucht auch kein Kontingent.
  const releaseQuota = () => {
    domainHits.undo(domainKey, sendAt);
    totalHits.undo(TOTAL_KEY, sendAt);
  };

  // --- h) Bestaetigungslink bauen und verschicken --------------------------
  // Die Angaben reisen im Token mit — das ist der Ersatz fuer die Zeile in
  // einer Datenbank. Der Ablauf nach 48 Stunden wird nicht hier gesetzt,
  // sondern beim Einloesen aus iat gerechnet: ein Ablaufdatum im Token, das
  // der Token selbst mitbringt, waere nur eine zweite Fassung derselben Zahl.
  let confirmUrl;
  try {
    const token = encryptToken({
      typ: 'confirm',
      email: mail.address,
      company,
      interest,
      teamSize,
      ...(offer ? { offer } : {}),
      lang,
      iat: sendAt
    }, env);

    const siteUrl = (env.SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');
    confirmUrl = `${siteUrl}/api/confirm?t=${encodeURIComponent(token)}`;
  } catch (err) {
    releaseAttempt();
    releaseQuota();
    log('Bestaetigungs-Token konnte nicht erzeugt werden:', err && err.message);
    return json(res, 500, { ok: false, error: 'mail_failed' });
  }

  try {
    await sendMail({ to: mail.address, lang, confirmUrl, env });
  } catch (err) {
    releaseAttempt();
    // Hat der Maildienst die Nachricht abgelehnt, ist sie sicher nicht
    // draussen, und das Kontingent wird frei. Kam dagegen gar keine Antwort
    // (Zeitueberschreitung, Verbindung abgerissen), kann die Mail trotzdem
    // unterwegs sein. Dann bleiben die Zaehler je Domain und insgesamt stehen:
    // im Zweifel zaehlt der Versuch. Sonst waeren beide Grenzen wirkungslos,
    // solange der Maildienst langsam antwortet.
    if (!(err && err.outcomeUnknown)) releaseQuota();
    // Nur die Meldung ins Log, nie der Fehler selbst an den Browser: in der
    // Antwort von SMTP2GO koennen Interna stehen.
    log('Mailversand fehlgeschlagen:', err && err.message);
    return json(res, 500, { ok: false, error: 'mail_failed' });
  }

  return json(res, 200, { ok: true });
}

export default async function handler(req, res) {
  return handleWaitlist(req, res, { sendMail: sendConfirmationMail });
}

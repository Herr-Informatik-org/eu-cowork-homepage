// GET /api/confirm?t=… — loest den Bestaetigungslink ein.
//
// Erst hier entsteht die Lead-Mail an unser Postfach. Alles, was dafuer noetig
// ist, steht verschluesselt im Token: Adresse, Firma, Interesse, Teamgroesse,
// Sprache und der Zeitpunkt des Eintrags. Es gibt nichts nachzuschlagen, weil
// nirgends etwas abgelegt wurde.
//
// Aufgerufen wird das aus dem Postfach heraus, also von einem Menschen im
// Browser und nicht von unserem Formular. Deshalb gibt es hier kein JSON,
// sondern eine Weiterleitung zurueck auf die Seite, von der die Anmeldung kam:
//   /warteliste?confirm=ok       — bestaetigt, Lead-Mail ist raus
//   /warteliste?confirm=invalid  — Token unbrauchbar, abgelaufen oder Panne
//
// 303 statt 302, damit der Browser die Folge-Anfrage garantiert als GET
// stellt und die Adresse mit dem Token nicht im Verlauf haengen bleibt.

import { sendLeadMail } from './_lib/mail.js';
import { decryptToken, tokenId } from './_lib/token.js';

const TOKEN_TTL_MS = 48 * 60 * 60 * 1000;

/**
 * Gedaechtnis gegen Doppelklicks, nur im Arbeitsspeicher.
 *
 * Mailprogramme und Sicherheitsdienste rufen Links im Text gerne einmal
 * vorab ab; dazu kommt der Mensch, der zweimal klickt. Ohne diese Bremse
 * laegen dann zwei gleiche Lead-Mails im Postfach.
 *
 * Bewusst Best-Effort: eine kalte Instanz weiss von nichts, und mehrere
 * Instanzen wissen nichts voneinander. Ein Duplikat im eigenen Postfach ist
 * ein kleines Aergernis — dafuer eine Datenbank einzufuehren waere teurer als
 * das Problem. Gemerkt wird nur ein Abdruck des Tokens, nicht der Token selbst.
 *
 * Der Abdruck entsteht aus den Bytes des Tokens (tokenId), nicht aus seiner
 * Schreibweise in der Adresse. Derselbe Link laesst sich naemlich auf viele
 * Arten schreiben, die alle gueltig bleiben: mit angehaengtem "=", mit "+"
 * statt "-", mit eingestreuten Zeichen. Ein Abdruck der Schreibweise hielte
 * jede davon fuer einen neuen Link, und ein einziger Bestaetigungslink haette
 * sich beliebig oft einloesen lassen, jedes Mal mit einer Lead-Mail.
 */
const seen = new Map();
const SEEN_TTL_MS = TOKEN_TTL_MS;
const SEEN_MAX = 10000;
const SWEEP_EVERY_MS = 60 * 1000;
let lastSweep = 0;

/**
 * Notbremse fuer Lead-Mails: mehr als so viele verschickt eine Instanz nicht
 * in einer Stunde, egal wie viele gueltige Links eintreffen. Der Wert ist
 * derselbe wie die Gesamtgrenze fuer Bestaetigungsmails in waitlist.js: auf
 * Dauer koennen nicht mehr Links eingeloest werden, als verschickt wurden.
 *
 * Die Bremse haengt mit SEEN_MAX zusammen. In den 48 Stunden, die ein Link
 * gilt, koennen hoechstens 100 x 48 = 4800 neue Abdruecke entstehen; das
 * Gedaechtnis fasst 10'000. Es laeuft also nie ueber, solange diese Bremse
 * steht, und es muss nie ein Abdruck weichen, dessen Link noch gilt. Genau das
 * war vorher die Luecke: bei 500 Plaetzen genuegten 501 eigene Links, um sie
 * reihum immer wieder einzuloesen, jedes Mal mit einer Lead-Mail.
 */
const LEAD_WINDOW_MS = 60 * 60 * 1000;
const LEAD_MAX_PER_HOUR = 100;
let leadStamps = [];

/** Wurde dieser Link schon eingeloest? Aendert nichts. */
function wasSeen(key, nowMs) {
  const at = seen.get(key);
  return at !== undefined && nowMs - at <= SEEN_TTL_MS;
}

/** Merkt einen Link als eingeloest vor. */
function remember(key, nowMs) {
  if (nowMs - lastSweep >= SWEEP_EVERY_MS || seen.size >= SEEN_MAX) {
    lastSweep = nowMs;
    for (const [k, t] of seen) {
      if (nowMs - t > SEEN_TTL_MS) seen.delete(k);
    }
  }
  // Letzte Sicherung gegen unbegrenztes Wachstum. Map behaelt die
  // Einfuegereihenfolge, der erste Schluessel ist der aelteste.
  while (seen.size >= SEEN_MAX) {
    const oldest = seen.keys().next().value;
    if (oldest === undefined) break;
    seen.delete(oldest);
  }
  // Erst loeschen, dann setzen: so rueckt ein erneuerter Eintrag ans Ende.
  seen.delete(key);
  seen.set(key, nowMs);
}

function leadBudgetLeft(nowMs) {
  leadStamps = leadStamps.filter((t) => nowMs - t < LEAD_WINDOW_MS);
  return leadStamps.length < LEAD_MAX_PER_HOUR;
}

/** Nur fuer Tests: leert das Doppelklick-Gedaechtnis. */
export function _resetSeen() {
  seen.clear();
  lastSweep = 0;
  leadStamps = [];
}

function redirect(res, target) {
  res.setHeader('Location', target);
  // Ein Bestaetigungsergebnis darf kein Zwischenspeicher festhalten.
  res.setHeader('Cache-Control', 'no-store');
  // Die Adresse dieser Anfrage traegt den Token. Sie soll weder als Herkunft
  // an eine andere Seite weitergereicht werden noch in einem Suchindex landen.
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  return res.status(303).end();
}

/**
 * @param {object} req
 * @param {object} res
 * @param {{
 *   sendMail: Function,
 *   now?: () => number,
 *   env?: Record<string, string|undefined>,
 *   log?: (...args:any[]) => void
 * }} deps
 */
export async function handleConfirm(req, res, deps) {
  const {
    sendMail,
    now = () => Date.now(),
    env = process.env,
    log = console.error
  } = deps;

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(405).end();
  }

  // req.query gibt es in der Node-Laufzeit von Vercel; der Rueckfallweg ueber
  // die URL macht den Handler ohne diese Laufzeit testbar.
  const fromQuery = req.query && req.query.t;
  let raw = Array.isArray(fromQuery) ? fromQuery[0] : fromQuery;
  if (raw == null) {
    try {
      raw = new URL(req.url || '/', 'http://localhost').searchParams.get('t');
    } catch {
      raw = null;
    }
  }

  const token = typeof raw === 'string' ? raw.trim() : '';

  // Ein manipulierter, fremder oder abgeschnittener Token faellt hier durch:
  // decryptToken prueft die Pruefsumme von AES-GCM und gibt sonst null.
  const payload = decryptToken(token, env);
  if (!payload || payload.typ !== 'confirm' || typeof payload.email !== 'string' || !payload.email) {
    return redirect(res, '/warteliste?confirm=invalid');
  }

  const iat = Number(payload.iat);
  const nowMs = now();
  if (!Number.isFinite(iat) || nowMs - iat > TOKEN_TTL_MS) {
    return redirect(res, '/warteliste?confirm=invalid');
  }

  // HEAD fragt nur nach den Kopfzeilen. So tasten Linkpruefer und manche
  // Mailprogramme eine Adresse ab, ohne sie zu oeffnen. Das darf nichts
  // ausloesen: die Antwort ist dieselbe wie bei GET, aber es entsteht keine
  // Lead-Mail, und der Link gilt weiterhin als nicht eingeloest.
  if (req.method === 'HEAD') {
    return redirect(res, '/warteliste?confirm=ok');
  }

  // Der zweite Klick fuehrt auf dieselbe Erfolgsseite, verschickt aber nichts
  // mehr. Fuer die Person sieht es aus wie beim ersten Mal — das ist richtig
  // so, ihre Anmeldung IST ja bestaetigt.
  const key = tokenId(token);
  if (wasSeen(key, nowMs)) {
    return redirect(res, '/warteliste?confirm=ok');
  }

  // Der Link bleibt dabei unverbraucht: ist die Stunde um, gilt er wieder.
  if (!leadBudgetLeft(nowMs)) {
    log('Lead-Bremse: Stundengrenze fuer Lead-Mails erreicht.');
    return redirect(res, '/warteliste?confirm=invalid');
  }

  // Vormerken VOR dem Versand, damit zwei gleichzeitige Klicks nicht beide
  // durchkommen.
  remember(key, nowMs);
  leadStamps.push(nowMs);

  try {
    await sendMail({ lead: payload, confirmedAt: nowMs, env });
  } catch (err) {
    // Vormerkung zuruecknehmen: der Versand ist nicht passiert, also darf ein
    // zweiter Klick es erneut versuchen duerfen statt ins Doppelklick-
    // Gedaechtnis zu laufen und faelschlich "erledigt" zu melden.
    seen.delete(key);
    // Der Platz im Stundenkontingent wird nur frei, wenn die Mail sicher nicht
    // hinausging. Blieb die Antwort des Maildienstes bloss aus, zaehlt der
    // Versuch: sonst liesse sich ein einzelner Link beliebig oft einloesen,
    // solange der Dienst langsam antwortet.
    if (!(err && err.outcomeUnknown)) {
      const stamp = leadStamps.lastIndexOf(nowMs);
      if (stamp !== -1) leadStamps.splice(stamp, 1);
    }
    // Auch ein Mailfehler endet auf der Seite und nicht in einer Fehlerseite
    // von Vercel. Der Person hilft die Meldung mehr als ein 500er, und sie
    // kann es ueber das Formular erneut versuchen.
    log('Lead-Mail fehlgeschlagen:', err && err.message);
    return redirect(res, '/warteliste?confirm=invalid');
  }

  return redirect(res, '/warteliste?confirm=ok');
}

export default async function handler(req, res) {
  return handleConfirm(req, res, { sendMail: sendLeadMail });
}

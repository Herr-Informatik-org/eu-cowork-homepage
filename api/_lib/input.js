// Eingaben aus dem Netz in eine Form bringen, der man trauen kann.
//
// Zwei Werte des Formulars sind frei waehlbar und landen spaeter in einer Mail:
// die Adresse (als Empfaenger, im Betreff und als Reply-To der Lead-Mail) und
// der Firmenname (im Text der Lead-Mail). Beide werden hier auf das
// zurueckgefuehrt, was sie sein sollen: eine einzelne, eindeutig lesbare
// Adresse und eine einzelne Zeile Text.
//
// Der Grundsatz ist eine Positivliste. Eine Pruefung, die nur Leerzeichen und
// ein zweites @ verbietet, laesst alles Uebrige durch: Steuerzeichen, Kommas
// und spitze Klammern (die in einer Kopfzeile wie Reply-To eine eigene
// Bedeutung haben) und Schriftzeichen, die wie ASCII aussehen, es aber nicht
// sind. Mit "name@ｇｍａｉｌ.com" in Vollbreite-Buchstaben liess sich so die
// Freemail-Sperre umgehen, denn die Namensaufloesung rechnet die Schreibweise
// still in gmail.com um, der Listenvergleich davor aber nicht.

import { domainToASCII } from 'node:url';

/** Obergrenze einer Adresse laut RFC 5321. */
export const MAX_EMAIL_LEN = 254;

// Teil vor dem @: Buchstaben, Ziffern, der Punkt und die Sonderzeichen, die
// RFC 5322 in einem unmaskierten Namen zulaesst. Das ist die Zeichenmenge, die
// auch ein <input type="email"> im Browser prueft, bis auf zwei: '%' und '!'
// fehlen. Beide waren in alten Mailsystemen Wegangaben ("nutzer%ziel@relais",
// "ziel!nutzer@relais") und koennten ein solches System anweisen, an eine
// andere Domain zuzustellen als die, die hier geprueft wird. In echten
// Adressen kommen sie nicht vor. Hoechstens 64 Zeichen (RFC 5321).
const LOCAL_RE = /^[A-Za-z0-9.#$&'*+/=?^_`{|}~-]{1,64}$/;

// Domain, wie sie eingegeben wird: Buchstaben und Ziffern jeder Schrift (es
// gibt Umlautdomains), Punkt und Bindestrich. Diese Pruefung laeuft VOR der
// Umrechnung, weil domainToASCII() wie ein URL-Parser arbeitet und Eingaben
// umdeutet, statt sie abzulehnen: aus "firma.ch/x" wird "firma.ch", aus
// "%67mail.com" wird "gmail.com". Solche Zeichen kommen hier gar nicht an.
const DOMAIN_INPUT_RE = /^[\p{L}\p{M}\p{N}.-]{1,253}$/u;

// Domain nach der Umrechnung: reines ASCII in Kleinbuchstaben, jedes Label aus
// Buchstaben, Ziffern und Bindestrich (nie am Rand), hoechstens 63 Zeichen.
// Die Endung beginnt mit einem Buchstaben und hat mindestens zwei Zeichen;
// damit fallen auch IP-Adressen durch, zu denen der Parser reine Zahlen macht.
const DOMAIN_RE = /^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,61}[a-z0-9]$/;

/**
 * Prueft eine Adresse und bringt sie in ihre eindeutige Schreibweise.
 *
 * Die Domain kommt klein geschrieben und als Punycode zurueck
 * ("müller.ch" wird "xn--mller-kva.ch"). Mit genau dieser Fassung arbeiten
 * danach Freemail-Liste, MX-Abfrage und Versand, damit alle drei dieselbe
 * Domain meinen. Der Teil vor dem @ bleibt, wie er eingegeben wurde.
 *
 * @param {unknown} value
 * @returns {{ address: string, local: string, domain: string } | null}
 *          null, sobald irgendetwas nicht passt.
 */
export function normalizeEmail(value) {
  if (typeof value !== 'string') return null;
  const raw = value.trim();
  if (!raw || raw.length > MAX_EMAIL_LEN) return null;

  const at = raw.indexOf('@');
  if (at < 1 || at !== raw.lastIndexOf('@')) return null;

  const local = raw.slice(0, at);
  const domainInput = raw.slice(at + 1);
  if (!LOCAL_RE.test(local) || !DOMAIN_INPUT_RE.test(domainInput)) return null;

  let domain = '';
  try {
    domain = domainToASCII(domainInput);
  } catch {
    return null;
  }
  if (!domain || !DOMAIN_RE.test(domain)) return null;

  const address = `${local}@${domain}`;
  if (address.length > MAX_EMAIL_LEN) return null;

  return { address, local, domain };
}

// Mehr als das sieht sich die Bereinigung gar nicht erst an. Ein Firmenname
// braucht keine vier Kilobyte, und so bleibt der Aufwand begrenzt, auch wenn
// jemand ein Megabyte in das Feld legt.
const MAX_RAW_CHARS = 4096;

// Steuerzeichen samt Zeilenwechseln. Sie werden zu einem Leerzeichen, damit
// aus zwei Woertern nicht eines wird. Dazu fuenf Zeichen, die wie eine Luecke
// aussehen, aber nicht als Leerraum gelten (Fuellzeichen der koreanischen
// Schrift, leeres Braille-Feld): mit ihnen liesse sich mitten in der Zeile ein
// breiter Abstand bauen, hinter dem ein Text wie ein eigenes Feld wirkt.
const CONTROL_RE = /[\u0000-\u001F\u007F-\u009F\u2028\u2029\u115F\u1160\u2800\u3164\uFFA0]+/g;

// Zeichen, die man nicht sieht, die einen Text aber veraendern: Trennstrich
// auf Abruf, Zeichen ohne Breite, Richtungswechsel der Schrift und der Block
// der unsichtbaren "Tag"-Zeichen. Sie fallen ersatzlos weg. Mit ihnen laesst
// sich Text so drehen oder verstecken, dass ein Mensch etwas anderes liest
// als ein Programm.
const INVISIBLE_RE = /[\u00AD\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u{E0000}-\u{E007F}]/gu;

/**
 * Macht aus einer freien Eingabe eine einzelne, saubere Textzeile.
 *
 * Gedacht fuer Werte, die spaeter in der Lead-Mail stehen. Ohne diesen Schritt
 * koennte ein Firmenname mit Zeilenwechseln in der Textfassung der Mail eigene
 * Zeilen wie "E-Mail: ..." vortaeuschen.
 *
 * @param {unknown} value
 * @param {number} maxLen Hoechstlaenge des Ergebnisses.
 * @returns {string} '' bei allem, was kein Text ist.
 */
export function cleanText(value, maxLen) {
  if (typeof value !== 'string') return '';

  let s = (value.length > MAX_RAW_CHARS ? value.slice(0, MAX_RAW_CHARS) : value)
    // Einzelne Haelften eines Zeichenpaars werden zum Ersatzzeichen. Sonst
    // koennte die Gegenstelle den Text als kaputtes Unicode zurueckweisen.
    .toWellFormed()
    .replace(CONTROL_RE, ' ')
    .replace(INVISIBLE_RE, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (s.length > maxLen) {
    s = s.slice(0, maxLen);
    // Nicht mitten in einem Zeichenpaar enden.
    const last = s.charCodeAt(s.length - 1);
    if (last >= 0xD800 && last <= 0xDBFF) s = s.slice(0, -1);
    s = s.trimEnd();
  }
  return s;
}

/**
 * Auswahl aus dem Preisrechner ("Offerte anfragen"): Personen, Betrieb und
 * Tarif. Angenommen wird nur, was der Rechner selbst erzeugen kann; alles
 * andere faellt still weg, statt die Anfrage scheitern zu lassen. Freier Text
 * kommt hier nie durch, nur Zahl und feste Schluessel.
 *
 * Ergebnis ist eine kurze Zeichenkette "20|managed|standard" fuer den Token,
 * oder '' ohne gueltige Auswahl.
 */
const OFFER_PLANS = { managed: ['flex', 'standard', 'plus'], self: ['own', 'services'] };
export const MAX_OFFER_PEOPLE = 99999;

export function offerCode(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return '';
  const people = value.people;
  const hosting = value.hosting;
  const plan = value.plan;
  if (!Number.isInteger(people) || people < 1 || people > MAX_OFFER_PEOPLE) return '';
  if (typeof hosting !== 'string' || !Object.hasOwn(OFFER_PLANS, hosting)) return '';
  if (typeof plan !== 'string' || !OFFER_PLANS[hosting].includes(plan)) return '';
  return `${people}|${hosting}|${plan}`;
}

/** Liest eine Zeichenkette aus offerCode() wieder ein, mit derselben Pruefung. */
export function offerParts(code) {
  if (typeof code !== 'string') return null;
  const [p, hosting, plan] = code.split('|');
  const people = /^[0-9]{1,5}$/.test(p || '') ? Number(p) : NaN;
  return offerCode({ people, hosting, plan }) ? { people, hosting, plan } : null;
}

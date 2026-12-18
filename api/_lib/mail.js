// Vorlagen und Versand der beiden Mails, die die Warteliste kennt.
//
//   1. Bestaetigungsmail an den Interessenten, in der Sprache, in der das
//      Formular ausgefuellt wurde (de, en, fr, it, es).
//   2. Lead-Mail an uns, sobald der Link geklickt wurde: immer deutsch, sie
//      geht ins eigene Postfach und nicht nach draussen.
//
// Ton und Aufbau folgen der Website: sachlich, in der Sie-Form, ohne
// Ausrufezeichen und ohne Werbefloskeln. Die Mail beantwortet in dieser
// Reihenfolge die drei Fragen, die jemand beim Oeffnen hat: Wer schreibt mir,
// warum, und was soll ich tun.
//
// Das HTML ist absichtlich altmodisch (Tabelle, Inline-Styles, keine externen
// Stylesheets und keine nachgeladenen Schriften). Mailprogramme verwerfen fast
// alles andere. Der <style>-Block ergaenzt nur; wer ihn verwirft, sieht
// dieselbe Mail, bloss ohne die Anpassung an schmale Bildschirme.
//
// Aussehen: Die Mail traegt dieselben Werte wie kisuno.ai. Farben, Radien
// und die Schrift stammen aus assets/base.css der Website (Stand Dezember
// 2026) und stehen hier ausgeschrieben, weil kein Mailprogramm CSS-Variablen
// aufloest.
//
// Bilder: Frueher enthielt die Mail bewusst gar keines, weil ein nachgeladenes
// Bild verraet, wann wer die Mail oeffnet. Das Logo liegt deshalb nicht auf
// dem Server, sondern reist als eingebettetes Bild (SMTP2GO-Feld `inlines`,
// im HTML per `cid:` referenziert) in der Nachricht selbst mit. Damit ist die
// Marke sichtbar und es entsteht trotzdem keine einzige Anfrage aus dem
// Postfach heraus: der Datenschutzgrund von damals bleibt gewahrt. Andere
// externe Ressourcen gibt es weiterhin keine.

import { MAX_EMAIL_LEN, cleanText, normalizeEmail, offerParts } from './input.js';

const SMTP2GO_ENDPOINT = 'https://api.smtp2go.com/v3/email/send';
// Laenger warten wir nicht auf SMTP2GO. Ohne Grenze hinge eine Anfrage bei
// einer Stoerung dort so lange, bis Vercel die Funktion abbricht, und die
// Person saehe so lange nur "wird gesendet".
const SEND_TIMEOUT_MS = 10 * 1000;
const DEFAULT_FROM = 'Kisuno <noreply@kisuno.ai>';
const DEFAULT_LEAD_TO = 'info@herr-informatik.ch';

/**
 * Gestaltungswerte aus assets/base.css der Website. Die Kommentare nennen
 * die dortigen Tokens, damit eine Aenderung an der Website hier
 * wiederfindbar ist.
 */
const C = {
  bg: '#F4F7FB', // --muted, Grundflaeche um die Karte
  surface: '#FFFFFF', // --paper, Karte
  ink: '#0D2039', // --ink, Ueberschrift und Wortmarke
  deep: '#0D2039', // --ink als Flaeche: Primaerknopf (.btn.solid)
  onDeep: '#FFFFFF', // Schrift auf dem Knopf
  body: '#4E6075', // --sub, Fliesstext
  bodySoft: '#5F6F82', // Nebentext und Kleingedrucktes, auf Weiss ueber 4.5:1
  line: '#DBE2EA', // --line, Trenner in der Karte
  hairline: '#DBE2EA', // --line, Kartenkante
  link: '#175BC4' // --accent, Links und Augenbraue
};

/** --radius der Karten und die Pillenform der Knoepfe (.btn). */
const R_CARD = '24px';
const R_BUTTON = '100px';

/**
 * --sans aus base.css. Geist ist die Schrift der Website; nachladen koennen
 * wir sie in einer Mail nicht, also bleibt sie ein Wunsch mit vollstaendiger
 * Ersatzkette bis hinunter zu Arial.
 */
const FONT = "'Geist',-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',Arial,sans-serif";

/** Absenderin in der Fusszeile, wie im Fuss der Website. */
const COMPANY = 'Herr Informatik GmbH';
const SITE = 'https://kisuno.ai';

/**
 * Das Logo: die K-Kachel aus assets/icon.svg, in der hellen Fassung als PNG
 * mit 108 px gerendert und im HTML mit 36 px gezeigt, damit es auch auf
 * Bildschirmen mit dreifacher Dichte scharf bleibt. Die Kachel bringt ihre
 * eigene Flaeche mit und bleibt darum auch in einem erzwungenen Dunkelmodus
 * sichtbar.
 *
 * Die Daten stehen hier als Text und nicht als Dateizugriff, weil eine
 * Serverless-Function nur ihren eigenen Bundle sieht und statische Dateien
 * aus assets/ dort nicht liegen. Neu erzeugen laesst sich das Bild mit sharp:
 *   sharp('assets/icon.svg', { density: 600 }).resize(108, 108)
 *     .png({ palette: true, colors: 128 })
 */
const LOGO_FILENAME = 'kisuno-mail-logo.png';
const LOGO_MIMETYPE = 'image/png';
const LOGO_BASE64 =
  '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';

/**
 * Das Schweizerkreuz der Herkunftszeile (.cross in base.css: rotes Quadrat
 * #ef323c mit weissem Kreuz), 42 px gerendert, 14 px gezeigt.
 */
const CROSS_FILENAME = 'kisuno-mail-kreuz.png';
const CROSS_MIMETYPE = 'image/png';
const CROSS_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAACoAAAAqBAMAAAA37dRoAAAAMFBMVEVMaXHvMTvvMTvvMTvtMTrv' +
  'MTvuMjzvMjruMTvuMTvvMjz////809X2jZL1eX/+9vZPo9V6AAAACnRSTlMA8kfZKMSdQZ+bjr+1' +
  'wQAAAAlwSFlzAABcRgAAXEYBFJRDQQAAAJRJREFUeNpjYGBgSpZahQALzRQYgIAlahUqWOoAFC1c' +
  'hQ7EgUqlMEQXOjCwrsIEAQxaWEQXMXRhEV3JYAVlrbt79+4rKHsxA8yyNbt37z4Fs45hFRbRVYNb' +
  'dN0ZIDgPFP0DYryCiq7djQxuDYgodpcNqfDFnkqwp6gsrKkPe0rFnqqx5wDsuQVHzmJgmoySCy0V' +
  'GBgAgZU/JhASxLAAAAAASUVORK5CYII=';

/** Textbausteine je Sprache. Alles Unbekannte faellt auf Deutsch zurueck. */
const COPY = {
  de: {
    eyebrow: 'Fast geschafft',
    madeIn: 'Entwickelt in der Schweiz',
    productBy: 'Ein Produkt von',
    subject: 'Bitte bestätigen Sie Ihre E-Mail-Adresse',
    preheader: 'Ein Klick, dann steht Ihr Platz auf der Warteliste von Kisuno fest.',
    heading: 'Bitte bestätigen Sie Ihre E-Mail-Adresse',
    intro: 'Sie haben sich auf kisuno.ai für den frühen Zugang zu Kisuno eingetragen: der KI-Plattform für Unternehmen, die in Europa betrieben und in der Schweiz gehostet wird.',
    why: 'Damit wir sicher sind, dass diese Adresse wirklich Ihnen gehört, bestätigen Sie bitte einmal kurz:',
    button: 'E-Mail-Adresse bestätigen',
    fallback: 'Falls der Knopf nicht funktioniert, öffnen Sie diese Adresse im Browser:',
    validity: 'Der Link gilt 48 Stunden. Danach tragen Sie sich einfach erneut ein.',
    ignore: 'Falls Sie sich nicht eingetragen haben, ignorieren Sie diese E-Mail. Ohne Bestätigung wird Ihre Adresse nicht weiter verwendet.',
    signoff: 'Freundliche Grüsse',
    team: 'Ihr Team von Kisuno',
    footerNote: 'Diese Nachricht wurde automatisch versendet, weil auf kisuno.ai eine Anmeldung mit dieser Adresse erfolgt ist.'
  },
  en: {
    eyebrow: 'Almost there',
    madeIn: 'Built in Switzerland',
    productBy: 'A product by',
    subject: 'Please confirm your email address',
    preheader: 'One click and your spot on the Kisuno waiting list is set.',
    heading: 'Please confirm your email address',
    intro: 'You signed up on kisuno.ai for early access to Kisuno: the AI platform for businesses, operated in Europe and hosted in Switzerland.',
    why: 'To make sure this address really belongs to you, please confirm once:',
    button: 'Confirm email address',
    fallback: 'If the button does not work, open this address in your browser:',
    validity: 'The link is valid for 48 hours. After that, simply sign up again.',
    ignore: 'If you did not sign up, please ignore this email. Without confirmation your address will not be used any further.',
    signoff: 'Kind regards',
    team: 'The Kisuno team',
    footerNote: 'This message was sent automatically because someone signed up on kisuno.ai using this address.'
  },
  fr: {
    eyebrow: 'Presque terminé',
    madeIn: 'Conçu en Suisse',
    productBy: 'Un produit de',
    subject: 'Veuillez confirmer votre adresse e-mail',
    preheader: 'Un clic et votre place sur la liste d’attente de Kisuno est assurée.',
    heading: 'Veuillez confirmer votre adresse e-mail',
    intro: 'Vous vous êtes inscrit sur kisuno.ai pour un accès anticipé à Kisuno : la plateforme d’IA pour les entreprises, exploitée en Europe et hébergée en Suisse.',
    why: 'Afin que nous soyons certains que cette adresse vous appartient réellement, veuillez la confirmer une fois :',
    button: 'Confirmer l’adresse e-mail',
    fallback: 'Si le bouton ne fonctionne pas, ouvrez cette adresse dans votre navigateur :',
    validity: 'Le lien est valable 48 heures. Passé ce délai, il vous suffit de vous inscrire à nouveau.',
    ignore: 'Si vous n’êtes pas à l’origine de cette inscription, ignorez cet e-mail. Sans confirmation, votre adresse ne sera pas utilisée davantage.',
    signoff: 'Cordialement',
    team: 'Votre équipe Kisuno',
    footerNote: 'Ce message a été envoyé automatiquement parce qu’une inscription avec cette adresse a été effectuée sur kisuno.ai.'
  },
  it: {
    eyebrow: 'Quasi fatto',
    madeIn: 'Sviluppato in Svizzera',
    productBy: 'Un prodotto di',
    subject: 'La preghiamo di confermare il Suo indirizzo e-mail',
    preheader: 'Un clic e il Suo posto nella lista d’attesa di Kisuno è assicurato.',
    heading: 'La preghiamo di confermare il Suo indirizzo e-mail',
    intro: 'Si è registrato su kisuno.ai per l’accesso anticipato a Kisuno: la piattaforma di IA per le aziende, gestita in Europa e ospitata in Svizzera.',
    why: 'Per essere certi che questo indirizzo appartenga davvero a Lei, La preghiamo di confermarlo una volta:',
    button: 'Conferma indirizzo e-mail',
    fallback: 'Se il pulsante non funziona, apra questo indirizzo nel Suo browser:',
    validity: 'Il link è valido 48 ore. Trascorso questo termine, è sufficiente registrarsi di nuovo.',
    ignore: 'Se non si è registrato, ignori questa e-mail. Senza conferma il Suo indirizzo non verrà utilizzato oltre.',
    signoff: 'Cordiali saluti',
    team: 'Il Suo team di Kisuno',
    footerNote: 'Questo messaggio è stato inviato automaticamente perché su kisuno.ai è stata effettuata una registrazione con questo indirizzo.'
  },
  es: {
    eyebrow: 'Casi listo',
    madeIn: 'Desarrollado en Suiza',
    productBy: 'Un producto de',
    subject: 'Confirme su dirección de correo electrónico',
    preheader: 'Un clic y su lugar en la lista de espera de Kisuno queda asegurado.',
    heading: 'Confirme su dirección de correo electrónico',
    intro: 'Se ha registrado en kisuno.ai para el acceso anticipado a Kisuno: la plataforma de IA para empresas, operada en Europa y alojada en Suiza.',
    why: 'Para asegurarnos de que esta dirección le pertenece realmente, confírmela una vez:',
    button: 'Confirmar dirección de correo electrónico',
    fallback: 'Si el botón no funciona, abra esta dirección en su navegador:',
    validity: 'El enlace es válido durante 48 horas. Transcurrido ese plazo, basta con registrarse de nuevo.',
    ignore: 'Si no se ha registrado, ignore este correo electrónico. Sin confirmación, su dirección no se utilizará más.',
    signoff: 'Atentamente',
    team: 'Su equipo de Kisuno',
    footerNote: 'Este mensaje se ha enviado automáticamente porque en kisuno.ai se ha realizado un registro con esta dirección.'
  }
};

/** Standardsprache, sobald etwas Unbekanntes hereinkommt. */
const FALLBACK_LANG = 'de';

/** Wortmarke wie in der Kopfleiste der Website. */
const BRAND = 'Kisuno';

/** Auswahlwerte des Formulars in lesbaren Klartext. */
const INTEREST_LABEL = {
  hosted: 'Gehostet in der Schweiz',
  selfhost: 'Self-Hosting',
  both: 'Beides'
};

/** Auswahl aus dem Preisrechner in Klartext, wie auf der deutschen Preisseite. */
const OFFER_HOSTING_LABEL = { managed: 'Kisuno hostet', self: 'Selbst hosten' };
const OFFER_PLAN_LABEL = {
  flex: 'Tarif Flex',
  standard: 'Tarif Standard',
  plus: 'Tarif Plus',
  own: 'eigene KI-Zugänge',
  services: 'Modelle von Kisuno'
};
function offerLabel({ people, hosting, plan }) {
  const count = new Intl.NumberFormat('de-CH').format(people);
  return `${count} ${people === 1 ? 'Person' : 'Personen'}, ${OFFER_HOSTING_LABEL[hosting]}, ${OFFER_PLAN_LABEL[plan]}`;
}

/** Sprachcodes in Klartext fuer die Lead-Mail, die bleibt deutsch. */
const LANG_LABEL = {
  de: 'Deutsch',
  en: 'Englisch',
  fr: 'Französisch',
  it: 'Italienisch',
  es: 'Spanisch'
};

/** Steht in der Lead-Mail, wo das Formular nichts geliefert hat. */
const NO_VALUE = 'nicht angegeben';

/** Nur diese fuenf Zeichen koennen HTML-Struktur kaputt machen oder erzeugen. */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Normiert einen Sprachwunsch auf einen Code, den wir wirklich haben.
 * Der eigene Schluesseltest statt `COPY[lang]`: sonst gaebe ein Wert wie
 * 'constructor' etwas Wahrheitswertiges vom Prototyp zurueck.
 */
function langCode(lang) {
  const key = typeof lang === 'string' ? lang.toLowerCase() : '';
  return Object.prototype.hasOwnProperty.call(COPY, key) ? key : FALLBACK_LANG;
}

/** Liefert die Textbausteine zur gewuenschten Sprache. */
export function copyForLang(lang) {
  return COPY[langCode(lang)];
}

/**
 * Zeitstempel als Schweizer Datum mit Uhrzeit, fest in Europe/Zurich.
 * Serverless-Instanzen laufen in UTC; ohne feste Zone stuende in der Lead-Mail
 * eine Uhrzeit, die niemand im Buero wiedererkennt.
 */
function formatTs(ms) {
  const n = Number(ms);
  if (!Number.isFinite(n) || n <= 0) return 'unbekannt';
  try {
    const s = new Intl.DateTimeFormat('de-CH', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Europe/Zurich'
    }).format(new Date(n));
    return s + ' (Europe/Zurich)';
  } catch {
    return new Date(n).toISOString();
  }
}

/**
 * Der gemeinsame Rahmen beider Mails, gebaut wie die Website: oben die Marke
 * (K-Kachel und Wortmarke wie in der Kopfleiste), darunter eine weisse Karte
 * mit runden Ecken auf hellem Grund und am Schluss die Fusszeile mit dem
 * Schweizerkreuz, wie die Herkunftszeile der Startseite.
 *
 * `cardRows` sind fertige <tr>-Zeilen der Kartentabelle. So bleibt die Struktur
 * an einer Stelle und nur der Inhalt unterscheidet sich.
 */
function mailShell({ lang, title, preheader, cardRows, footerNote }) {
  const t = copyForLang(lang);
  const preheaderHtml = preheader
    ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.bg};">${escapeHtml(preheader)}</div>`
    : '';

  const footerNoteHtml = footerNote
    ? `        <tr>
          <td class="euc-soft" style="padding:10px 4px 0 4px;font-family:${FONT};font-size:12px;line-height:1.55;color:${C.bodySoft};background-color:${C.bg};">
            ${escapeHtml(footerNote)}
          </td>
        </tr>`
    : '';

  return `<!doctype html>
<html lang="${langCode(lang)}" style="background-color:${C.bg};">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<!-- Die Mail ist hell gebaut, wie die Website. Wo ein Programm die Angabe
     beachtet, laesst es sie hell; wo nicht, greifen die Regeln im
     Media-Query weiter unten. -->
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(title)}</title>
<style>
  /* Dieser Block ergaenzt nur. Jede Farbe und jeder Abstand steht zusaetzlich
     als Inline-Style an seinem Element; ein Programm, das <style> verwirft,
     bekommt dieselbe Mail, bloss ohne die Anpassung an schmale Fenster. */
  @media only screen and (max-width:620px) {
    .euc-outer { padding:24px 12px !important; }
    .euc-pad { padding-left:22px !important; padding-right:22px !important; }
    .euc-h1 { font-size:24px !important; }
    /* Auf dem Telefon nimmt der Knopf die ganze Breite: er ist dann mit dem
       Daumen sicher zu treffen. */
    .euc-btn { display:block !important; text-align:center !important; }
  }
  /* Erzwingt ein Programm den Dunkelmodus, dreht es helle Flaechen um und
     laesst die Schrift oft stehen. Das Ergebnis waere heller Text auf hellem
     Grund. Darum werden Flaeche und Schrift hier noch einmal gemeinsam
     festgeschrieben, nie nur eines von beidem, und nicht nur auf den Zellen:
     ein solcher Filter faerbt auch das <p> und das <a> darin ein. */
  @media (prefers-color-scheme: dark) {
    html, body { background-color:${C.bg} !important; }
    .euc-page, .euc-page td, .euc-page div, .euc-page p,
    .euc-page span, .euc-page a { background-color:${C.bg} !important; }
    .euc-surface, .euc-surface td, .euc-surface div, .euc-surface p,
    .euc-surface span, .euc-surface a { background-color:${C.surface} !important; }
    .euc-ink { color:${C.ink} !important; }
    .euc-body { color:${C.body} !important; }
    .euc-soft { color:${C.bodySoft} !important; }
    .euc-link { color:${C.link} !important; }
    /* Diese beiden zuletzt: sie sind die Ausnahmen von den Flaechenregeln
       darueber. Der Elementname steht mit davor, damit sie so schwer wiegen
       wie die Regel .euc-surface a; bei gleichem Gewicht gewinnt die
       spaetere Regel. */
    div.euc-rule { background-color:${C.line} !important; }
    a.euc-btn { background-color:${C.deep} !important; color:${C.onDeep} !important; }
  }
</style>
</head>
<body class="euc-page" style="margin:0;padding:0;background-color:${C.bg};color:${C.body};">
<!-- Vorschauzeile: viele Programme zeigen sie neben dem Betreff, sichtbar sein soll sie nicht. -->
${preheaderHtml}
<table role="presentation" class="euc-page" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background-color:${C.bg};">
  <tr>
    <td class="euc-outer" align="center" style="padding:36px 16px;background-color:${C.bg};">

      <!-- Kopfzeile wie die Kopfleiste der Website: K-Kachel, daneben die
           Wortmarke als echter Text. Bleibt das Bild blockiert, steht die
           Marke trotzdem lesbar da. -->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
        <tr>
          <td style="padding:0 4px 20px 4px;background-color:${C.bg};">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="padding:0 10px 0 0;background-color:${C.bg};" valign="middle">
                  <!-- Der alt-Text nennt die Marke, weil Vorleseprogramme und
                       Programme mit blockierten Bildern sonst nur ein leeres
                       Kaestchen haetten. -->
                  <img src="cid:${LOGO_FILENAME}" width="36" height="36" alt="Kisuno" style="display:block;width:36px;height:36px;border:0;outline:none;text-decoration:none;border-radius:8px;font-family:${FONT};font-size:9px;line-height:1.1;color:${C.ink};background-color:${C.bg};">
                </td>
                <td class="euc-ink" valign="middle" style="font-family:${FONT};font-size:24px;font-weight:650;letter-spacing:-.05em;line-height:1.1;color:${C.ink};background-color:${C.bg};white-space:nowrap;">
                  ${escapeHtml(BRAND)}
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>

      <table role="presentation" class="euc-surface" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:${C.surface};border:1px solid ${C.hairline};border-radius:${R_CARD};border-collapse:separate;overflow:hidden;">
${cardRows}
      </table>

      <!-- Fusszeile wie auf der Website: Herkunft mit Schweizerkreuz, dann
           die Absenderin. Das Kreuz reist wie das Logo als eingebettetes
           Bild mit; es ist Schmuck, darum ein leerer alt-Text. -->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
        <tr>
          <td style="padding:22px 4px 0 4px;background-color:${C.bg};">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="padding:0 8px 0 0;background-color:${C.bg};" valign="middle">
                  <img src="cid:${CROSS_FILENAME}" width="14" height="14" alt="" style="display:block;width:14px;height:14px;border:0;outline:none;text-decoration:none;">
                </td>
                <td class="euc-ink" valign="middle" style="font-family:${FONT};font-size:13px;font-weight:600;letter-spacing:-.01em;line-height:1.3;color:${C.ink};background-color:${C.bg};">
                  ${escapeHtml(t.madeIn)}
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td class="euc-soft" style="padding:8px 4px 0 4px;font-family:${FONT};font-size:12px;line-height:1.55;color:${C.bodySoft};background-color:${C.bg};">
            ${escapeHtml(BRAND)} &middot; ${escapeHtml(t.productBy)} ${escapeHtml(COMPANY)} &middot; <a class="euc-link" href="${SITE}" style="color:${C.link};text-decoration:none;background-color:${C.bg};">kisuno.ai</a>
          </td>
        </tr>
${footerNoteHtml}
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

/**
 * Ueberschrift fuers HTML: Woerter mit Bindestrich bleiben zusammen, sonst
 * bricht "E-Mail-Adresse" auf dem Telefon nach dem "E-" um.
 */
function headingHtml(text) {
  return escapeHtml(text).replace(/[^\s-]+(?:-[^\s-]+)+/g, (w) => `<span style="white-space:nowrap;">${w}</span>`);
}

/**
 * Augenbraue ueber der Ueberschrift, wie auf der Website (.eyebrow):
 * klein, im Akzentblau.
 */
function eyebrowRow(text) {
  return `        <tr>
          <td class="euc-pad euc-link" style="padding:36px 40px 10px 40px;font-family:${FONT};font-size:14px;font-weight:600;letter-spacing:-.012em;line-height:1.3;color:${C.link};background-color:${C.surface};">
            ${escapeHtml(text)}
          </td>
        </tr>`;
}

/** Trenner als Tabellenzelle statt <hr>: Outlook zeichnet ein <hr> in eigener Dicke und Farbe. */
const RULE_ROW = `        <tr>
          <td class="euc-pad" style="padding:0 40px;background-color:${C.surface};">
            <div class="euc-rule" style="height:1px;line-height:1px;font-size:0;background-color:${C.line};">&nbsp;</div>
          </td>
        </tr>`;

/** Die Fusszeile der Textfassung, passend zur Fusszeile im HTML. */
function textFooter(t, footerNote) {
  return [
    // Zwei Bindestriche trennen die Fussnote ab. Das ist die alte
    // Signaturmarke aus der Mailwelt und kein Gedankenstrich.
    '--',
    `${BRAND} · ${t.productBy} ${COMPANY} · ${SITE}`,
    t.madeIn,
    ...(footerNote ? ['', footerNote] : [])
  ];
}

/**
 * Baut Betreff, Text- und HTML-Fassung der Bestaetigungsmail.
 * @param {{ lang?: string, confirmUrl: string }} args
 */
export function buildConfirmationMail({ lang, confirmUrl }) {
  const t = copyForLang(lang);
  const url = String(confirmUrl);
  const urlHtml = escapeHtml(url);

  // Die Textfassung ist keine Notloesung, sondern die Fassung, die jedes
  // Programm zeigen kann. Entsprechend vollstaendig ist sie aufgebaut, und sie
  // nennt die Absenderin gleich in der ersten Zeile.
  const text = [
    BRAND,
    '',
    t.heading,
    '',
    t.intro,
    '',
    t.why,
    url,
    '',
    t.validity,
    '',
    t.ignore,
    '',
    t.signoff,
    t.team,
    '',
    ...textFooter(t, t.footerNote)
  ].join('\n');

  const cardRows = `${eyebrowRow(t.eyebrow)}
        <tr>
          <td class="euc-pad euc-ink euc-h1" style="padding:0 40px 18px 40px;font-family:${FONT};font-size:28px;line-height:1.18;letter-spacing:-.035em;font-weight:600;color:${C.ink};background-color:${C.surface};">
            ${headingHtml(t.heading)}
          </td>
        </tr>
        <tr>
          <td class="euc-pad euc-body" style="padding:0 40px;font-family:${FONT};font-size:16px;line-height:1.6;letter-spacing:-.01em;color:${C.body};background-color:${C.surface};">
            <p class="euc-body" style="margin:0 0 16px 0;color:${C.body};background-color:${C.surface};">${escapeHtml(t.intro)}</p>
            <p class="euc-body" style="margin:0 0 26px 0;color:${C.body};background-color:${C.surface};">${escapeHtml(t.why)}</p>
          </td>
        </tr>
        <tr>
          <td class="euc-pad euc-btn-cell" style="padding:0 40px 30px 40px;background-color:${C.surface};">
            <a class="euc-btn" href="${urlHtml}" style="display:inline-block;padding:16px 28px;background-color:${C.deep};color:${C.onDeep};font-family:${FONT};font-size:15px;font-weight:600;letter-spacing:-.015em;line-height:1.2;text-decoration:none;border-radius:${R_BUTTON};">${escapeHtml(t.button)}</a>
          </td>
        </tr>
        <tr>
          <td class="euc-pad euc-soft" style="padding:0 40px 22px 40px;font-family:${FONT};font-size:13px;line-height:1.6;color:${C.bodySoft};background-color:${C.surface};">
            <p class="euc-soft" style="margin:0 0 6px 0;color:${C.bodySoft};background-color:${C.surface};">${escapeHtml(t.fallback)}</p>
            <p class="euc-soft" style="margin:0;word-break:break-all;background-color:${C.surface};"><a class="euc-link" href="${urlHtml}" style="color:${C.link};background-color:${C.surface};text-decoration:underline;">${urlHtml}</a></p>
          </td>
        </tr>
        <tr>
          <td class="euc-pad euc-soft" style="padding:0 40px 26px 40px;font-family:${FONT};font-size:13px;line-height:1.6;color:${C.bodySoft};background-color:${C.surface};">
            <p class="euc-soft" style="margin:0 0 10px 0;color:${C.bodySoft};background-color:${C.surface};">${escapeHtml(t.validity)}</p>
            <p class="euc-soft" style="margin:0;color:${C.bodySoft};background-color:${C.surface};">${escapeHtml(t.ignore)}</p>
          </td>
        </tr>
${RULE_ROW}
        <tr>
          <td class="euc-pad euc-body" style="padding:22px 40px 34px 40px;font-family:${FONT};font-size:15px;line-height:1.6;color:${C.body};background-color:${C.surface};">
            ${escapeHtml(t.signoff)}<br>${escapeHtml(t.team)}
          </td>
        </tr>`;

  const html = mailShell({
    lang,
    title: t.subject,
    preheader: t.preheader,
    cardRows,
    footerNote: t.footerNote
  });

  return { subject: t.subject, text, html };
}

/**
 * Baut die Lead-Mail an das eigene Postfach. Immer deutsch: sie geht an uns,
 * nicht an den Interessenten.
 *
 * Aufbau bewusst als schlichte Liste, denn diese Mail wird ueberflogen und
 * nicht gelesen. Die Reihenfolge folgt dem, was fuer die Nachfass-Entscheidung
 * zaehlt: wer, welche Firma, was will er.
 *
 * @param {{ lead: object, confirmedAt: number }} args
 */
export function buildLeadMail({ lead, confirmedAt }) {
  // Die Werte stammen aus dem Token und wurden schon bei der Annahme
  // bereinigt. Hier laufen sie trotzdem noch einmal durch dieselbe Bereinigung:
  // Links aus der Zeit vor dieser Pruefung gelten 48 Stunden und tragen noch
  // ungepruefte Werte, und was im eigenen Postfach landet, soll sich nie auf
  // eine Pruefung an anderer Stelle verlassen muessen. Entscheidend ist die
  // einzelne Zeile: mit einem Zeilenwechsel im Firmennamen liessen sich in der
  // Textfassung sonst eigene Zeilen wie "E-Mail: ..." vortaeuschen.
  const email = cleanText(lead.email, MAX_EMAIL_LEN);
  const company = cleanText(lead.company, 200);
  const teamSize = cleanText(lead.teamSize, 20);
  const interest = typeof lead.interest === 'string' && Object.hasOwn(INTEREST_LABEL, lead.interest)
    ? INTEREST_LABEL[lead.interest]
    : NO_VALUE;
  // Auswahl aus dem Preisrechner, wenn die Anfrage ueber "Offerte anfragen"
  // kam. offerParts prueft dieselben festen Werte wie die Annahme.
  const offer = offerParts(lead.offer);

  // Als Antwortadresse taugt nur, was sich zweifelsfrei als eine einzelne
  // Adresse lesen laesst. Alles andere bleibt in der Mail sichtbar, wird aber
  // nicht in die Kopfzeile geschrieben.
  const reply = normalizeEmail(lead.email);
  const replyTo = reply ? reply.address : '';

  const rows = [
    ['E-Mail', email || NO_VALUE],
    ['Unternehmen', company || NO_VALUE],
    ['Interesse', interest],
    ['Teamgrösse', teamSize || NO_VALUE],
    ...(offer ? [['Offerte für', offerLabel(offer)]] : []),
    ['Sprache', LANG_LABEL[langCode(lead.lang)]],
    ['Eintrag', formatTs(lead.iat)],
    ['Bestätigt', formatTs(confirmedAt)]
  ];

  const kind = offer ? 'Offertanfrage' : 'Warteliste';
  const heading = `${kind}: bestätigter Eintrag`;
  const subject = `${kind}: bestätigter Eintrag von ${email}`;
  const lede = offer
    ? 'Eine Offerte wurde im Preisrechner angefragt und per Klick im Bestätigungsmail belegt.'
    : 'Ein Eintrag wurde per Klick im Bestätigungsmail belegt.';
  const footerNote = replyTo
    ? 'Antworten auf diese Mail gehen direkt an den Interessenten.'
    : 'Die Adresse liess sich nicht als Antwortadresse setzen. Bitte von Hand übernehmen.';

  const text = [
    BRAND,
    '',
    heading,
    '',
    lede,
    '',
    ...rows.map(([label, value]) => `${label}: ${value}`),
    '',
    '--',
    footerNote
  ].join('\n');

  const cardRows = `${eyebrowRow(offer ? 'Neue Offertanfrage' : 'Neuer Eintrag')}
        <tr>
          <td class="euc-pad euc-ink euc-h1" style="padding:0 40px 12px 40px;font-family:${FONT};font-size:24px;line-height:1.2;letter-spacing:-.03em;font-weight:600;color:${C.ink};background-color:${C.surface};">
            ${headingHtml(heading)}
          </td>
        </tr>
        <tr>
          <td class="euc-pad euc-body" style="padding:0 40px 20px 40px;font-family:${FONT};font-size:15px;line-height:1.55;color:${C.body};background-color:${C.surface};">
            ${escapeHtml(lede)}
          </td>
        </tr>
${RULE_ROW}
        <tr>
          <td class="euc-pad" style="padding:14px 40px 32px 40px;background-color:${C.surface};">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:100%;font-family:${FONT};font-size:14.5px;line-height:1.6;">
${rows.map(([label, value]) => `              <tr>
                <td class="euc-soft" style="padding:6px 16px 6px 0;color:${C.bodySoft};vertical-align:top;white-space:nowrap;background-color:${C.surface};">${escapeHtml(label)}</td>
                <td class="euc-ink" style="padding:6px 0;color:${C.ink};font-weight:500;background-color:${C.surface};word-break:break-word;">${escapeHtml(value)}</td>
              </tr>`).join('\n')}
            </table>
          </td>
        </tr>`;

  const html = mailShell({
    lang: 'de',
    title: subject,
    preheader: `${lede} ${email}`,
    cardRows,
    footerNote
  });

  return { subject, text, html, replyTo };
}

/**
 * Kopfzeilen sind einzeilig. Betreff und Antwortadresse laufen an der letzten
 * Stelle vor dem Versand noch einmal durch diesen Filter, egal woher sie
 * kommen: ein Zeilenwechsel in einer Kopfzeile waere der Anfang einer zweiten.
 */
function oneLine(value) {
  return String(value).replace(/[\r\n\u2028\u2029]+/g, ' ').trim();
}

/**
 * Nimmt Adressen aus einem Text, der ins Log geht. SMTP2GO nennt in seinen
 * Fehlermeldungen gern den Empfaenger; im Log haette er nichts verloren, denn
 * die Warteliste verspricht, dass ein unbestaetigter Eintrag nirgends eine
 * Spur hinterlaesst.
 */
/**
 * Fehler, bei dem offen ist, ob die Mail trotzdem hinausging. Die Aufrufer
 * lesen `outcomeUnknown` und geben dann kein Kontingent zurueck.
 */
function unknownOutcome(message) {
  const err = new Error(message);
  err.outcomeUnknown = true;
  return err;
}

function withoutAddresses(text) {
  // Bewusst grosszuegig: alles, was links und rechts am @ haengt, bis zum
  // naechsten Leerraum oder Trennzeichen. Eine enge Zeichenliste liesse den
  // Anfang einer Adresse stehen, sobald ein Zeichen darin fehlt (das Hochkomma
  // in o'brien@firma.ch, oder dasselbe Zeichen in der JSON-Schreibweise mit
  // Rueckstrich). Lieber ein Wort zu viel geschwaerzt als eine halbe Adresse
  // im Log.
  return String(text).replace(/[^\s"<>()\[\]{},;:@]+@[^\s"'<>()\[\]{},;:@\\]+/g, '[Adresse]');
}

/**
 * Verschickt eine fertige Nachricht ueber die HTTP-Schnittstelle von SMTP2GO.
 * Bewusst HTTP und nicht SMTP: eine Serverless-Function hat keine Zeit fuer
 * einen SMTP-Dialog mit mehreren Runden, und wir sparen uns eine weitere
 * Abhaengigkeit.
 *
 * Wirft bei jedem Fehlschlag. Die Meldung ist fuers Log gedacht und darf nie
 * an den Browser durchgereicht werden; der Aufrufer antwortet generisch.
 * Der API-Schluessel steht nur in der Kopfzeile und taucht in keiner Meldung
 * auf, auch nicht in der Fehlermeldung ueber einen fehlenden Schluessel.
 *
 * @param {{ to: string, subject: string, html: string, text: string,
 *           replyTo?: string, fetchImpl?: typeof fetch,
 *           env?: Record<string,string|undefined> }} args
 */
export async function sendMail({ to, subject, html, text, replyTo, fetchImpl = fetch, env = process.env }) {
  const apiKey = env.SMTP2GO_API_KEY;
  if (!apiKey) throw new Error('SMTP2GO_API_KEY fehlt, bitte als Environment-Variable im Vercel-Projekt setzen.');

  const payload = {
    sender: env.MAIL_FROM || DEFAULT_FROM,
    to: [to],
    subject: oneLine(subject),
    html_body: html,
    text_body: text,
    // Eingebettetes Bild statt Verweis auf den Server. SMTP2GO nimmt es als
    // `inlines` entgegen und macht den Dateinamen zur Content-ID, auf die das
    // HTML mit `cid:` zeigt. Logo und Kreuz zusammen rund 1.8 KB, das faellt
    // neben dem HTML nicht ins Gewicht.
    inlines: [{
      filename: LOGO_FILENAME,
      fileblob: LOGO_BASE64,
      mimetype: LOGO_MIMETYPE
    }, {
      filename: CROSS_FILENAME,
      fileblob: CROSS_BASE64,
      mimetype: CROSS_MIMETYPE
    }]
  };

  // Reply-To setzt SMTP2GO ueber die freien Kopfzeilen. Damit landet eine
  // Antwort auf die Lead-Mail beim Interessenten und nicht beim Absender
  // noreply@, aus dem niemand etwas zurueckbekommt.
  if (replyTo) {
    payload.custom_headers = [{ header: 'Reply-To', value: oneLine(replyTo) }];
  }

  let response;
  try {
    response = await fetchImpl(SMTP2GO_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Smtp2go-Api-Key': apiKey
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS)
    });
  } catch (err) {
    // Keine Antwort ist keine Absage: die Anfrage kann angekommen und die Mail
    // unterwegs sein, obwohl hier die Zeit ablief oder die Verbindung abriss.
    const reason = err ? `${err.name || 'Fehler'}: ${err.message || ''}` : 'unbekannt';
    throw unknownOutcome('SMTP2GO hat nicht geantwortet (' + withoutAddresses(reason).slice(0, 200) + ')');
  }

  if (!response.ok) {
    // Den Text lesen wir nur fuers Log; er landet nie in einer Antwort an den
    // Browser, damit keine Interna nach aussen dringen.
    const detail = await response.text().catch(() => '');
    // Erst schwaerzen, dann kuerzen: ein Schnitt mitten in einer Adresse
    // liesse sonst ihren Anfang stehen.
    throw new Error(`SMTP2GO antwortete mit ${response.status}: ${withoutAddresses(detail.slice(0, 2000)).slice(0, 300)}`);
  }

  // SMTP2GO liefert HTTP 200 auch dann, wenn im Rumpf Fehler stehen.
  // "Abgeschickt" heisst erst, dass succeeded mindestens 1 ist.
  const body = await response.json().catch(() => undefined);
  if (body === undefined) {
    throw unknownOutcome('SMTP2GO antwortete mit 200, aber der Rumpf war nicht lesbar.');
  }
  const succeeded = body && body.data && Number(body.data.succeeded);
  if (!succeeded) {
    throw new Error('SMTP2GO hat die Nachricht nicht angenommen: ' + withoutAddresses(String(JSON.stringify(body)).slice(0, 2000)).slice(0, 300));
  }

  return true;
}

/**
 * Bestaetigungsmail an den Interessenten.
 * @param {{ to: string, lang?: string, confirmUrl: string,
 *           fetchImpl?: typeof fetch, env?: Record<string,string|undefined> }} args
 */
export async function sendConfirmationMail({ to, lang, confirmUrl, fetchImpl = fetch, env = process.env }) {
  const { subject, text, html } = buildConfirmationMail({ lang, confirmUrl });
  return sendMail({ to, subject, html, text, fetchImpl, env });
}

/**
 * Lead-Mail an das eigene Postfach, nach bestaetigtem Klick.
 * @param {{ lead: object, confirmedAt: number,
 *           fetchImpl?: typeof fetch, env?: Record<string,string|undefined> }} args
 */
export async function sendLeadMail({ lead, confirmedAt, fetchImpl = fetch, env = process.env }) {
  const { subject, text, html, replyTo } = buildLeadMail({ lead, confirmedAt });
  return sendMail({
    to: env.LEAD_TO || DEFAULT_LEAD_TO,
    subject,
    html,
    text,
    replyTo,
    fetchImpl,
    env
  });
}

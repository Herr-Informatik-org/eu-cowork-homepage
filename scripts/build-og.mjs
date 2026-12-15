/* =============================================================================
   Erzeugt die Vorschaubilder (Open Graph) fuer die Startseite, eines je Sprache.

   Warum es die gibt: Wer kisuno.ai in WhatsApp, LinkedIn oder Slack teilt,
   sieht zuerst diese Karte, sonst nichts. Sie muss deshalb in drei Sekunden
   sagen, worum es geht, und darf nichts behaupten, was die Website nicht
   belegt.

   Warum je Sprache eine: Bis hierher zeigten alle fuenf Sprachfassungen
   dasselbe deutsche Bild. Wer den franzoesischen Link teilte, bekam eine
   deutsche Karte.

   Wie der Text ins Bild kommt: nicht als <text>. librsvg, das sharp zum
   Rastern benutzt, wertet @font-face nicht aus (getestet, mit woff2 und mit
   ttf, als Datei und als data:-URI) und faellt still auf irgendeine Schrift
   der Maschine zurueck. Stattdessen setzt textPath() unten die Zeilen selbst
   aus Glyphenumrissen, die scripts/og-glyphs.py aus fonts/*.woff2 geschnitten
   hat. Im fertigen SVG steht nur noch <path>: kein Schriftname, keine
   Abhaengigkeit von der Maschine, und die Zeilenbreite ist vor dem Rendern
   bekannt und damit pruefbar (siehe fit() weiter unten).

   Aufruf: node scripts/build-og.mjs
   Erzeugt: og/kisuno-share-<lang>.png und daneben das SVG unter og/src/.
   ============================================================================= */

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = fileURLToPath(new URL('..', import.meta.url));
/* sharp haengt an der Dokumentation (docs-src) und nicht am Wurzelprojekt.
   Die Website selbst soll ohne npm install baubar bleiben; dieses Skript
   laeuft nur, wenn jemand die Bilder neu erzeugt. */
const sharp = require(join(ROOT, 'docs-src/node_modules/sharp/lib/index.js'));

const LANGS = ['de', 'en', 'fr', 'it', 'es'];

/* og/kisuno-og.png ist das generische Vorschaubild der uebrigen Seiten
   (Rechtstexte, /docs usw.). Es ist schlicht die deutsche Karte unter zweitem
   Namen, damit Bild und og:image:alt ueberall zusammenpassen. */
const GENERISCH = 'kisuno-og.png';

/* --------------------------------- Farben ---------------------------------
   Alle Werte stammen aus assets/content.css, damit die Karte dieselbe
   Handschrift traegt wie die Seite, auf die sie zeigt. */
/* Seit 15.12.2026 dunkel wie der Hero der Startseite (Landing.dc.html,
   .k-hero und .k-sky): Nachthimmel #04070F, Licht in Petrol, Blau und
   Flieder aus der App-Palette, die letzte Schlagzeilenzeile im selben
   Verlauf wie .k-hero-h1c. Die Website startet dunkel; die Karte soll
   aussehen wie das, was man nach dem Tippen sieht. */
const C = {
  night:   '#04070F',  /* .k-hero background */
  sky1:    '#050B18',  /* .k-sky Verlauf oben */
  sky2:    '#03060D',  /* .k-sky Verlauf unten */
  ink:     '#F2F6FA',  /* .k-hero-h1 */
  body:    '#C9D5E1',  /* .k-hero-sub, rgb(242 246 250 / .72) auf Nacht */
  soft:    '#9AAEC2',  /* --c-body-soft dunkel */
  petrol:  '#2E6C86',  /* --ambient-1 der App */
  blue:    '#3F7CC9',  /* --ambient-2 / --glow-2 */
  deep:    '#12326B',  /* --ambient-3 */
  lilac:   '#7068B5',  /* .k-sky zweites Licht */
  ice:     '#A5D8E6',  /* --glow-1 */
  mid:     '#6FA8D6',  /* Mitte des Verlaufs von .k-hero-h1c */
  violet:  '#A79ED6'   /* --glow-3 hell */
};

/* --------------------------------- Inhalt ---------------------------------

   Die Schlagzeile steht NICHT hier. Sie wird aus assets/seo-meta-dc.json
   gelesen (Block landing, Schluessel ogTitle) und nur um den Markennamen
   gekuerzt, der oben links schon als Wortmarke steht. Grund: Bis hierher
   trug das Bild "Ihr KI-Kollege. Bleibt in Europa.", waehrend der Titel
   daneben etwas anderes sagte. Zwei Orte fuer denselben Satz driften
   auseinander, sobald einer davon angefasst wird. Ein Ort kann das nicht.
   Wer den Titel aendert, laesst danach node scripts/build-og.mjs laufen,
   und die Karte zieht mit.

   Die beiden Unterzeilen sind der Teil, den ein Laie liest. Sie sagen, was
   das Ding tut: ein Chat fuer die Firma, verbunden mit den eigenen Daten,
   betrieben in der Schweiz. Keine Abkuerzung, kein Fachwort. Belegt durch
   llms.txt ("eine browserbasierte Chat-Plattform, die Sprachmodelle mit den
   Systemen der Firma verbindet") und den Funktionsblock auf der Startseite
   (Websuche, Dateien erzeugen, ERP-Anbindung).

   Die Abzeichenzeile trug bis hierher "MIT-Lizenz", "ISO 27001" und "revDSG".
   Zwei davon stimmten so nicht:
     - ISO 27001 ist die Zertifizierung von Green als Rechenzentrumsbetreiber,
       nicht von Kisuno (sicherheit/index.html:181 und :304). Geblieben
       ist die Aussage, die traegt und stimmt: das Rechenzentrum steht in der
       Schweiz.
     - "MIT-Lizenz" las sich wie "liegt offen da". Das Release-Repository ist
       heute nicht oeffentlich; die Website schreibt seit dieser Woche
       "Quellcode folgt demnächst" (Landing.dc.html, Schluessel selfhost.badge).
   revDSG stimmt und bleibt; dazu die DSGVO, beides vertraglich zugesichert
   (llms.txt, Abschnitt Datenschutz und Compliance). In FR, IT und ES heisst
   das Schweizer Gesetz auf der Website "nLPD", nicht "revDSG"; die Karte
   folgt der jeweiligen Sprachfassung.
   ------------------------------------------------------------------------- */
const CONTENT = {
  de: {
    sub: [
      'Betrieben in der Schweiz, verbunden mit Ihren Daten.',
      'GPT, Claude, GLM, Kimi und DeepSeek über einen Zugang.'
    ],
    badges: ['Rechenzentrum Schweiz', 'Kein Training auf Ihren Daten', 'revDSG & DSGVO']
  },
  en: {
    sub: [
      'Operated in Switzerland, connected to your data.',
      'GPT, Claude, GLM, Kimi and DeepSeek through one access.'
    ],
    badges: ['Swiss data centre', 'No training on your data', 'revDSG & GDPR']
  },
  fr: {
    sub: [
      'Exploitée en Suisse, reliée à vos données.',
      'GPT, Claude, GLM, Kimi et DeepSeek via un seul accès.'
    ],
    badges: ['Centre de données suisse', 'Aucun entraînement sur vos données', 'nLPD & RGPD']
  },
  it: {
    sub: [
      'Gestita in Svizzera, collegata ai vostri dati.',
      'GPT, Claude, GLM, Kimi e DeepSeek con un unico accesso.'
    ],
    badges: ['Data center svizzero', 'Nessun addestramento sui vostri dati', 'nLPD & GDPR']
  },
  es: {
    sub: [
      'Operada en Suiza, conectada a sus datos.',
      'GPT, Claude, GLM, Kimi y DeepSeek con un solo acceso.'
    ],
    badges: ['Centro de datos suizo', 'Sin entrenamiento con sus datos', 'nLPD & RGPD']
  }
};

/* --------------------------------- Raster ---------------------------------
   1200 x 630 ist das Format, das Facebook, LinkedIn, WhatsApp, Slack und X
   gleichermassen erwarten. Der Aufbau ist der des bisherigen Bildes: Marke
   oben links, grosse Schlagzeile, zwei ruhige Unterzeilen, ein kurzer
   Trennstrich, unten die Abzeichenzeile. */
const W = 1200;
const H = 630;
const PAD = 72;              /* linker Rand, wie im bisherigen Bild */
const TEXT_MAX = 900;        /* rechts davon beginnt die Luft fuer den Verlauf */

const BRAND_Y = 92;          /* Grundlinie der Wortmarke */
const H1_SIZE = 70;
const H1_BASE = [198, 272, 346]; /* Grundlinien der drei Schlagzeilenzeilen, wie im Hero */
const SUB_SIZE = 24;
const SUB_BASE = [410, 444];
const RULE_Y = 480;
const BADGE_TOP = 502;
const BADGE_H = 42;
const BADGE_SIZE = 15;
const BADGE_PAD = 19;
const BADGE_GAP = 14;

/* ------------------------- Schlagzeile aus dem Hero -------------------------

   Seit 15.12.2026 traegt die Karte genau die drei Zeilen der Startseite
   (Landing.dc.html, hero2: h1a, h1b, h1c in der Reihenfolge de, en, fr, it,
   es). Die Umbrueche stehen dort schon pro Sprache fest, die Karte uebernimmt
   sie. og:title in assets/seo-meta-dc.json muss "Kisuno: " plus diese drei
   Zeilen sein; main() prueft das und meldet eine Abweichung. */
async function heroLines() {
  const src = await readFile(join(ROOT, 'Landing.dc.html'), 'utf8');
  const found = [...src.matchAll(/h1a:\s*'([^']*)',\s*h1b:\s*'([^']*)',\s*h1c:\s*'([^']*)'/g)];
  if (found.length !== LANGS.length) throw new Error(`hero2 in Landing.dc.html: ${found.length} statt ${LANGS.length} Schlagzeilen gefunden`);
  const out = {};
  LANGS.forEach((lang, i) => { out[lang] = found[i].slice(1, 4); });
  return out;
}

function headline(lines) {
  return { lines, gradient: lines.length - 1 };
}

/* ------------------------------ Schriftsatz ------------------------------ */

const FONTS = {};

async function loadFonts() {
  for (const [key, file] of [
    ['regular', 'og/src/glyphs-inter-400.json'],
    ['semibold', 'og/src/glyphs-inter-600.json'],
    ['mono', 'og/src/glyphs-mono-400.json']
  ]) {
    FONTS[key] = JSON.parse(await readFile(join(ROOT, file), 'utf8'));
  }
}

/* Breite einer Zeile in px, vor dem Rendern. Damit laesst sich pruefen, ob
   eine Uebersetzung ueber den Rand laeuft, statt es hinterher am Bild zu
   merken. */
function measure(text, font, size) {
  const s = size / font.unitsPerEm;
  let units = 0;
  for (let i = 0; i < text.length; i++) {
    const g = font.glyphs[text[i]];
    if (!g) throw new Error(`Zeichen "${text[i]}" (U+${text.codePointAt(i).toString(16).toUpperCase()}) fehlt im Glyphenvorrat. scripts/og-glyphs.py mit erweitertem CHARSET neu laufen lassen.`);
    units += g.a;
    const k = font.kern[text[i] + text[i + 1]];
    if (k) units += k;
  }
  return units * s;
}

/* Setzt eine Zeile als Gruppe von Umrissen. Die Gruppe kippt die Y-Achse
   (scale(s,-s)), weil Schriftkoordinaten nach oben zaehlen und SVG nach
   unten; die einzelnen Glyphen werden darin nur noch verschoben. */
function textPath(text, font, size, x, baseline, fill, opacity) {
  const s = size / font.unitsPerEm;
  let pen = 0;
  const parts = [];
  for (let i = 0; i < text.length; i++) {
    const g = font.glyphs[text[i]];
    if (g.d) parts.push(`<path transform="translate(${round(pen)} 0)" d="${g.d}"/>`);
    pen += g.a;
    const k = font.kern[text[i] + text[i + 1]];
    if (k) pen += k;
  }
  const op = opacity === undefined ? '' : ` opacity="${opacity}"`;
  return `<g transform="translate(${round(x)} ${round(baseline)}) scale(${s.toFixed(6)} ${(-s).toFixed(6)})" fill="${fill}"${op}>${parts.join('')}</g>`;
}

function round(n) {
  return Math.round(n * 100) / 100;
}

/* Passt die Schriftgroesse an, falls eine Uebersetzung laenger geraten ist
   als die deutsche Vorlage. Lieber zwei Punkt kleiner als ein Wort, das aus
   dem Bild laeuft. */
function fit(text, font, size, maxWidth) {
  let s = size;
  while (s > 8 && measure(text, font, s) > maxWidth) s -= 0.5;
  return s;
}

/* ------------------------------- Hintergrund -------------------------------
   Der Nachthimmel des Hero: fast schwarzes Blau, rechts Licht in Petrol, Blau
   und Flieder hinter einem Weichzeichner, darueber ein paar Sterne. Links
   liegt ein Schleier, damit der Text auf ruhigem Grund steht. Die Sterne
   kommen aus einem festen Zufallsgenerator, damit jeder Bau dasselbe Bild
   ergibt. */
function stars() {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const out = [];
  for (let i = 0; i < 90; i++) {
    const x = 560 + rnd() * 640;
    const y = rnd() * H;
    const r = 0.5 + rnd() * rnd() * 1.6;
    const o = 0.18 + rnd() * 0.62;
    out.push(`<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}" fill="#FFFFFF" opacity="${round(o)}"/>`);
  }
  return out.join('');
}

function background() {
  return `
  <defs>
    <filter id="soft" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="80"/>
    </filter>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${C.sky1}"/>
      <stop offset="1" stop-color="${C.sky2}"/>
    </linearGradient>
    <linearGradient id="rule" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.ink}" stop-opacity="0.5"/>
      <stop offset="1" stop-color="${C.ink}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="veil" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.night}" stop-opacity="0.92"/>
      <stop offset="0.42" stop-color="${C.night}" stop-opacity="0.62"/>
      <stop offset="0.75" stop-color="${C.night}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <g filter="url(#soft)">
    <ellipse cx="930" cy="250" rx="380" ry="270" fill="${C.petrol}" opacity="0.72"/>
    <ellipse cx="1110" cy="110" rx="260" ry="180" fill="${C.blue}" opacity="0.42"/>
    <ellipse cx="1030" cy="520" rx="300" ry="190" fill="${C.lilac}" opacity="0.50"/>
    <ellipse cx="720" cy="600" rx="280" ry="160" fill="${C.deep}" opacity="0.60"/>
  </g>
  <g>${stars()}</g>
  <rect width="${W}" height="${H}" fill="url(#veil)"/>`;
}

/* Die Wortmarke: dasselbe Zeichen wie icon.svg und die App (ui/public/
   favicon.svg): eine abgerundete Kachel im Kisuno-Blau mit dem weissen K.
   Der blaue Zusatz "AI" ist mit der Umbenennung entfallen, genau wie in der
   Kopfleiste der Website (assets/i18n.js, BRAND_MAIN ohne Beiwort). */
const K_PATH = 'M50 45A5 5 0 0 1 55 40L79 40A5 5 0 0 1 84 45L84 155A5 5 0 0 1 79 160L55 160A5 5 0 0 1 50 155ZM114.51 41.72A5 5 0 0 1 118.28 40L147.04 40A5 5 0 0 1 150.81 48.28L100.78 105.9A5 5 0 0 1 92 102.62L92 69.47A5 5 0 0 1 93.23 66.19ZM94.7 132.31A5 5 0 0 1 94.7 125.88L108.44 109.49A5 5 0 0 1 116.04 109.42L152.8 151.72A5 5 0 0 1 149.03 160L120.33 160A5 5 0 0 1 116.5 158.22Z';
function brand() {
  const size = 34;
  const y = BRAND_Y - 25;
  const k = size / 193.55;
  const mark = `
  <defs><linearGradient id="kmark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B4480"/><stop offset="1" stop-color="#0A1C36"/></linearGradient></defs>
  <g transform="translate(${PAD} ${y})">
    <rect width="${size}" height="${size}" rx="${round(size * 0.225)}" fill="url(#kmark)" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="1.2"/>
    <g transform="scale(${round(k)}) translate(-5.9 -3.23)">
      <path d="${K_PATH}" fill="#FFFFFF"/>
    </g>
  </g>`;
  const x = PAD + size + 14;
  const name = 'Kisuno';
  const wordmark = textPath(name, FONTS.semibold, 27, x, BRAND_Y, C.ink);
  return mark + wordmark;
}

/* Die letzte Schlagzeilenzeile traegt den Verlauf von .k-hero-h1c
   (Eisblau, Blau, Flieder). Weil die Glyphen einzeln verschoben werden,
   liefe ein Verlauf als Fuellung pro Glyphe neu an; deshalb dienen die
   Umrisse als Maske ueber einer Flaeche mit einem einzigen Verlauf. Eine
   Maske und kein clipPath: librsvg laesst in clipPath keine Gruppen zu und
   verwirft die Zeile dann still (gesehen am 15.12.2026). */
function gradientLine(line, font, size, x, baseline, id) {
  const width = measure(line, font, size);
  const glyphs = textPath(line, font, size, x, baseline, '#FFFFFF');
  return `<defs>
    <mask id="${id}-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">${glyphs}</mask>
    <linearGradient id="${id}-fill" gradientUnits="userSpaceOnUse" x1="${round(x)}" y1="0" x2="${round(x + width)}" y2="0">
      <stop offset="0" stop-color="${C.ice}"/>
      <stop offset="0.55" stop-color="${C.mid}"/>
      <stop offset="1" stop-color="${C.violet}"/>
    </linearGradient>
  </defs>
  <rect x="${round(x - 4)}" y="${round(baseline - size)}" width="${round(width + 8)}" height="${round(size * 1.3)}" fill="url(#${id}-fill)" mask="url(#${id}-mask)"/>`;
}

function badges(list) {
  const font = FONTS.mono;
  const widths = list.map(t => measure(t, font, BADGE_SIZE));
  let x = PAD;
  const out = [];
  for (let i = 0; i < list.length; i++) {
    const w = widths[i] + BADGE_PAD * 2;
    out.push(`<rect x="${round(x)}" y="${BADGE_TOP}" width="${round(w)}" height="${BADGE_H}" rx="${BADGE_H / 2}" fill="#FFFFFF" fill-opacity="0.06" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="1.2"/>`);
    out.push(textPath(list[i], font, BADGE_SIZE, x + BADGE_PAD, BADGE_TOP + 26.5, C.soft));
    x += w + BADGE_GAP;
  }
  return { svg: out.join(''), width: x - BADGE_GAP - PAD };
}

/* --------------------------------- Aufbau --------------------------------- */

function buildSvg(lang, head, report) {
  const c = CONTENT[lang];
  const parts = [background(), brand()];

  /* Alle drei Zeilen in derselben Groesse: die laengste bestimmt sie. */
  const size = Math.min(...head.lines.map(line => fit(line, FONTS.semibold, H1_SIZE, TEXT_MAX - PAD)));
  head.lines.forEach((line, i) => {
    const base = H1_BASE[i];
    if (i === head.gradient) parts.push(gradientLine(line, FONTS.semibold, size, PAD, base, 'h1c'));
    else parts.push(textPath(line, FONTS.semibold, size, PAD, base, C.ink));
    report.push({ what: `h1[${i}]`, size, width: measure(line, FONTS.semibold, size) });
  });

  c.sub.forEach((line, i) => {
    const size = fit(line, FONTS.regular, SUB_SIZE, TEXT_MAX - PAD);
    parts.push(textPath(line, FONTS.regular, size, PAD, SUB_BASE[i], C.body));
    report.push({ what: `sub[${i}]`, size, width: measure(line, FONTS.regular, size) });
  });

  parts.push(`<rect x="${PAD}" y="${RULE_Y}" width="220" height="2" fill="url(#rule)"/>`);

  const b = badges(c.badges);
  parts.push(b.svg);
  report.push({ what: 'badges', size: BADGE_SIZE, width: b.width });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('\n  ')}</svg>`;
}

/* --------------------------------- Rendern --------------------------------- */

/* Der Alternativtext beschreibt, was auf dem Bild steht, und nichts sonst.
   Er wird hier aus denselben Zeilen gebaut, die gerendert werden, damit er
   nicht stehen bleibt, wenn das Bild sich aendert. */
function altText(ogTitle, lang) {
  return [ogTitle.replace(/\.$/, '') + '.', ...CONTENT[lang].sub].join(' ');
}

async function main() {
  await loadFonts();
  await mkdir(join(ROOT, 'og/src'), { recursive: true });

  const metaRaw = await readFile(join(ROOT, 'assets/seo-meta-dc.json'), 'utf8');
  const meta = JSON.parse(metaRaw).landing;
  const alts = {};
  const hero = await heroLines();

  for (const lang of LANGS) {
    const report = [];
    const head = headline(hero[lang]);
    const expected = 'Kisuno: ' + hero[lang].join(' ');
    const ogTitle = meta[lang].ogTitle ?? meta[lang].title;
    if (ogTitle.replace(/^Kisuno\s*:\s*/i, '').toLowerCase() !== hero[lang].join(' ').toLowerCase())
      console.log(`${lang}: og:title weicht vom Hero ab. Erwartet sinngemaess: ${expected}`);
    alts[lang] = altText(meta[lang].ogTitle ?? meta[lang].title, lang);
    const svg = buildSvg(lang, head, report);
    const svgPath = join(ROOT, `og/src/kisuno-share-${lang}.svg`);
    await writeFile(svgPath, svg + '\n', 'utf8');

    /* Volles PNG ohne Palette. Bis zum 15.12.2026 war die helle Karte auf
       256 Farben palettiert (135 statt 272 KB). Die dunkle Karte mit ihren
       weichen Lichtern zeigte palettiert Flecken im Verlauf. Als volles
       RGB-PNG ohne Alphakanal (die Karte ist ganz deckend) wiegt sie rund
       210 KB, unter den etwa 300 KB, die WhatsApp fuer eine verlaessliche
       Vorschau empfohlen werden. */
    const png = await sharp(Buffer.from(svg), { density: 72 })
      .removeAlpha()
      .png({ compressionLevel: 9, adaptiveFiltering: true }) /* ohne effort: das schaltet in sharp die Palette ein */
      .toBuffer();

    const out = join(ROOT, `og/kisuno-share-${lang}.png`);
    await writeFile(out, png);
    if (lang === 'de') await writeFile(join(ROOT, 'og', GENERISCH), png);

    const widest = Math.max(...report.map(r => r.width));
    console.log(
      `${lang}: ${(png.length / 1024).toFixed(0)} KB, breiteste Zeile ${widest.toFixed(0)} px ` +
      `(Grenze ${TEXT_MAX - PAD} px)` +
      report.filter(r => r.what.startsWith('h1') && r.size !== H1_SIZE)
            .map(r => `, ${r.what} verkleinert auf ${r.size} px`).join('')
    );
  }

  /* Der Alternativtext steht im Kopfbereich, nicht im Bild, und wird deshalb
     in assets/seo-meta-dc.json gepflegt (Block landing, Schluessel
     ogImageAlt). Geschrieben wird die Datei hier bewusst nicht: an ihr
     arbeiten auch andere. Stattdessen wird verglichen und gemeldet, was
     abweicht. */
  const stored = JSON.parse(metaRaw).landing;
  let drift = 0;
  console.log('\nog:image:alt, Bild gegen assets/seo-meta-dc.json:');
  for (const lang of LANGS) {
    const ok = stored[lang].ogImageAlt === alts[lang];
    if (!ok) drift++;
    console.log(`  ${lang}: ${ok ? 'stimmt ueberein' : 'WEICHT AB, bitte eintragen:\n       ' + alts[lang]}`);
  }
  if (drift) console.log(`\n${drift} Sprachfassung(en) mit abweichendem og:image:alt.`);
}

main().catch(err => { console.error(err); process.exit(1); });

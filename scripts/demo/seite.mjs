// Erzeugt demo/index.html, die Seite /demo mit der klickbaren Demo in voller
// Groesse und der Liste aller Aufgaben als echtem Text.
//
// Warum ein Generator: Die Liste der Aufgaben (Name, Beschreibung, Marke)
// steht fuer Suchmaschinen und fuer Besucher ohne JavaScript als Text auf der
// Seite. Sie kommt aus denselben Quellen wie die Demo selbst, damit nichts
// doppelt gepflegt wird:
//   scripts/demo/engine.js         Gruppen (AREAS), Stand (ST), Aufgaben (ALL)
//   scripts/demo/i18n/*.json       Namen, Beschreibungen, Bereichsnamen, Marken
//   scripts/demo/seite-texte.json  die uebrigen Texte der Seite, fuenf Sprachen
//   assets/seo-meta-static.json    Titel, Beschreibung und Abstract (Eintrag "demo")
//   governance/index.html          Kopf- und Fussleiste (Vorbildseite)
//
// Aufruf: node scripts/demo/seite.mjs   (danach npm run build:all)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HIER = dirname(fileURLToPath(import.meta.url));
const WURZEL = join(HIER, '..', '..');
const SPRACHEN = ['de', 'en', 'fr', 'it', 'es'];
const ANDERE = SPRACHEN.slice(1);
const PFAD = '/demo';
const ORIGIN = 'https://kisuno.ai';
const STAND = '2026-12-15';
const BOOKING = 'https://bookings.cloud.microsoft/book/EUCoworkAI@herr-informatik.ch/s/iV6m40hkW0inG5cSVxP46Q2?ismsaljsauthenabled';

const befunde = [];
const lies = (rel) => readFileSync(join(WURZEL, rel), 'utf8');
const json = (rel) => JSON.parse(lies(rel));

/* ---------- Aufbau aus engine.js ---------- */
const engine = lies('scripts/demo/engine.js');
function engineWert(name) {
  const m = new RegExp(`var ${name} = (\\[[^;]*\\]|\\{[^;]*\\});`).exec(engine);
  if (!m) throw new Error(`engine.js: ${name} nicht gefunden`);
  return JSON.parse(m[1].replace(/'/g, '"').replace(/([{,]\s*)([a-zA-Z_]\w*)\s*:/g, '$1"$2":'));
}
const ALL = engineWert('ALL');
const AREAS = engineWert('AREAS');
const ST = engineWert('ST');
const flach = AREAS.flat();
for (const id of ALL) if (!flach.includes(id)) befunde.push(`engine.js: Aufgabe ${id} steht in keinem Bereich`);
for (const id of flach) if (!ALL.includes(id)) befunde.push(`engine.js: Bereich nennt unbekannte Aufgabe ${id}`);
for (const [id, s] of Object.entries(ST)) {
  if (!ALL.includes(id)) befunde.push(`engine.js: ST nennt unbekannte Aufgabe ${id}`);
  if (s !== 'n' && s !== 'w') befunde.push(`engine.js: ST.${id} hat unbekannten Stand ${s}`);
}

/* ---------- Texte ---------- */
const demoTexte = Object.fromEntries(SPRACHEN.map((l) => [l, json(`scripts/demo/i18n/${l}.json`)]));
const seite = json('scripts/demo/seite-texte.json');
const seo = json('assets/seo-meta-static.json').demo;
if (!seo || !seo.de) throw new Error('assets/seo-meta-static.json: Eintrag "demo" fehlt');

const deKeys = Object.keys(seite.de);
for (const l of ANDERE) {
  const t = seite[l] || {};
  for (const k of deKeys) if (!(k in t)) befunde.push(`seite-texte.json: ${l}.${k} fehlt`);
  for (const k of Object.keys(t)) if (!(k in seite.de)) befunde.push(`seite-texte.json: ${l}.${k} ist ueberzaehlig`);
}

// Woerterbuch je Sprache: Seitentexte plus die erzeugten Schluessel der Liste.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function woerter(l) {
  const d = demoTexte[l];
  const w = { ...seite[l] };
  AREAS.forEach((_, i) => { w[`list.area${i + 1}`] = esc(d.areas[i]); });
  w['tag.n'] = esc(d.stNew);
  /* Die Marke "In Arbeit" nur, solange eine Aufgabe sie traegt (seit 15.12.2026 keine). */
  if (Object.values(ST).includes('w')) w['tag.w'] = esc(d.stWork);
  for (const id of ALL) {
    const sc = d.sc && d.sc[id];
    if (!sc || !sc.name || !sc.d) { befunde.push(`i18n/${l}.json: sc.${id}.name oder .d fehlt`); continue; }
    w[`task.${id}.name`] = esc(sc.name);
    w[`task.${id}.d`] = esc(sc.d);
  }
  return w;
}
const W = Object.fromEntries(SPRACHEN.map((l) => [l, woerter(l)]));
const de = W.de;

/* ---------- Hausregeln fuer alle sichtbaren Texte ---------- */
function regeln(s, wo) {
  if (/[—–]/.test(s)) befunde.push(`${wo}: Gedankenstrich`);
  if (s.includes('ß')) befunde.push(`${wo}: Eszett`);
  if (/open ?router|ai-?gent|phoeniqs|rechtssicher|wissensdatenbank|ihr haus\b|info@herr-informatik/i.test(s)) befunde.push(`${wo}: gesperrtes Wort`);
}
for (const l of SPRACHEN) {
  for (const [k, v] of Object.entries(W[l])) regeln(v, `${l}.${k}`);
  for (const [k, v] of Object.entries(seo[l] || {})) regeln(v, `seo.${l}.${k}`);
}

/* ---------- Kopf- und Fussleiste aus der Vorbildseite ---------- */
const vorbild = lies('governance/index.html');
const kopf = /<a class="euc-skip"[\s\S]*?<\/header>/.exec(vorbild);
const fuss = /<!-- =+ FOOTER =+ -->\s*<footer[\s\S]*?<\/footer>/.exec(vorbild);
if (!kopf || !fuss) throw new Error('governance/index.html: Kopf- oder Fussleiste nicht gefunden');

/* ---------- Markup ---------- */
const t = (k, tag, attrs = '') => `<${tag}${attrs} data-i18n="${k}">${de[k]}</${tag}>`;

/* Anker der vier Bereiche, sprachunabhaengig. */
const ANKER = ['dokumente', 'zusammenarbeit', 'wissen', 'kontrolle'];
if (ANKER.length !== AREAS.length) throw new Error('seite.mjs: ANKER passt nicht zu AREAS');
const nr = (i) => String(i + 1).padStart(2, '0');
const bereichNav = AREAS.map((_, i) => `      <a href="#${ANKER[i]}"><b>${nr(i)}</b>${t(`list.area${i + 1}`, 'span')}</a>`).join('\n');
const bereiche = AREAS.map((ids, i) => `  <!-- ==================== BEREICH ${i + 1}: ${ANKER[i].toUpperCase()} ==================== -->
  <section class="euc-wrap-wide dm-area" id="${ANKER[i]}" aria-labelledby="${ANKER[i]}-h">
    <div class="dm-area-hd">
      <div>
        <p class="euc-eyebrow">${nr(i)} / ${nr(AREAS.length - 1)}</p>
        ${t(`list.area${i + 1}`, 'h2', ` id="${ANKER[i]}-h"`)}
      </div>
      ${t(`area${i + 1}.p`, 'p')}
    </div>
    <div class="dm-stage">
      <div class="dm-halo" aria-hidden="true"></div>
      <div data-kisuno-demo data-kd-set="${ids.join(',')}"></div>
    </div>
  </section>`).join('\n\n');
const liste = AREAS.map((ids, i) => {
  const zeilen = ids.map((id) => {
    const tag = ST[id] ? `<em class="dm-tag ${ST[id]}" data-i18n="tag.${ST[id]}">${de['tag.' + ST[id]]}</em>` : '';
    return `      <li><a class="dm-row" href="#${ANKER[i]}" data-dm-go="${id}"><b data-i18n="task.${id}.name">${de[`task.${id}.name`]}</b><span data-i18n="task.${id}.d">${de[`task.${id}.d`]}</span>${tag}</a></li>`;
  }).join('\n');
  return `    ${t(`list.area${i + 1}`, 'h3')}\n    <ul class="dm-rows">\n${zeilen}\n    </ul>`;
}).join('\n');

const hreflang = ['<!-- i18n:hreflang:start -->',
  ...SPRACHEN.map((l) => `<link rel="alternate" hreflang="${l}" href="${ORIGIN}${l === 'de' ? '' : '/' + l}${PFAD}">`),
  `<link rel="alternate" hreflang="x-default" href="${ORIGIN}${PFAD}">`,
  '<!-- i18n:hreflang:end -->'].join('\n');

const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const m = seo.de;

const ld = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': `${ORIGIN}${PFAD}#webpage`,
  url: `${ORIGIN}${PFAD}`,
  name: de['hero.h1'],
  inLanguage: 'de-CH',
  isPartOf: { '@id': `${ORIGIN}/#website` },
  about: { '@id': `${ORIGIN}/#software` },
  description: m.description,
  breadcrumb: {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Start', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: de['crumb.current'], item: `${ORIGIN}${PFAD}` }
    ]
  },
  abstract: m.abstract,
  publisher: { '@id': `${ORIGIN}/#organization` },
  dateModified: STAND
};

const STIL = `/* Kopf der Seite: Titel links, Einleitung rechts, damit das Fenster schon im
   ersten Bild steht. Schmal stehen beide untereinander. */
.dm-hero{ display:grid; grid-template-columns:minmax(0,1.1fr) minmax(0,1fr); gap:14px 56px; align-items:end; padding-top:clamp(20px,3vw,36px); padding-bottom:clamp(20px,2.6vw,34px); }
.dm-hero h1{ margin:0; text-wrap:balance; }
.dm-hero .euc-eyebrow{ margin-bottom:12px; }
.dm-hero .euc-lead{ margin:0; max-width:58ch; font-size:clamp(16px,1.25vw,18px); }
@media (max-width:900px){ .dm-hero{ grid-template-columns:1fr; } }
/* Sprungmarken zu den vier Bereichen, unter Titel und Einleitung. */
.dm-areas{ grid-column:1 / -1; display:flex; flex-wrap:wrap; gap:8px; margin-top:clamp(10px,1.6vw,18px); }
.dm-areas a{ display:inline-flex; align-items:center; gap:9px; height:38px; padding:0 16px 0 13px; border-radius:999px; font-size:14px; font-weight:500; text-decoration:none; color:var(--c-ink); background:var(--c-surface); box-shadow:inset 0 0 0 1px var(--c-line); transition:box-shadow 160ms, transform 200ms; }
.dm-areas a:hover{ box-shadow:inset 0 0 0 1px var(--c-muted); }
.dm-areas a:active{ transform:scale(.98); }
.dm-areas b{ font-family:var(--f-mono, ui-monospace, monospace); font-size:11px; font-weight:500; color:var(--c-muted); }
/* Je Bereich ein Fenster in voller Breite, darueber Titel und kurze Erklaerung. */
.dm-area{ position:relative; scroll-margin-top:80px; padding-top:clamp(36px,5vw,72px); }
.dm-area-hd{ display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.25fr); gap:10px 56px; align-items:end; margin-bottom:clamp(18px,2.4vw,28px); }
.dm-area-hd h2{ margin:0; text-wrap:balance; }
.dm-area-hd .euc-eyebrow{ margin-bottom:10px; }
.dm-area-hd > p{ margin:0; max-width:62ch; color:var(--c-body); text-wrap:pretty; }
@media (max-width:900px){ .dm-area-hd{ grid-template-columns:1fr; } }
.dm-stage{ position:relative; }
.dm-stage > [data-kisuno-demo]{ position:relative; z-index:1; min-height:640px; }
.dm-halo{ position:absolute; inset:-6% -4% auto -4%; height:70%; z-index:0; pointer-events:none; opacity:.5; filter:blur(60px);
  background:radial-gradient(40% 55% at 22% 40%, light-dark(#9BD1E1,#2E6C86), transparent 70%), radial-gradient(38% 50% at 80% 30%, light-dark(#8199DA,#3F7CC9), transparent 72%); }
.dm-how{ margin-top:clamp(56px,8vw,104px); margin-bottom:clamp(48px,7vw,88px); }
.dm-how > h2, .dm-list > h2{ margin:0 0 20px; }
.dm-cards{ display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:16px; }
.dm-card{ padding:22px 22px 24px; border-radius:16px; background:var(--c-surface); box-shadow:inset 0 0 0 1px var(--c-line); }
.dm-card h3{ margin:0 0 8px; font-size:17px; }
.dm-card p{ margin:0; color:var(--c-body); font-size:15px; line-height:1.6; }
.dm-list{ margin-bottom:clamp(56px,8vw,104px); }
.dm-list > p{ margin:-8px 0 28px; color:var(--c-body); }
.dm-list h3{ margin:28px 0 8px; font-family:var(--f-mono, ui-monospace, monospace); font-size:12px; font-weight:500; letter-spacing:.12em; text-transform:uppercase; color:var(--c-muted); }
.dm-rows{ list-style:none; margin:0; padding:0; border-top:1px solid var(--c-line); }
.dm-rows li{ border-bottom:1px solid var(--c-line); }
.dm-row{ display:grid; grid-template-columns:minmax(0,260px) minmax(0,1fr) auto; align-items:baseline; gap:6px 24px; padding:14px 8px; text-decoration:none; color:inherit; border-radius:8px; transition:background 160ms; }
.dm-row:hover{ background:light-dark(rgb(11 30 51 / .04), rgb(165 216 230 / .06)); }
.dm-row b{ font-weight:600; color:var(--c-ink); }
.dm-row span{ color:var(--c-body); font-size:15px; line-height:1.55; }
.dm-tag{ font-style:normal; font-size:11px; font-weight:600; padding:2px 8px; border-radius:999px; white-space:nowrap; background:light-dark(#e4f0f6,#15344a); color:light-dark(#2e6c86,#8fcbe0); }
.dm-tag.w{ background:light-dark(#fbf1d9,#3a2f10); color:light-dark(#7a5300,#f0cf6e); }
@media (max-width:820px){ .dm-cards{ grid-template-columns:1fr; } .dm-row{ grid-template-columns:minmax(0,1fr) auto; } .dm-row span{ grid-column:1 / -1; grid-row:2; } }`;

// Klick auf eine Zeile der Liste: Demo ins Bild rollen, danach die Aufgabe
// spielen. Das Demo-Skript laedt mit defer und kann noch fehlen, deshalb
// bis zu fuenf Sekunden lang alle 100 ms erneut versuchen.
const SKRIPT = `(function(){
  function ruhig(){ return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function spiele(host, id){
    var t0 = Date.now();
    (function versuch(){
      if (window.KisunoDemo && window.KisunoDemo.play){ window.KisunoDemo.play(host, id); return; }
      if (Date.now() - t0 < 5000) setTimeout(versuch, 100);
    })();
  }
  function nachDemRollen(fertig){
    var letzte = -1, gleich = 0, t0 = Date.now();
    (function pruefe(){
      var y = window.pageYOffset;
      gleich = Math.abs(y - letzte) < 1 ? gleich + 1 : 0;
      letzte = y;
      if (gleich >= 3 || Date.now() - t0 > 1500){ fertig(); return; }
      setTimeout(pruefe, 50);
    })();
  }
  document.addEventListener('click', function(e){
    var a = e.target.closest ? e.target.closest('a[data-dm-go]') : null;
    if (!a) return;
    var id = a.getAttribute('data-dm-go'), hs = document.querySelectorAll('[data-kisuno-demo]'), host = null;
    for (var i = 0; i < hs.length && !host; i++) if ((',' + (hs[i].getAttribute('data-kd-set') || '') + ',').indexOf(',' + id + ',') >= 0) host = hs[i];
    if (!host) return;
    e.preventDefault();
    /* Titel, Auswahl und Fenster ganz ins Bild; passt das nicht, ab der Auswahl. */
    var y = window.pageYOffset, kopf = 76, frei = window.innerHeight - kopf;
    var hd = (host.closest('.dm-area') || host).querySelector('.dm-area-hd') || host;
    var oben = hd.getBoundingClientRect().top + y, unten = host.getBoundingClientRect().bottom + y;
    var ziel = unten - oben <= frei ? oben - kopf - Math.min(24, (frei - (unten - oben)) / 2) : host.getBoundingClientRect().top + y - kopf - 8;
    var weich = !ruhig();
    window.scrollTo({ top: Math.max(0, ziel), behavior: weich ? 'smooth' : 'auto' });
    if (weich) nachDemRollen(function(){ spiele(host, id); }); else spiele(host, id);
  });
})();`;

// Woerterbuch der Sprachen ausser Deutsch, Schluessel sortiert wie im Vorbild.
const dict = '{\n' + ANDERE.map((l) => {
  const w = W[l];
  const zeilen = Object.keys(w).sort().map((k) => `    ${JSON.stringify(k)}: ${JSON.stringify(w[k])}`);
  return `  ${JSON.stringify(l)}: {\n${zeilen.join(',\n')}\n  }`;
}).join(',\n') + '\n}';

const html = `<!DOCTYPE html>
<html lang="de-CH">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- ERZEUGTE DATEI. Quelle: scripts/demo/seite.mjs (Aufbau), scripts/demo/seite-texte.json
     (Texte), scripts/demo/i18n/*.json und scripts/demo/engine.js (Aufgabenliste).
     Neu bauen: node scripts/demo/seite.mjs, danach npm run build:all. -->

<title data-i18n="meta.title">${esc(m.title)}</title>
<meta name="description" content="${attr(m.description)}">
<link rel="canonical" href="${ORIGIN}${PFAD}">
${hreflang}

<meta property="og:type" content="website">
<meta property="og:site_name" content="Kisuno">
<meta property="og:locale" content="de_CH">
<meta property="og:url" content="${ORIGIN}${PFAD}">
<meta property="og:title" content="${attr(m.ogTitle)}">
<meta property="og:description" content="${attr(m.ogDescription)}">
<meta property="og:image" content="${ORIGIN}/og/kisuno-og.png?v=2">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Kisuno: Ihr KI-Kollege. Bleibt in Europa.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${attr(m.twTitle)}">
<meta name="twitter:description" content="${attr(m.twDescription)}">
<meta name="twitter:image" content="${ORIGIN}/og/kisuno-og.png?v=2">

<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/inter-400-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/inter-500-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/inter-600-latin.woff2" as="font" type="font/woff2" crossorigin>
<script src="/assets/i18n.js"></script>
<link rel="stylesheet" href="/assets/content.css">
<link rel="stylesheet" href="/assets/kisuno-demo.css">
<style>
${STIL}
</style>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=AW-18394206044"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'AW-18394206044');
</script>
<script defer src="/assets/kisuno-demo.js"></script>
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body>

${kopf[0]}

<main class="euc-main" id="inhalt">

  <!-- ==================== BREADCRUMB ==================== -->
  <div class="euc-wrap-wide">
    <nav class="euc-breadcrumb" aria-label="Brotkrumen">
      <ol>
        <li><a href="/" data-i18n="chrome.crumb.home">Start</a></li>
        <li>${t('crumb.current', 'span', ' aria-current="page"')}</li>
      </ol>
    </nav>
  </div>

  <!-- ==================== HERO ==================== -->
  <section class="euc-wrap-wide euc-hero dm-hero">
    <div>
      ${t('hero.eyebrow', 'p', ' class="euc-eyebrow"')}

      ${t('hero.h1', 'h1')}
    </div>

    ${t('hero.lead', 'p', ' class="euc-lead"')}

    <nav class="dm-areas" aria-labelledby="dm-bereiche">
      ${t('areas.label', 'h2', ' id="dm-bereiche" class="euc-vh"')}
${bereichNav}
    </nav>
    <noscript>${t('stage.noscript', 'p')}</noscript>
  </section>

${bereiche}

  <!-- ==================== SO LESEN SIE DIE DEMO ==================== -->
  <section class="euc-wrap-wide dm-how" aria-labelledby="dm-how">
    ${t('how.h2', 'h2', ' id="dm-how"')}
    <div class="dm-cards">
${[1, 2, 3].map((n) => `      <article class="dm-card">
        ${t(`how.c${n}.h3`, 'h3')}
        ${t(`how.c${n}.p`, 'p')}
      </article>`).join('\n')}
    </div>
  </section>

  <!-- ==================== ALLE AUFGABEN ==================== -->
  <section class="euc-wrap-wide dm-list" aria-labelledby="dm-alle">
    ${t('list.h2', 'h2', ' id="dm-alle"')}
    ${t('list.p', 'p')}
${liste}
    <nav class="euc-weiter" aria-label="Weiterführende Seiten">
      <ul>
        <li><a href="/funktionen" data-i18n="list.more">${de['list.more']}</a></li>
      </ul>
    </nav>
  </section>

  <div class="euc-wrap">

    <!-- ==================== CTA-BOX ==================== -->
    <section class="cta-box">
      ${t('cta.h2', 'h2')}
      ${t('cta.p', 'p')}
      <div class="cta-actions">
        <a class="euc-btn-primary" href="/warteliste" data-i18n="cta.btn1">${de['cta.btn1']}</a>
        <a class="euc-btn-secondary" href="${BOOKING}" target="_blank" rel="noopener" data-i18n="cta.btn2">${de['cta.btn2']}</a>
      </div>
    </section>

    <p class="geprueft" data-i18n="meta.checked">${de['meta.checked']}</p>

  </div>
</main>

${fuss[0]}

<!-- ==================== JSON-LD: WebPage + BreadcrumbList ==================== -->
<script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
</script>

<script>
${SKRIPT}
</script>

<script>window.EUC_I18N = ${dict};</script>

</body>
</html>
`;

/* ---------- Abgleich: jeder Schluessel im Markup hat ein Woerterbuch, keiner ist verwaist ---------- */
const imMarkup = new Set([...html.matchAll(/data-i18n="([^"]+)"/g)].map((x) => x[1]).filter((k) => !k.startsWith('chrome.')));
for (const l of ANDERE) {
  for (const k of imMarkup) if (!(k in W[l])) befunde.push(`${l}: Schluessel ${k} fehlt im Woerterbuch`);
  for (const k of Object.keys(W[l])) if (!imMarkup.has(k)) befunde.push(`${l}: Schluessel ${k} ist verwaist`);
}

if (befunde.length) { console.error(befunde.join('\n')); console.error(`Befunde: ${befunde.length}`); process.exit(1); }
mkdirSync(join(WURZEL, 'demo'), { recursive: true });
writeFileSync(join(WURZEL, 'demo', 'index.html'), html);
console.log(`demo/index.html geschrieben: ${html.length} Zeichen, ${ALL.length} Aufgaben in ${AREAS.length} Bereichen, ${imMarkup.size} Schluessel. Befunde: 0`);

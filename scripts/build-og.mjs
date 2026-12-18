/* =============================================================================
   Vorschaubilder (Open Graph) fuer kisuno.ai, eines je Sprache.

   Wer einen Link auf kisuno.ai in WhatsApp, LinkedIn, Teams oder Slack teilt,
   sieht zuerst diese Karte. Sie zeigt deshalb dasselbe wie der Hero der
   Startseite: Nachtberge, Schlagzeile, Satz darunter, Laptop und Handy mit
   der Diagramm-Szene, oben links das Logo, oben rechts "Entwickelt in der
   Schweiz" mit dem Schweizer Kreuz der Website (Variante A2, vom Inhaber am
   18.12.2026 gewaehlt).

   Wie das Bild entsteht: Google Chrome zeichnet eine HTML-Vorlage mit den
   Schriften, Bildern und Farben der Website und nimmt sie mit 1200 x 630 auf.
   Gesteuert wird Chrome ueber das DevTools-Protokoll mit dem WebSocket, den
   Node 22 mitbringt; Puppeteer braucht es nicht.

   Die Texte kommen aus den Startseiten selbst (h1, erster Absatz .intro,
   erster Eintrag der .origin-line). Aendert sich die Schlagzeile, genuegt ein
   neuer Lauf.

   Laptop und Handy sind keine Nachbildung, sondern eine Aufnahme der echten
   Hero-Animation: mit "Bewegung reduzieren" haelt die Seite ihr Standbild
   (still:18000 in a-hero.js), hier ohne Mauszeiger, Lichtsaum und Hintergrund.
   Diese Aufnahme liegt je Sprache unter og/src/produkt-<lang>.webp und wird
   nur mit --aufnahme erneuert.

   Aufruf:
     node scripts/build-og.mjs                 Karten aus og/src neu zeichnen
     node scripts/build-og.mjs --aufnahme      vorher Laptop und Handy neu
                                               aufnehmen (Quelle: kisuno.ai)
       --quelle=http://localhost:3000          ... oder von einem lokalen Server
     node scripts/build-og.mjs --seiten        Vorschau-Angaben in den Seiten
                                               auf die Karten setzen
   Erzeugt: og/kisuno-vorschau-<lang>.jpg (ausgeliefert) und mit --aufnahme
   og/src/produkt-<lang>.webp (Quelle, nicht ausgeliefert).
   Braucht: Google Chrome (sonst CHROME=/pfad/zu/chrome), Node 22, und fuer
   JPEG und WebP sharp aus docs-src/node_modules.
   ============================================================================= */

import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const require = createRequire(import.meta.url);
const sharp = require(join(ROOT, 'docs-src/node_modules/sharp/lib/index.js'));
const LANGS = ['de', 'en', 'fr', 'it', 'es'];
const ORIGIN = 'https://kisuno.ai';
const BILD = l => `${ORIGIN}/og/kisuno-vorschau-${l}.jpg`;
const W = 1200, H = 630;
const args = process.argv.slice(2);
const QUELLE = (args.find(a => a.startsWith('--quelle=')) || '').slice(9) || ORIGIN;
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------------------------------------------------------------- Texte -- */

const seite = l => readFileSync(join(ROOT, l === 'de' ? 'Landing.dc.html' : `${l}/index.html`), 'utf8');
const ohneTags = s => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function texte(l) {
  const s = seite(l);
  const h1 = s.match(/<h1[^>]*data-main-title[^>]*>([\s\S]*?)<\/h1>/);
  const intro = s.match(/<p class="intro">([\s\S]*?)<\/p>/);
  // Der erste Eintrag beginnt mit dem Kreuz (<span class="cross"></span>), danach folgt der Text.
  const herkunft = s.match(/<div class="origin-line"><span><span class="cross"[^>]*><\/span>([^<]+)<\/span>/);
  if (!h1 || !intro || !herkunft) throw new Error(`Hero-Texte in ${l} nicht gefunden`);
  const t = { h1: ohneTags(h1[1]), intro: ohneTags(intro[1]), schweiz: ohneTags(herkunft[1]) };
  for (const [k, v] of Object.entries(t)) if (!v) throw new Error(`${l}: Text ${k} ist leer`);
  t.alt = `${t.h1} ${t.intro} ${t.schweiz}.`;
  return t;
}

/* --------------------------------------------------------------- Chrome -- */

async function chrome() {
  const bin = process.env.CHROME || ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']
    .find(b => { try { return require('node:child_process').execSync(`command -v ${b}`, { stdio: 'pipe' }).length; } catch { return false; } });
  if (!bin) throw new Error('Google Chrome nicht gefunden (CHROME=/pfad setzen)');
  const port = 9400 + Math.floor(Math.random() * 400);
  const dir = mkdtempSync(join(process.env.TMPDIR || tmpdir(), 'kisuno-og-'));
  const proc = spawn(bin, ['--headless=new', '--no-first-run', '--disable-gpu', '--hide-scrollbars',
    `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`,
    // Deutsch als Browsersprache: sonst leitet die Wurzel nach /en um.
    '--lang=de-CH', '--accept-lang=de-CH,de', 'about:blank'], { stdio: 'ignore' });
  let url;
  for (let i = 0; i < 75 && !url; i++) {
    try { url = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page')?.webSocketDebuggerUrl; } catch {}
    if (!url) await sleep(200);
  }
  if (!url) { proc.kill(); throw new Error('Chrome antwortet nicht'); }
  const ws = new WebSocket(url);
  await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = fail; });
  let id = 0; const offen = new Map();
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && offen.has(d.id)) { offen.get(d.id)(d); offen.delete(d.id); } };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; offen.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); })
    .then(d => { if (d.error) throw new Error(`${method}: ${d.error.message}`); return d.result; });
  await send('Page.enable');
  return {
    send,
    async js(expr) { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); return r.result.value; },
    async bild(clip) { return Buffer.from((await send('Page.captureScreenshot', { format: 'png', ...(clip ? { clip: { ...clip, scale: 1 } } : {}), captureBeyondViewport: !!clip })).data, 'base64'); },
    async zu() {
      try { await send('Browser.close'); } catch {}
      // Erst aufraeumen, wenn Chrome wirklich beendet ist; sonst schreibt es noch ins Profil.
      await Promise.race([new Promise(r => proc.once('exit', r)), sleep(5000)]);
      proc.kill();
      try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
    }
  };
}

/* ------------------------------------------- Laptop und Handy aufnehmen -- */

/* Die Klassen gehoeren zur Hero-Animation (assets/hero.css, a-hero.js):
   .pointer-hand und .probe-tip sind Mauszeiger und Wertefahne, .halo der
   Lichtsaum, der ohne Berge dahinter hart abgeschnitten wirkt. */
const FREI = `.pointer-hand,.probe-tip,.assignment-toast{opacity:0!important;visibility:hidden!important}
.frei .paired-art,.frei .peak-haze,.frei header,.frei .peak-head,.frei .origin-line,.frei .halo,.frei [class*=halo]{visibility:hidden!important}
html.frei,.frei body,.frei main,.frei .hero,.frei .hero::before,.frei .hero::after{background:transparent!important;background-image:none!important}`;

async function aufnahme() {
  const c = await chrome();
  try {
    await c.send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1000, deviceScaleFactor: 2, mobile: false });
    await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
    await c.send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
    for (const l of LANGS) {
      await c.send('Page.navigate', { url: `${QUELLE}/${l === 'de' ? '?lang=de' : l}` });
      await sleep(3500);
      const r = await c.js(`(() => { const st = document.createElement('style'); st.textContent = ${JSON.stringify(FREI)};
        document.head.appendChild(st); document.documentElement.classList.add('frei');
        const hero = document.querySelector('[data-film-hero]'); const q = document.querySelector('.product-set').getBoundingClientRect();
        return { still: hero && hero.dataset.playing === 'false', lang: document.documentElement.lang, x: q.x, y: q.y, w: q.width, h: q.height }; })()`);
      if (!r.still) throw new Error(`${l}: die Hero-Animation steht nicht still`);
      if (!r.lang.startsWith(l)) throw new Error(`${l}: Seite meldet Sprache ${r.lang}`);
      await sleep(400);
      const png = await c.bild({ x: r.x - 120, y: r.y - 10, width: r.w + 240, height: r.h + 30 });
      await sharp(png).webp({ quality: 92, alphaQuality: 100, effort: 6 }).toFile(join(ROOT, `og/src/produkt-${l}.webp`));
      console.log(`Aufnahme ${l}: og/src/produkt-${l}.webp`);
    }
  } finally { await c.zu(); }
}

/* --------------------------------------------------------------- Karte -- */

const KREUZ = n => `<span class="cross" style="width:${n}px;height:${n}px;border-radius:${(n * 3.2 / 15).toFixed(1)}px"></span>`;

function vorlage(l, t) {
  const f = p => 'file://' + join(ROOT, p);
  return `<!doctype html><html lang="${l}"><head><meta charset="utf-8"><style>
@font-face{font-family:Geist;src:url(${f('assets/fonts/geist.woff2')}) format("woff2");font-weight:100 900}
*{box-sizing:border-box;margin:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{font-family:Geist,sans-serif;-webkit-font-smoothing:antialiased;color:#f3f6fb;background:#050b18;position:relative}
.bg{position:absolute;inset:0;background:url(${f('assets/pics/nacht.webp')}) center bottom/cover no-repeat}
.veil{position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,8,18,.92) 0%,rgba(4,8,18,.55) 38%,rgba(4,8,18,0) 70%)}
.top{position:absolute;left:0;right:0;top:34px;display:flex;justify-content:space-between;align-items:center;padding:0 44px}
.brand{display:flex;align-items:center;gap:10px;font:650 30px/1 Geist;letter-spacing:-.057em}
.brand img{width:40px;height:40px}
.pill{display:inline-flex;align-items:center;gap:9px;padding:8px 15px 8px 11px;border-radius:999px;font-size:18px;letter-spacing:-.02em;
  background:rgba(10,20,40,.55);border:1px solid rgba(255,255,255,.18);color:#e6edf6;white-space:nowrap}
/* Schweizer Kreuz wie .cross in assets/base.css */
.cross{background:#ef323c;position:relative;display:inline-block;flex:none}
.cross:after,.cross:before{position:absolute;content:"";background:#fff;inset:41% 18%}
.cross:after{transform:rotate(90deg)}
h1{position:absolute;left:0;right:0;top:98px;text-align:center;font-size:74px;font-weight:550;letter-spacing:-.05em;line-height:1.02;white-space:nowrap}
.intro{position:absolute;left:0;right:0;top:188px;text-align:center;font-size:23px;color:#c9d3e5;letter-spacing:-.025em;line-height:1.38;white-space:nowrap}
.prod{position:absolute;left:50%;transform:translateX(-50%);top:240px;width:960px}
</style></head><body><div class="bg"></div><div class="veil"></div>
<div class="top"><div class="brand"><img src="${f('assets/icon.svg')}" alt="">Kisuno</div><span class="pill">${KREUZ(20)}${esc(t.schweiz)}</span></div>
<h1>${esc(t.h1)}</h1><p class="intro">${esc(t.intro)}</p>
<img class="prod" src="${f(`og/src/produkt-${l}.webp`)}" alt="">
</body></html>`;
}

/* Laengere Sprachen bekommen eine kleinere Schrift statt eines Umbruchs:
   die Zeilen sollen auf einer Hoehe liegen wie auf der Startseite. */
const EINPASSEN = `(async () => { await document.fonts.ready;
  await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  const fit = (sel, max) => { const e = document.querySelector(sel); let s = parseFloat(getComputedStyle(e).fontSize);
    const r = document.createRange(); r.selectNodeContents(e);
    while (r.getBoundingClientRect().width > max && s > 10) { s -= 0.5; e.style.fontSize = s + 'px'; } return s; };
  return { h1: fit('h1', 1110), intro: fit('.intro', 1080) }; })()`;

async function karten() {
  const c = await chrome();
  const arbeit = mkdtempSync(join(process.env.TMPDIR || tmpdir(), 'kisuno-karte-'));
  try {
    await c.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
    await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
    for (const l of LANGS) {
      if (!existsSync(join(ROOT, `og/src/produkt-${l}.webp`))) throw new Error(`og/src/produkt-${l}.webp fehlt, zuerst --aufnahme`);
      const t = texte(l);
      // Die Vorlage enthaelt Pfade dieses Rechners und gehoert nicht ins Repository.
      const datei = join(arbeit, `karte-${l}.html`);
      writeFileSync(datei, vorlage(l, t));
      await c.send('Page.navigate', { url: 'file://' + datei });
      await sleep(600);
      const groesse = await c.js(EINPASSEN);
      await sleep(150);
      const ziel = join(ROOT, `og/kisuno-vorschau-${l}.jpg`);
      const info = await sharp(await c.bild()).jpeg({ quality: 86, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile(ziel);
      console.log(`Karte ${l}: og/kisuno-vorschau-${l}.jpg, ${Math.round(info.size / 1024)} KB, Schrift ${groesse.h1}/${groesse.intro} px`);
    }
  } finally { await c.zu(); rmSync(arbeit, { recursive: true, force: true }); }
}

/* ------------------------------------------- Vorschau-Angaben der Seiten -- */

/* Die Karte gilt fuer alle Seiten ausser den Blogartikeln: die haben je ein
   eigenes Bild zum Thema. Ersetzt werden genau die bisherigen allgemeinen
   Bilder: das Journalfoto standort.webp und die alten Karten unter og/,
   dazu die Karte selbst: so bringt ein neuer Lauf auch die Doku nach einem
   Neubau wieder auf die richtige Sprache. */
const ALLGEMEIN = /^https:\/\/kisuno\.ai\/(assets\/journal\/standort\.webp|og\/kisuno-(share-(de|en|fr|it|es)|og)\.png(\?v=\d+)?|og\/kisuno-vorschau-(de|en|fr|it|es)\.jpg)$/;

function kopfSetzen(html, l, t) {
  const ende = html.indexOf('</head>');
  if (ende < 0) return html;
  let kopf = html.slice(0, ende);
  const og = kopf.match(/<meta property="og:image" content="([^"]*)"\s*(\/?)>/);
  if (!og || !ALLGEMEIN.test(og[1])) return html;
  // Die Dokumentation (Astro) schliesst mit "/>", die uebrigen Seiten mit ">".
  const zu = og[2] ? '/>' : '>';
  const zeile = (attr, name, wert) => `<meta ${attr}="${name}" content="${esc(wert)}"${zu}`;
  kopf = kopf.replace(/[ \t]*<meta (?:property|name)="(?:og:image:(?:width|height|type|alt)|twitter:image(?::alt)?)" content="[^"]*"\s*\/?>\r?\n?/g, '');
  kopf = kopf.replace(og[0], [zeile('property', 'og:image', BILD(l)), zeile('property', 'og:image:width', String(W)),
    zeile('property', 'og:image:height', String(H)), zeile('property', 'og:image:type', 'image/jpeg'),
    zeile('property', 'og:image:alt', t.alt)].join('\n'));
  const tw = [zeile('name', 'twitter:image', BILD(l)), zeile('name', 'twitter:image:alt', t.alt)].join('\n');
  const karte = /<meta name="twitter:card" content="[^"]*"\s*\/?>/;
  if (karte.test(kopf)) kopf = kopf.replace(karte, m => m + '\n' + tw);
  else kopf = kopf.replace(/<meta property="og:image:alt" content="[^"]*"\s*\/?>/, m => m + '\n' + zeile('name', 'twitter:card', 'summary_large_image') + '\n' + tw);
  return kopf + html.slice(ende);
}

function seitenSetzen() {
  const T = Object.fromEntries(LANGS.map(l => [l, texte(l)]));
  const cfg = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8'));
  const routes = new Map(cfg.rewrites.map(({ source, destination }) => [source, destination.slice(1)]));
  const pfade = [...readFileSync(join(ROOT, 'sitemap.xml'), 'utf8').matchAll(/<loc>https:\/\/kisuno\.ai(\/[^<]*)<\/loc>/g)].map(m => m[1]);
  const dateien = new Map();
  for (const p of pfade) {
    if (p === '/docs' || p.startsWith('/docs/') || /(^|\/)blog\/[^/]+/.test(p)) continue;
    const l = (p.match(/^\/(en|fr|it|es)(?=\/|$)/) || [, 'de'])[1];
    dateien.set(routes.get(p) || p.slice(1) + '/index.html', l);
  }
  /* Die Dokumentation (eigener Starlight-Bau in docs/) legt die Sprache
     hinter /docs ab: Deutsch auf der Wurzel, die uebrigen unter /docs/<l>. */
  const gehe = d => readdirSync(join(ROOT, d)).flatMap(n => {
    const p = join(d, n); return statSync(join(ROOT, p)).isDirectory() ? gehe(p) : n.endsWith('.html') ? [p] : [];
  });
  for (const f of gehe('docs')) dateien.set(f, (f.match(/^docs\/(en|fr|it|es)\//) || [, 'de'])[1]);
  let n = 0;
  for (const [f, l] of dateien) {
    const alt = readFileSync(join(ROOT, f), 'utf8');
    const neu = kopfSetzen(alt, l, T[l]);
    if (neu !== alt) { writeFileSync(join(ROOT, f), neu); n++; }
  }
  /* Quellen der Uebersetzungen (scripts/build-i18n.mjs), damit ein spaeterer
     Lauf die alten Karten nicht zurueckbringt. */
  for (const f of ['assets/seo-meta-dc.json', 'assets/seo-meta-static.json']) {
    const daten = JSON.parse(readFileSync(join(ROOT, f), 'utf8'));
    let geaendert = false;
    for (const eintrag of Object.values(daten)) {
      for (const [l, m] of Object.entries(eintrag || {})) {
        if (m && typeof m === 'object' && typeof m.ogImage === 'string' && ALLGEMEIN.test(m.ogImage) && T[l]) {
          m.ogImage = BILD(l); m.ogImageAlt = T[l].alt; geaendert = true;
        }
      }
    }
    if (geaendert) writeFileSync(join(ROOT, f), JSON.stringify(daten, null, 2) + '\n');
  }
  console.log(`Vorschau-Angaben gesetzt: ${n} Seiten geaendert (von ${dateien.size} geprueft).`);
}

if (args.includes('--aufnahme')) await aufnahme();
if (args.includes('--seiten')) seitenSetzen();
else await karten();

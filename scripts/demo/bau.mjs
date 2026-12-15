// Baut assets/kisuno-demo.js aus scripts/demo/engine.js und den Texten in
// scripts/demo/i18n/*.json. Prueft dabei, dass jede Sprache dieselbe Form
// hat wie die deutsche Fassung, und die Hausregeln fuer sichtbaren Text.
//
//   node scripts/demo/bau.mjs          bauen
//   node scripts/demo/bau.mjs --pruefe nur pruefen, nichts schreiben
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HIER = dirname(fileURLToPath(import.meta.url));
const WURZEL = join(HIER, '..', '..');
const SPRACHEN = ['de', 'en', 'fr', 'it', 'es'];
const nurPruefen = process.argv.includes('--pruefe');
const befunde = [];

const lies = (l) => JSON.parse(readFileSync(join(HIER, 'i18n', l + '.json'), 'utf8'));
const de = lies('de');
const L = { de };

function form(a, b, pfad, l) {
  if (Array.isArray(a)) {
    if (!Array.isArray(b)) return befunde.push(`${l}: ${pfad} ist keine Liste`);
    if (a.length !== b.length) return befunde.push(`${l}: ${pfad} hat ${b.length} statt ${a.length} Eintraege`);
    a.forEach((x, i) => form(x, b[i], `${pfad}[${i}]`, l));
  } else if (a && typeof a === 'object') {
    if (!b || typeof b !== 'object' || Array.isArray(b)) return befunde.push(`${l}: ${pfad} ist kein Objekt`);
    for (const k of Object.keys(a)) { if (!(k in b)) befunde.push(`${l}: ${pfad}.${k} fehlt`); else form(a[k], b[k], `${pfad}.${k}`, l); }
    for (const k of Object.keys(b)) if (!(k in a)) befunde.push(`${l}: ${pfad}.${k} ist ueberzaehlig`);
  } else {
    if (typeof b !== 'string') return befunde.push(`${l}: ${pfad} ist kein Text`);
    if ((a === '') !== (b === '')) befunde.push(`${l}: ${pfad} leer/nicht leer weicht ab`);
    for (const m of ['{n}', '{x}', '{y}', '[1]', '[2]', '[IBAN_1]']) {
      if (a.split(m).length !== b.split(m).length) befunde.push(`${l}: ${pfad} Marke ${m} weicht ab`);
    }
  }
}
function regeln(o, pfad, l) {
  if (typeof o === 'string') {
    if (/[—–]/.test(o)) befunde.push(`${l}: ${pfad} enthaelt einen Gedankenstrich`);
    if (o.includes('ß')) befunde.push(`${l}: ${pfad} enthaelt ein Eszett`);
    if (/open ?router|ai-?gent|phoeniqs|rechtssicher|wissensdatenbank/i.test(o)) befunde.push(`${l}: ${pfad} enthaelt ein gesperrtes Wort`);
  } else if (Array.isArray(o)) o.forEach((x, i) => regeln(x, `${pfad}[${i}]`, l));
  else if (o && typeof o === 'object') for (const k of Object.keys(o)) regeln(o[k], `${pfad}.${k}`, l);
}

regeln(de, 'de', 'de');
for (const l of SPRACHEN.slice(1)) {
  if (!existsSync(join(HIER, 'i18n', l + '.json'))) { console.log(`Hinweis: ${l}.json fehlt, die Demo zeigt dort Deutsch.`); continue; }
  const t = lies(l);
  form(de, t, l, l); regeln(t, l, l);
  for (const id of Object.keys(t.sc || {})) if ((t.sc[id].chip || '').length > 14) befunde.push(`${l}: sc.${id}.chip ist laenger als 14 Zeichen`);
  L[l] = t;
}

const engine = readFileSync(join(HIER, 'engine.js'), 'utf8');
if (!engine.includes('/*@L@*/{}')) befunde.push('engine.js: Marke /*@L@*/{} fehlt');
const ids = Object.keys(de.sc);
const all = /var ALL = \[([^\]]+)\]/.exec(engine);
if (all) {
  const inEngine = all[1].split(',').map((s) => s.trim().replace(/'/g, ''));
  for (const id of inEngine) if (!ids.includes(id)) befunde.push(`de: Texte fuer Aufgabe ${id} fehlen`);
  for (const id of ids) if (!inEngine.includes(id)) befunde.push(`engine.js: Aufgabe ${id} hat Texte, steht aber nicht in ALL`);
}

if (befunde.length) { console.error(befunde.join('\n')); console.error(`Befunde: ${befunde.length}`); process.exit(1); }
if (nurPruefen) { console.log('Befunde: 0'); process.exit(0); }

const zeilen = Object.keys(L).map((l) => l + ':' + JSON.stringify(L[l])).join(',\n');
const aus = engine.replace('/*@L@*/{}', '{\n' + zeilen + '\n}');
writeFileSync(join(WURZEL, 'assets', 'kisuno-demo.js'), aus);
console.log(`assets/kisuno-demo.js geschrieben: ${aus.length} Zeichen, ${Object.keys(L).length} Sprachen, ${ids.length} Aufgaben. Befunde: 0`);

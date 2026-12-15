// Baut /assets/kisuno-stage.js aus den TypeScript-Quellen der App (ui/src/auth/stage).
import { readFileSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
const SRC = process.argv[2];
const OUT = process.argv[3];
const order = ['land', 'story', 'shapes', 'shaders', 'particleStage'];
let parts = [];
for (const name of order) {
  let ts = readFileSync(`${SRC}/${name}.ts`, 'utf8');
  if (name === 'particleStage') {
    const swap = (a, b) => { if (!ts.includes(a)) throw new Error('nicht gefunden: ' + a.slice(0, 60)); ts = ts.replace(a, b); };
    // Webseite: hoechstens 1.5 Bildpunkte je CSS-Pixel, der Nebel ist weich genug.
    swap('dpr = Math.min(window.devicePixelRatio || 1, 2);', 'dpr = Math.min(window.devicePixelRatio || 1, 1.5);');
    // Kein Wecken der starken Grafikkarte fuer eine Kulisse.
    swap("powerPreference: 'high-performance',", "powerPreference: 'default',");
    // Anhalten, wenn die Buehne nicht zu sehen ist (ausserhalb des Bildes oder Tab im Hintergrund).
    swap('  let alive = true;', '  let alive = true;\n  let paused = false;');
    swap('    if (pending || !alive) {', '    if (pending || !alive || paused) {');
    swap('    destroy() {', `    pause() {
      paused = true;
      cancelAnimationFrame(frameId);
      pending = false;
    },
    resume() {
      if (!paused) {
        return;
      }
      paused = false;
      schedule();
    },
    destroy() {`);
  }
  let js = stripTypeScriptTypes(ts, { mode: 'strip' });
  js = js.replace(/^import[^\n]*\n/gm, '').replace(/^export /gm, '');
  parts.push(`  /* ---- ${name}.ts ---- */\n` + js.split('\n').map((l) => (l ? '  ' + l : l)).join('\n'));
}
const head = `/* =============================================================================
   Die Sternenbuehne der Kisuno-App fuer die Webseite: Galaxie, Berge, Globus
   und das K mit dem goldenen Stern, wie auf der Anmeldung und dem
   Willkommensbildschirm der Telefon-App.

   ERZEUGT aus ui/src/auth/stage/*.ts des Kisuno-Repositorys (Stand
   ${new Date().toISOString().slice(0, 10)}) durch Entfernen der Typen. Nicht von Hand aendern,
   sondern die Quelle in der App pflegen und neu erzeugen. Abweichungen fuer
   die Webseite: hoechstens 1.5 Bildpunkte je CSS-Pixel, keine Anforderung
   der starken Grafikkarte, pause() und resume() fuer eine Buehne ausserhalb
   des Bildes.

   window.KisunoStage.create(canvas, { story: 'full' | 'short', still, onLost })
   liefert setRegion, pulse, attend, warp, pause, resume und destroy.
   ============================================================================= */
(function () {
  'use strict';
`;
const tail = `
  window.KisunoStage = { create: createParticleStage, pictureRegion: pictureRegion, frameCamera: frameCamera };
})();
`;
writeFileSync(OUT, head + parts.join('\n') + tail);
console.log('geschrieben', OUT);

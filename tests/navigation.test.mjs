import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { test } from 'node:test';

const locales = ['de', 'en', 'fr', 'it', 'es'];
for (const locale of locales) {
  test('Header language links and accessible GitHub icon in ' + locale, () => {
    const file = locale === 'de' ? 'Landing.dc.html' : locale + '/index.html';
    const header = readFileSync(file, 'utf8').match(/<header class="topbar">([\s\S]+?)<\/header>/)[1];
    const choices = [...header.matchAll(/<a [^>]*data-language="([^"]+)"[^>]*>/g)];
    assert.deepEqual(choices.map(m => m[1]), locales);
    assert.deepEqual(choices.filter(m => m[0].includes('aria-current')).map(m => m[1]), [locale]);
    const button = header.match(/<button class="git-link"([^>]*)>([\s\S]+?)<\/button>/);
    assert.match(button[1], /aria-label="GitHub/);
    assert.match(button[2], /^<svg[\s\S]*<\/svg>$/);
  });
}

for (const locale of locales) {
  test('Product menu, matching previews and document demos in ' + locale, () => {
    const prefix = locale === 'de' ? '' : locale + '/';
    const home = readFileSync(prefix ? prefix + 'index.html' : 'Landing.dc.html', 'utf8');
    const features = readFileSync(prefix + 'funktionen/index.html', 'utf8');
    for (const page of [home, features]) {
      const menu = page.match(/<details [^>]*data-tab="0"[^>]*>([\s\S]*?)<\/details>/)[1];
      const rows = [...menu.matchAll(/<(?:a|button) [^>]*class="menu-row"[^>]*>/g)].map(m => m[0]);
      assert.equal(rows.length, 3);
      assert.ok(rows[0].includes('href="/' + prefix + 'funktionen"'));
      assert.match(rows[1], /#mobile"/);
      assert.match(rows[2], /data-open="film"/);
      rows.forEach((row, i) => assert.ok(row.includes('data-preview="' + i + '"')));
      const previews = [...menu.matchAll(/<div class="menu-shot[^"]*">[\s\S]*?<img [^>]*src="([^"]+)"/g)];
      assert.deepEqual(previews.map(m => m[1].split('/').pop()), ['menu-aufgaben.webp', 'zug.webp', 'Plan-hoch.webp']);
      assert.doesNotMatch(page, /data-open="tour"|id="tour"|href="#(?:tour|rundgang)"/);
      assert.match(page, /<dialog id="film"/);
    }
    for (const example of ['word', 'excel', 'pdf']) {
      assert.ok(home.includes('href="/' + prefix + 'funktionen?beispiel=' + example + '#demo"'));
      assert.ok(features.includes('data-lb="goto:' + example + '"'));
    }
  });
}

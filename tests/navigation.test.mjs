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

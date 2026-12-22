import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

for (const locale of ['de', 'en', 'fr', 'it', 'es']) {
  test('Workday cards open the corresponding demo in ' + locale, () => {
    const dir = locale === 'de' ? '' : locale + '/';
    const home = readFileSync(dir ? dir + 'index.html' : 'Landing.dc.html', 'utf8');
    const demo = readFileSync(dir + 'funktionen/index.html', 'utf8');
    const section = home.split('id="arbeitstag"')[1].split('</section>')[0];
    const cards = section.split('data-day="').slice(1);
    const start = section.match(/class="textlink day-more" href="([^"]+)"/)?.[1];
    assert.ok(cards.length > 0);
    assert.equal(section.match(/class="textlink day-more"/g)?.length, 1);
    assert.ok(!section.includes('data-clip=') && !section.includes('class="slide-action"'));
    for (const [index, card] of cards.entries()) {
      const key = card.split('"')[0];
      const url = '/' + dir + 'funktionen?beispiel=' + key + '#demo';
      assert.ok(card.includes('id="day-topic-' + key + '" href="' + url + '"'), key);
      assert.ok(demo.includes('data-lb="goto:' + key + '"'), key);
      if (index === 0) assert.equal(start, url);
    }
  });
}

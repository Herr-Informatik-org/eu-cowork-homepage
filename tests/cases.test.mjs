import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
const read = path => readFileSync(path, 'utf8');
const slugs = ['gemeinde', 'spital', 'recycling'];
for (const locale of ['de', 'en', 'fr', 'it', 'es']) {
  const dir = locale === 'de' ? '' : locale + '/';
  const data = JSON.parse(read('scripts/cases/' + locale + '.json'));
  const home = read(dir ? dir + 'index.html' : 'Landing.dc.html');
  const long = read(dir + 'llms-full.txt');
  for (const slug of slugs) {
    test(locale + ' ' + slug + ' report, roles, source data and first-month estimate', () => {
      const c = data[slug], page = read(dir + slug + '/index.html');
      assert.ok(home.includes(c.cardBody) && home.includes('href="/' + dir + slug + '"'));
      assert.ok(page.includes('<h1>' + c.title + '</h1>') && page.includes(c.seo));
      assert.ok(long.includes(c.goal) && long.includes(data.labels.explain));
      assert.ok(page.includes(c.evidence.caption) && page.includes(c.guard));
      assert.ok(page.includes('href="/assets/cases.css"') && page.includes('src="/assets/cases.js"'));
      assert.equal(page.match(/class="access-line/g)?.length, 3);
      assert.equal(page.includes('class="access-line isolated"'), slug === 'recycling');
      const inputs = [...page.matchAll(/<input type="number"[^>]* value="(\d+)"/g)].map(match => Number(match[1]));
      assert.equal(inputs.length, 4);
      const [count, previous, review, setup] = inputs;
      const minutes = count * (previous - review) - setup * 60;
      const expected = Math.floor(minutes/60) + ' h' + (minutes%60 ? ' ' + minutes%60 + ' ' + data.labels.unit : '');
      assert.ok(page.includes('>' + expected + '</output>'));
      assert.ok(long.includes(data.labels.net + ' ' + expected));
      assert.equal(page.match(/<label><input type="checkbox">/g)?.length, 3);
      assert.doesNotMatch(page, /(?:Fiktives Beispiel|Fictional example|Exemple fictif|Esempio fittizio|Ejemplo ficticio)/i);
    });
  }
  test(locale + ' replacement images and captions', () => {
    const blog = read(dir + 'blog/index.html');
    for (const image of ['hobel','geruest','fertigung','rechtsbibliothek','apothekenschrank','untersuchung']) {
      assert.ok(blog.includes('assets/journal/' + image + '-sm.webp'));
    }
    assert.ok(home.includes('assets/pics/zug.webp') && home.includes('assets/pics/spitalflur.webp'));
    assert.doesNotMatch(read((dir ? dir+'wartung' : 'maintenance')+'/index.html'), /scene-character|kisuke-cutout|urahara-workshop/);
    assert.doesNotMatch(long, /Fiktives Beispiel|Fictional example|Exemple fictif|Esempio fittizio|Ejemplo ficticio/i);
  });
}

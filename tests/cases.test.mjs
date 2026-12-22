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
      const report = page.split('<article class="wrap case-page">')[1].split('</article>')[0];
      assert.ok(long.includes(c.title) && long.includes(c.cardTitle) && long.includes(data.labels.explain));
      assert.ok(page.includes('<title>' + c.seo + ' | Kisuno</title>') && page.includes('href="/assets/cases.css"'));
      for (const text of [c.summary,...c.why,c.context,c.ask,c.result,c.setup.title,...c.setup.sections.flat(),c.evidence.caption,...c.guard.flatMap(t=>t.split('\n\n')),...c.outcomes,c.follow,data.labels.month]) {
        assert.ok(report.includes(text) && long.includes(text), text);
      }
      for (const title of [c.title,c.workflow,c.setup.title,...c.setup.sections.map(([heading])=>heading),c.rights,c.decision,c.detail,c.workload,c.cardTitle]) {
        assert.doesNotMatch(title, /[?¿]|CHF/);
      }
      assert.doesNotMatch(report, /report-industry|<input|<output|data-estimate/);
      assert.doesNotMatch(page, /assets\/cases\.js/);
      assert.ok(report.indexOf('id="ablauf"') < report.indexOf('<aside class="report-facts"'));
      const setupSection = report.split('id="einrichtung"')[1].split('</section>')[0];
      assert.ok(setupSection.includes('<h2 id="datenquellen">' + c.setup.title + '</h2>'));
      assert.equal(setupSection.match(/<h3>/g)?.length, c.setup.sections.length);
      const terms = {
        recycling: ['SharePoint', 'Microsoft Graph', '15', 'Abacus', 'bexio', 'PDF'],
        spital: ['DFS', 'E-24'],
        gemeinde: ['DFS', 'W-18', 'SharePoint']
      };
      for (const term of terms[slug]) assert.ok(setupSection.includes(term), term);
      if (slug === 'recycling') assert.ok(report.includes('RAG'));
      if (slug === 'spital') {
        assert.doesNotMatch(report, /Aargau|Argovie|Argovia/);
        const file = c.evidence.caption.split(' · ')[0];
        assert.ok(file.endsWith('.xlsx') && c.result.includes(file) && setupSection.includes(file));
        assert.doesNotMatch(c.ask, /12|xlsx/);
        assert.ok(c.result.includes('12'));
      }
      const map = report.split('<figure class="access-map"')[1].split('</figure>')[0];
      assert.equal(map.match(/class="access-line/g)?.length, 3);
      assert.ok(map.includes('<figcaption class="access-more"><a class="textlink" href="/' + dir + 'betrieb">' + data.labels.more));
      assert.equal(report.split('href="/' + dir + 'betrieb"').length, 2);
      assert.equal(report.includes('class="access-line isolated"'), slug === 'recycling');
      const [scene, count, previous, review, setup] = {
        gemeinde:['report-plans',36,18,7,2],
        spital:['report-calendar',24,45,20,3],
        recycling:['report-table',480,6,2,6]
      }[slug];
      assert.ok(report.includes('class="' + scene + '"'));
      const outcomes = report.split('class="case-distribution">')[1].split('</dl>')[0];
      const numbers = [...outcomes.matchAll(/<dd>(\d+)<\/dd>/g)].map(m=>Number(m[1]));
      assert.equal(numbers.length, 3);
      assert.equal(numbers.reduce((a,b)=>a+b), count);
      const minutes = count * (previous - review) - setup * 60;
      const expected = Math.floor(minutes/60) + ' h' + (minutes%60 ? ' ' + minutes%60 + ' ' + data.labels.unit : '');
      assert.ok(report.includes('<dt>' + data.labels.net + '</dt><dd>' + expected + '</dd>'));
      assert.ok(long.includes(data.labels.net + ' ' + expected));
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

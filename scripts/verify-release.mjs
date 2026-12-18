// The marketing site is committed as static files. Check the actual HTML that
// Vercel will serve, including localized index files and the German rewrites.
// Only --sync-tags edits the source pages. --build prepares the public files.
import { cpSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const read = file => readFileSync(file, 'utf8');
const cfg = JSON.parse(read('vercel.json'));
const routes = new Map(cfg.rewrites.map(({source,destination}) => [source, destination.slice(1)]));
const paths = new Set([...read('sitemap.xml').matchAll(/<loc>https:\/\/kisuno\.ai(\/[^<]*)<\/loc>/g)].map(m => m[1]));
const sync = process.argv.includes('--sync-tags');
const saved = [];
const files = new Set(routes.values());
const measurement = 'AW-18394206044';
const google = 'https://www.googletagmanager.com/gtag/js?id=' + measurement;
const insights = '/_vercel/insights/script.js';
const tags = `<!-- Google Ads -->
<script async src="${google}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '${measurement}');
</script>
<!-- Vercel Web Analytics -->
<script defer src="${insights}"></script>`;

const prefixes = ['', '/en', '/fr', '/it', '/es'];
const core = ['', '/preise', '/betrieb', '/funktionen', '/blog', '/handbuch', '/konnektoren', '/warteliste'];
for (const prefix of prefixes) {
  for (const slug of core) {
    const route = (prefix + slug) || '/';
    assert(paths.has(route), 'Missing Kisuno page in sitemap: ' + route);
  }
}

let count = 0;
for (const route of paths) {
  // The separate reference manual has its own build and sitemap.
  if (route === '/docs' || route.startsWith('/docs/')) continue;
  const file = routes.get(route) || route.slice(1) + '/index.html';
  files.add(file);
  const original = read(file);
  const local = route.replace(/^\/(en|fr|it|es)(?=\/|$)/, '') || '/';
  const legacy = /^\/(warteliste|impressum|datenschutz|agb|avv|subprozessoren|sicherheit|governance|vision)$/.test(local);
  if (!legacy) {
    const page = local.slice(1) || 'index';
    assert(original.includes('data-page="' + page + '"') && original.includes('k-language.js'), 'Outdated page: ' + file);
    assert(original.includes('rel="canonical" href="https://kisuno.ai' + route + '"'), 'Wrong canonical: ' + file);
    assert(!original.includes('content="noindex'), 'Private preview: ' + file);
    for (const prefix of prefixes) {
      const alternate = prefix + (local === '/' ? '' : local) || '/';
      assert(paths.has(alternate), 'Missing language version: ' + alternate);
    }
  }
  let html = original;
  if (sync && !legacy && !html.includes('googletagmanager.com/gtag/js') && !html.includes(insights)) {
    html = html.replace('</head>', () => tags + '\n</head>');
    saved.push([file,html]);
  }
  const head = html.split('</head>')[0];
  for (const part of [google, "gtag('config', '" + measurement + "')", insights]) {
    assert(head.includes(part) && html.split(part).length === 2, 'Missing or duplicate tag on ' + route + ' (' + part + ')');
  }
  count++;
}
for (const [file,html] of saved) writeFileSync(file,html);
console.log('Kisuno release verified across five languages. Google Ads and Vercel Web Analytics on ' + count + ' pages. Updated ' + saved.length + '.');

// Only public resources go into Vercel's static output. The API functions are
// deployed separately from api/ by Vercel.
if (process.argv.includes('--build')) {
  for (const dir of ['assets','docs','fonts','og','vendor']) files.add(dir);
  for (const prefix of prefixes) {
    const base = prefix ? prefix.slice(1) + '/' : '';
    files.add(base + 'llms.txt');
    files.add(base + 'llms-full.txt');
    if (prefix) files.add(base + 'wartung/index.html');
  }
  for (const file of ['404.html','.well-known/security.txt','robots.txt','sitemap.xml','support.js']) files.add(file);
  for (const file of readdirSync('.')) {
    if (/^(?:[a-f0-9]{32}\.txt|[\w.-]+\.(ico|svg|png|jpg|webp))$/.test(file)) files.add(file);
  }
  for (const file of files) {
    assert(!file.startsWith('/') && !file.split('/').includes('..'));
    cpSync(file, 'public/' + file, {
      recursive: true,
      filter: source => source !== 'og/src' && !source.endsWith('/.DS_Store')
    });
  }
}

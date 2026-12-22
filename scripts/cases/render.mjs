// Regenerate the reports, related navigation and transcripts from the five editorial files.
// The existing page shells retain the shared header, metadata, related article and footer.
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const read = path => readFileSync(path,'utf8');
const save = (path,text) => { if (read(path) !== text) writeFileSync(path,text) };
const esc = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const defaults = {
  gemeinde: [36,18,7,2],
  spital: [24,45,20,3],
  recycling: [480,6,2,6]
};
const references = {
  gemeinde: ['BFU', 'https://www.bfu.ch/de/services/rechtsfragen/schulweg-verantwortung'],
  spital: ['Kantonsspital Baden', 'https://www.kantonsspitalbaden.ch/willkommen'],
  recycling: ['Lindau Recycling', 'https://lindau-recycling.ch/wp-content/uploads/2025/01/Preisliste-Entsorgung-und-Welaki-Mulden_2025.pdf']
};
const slugs=Object.keys(defaults);
const languages=['de','en','fr','it','es'];
const texts=languages.map(lang=>JSON.parse(read('scripts/cases/'+lang+'.json')));
const shape=v=>typeof v!=='object'?typeof v:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,shape(x)]));
for (const t of texts) assert.deepEqual(shape(t),shape(texts[0]),'Incomplete translation');
const svg=(content,view='0 0 24 24')=>`<svg viewBox="${view}" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${content}</svg>`;
const copy=svg('<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h.5"/>');
const down=svg('<path d="M12 4v16m-7-7 7 7 7-7"/>');
const arrow=svg('<path d="M4 12h16m-7-7 7 7-7 7"/>');
const dotted=svg('<path stroke-dasharray="3 5" d="M5 10h53"/><circle cx="3" cy="10" r="2"/><path d="m54 5 5 5-5 5"/>','0 0 61 20');
const flagCH='<rect x="2" y="2" width="20" height="20" rx="5" fill="#e52b3b"/><path stroke="white" stroke-width="4" d="M12 5.5v13m-6.5-6.5h13"/>';
const flagEU='<rect width="24" height="20" y="2" rx="4" fill="#154294"/>'+Array.from({length:12},(_,i)=>`<circle cx="12" cy="5" r="1.12" fill="#ffdf43" transform="rotate(${30*i} 12 12)"/>`).join('');
const factIcons=[
 '<circle cx="10" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M16 5a3 3 0 0 1 0 6m2 3q4 1 4 6"/>',
 '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.3M7 17.5h.3"/>',
 '<path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
 '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>'
];
function routes(c,l,slug) {
  return `<figure class="access-map" aria-label="${l.flow}">
    <div class="access-key" aria-hidden="true"><span>${l.role}</span><span>${l.model}</span><span>${l.scope}</span></div>
    ${c.access.map(([role,region,sources],i)=>{
      const eu=slug==='recycling'&&i===2;
      return `<div class="access-line${eu?' isolated':''}">
        <b><span class="sr">${l.role} </span>${role}</b>${dotted}
        <span class="access-zone"><span class="sr">${l.model} </span><svg viewBox="0 0 24 24" aria-hidden="true">${eu?flagEU:flagCH}</svg>${region}</span>${dotted}
        <span class="access-data"><span class="sr">${l.scope} </span>${sources}</span>
      </div>`;
    }).join('\n')}
  </figure>`;
}
function estimate(slug,c,l){
  const [count,before,after,setup]=defaults[slug];
  const original = count * before, revised = count * after + setup * 60;
  const minutes=original-revised;
  const duration = value => Math.floor(value / 60) + ' h' + (value % 60 ? ' ' + value % 60 + ' ' + l.unit : '');
  const comparison = (label,value) => `<div><span>${label}</span><b>${duration(value)}</b><i style="width:${100*value/Math.max(original,revised)}%"></i></div>`;
  const labels=[c.volume,l.time,l.after,l.setup],units=['',l.unit,l.unit,'h'];
  return `<div class="month-estimate" data-estimate data-minute="${l.unit}">
    <button type="button" data-reset hidden>${l.reset}</button>
    <div class="estimate-fields">${defaults[slug].map((value,i)=>`
      <label>${labels[i]}<span><input type="number" inputmode="numeric" id="amount-${i}" value="${value}" min="0" max="${i===0?999999:9999}" required>${units[i]}</span></label>`).join('')}
    </div>
    <div class="estimate-chart">${comparison(l.now,original)}${comparison(l.pilot,revised)}</div>
    <div class="estimate-result"><span>${l.net}</span><output aria-live="polite" for="amount-0 amount-1 amount-2 amount-3">${duration(minutes)}</output></div>
    <p>${l.explain}</p>
  </div>`;
}
function evidence({columns,rows,caption},label){
  return `<details class="report-excerpt">
    <summary>${label}</summary>
    <table><caption>${caption}</caption>
     <thead><tr>${columns.map(name=>`<th scope="col">${name}</th>`).join('')}</tr></thead>
     <tbody>${rows.map(([key,value,detail])=>`<tr><th scope="row">${key}</th><td>${value}</td><td>${detail}</td></tr>`).join('')}</tbody>
    </table>
   </details>`;
}
function report(c,l,slug,prefix,photo){
 const [source,url]=references[slug];
 const heading=(id,group,title)=>`<div class="report-heading"><span>${group}</span><h2 id="${id}">${title}</h2></div>`;
 return `<header class="report-intro">
  <div><span class="report-industry">${c.industry}</span><h1>${c.title}</h1><p>${c.summary}</p>
   <a class="textlink" href="#ablauf">${l.read} ${down}</a>
  </div>
  <figure>${photo}</figure>
 </header>
 <aside class="report-facts" aria-label="${l.overview}">
  <h2>${l.overview}</h2>
  <dl>${['people','hosting','models','data'].map((key,i)=>`<div><dt>${svg(factIcons[i])}${l[key]}</dt><dd>${c[i?key:'size']}</dd></div>`).join('\n')}</dl>
 </aside>
 <section class="report-section" aria-labelledby="entscheidung">
  ${heading('entscheidung',l.motivation,c.decision)}
  <div>${c.why.map(t=>`<p>${t}</p>`).join('')}</div>
 </section>
 <section class="report-section" aria-labelledby="ablauf">
  ${heading('ablauf',l.process,c.question)}
  <div>
   <ol class="report-steps">${c.steps.map(([ref,title,body])=>`<li><small>${ref}</small><h3>${title}</h3><p>${body}</p></li>`).join('\n')}</ol>
   <div class="report-chat">
    <div><strong>${l.prompt}</strong><button type="button" data-copy="${esc(c.ask)}">${copy}<span>${l.copy}</span></button></div>
    <blockquote>${c.ask}</blockquote>
    <strong><img src="/assets/icon.svg" alt="" width="22" height="22">${l.answer}</strong>
    <p>${c.result}</p>
    ${evidence(c.evidence,l.source)}
   </div>
  </div>
 </section>
 <section class="report-section" aria-labelledby="zugriffe">
  <div>${heading('zugriffe',l.roles,c.rights)}<a class="textlink" href="${prefix}/betrieb">${l.more} ${arrow}</a></div>
  <div>${routes(c,l,slug)}<p>${c.guard}</p></div>
 </section>
 <section class="report-section" aria-labelledby="monat">
  ${heading('monat',l.month,l.calculation)}
  <div>
    ${estimate(slug,c,l)}
    <div class="report-goal"><h3>${l.goal}</h3><p>${c.goal}</p></div>
    <div class="case-list">
     <p class="list-amount"><span>${l.check}</span><output></output></p>
     <div class="case-progress"><i></i></div>
     ${c.checks.map(t=>`<label><input type="checkbox"><span>${t}</span></label>`).join('\n')}
     <div class="case-bottom"><button type="button" data-start-again>${l.reset}</button></div>
    </div>
    <p>${c.follow}</p>
    <p class="report-ref">${l.sources} · <a href="${url}">${source} ↗</a></p>
  </div>
 </section>
 `;
}
function transcript(html){
 return html.replace(/<(button|svg|nav)\b[^>]*>[^]*?<\/\1>/g,' ')
  .replace(/<input [^>]*value="(\d+)"[^>]*>/g,' $1 ').replace(/<\/(?:p|li|h[123]|dd|div|label|blockquote|section|aside|tr|caption|summary)>/g,'\n')
  .replace(/<[^>]*>/g,' ').split('\n').map(s=>s.trim().replace(/\s+/g,' ')).filter(Boolean).join('\n');
}
const rewrites=new Map(JSON.parse(read('vercel.json')).rewrites.map(x=>[x.source,x.destination.slice(1)]));
const paths=[...read('sitemap.xml').matchAll(/<loc>https:\/\/kisuno.ai(\/[^<]*)<\/loc>/g)].map(m=>m[1]);
for (const route of paths){
 if(route.startsWith('/docs'))continue;
 const code=route.match(/^\/(en|fr|it|es)(?:\/|$)/)?.[1]||'de';
 const prefix=code==='de'?'':'/'+code,lang=prefix?code+'/':'',t=texts[languages.indexOf(code)];
 const file=rewrites.get(route)||route.slice(1)+'/index.html';
 let html=read(file);
 if(!html.includes('<header class="topbar">'))continue;
 for(const slug of slugs) {
  const c=t[slug];
  const pattern=new RegExp('(<a href="'+prefix+'/'+slug+'" class="menu-row"[^>]*>.*?<small>)[^<]*(</small>)');
  assert(pattern.test(html),file+' '+slug);
  html=html.replace(pattern,(_,a,b)=>a+c.menu+b);
  if(route===(prefix||'/')){
    const card=new RegExp('(data-example="'+slug+'"[^]*?<div class="case-story"><span>[^<]*</span><h3>)[^<]*(</h3><p>)[^<]*</p>');
    assert(card.test(html));
    html=html.replace(card,(_,a,b)=>a+c.cardTitle+b+c.cardBody+'</p>');
  }
  if (route===prefix+'/app' && slug==='recycling') {
    html=html.replace(/(<a href="[^"]*\/recycling" class="textlink">)[^<]+/,(_,tag)=>tag+t.labels.recyclingLink+' ');
  }
  if(route!==prefix+'/'+slug)continue;
  const current=html.split('<article class="wrap case-page">')[1].split('<a class="j-suggestion"')[0];
  const photo=current.match(/<figure>(<img [^>]+>)/)[1];
  const body=report(c,t.labels,slug,prefix,photo);
  html=html.replace(current,'\n '+body);
  if(!html.includes('assets/cases.css'))html=html.replace('</head>',`<link rel="stylesheet" href="/assets/cases.css">\n<script defer src="/assets/cases.js"></script>\n</head>`);
  html=html.replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*"/g,(_,a)=>a+esc(c.cardBody)+'"');
 }
 save(file,html);
}
for(const [i,code] of languages.entries()){
 const t=texts[i],lang=code==='de'?'':code+'/',prefix=lang?'/'+code:'';
 const file=lang+'llms-full.txt';
 const blocks=read(file).split(/(?=^## )/m).map(block=>{
  const path=block.split('\n')[1]?.trim();
  const slug=slugs.find(k=>path==='https://kisuno.ai'+prefix+'/'+k);
  if(path==='https://kisuno.ai'+prefix+'/app'){
    return block.replace(/^(Beispiel im Detail|See the full example|Voir l’exemple en détail|Scopri l’esempio|Ver el ejemplo completo)$/m,t.labels.recyclingLink);
  }
  if(!slug)return block;
  const content=read(lang+slug+'/index.html').split('<article class="wrap case-page">')[1].split('<a class="j-suggestion"')[0];
  return '## '+t[slug].seo+' | Kisuno\n'+path+'\n\n'+transcript(content)+'\n\n';
 });
 save(file,blocks.join(''));
}

// Run with npm run search:sync after editing copy. Operates on the checked-in
// HTML source of the live website. No network or third-party API is used.
import { readFileSync,writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { languages,copy,meta,titles } from './search-copy.mjs';
const read=f=>readFileSync(f,'utf8');
const origin='https://kisuno.ai';
const conf=JSON.parse(read('vercel.json'));
const files=new Map(conf.rewrites.map(r=>[r.source,r.destination.slice(1)]));
const today=new Date().toISOString().slice(0,10);
const names={de:'de-CH',en:'en-GB',fr:'fr-FR',it:'it-IT',es:'es-ES'};
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const markup=o=>JSON.stringify(o).replaceAll('<','\\u003c');
const pages=new Map(),changes=new Map();
const provider1='https://www.swisscom.ch/de/business/kmu/it-cloud/new-way-of-working/swiss-ai-assistant.html';
const provider2='https://www.sunrise.ch/business/de/ki-loesungen-fuer-unternehmen/ki-assistent';
const arrow='<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 13 13 3M4 3h9v9"/></svg>';
const ref=(kind)=>({'@id':origin+'/#'+kind});
const org={...ref('organization'),'@type':'Organization',name:'Kisuno',url:origin+'/',logo:origin+'/apple-touch-icon.png',parentOrganization:{'@type':'Organization',name:'Herr Informatik GmbH',url:'https://www.herr-informatik.ch/'}};
const website={...ref('website'),'@type':'WebSite',name:'Kisuno',url:origin+'/',publisher:ref('organization'),inLanguage:Object.values(names)};
const languagesOf=(route)=>languages.find(l=>route==='/'+l||route.startsWith('/'+l+'/'))||'de';
const fileOf=route=>files.get(route)||route.slice(1)+'/index.html';
const link=(path,label)=>'<a href="'+path+'">'+esc(label)+'</a>';

function comparison(c,prefix){
 const row=(title,body)=>'<div><dt>'+title+'</dt><dd><p>'+esc(body)+'</p></dd></div>';
 const source=(href,label)=>'<a href="'+href+'" rel="external">'+label+arrow+'</a>';
 return '<section id="vergleich" class="host-compare" aria-labelledby="compare-heading"><h2 id="compare-heading">'+esc(c.title)+'</h2><p>'+esc(c.intro)+'</p><dl>'
  +row(link(prefix+'/funktionen?beispiel=aufgaben#demo','Kisuno'),c.kisuno)
  +row(source(provider1,'Swisscom Swiss AI Assistant'),c.swisscom)
  +row(source(provider2,'Sunrise Business AI Assistant'),c.sunrise)
  +'</dl><aside><h3>'+esc(c.trial)+'</h3><p>'+esc(c.example)+'</p><a class="textlink" href="'+prefix+'/wissen">'+esc(c.link)+arrow+'</a></aside><p class="host-source">'+esc(c.note)+'</p></section>';
}
function home(html,c,prefix){
 html=html.replace(/(<div class="peak-head">[\s\S]*?<p class="intro">).*?(<\/p>)/,(_,a,b)=>a+esc(c.hero)+b);
 html=html.replace(/<details name="fragen" data-alternative>[\s\S]*?<\/details>/g,'');
 html=html.replace(/(<div class="questions"><details name="fragen"><summary>[^<]+(<svg[^]*?<\/svg>)<\/summary><p>)[^]*?<\/p><\/details>/,(_,start,icon)=>
  start+esc(c.answer)+'</p></details><details name="fragen" data-alternative><summary>'+esc(c.question)+icon+'</summary><p>'+esc(c.reply)+' '+link(prefix+'/betrieb#vergleich',c.compare)+'</p></details>');
 // A smaller equivalent WebP for phone viewports. Both colour schemes
 // retain the same source image and composition as desktop.
 const sizes='(max-width: 700px) 116vw, 100vw';
 const set=(path,w)=>path.replace('.webp','-1080.webp')+' 1080w, '+path+' '+w+'w';
 html=html.replace(/<source data-night media="\(prefers-color-scheme: dark\)" srcset="((?:\.\.\/)?assets\/pics\/nacht.webp)">/,(_,src)=>'<source data-night media="(prefers-color-scheme: dark)" srcset="'+set(src,1922)+'" sizes="'+sizes+'">')
   .replace(/<img src="((?:\.\.\/)?assets\/pics\/alpen.webp)" class="alp-bg"/,(_,src)=>'<img src="'+src+'" srcset="'+set(src,1923)+'" sizes="'+sizes+'" width="1923" height="818" class="alp-bg"');
 assert(html.includes(esc(c.hero))&&html.includes('data-alternative')&&html.includes('nacht-1080.webp'),prefix+' home');
 return html;
}
function editBody(html,page,c,prefix){
 if(page==='index')return home(html,c,prefix);
 if(page==='wissen')return html.replace(/(class="know-intro">[^]*?<p>)[^]*?<\/p>/,(_,a)=>a+esc(c.knowledge)+'</p>');
 if(page==='betrieb'){
  html=html.replace(/(class="host-titlebar">[^]*?<p>)[^]*?<\/p>/,(_,a)=>a+esc(c.host)+'</p>');
  const block=comparison(c,prefix);
  html=html.replace(/<section id="vergleich" class="host-compare"[^]*?<\/section>/,'')
    .replace('</div><section class="closing"',()=>block+'</div><section class="closing"');
  assert(html.includes(block));
 }
 return html;
}
function software(c,prefix,desc,showCosts){
 const item={'@type':'WebApplication',...ref('software'),name:'Kisuno',url:origin+'/',description:desc,
  applicationCategory:'BusinessApplication',operatingSystem:'Web',inLanguage:Object.values(names),
  publisher:ref('organization'),countryOfOrigin:{'@type':'Country',name:'Switzerland'},softwareHelp:origin+prefix+'/handbuch'};
 if(showCosts){
  item.offers=[[c.own,'0.00',1,79],[c.tier,'4.00',80],['Flex · '+c.usage,'7.50',1,19],['Standard · '+c.plain,'14.00',20],['Plus · '+c.plus,'16.80',20]].map(([name,price,minValue,maxValue])=>({
   '@type':'Offer',name,url:origin+prefix+'/preise',price,priceCurrency:'CHF',description:c.costs,
   eligibleQuantity:{'@type':'QuantitativeValue',minValue,maxValue,unitCode:'C62'},
   priceSpecification:{'@type':'UnitPriceSpecification',price,priceCurrency:'CHF',referenceQuantity:{'@type':'QuantitativeValue',value:1,unitCode:'MON'}}
  }));
 }
 return item;
}
function graph(route,lang,prefix,page,title,desc,image,c){
 const url=origin+route;
 const root=origin+(prefix||'/');
 const web={'@type':'WebPage','@id':url+'#webpage',url,name:title,description:desc,inLanguage:names[lang],isPartOf:ref('website'),about:ref('software'),publisher:ref('organization'),image};
 const g=[web,website,org];
 if(page==='index'||page==='preise'){
  g.push(software(c,prefix,meta.index[languages.indexOf(lang)][1],page==='preise'));
  web.mainEntity=ref('software');
 }
 if(page==='betrieb')web.citation=[provider1,provider2];
 if(page!=='index'){
  const breadcrumb={'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:[
    {'@type':'ListItem',position:1,name:c.home,item:root},{'@type':'ListItem',position:2,name:title.split(' | ')[0],item:url}
  ]};
  web.breadcrumb={'@id':breadcrumb['@id']};
  g.push(breadcrumb);
 }
 return {'@context':'https://schema.org','@graph':g};
}
const map=read('sitemap.xml');
for(const [,route] of map.matchAll(/<loc>https:\/\/kisuno.ai(\/[^<]*)<\/loc>/g)){
 if(route==='/docs')continue;
 const file=fileOf(route),src=read(file);
 const lang=languagesOf(route),prefix=lang==='de'?'':'/'+lang,c=copy[lang],index=languages.indexOf(lang);
 const page=src.match(/<html [^>]*data-page="([^"]+)"/)?.[1];
 if(page==='blog'||page?.startsWith('blog/'))continue;
 const before=src.match(/<title[^>]*>(.*?)<\/title>/s)[1];
 const original=src.match(/<meta name="description" content="([^"]+)"/)[1];
 const [title,description]=meta[page]?.[index]||[titles[page]?titles[page][index]+' | Kisuno':before,original];
 const decode=s=>s.replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&#x27;',"'");
 let html=src;
 if(page){
  const safeTitle=esc(decode(title)),safeDesc=esc(decode(description));
  html=editBody(html,page,c,prefix)
   .replace(/<title>[^]*?<\/title>/,()=>'<title>'+safeTitle+'</title>')
   .replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*"/g,(_,s)=>s+safeDesc+'"')
   .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*"/g,(_,s)=>s+safeTitle+'"');
  const img=html.match(/property="og:image" content="([^"]+)"/)[1];
  const schema=graph(route,lang,prefix,page,decode(title),decode(description),img,c);
  html=html.replace(/<script type="application\/ld\+json" data-site-schema>[^]*?<\/script>\n?/,'')
   .replace('</head>',()=>'<script type="application/ld+json" data-site-schema>'+markup(schema)+'</script>\n</head>');
  pages.set(route,{page,lang,title:decode(title),description:decode(description)});
 }else if(lang!=='de'){
  // Older translations contain German descriptions in their structured data.
  html=src.replace(/(<script type="application\/ld\+json">)([^]*?)(<\/script>)/,(_,start,body,end)=>{
    const data=JSON.parse(body),node=data['@graph'].find(v=>v.url===origin+route);
    if(!node)return _;
    node.name=decode(before);node.description=decode(original);
    if(node.breadcrumb?.itemListElement?.length===2){
      node.breadcrumb.itemListElement[0].name=c.home;
      node.breadcrumb.itemListElement[1].name=node.name;
    }
    if(node.abstract)delete node.abstract;
    return start+'\n'+JSON.stringify(data,null,2).replaceAll('<','\\u003c')+'\n'+end;
  });
 }
 if(html!==src)changes.set(file,html);
}
assert(pages.size===80);
for(const lang of languages){
 const c=copy[lang],prefix=lang==='de'?'':'/'+lang;
 const summary=prefix.slice(1)+(prefix?'/':'')+'llms.txt';
 const guide=[['funktionen',pages.get(prefix+'/funktionen').title],['betrieb',c.models],['betrieb#vergleich',c.compare],['daten',c.data],['wissen',c.rights],['preise',c.money],['handbuch',c.docs],...['gemeinde','spital','recycling'].map(key=>[key,pages.get(prefix+'/'+key).title]),['blog','Kisuno Blog']];
 const text='# Kisuno\n\n> '+c.answer+' '+c.host+'\n\n- ['+c.home+']('+origin+(prefix||'/')+')\n'+guide.map(([path,label])=>'- ['+label+']('+origin+prefix+'/'+path+')').join('\n')+'\n\n';
 const current=read(summary);
 assert(current.includes('\n## '));
 const next=text+current.slice(current.indexOf('\n## ')+1);
 if(next!==current)changes.set(summary,next);
 // Mirror the visible copy in the optional long-form text edition.
 const fullName=summary.replace('.txt','-full.txt'),full=read(fullName);
 const updated=full.split(/\n(?=## )/).map(section=>{
   const lines=section.split('\n'),path=lines[1]?.replace(origin,'');
   const record=pages.get(path);
   if(!record)return section;
   lines[0]='## '+record.title;
   const html=changes.get(fileOf(path))||read(fileOf(path));
   // Keep the accessible transcript rather than exporting animated mockups.
   let body=lines.slice(3).join('\n');
   if(record.page==='index'){
     body=body.replace(/^(.*\n)[^\n]*/,(_,title)=>title+c.hero);
     const answer=html.match(/<div class="questions"><details [^]*?<summary>([^<]+)/)[1];
     const after=html.split('<div class="questions">')[1].split('</details>').filter(Boolean).find((s,i)=>i>0&&!s.includes('data-alternative'))?.match(/<summary>([^<]+)/)?.[1];
     if(after&&body.includes(answer)&&body.includes(after))body=body.slice(0,body.indexOf(answer))+[answer,c.answer,c.question,c.reply,c.compare,''].join('\n')+body.slice(body.indexOf(after));
   }else if(record.page==='wissen'){
     body=body.replace(/^(.*\n)[^\n]*/,(_,title)=>title+c.knowledge);
   }else if(record.page==='betrieb'){
     // The hosting transcript starts with the first card, without a heading.
     const block=[c.title,c.intro,'Kisuno',c.kisuno,'Swisscom Swiss AI Assistant',c.swisscom,provider1,'Sunrise Business AI Assistant',c.sunrise,provider2,c.trial,c.example,c.note,''].join('\n');
     const marker=body.indexOf(provider1);
     if(marker>=0)body=body.slice(0,body.lastIndexOf('\n\n',marker));
     body=body.replace(/^[^\n]+\n\n(?=\S)/,'');
     body=c.host+'\n\n'+body.trimEnd()+'\n\n'+block;
   }
   return lines.slice(0,3).join('\n')+'\n'+body;
 }).join('\n');
 if(full!==updated)changes.set(fullName,updated);
}
const nextMap=map.replace(/<url>[^]*?<\/url>/g,s=>{
 const route=s.match(/<loc>https:\/\/kisuno.ai(\/[^<]*)<\/loc>/)?.[1];
 if(!route||!changes.has(fileOf(route)))return s;
 return s.replace(/<lastmod>([^<]*)<\/lastmod>/,(_,date)=>'<lastmod>'+(date>today?date:today)+'</lastmod>');
});
if(nextMap!==map)changes.set('sitemap.xml',nextMap);
for(const [file,html] of changes)writeFileSync(file,html);
console.log('Updated '+changes.size+' files in five languages.');

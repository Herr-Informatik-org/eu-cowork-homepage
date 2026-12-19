// Choice is local to the browser. A locale path is always a deep link and
// remains readable even with JavaScript disabled. Preserve every query and hash.
(()=>{
 'use strict';
 const doc=document.documentElement, languages=['de','en','fr','it','es'],key='kisuno.language.v1';
 const lang=doc.lang.slice(0,2), params=new URLSearchParams(location.search);
 const parse=val=>(val||'').toLowerCase().split(/[-_]/)[0];
 const valid=val=>languages.includes(val);
 const fromBrowser=()=>[...(navigator.languages||[]),navigator.language].map(parse).find(valid)||'de';
 const get=()=>{try{return localStorage.getItem(key)}catch{return null}};
 const set=l=>{try{if(l)localStorage.setItem(key,l);else localStorage.removeItem(key)}catch{}};
 const explicit=parse(params.get('lang'));
 const filePage=location.protocol==='file:';
 const route=(code,sync=false)=>{
   const path=('/'+(code==='de'?'':code+'/')+(doc.dataset.page==='index'?'':doc.dataset.page)).replace(/\/$/,'')||'/';
   const url=new URL(path,location.href);
   url.hash=location.hash;url.search=location.search;
   url.searchParams.delete('lang');
   if(sync){
    // Reading without using the table of contents should still keep the chapter.
    if(doc.dataset.page?.startsWith('blog/')&&!location.hash){
      const y=Math.min(235,innerHeight*.32);
      const current=[...document.querySelectorAll('[data-section-anchor]')].findLast(section=>{
        const box=section.getBoundingClientRect();return box.top<=y&&box.bottom>0
      });
      if(current?.id)url.hash='#'+current.id;
    }
    if(doc.dataset.page==='handbuch'){
      const current=document.querySelector('.guide-toc a[aria-current="location"]');
      const section=current&&document.getElementById(current.hash.slice(1));
      if(section&&section.getBoundingClientRect().top<Math.max(innerHeight*.27,155))url.hash=current.hash;
      else if(document.querySelector('.guide-body section:target'))url.hash='';
    }
    const n=document.getElementById('people')?.value;
    const tariff=document.querySelector('[data-rates] [data-plan][aria-pressed="true"]')?.dataset.plan;
    if(n&&/^[1-9]\d{0,4}$/.test(n))url.searchParams.set('personen',n);
    if(tariff){url.searchParams.set('tarif',tariff);url.searchParams.delete('betrieb')}
    const chapter=document.querySelector('[data-unit] [aria-current="step"]')?.closest('[data-unit]')?.dataset.unit;
    const cut=document.querySelector('[data-take][aria-pressed="true"]')?.dataset.take;
    if(chapter)url.searchParams.set('kapitel',chapter);
    if(cut)url.searchParams.set('schnitt',cut);
    const mode=window.KisunoAppearance?.mode;
    if(mode&&mode!=='auto')url.searchParams.set('modus',mode);
    if((filePage||!get())&&code==='de'&&fromBrowser()!=='de')url.searchParams.set('lang','de')
   }
   return url;
 };
 // Language-specific links stay readable in every browser. Only a deliberate
 // selection can change a deep link. Remember that selection on the homepage.
 if(valid(explicit)||explicit==='auto')set(explicit);
 const pref=get();
 const pick=valid(explicit)?explicit:explicit==='auto'?fromBrowser():null;
 const remembered=location.pathname==='/' && !location.hash && !location.search
    ? (pref==='auto'?fromBrowser():valid(pref)?pref:null) : null;
 const initial=pick||remembered||lang;
 if(initial!==lang&&window.self===window.top){
   location.replace(route(initial).href);
   return
 }
 addEventListener('languagechange',()=>{
    const target=fromBrowser();
    if(get()==='auto'&&target!==lang&&window.self===window.top)location.replace(route(target,true).href)
 });
 document.addEventListener('DOMContentLoaded',()=>{
   const chooser=document.querySelector('.locale-picker');
   if(!chooser)return;
   const summary=chooser.querySelector('summary');
   const choices=[...chooser.querySelectorAll('[data-language]')];
   const links=()=>{
      for(const link of choices){
       const l=link.dataset.language,code=l==='auto'?fromBrowser():l,url=route(code,true);
       if(l==='auto')url.searchParams.set('lang','auto');
       else if(code==='de'&&(fromBrowser()!=='de'||lang!=='de'))url.searchParams.set('lang','de');
       link.href=url.href;
      }
   };
   links();
   chooser.addEventListener('toggle',()=>{
    if(!chooser.open)return;
    for(const m of document.querySelectorAll('.topbar .menu[open]'))m.open=false;
    document.querySelector('.topbar.expanded .hamb')?.click();links();
   });
   document.addEventListener('pointerdown',e=>{if(!chooser.contains(e.target))chooser.open=false},true);
   document.addEventListener('focusin',e=>{if(!chooser.contains(e.target))chooser.open=false});
   chooser.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&chooser.open){e.preventDefault();chooser.open=false;summary.focus()}
    if(!['ArrowUp','ArrowDown','End','Home'].includes(e.key))return;
    e.preventDefault();chooser.open=true;
    const k=choices.indexOf(document.activeElement),n=choices.length;
    const next={ArrowUp:k<1?n-1:k-1,ArrowDown:(k+1)%n,End:n-1,Home:0};
    choices[next[e.key]].focus()
   });
   chooser.addEventListener('click',e=>{
     const a=e.target.closest('[data-language]');if(!a)return;
     links();
     if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
     const l=a.dataset.language;set(l);chooser.open=false;
     if((l===lang&&get()===l)||(l==='auto'&&fromBrowser()===lang)){
       e.preventDefault();summary.focus();
       const here=new URL(location.href);here.searchParams.delete('lang');
       try{history.replaceState(history.state,'',here.href)}catch{}
     }
   });
   if(valid(explicit)||explicit==='auto'){
    const here=new URL(location.href);here.searchParams.delete('lang');
    if(!filePage)try{history.replaceState(history.state,'',here.href)}catch{}
   }
   // Safari can isolate storage for local files. Carry a manual choice to
   // the next German page when browsing an unpacked copy without a server.
   if((filePage||!get())&&lang==='de'&&(pref==='de'||explicit==='de')){
     document.addEventListener('click',e=>{
       const a=e.target.closest('a[href]');if(!a||a.dataset.language)return;
       const path=a.getAttribute('href');
       if(/^(?:\.\.\/)?(?:blog\/)?[a-z0-9-]+\.html/.test(path)){
        const to=new URL(path,location.href);to.searchParams.set('lang','de');a.href=to.href
       }
     },true)
   }
 })
})();

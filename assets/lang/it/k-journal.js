(()=>{
 'use strict';
 const one=(s,parent=document)=>parent.querySelector(s);
 const many=(s,parent=document)=>[...parent.querySelectorAll(s)];
 const list=one('.j-front'),article=one('.j-article');
 const media=matchMedia('(max-width: 620px)');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(list){
   const form=one('.j-query'),controls=one('.j-controls'),nav=one('.j-tabs'),q=one('#j-q'),reset=one('[data-clear]'),index=one('.j-index'),none=one('.j-empty'),amount=one('output',controls);
   const filters=many('[data-filter]'),cards=many('[data-entry]');
   const normalise=v=>v.toLocaleLowerCase(document.documentElement.lang).normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{Letter}\p{Number}]/gu,' ').replace(/\s+/g,' ').trim();
   const corpus=cards.map(card=>normalise(card.dataset.search));
   let group='all';
   function update(save){
    const terms=normalise(q.value).split(' ').filter(Boolean);
    let hits=0;
    cards.forEach((card,n)=>{
      const show=(group==='all'||card.dataset.entry===group)&&terms.every(term=>corpus[n].includes(term));
      card.hidden=!show;
      card.classList.toggle('j-featured',!n&&!terms.length&&group==='all');
      if(show)hits++
    });
    const title=hits===1?amount.dataset.one:amount.dataset.many;
    if(amount.textContent!==hits+' '+title)amount.textContent=hits+' '+title;
    reset.hidden=!q.value;
    none.hidden=hits>0;
    index.hidden=!hits;
    for(const tab of filters)tab.setAttribute('aria-pressed',String(tab.dataset.filter===group));
    if(save){
      const url=new URL(location.href);
      if(group==='all')url.searchParams.delete('topic');else url.searchParams.set('topic',group);
      if(q.value.trim())url.searchParams.set('q',q.value.trim());else url.searchParams.delete('q');
      try{history.replaceState(history.state,'',url.href)}catch{}
    }
   }
   function select(link){
    group=link.dataset.filter;
    nav.scrollTo({left:link.offsetLeft-nav.offsetLeft-(nav.clientWidth-link.offsetWidth)/2,behavior:reduced.matches?'instant':'smooth'});
    update(true)
   }
   const read=()=>{
    const params=new URLSearchParams(location.search),next=params.get('topic');
    group=filters.some(f=>f.dataset.filter===next)?next:'all';
    q.value=(params.get('q')||'').slice(0,90);update(false);
   };
   function clear(all){q.value='';if(all)group='all';update(true);q.focus()}
   const hint=()=>controls.classList.toggle('at-end',nav.scrollWidth-nav.scrollLeft<=nav.clientWidth+3);
   filters.forEach(tab=>tab.addEventListener('click',()=>select(tab)));
   nav.addEventListener('keydown',e=>{
    const i=filters.indexOf(e.target);if(i<0)return;
    const keys={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:filters.length-1};
    if(!Object.hasOwn(keys,e.key))return;e.preventDefault();
    const target=filters[(keys[e.key]+filters.length)%filters.length];
    target.focus({preventScroll:true});select(target)
   });
   nav.addEventListener('scroll',hint,{passive:true});
   q.addEventListener('input',()=>update(true));
   reset.addEventListener('click',()=>clear(false));
   one('[data-reset]').addEventListener('click',()=>{clear(true);nav.scrollLeft=0});
   form.addEventListener('submit',e=>{e.preventDefault();update(true);if(!index.hidden)one('.j-card:not([hidden]) a').focus()});
   addEventListener('popstate',read);
   read();form.hidden=false;controls.hidden=false;hint();
   new ResizeObserver(hint).observe(nav);
   document.fonts.ready.then(()=>{
    hint();
    const active=one('[aria-pressed=true]',nav);
    if(active&&active.getBoundingClientRect().right>nav.getBoundingClientRect().right)nav.scrollLeft=active.offsetLeft-nav.offsetLeft;
   });
 }
 if(!article)return;
 const nav=one('.j-outline'),quick=one('.j-quick');
 // Tab into overflowing tables only. Keep the browser's native scroll and focus.
 const tables=many('.table-wrap');
 for(const table of tables){
   const label=one('h2',table.closest('section'))?.textContent;
   const observe=()=>{
     const scroll=table.scrollWidth>table.clientWidth+1;
     if(scroll){
       table.tabIndex=0;
       if(label){table.setAttribute('role','region');table.setAttribute('aria-label',label)}
     }else for(const attr of ['tabindex','role','aria-label'])table.removeAttribute(attr);
     table.classList.toggle('j-wide',scroll);
     table.classList.toggle('j-more',scroll&&table.scrollWidth-table.clientWidth-table.scrollLeft>4)
   };
   new ResizeObserver(observe).observe(table);
   table.addEventListener('scroll',observe,{passive:true});
   document.fonts.ready.then(observe);observe()
 }
 const items=many('nav a',nav).map(link=>({link,section:document.getElementById(link.hash.slice(1))})).filter(s=>s.section);
 const progress=one('.j-progress');
 let pending=false,current=-1;
 function update(){
  pending=false;
  const rect=article.getBoundingClientRect(), height=innerHeight;
  const ratio=Math.max(0,Math.min(1,-rect.top/Math.max(1,rect.height-height)));
  progress.style.transform='scaleX('+ratio+')';
  let found=items.findLastIndex(({section})=>section.getBoundingClientRect().top<=Math.min(235,height*.32));
  if(current!==found){
   current=found;items.forEach(({link},idx)=>idx===found?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'));
   const link=items[found]?.link;
   if(link&&nav.clientHeight&&nav.scrollHeight>nav.clientHeight+1&&(!nav.matches(':hover')&&!nav.contains(document.activeElement))){
    if(link.offsetTop<nav.scrollTop+8||link.offsetTop+link.offsetHeight>nav.scrollTop+nav.clientHeight-8)nav.scrollTop=Math.max(0,link.offsetTop-nav.clientHeight/2);
   }
  }
 }
 const run=()=>{if(!pending){pending=true;requestAnimationFrame(update)}};
 addEventListener('scroll',run,{passive:true});
 new ResizeObserver(run).observe(article);
 quick.addEventListener('click',e=>{if(e.target.closest('a'))quick.open=false});
 addEventListener('beforematch',run);
 update();
 const example=one('.j-tariff');
 if(example){
   const volume=one('#j-volume'),weight=one('#j-weight');
   const rows=many('tbody tr',example.previousElementSibling);
   const format=document.documentElement.lang;
   const locale=format.slice(0,2);
   const quantity=new Intl.NumberFormat(locale==='de'?'de-DE':format,{maximumFractionDigits:1});
   const cost=(value,full=false)=>{
     const digits=full?2:0;
     const num=new Intl.NumberFormat(locale==='it'?'it-CH':format,{minimumFractionDigits:digits,maximumFractionDigits:digits}).format(value);
     return ['fr','es'].includes(locale)?num+' CHF':'CHF '+num
   };
   function updateTariff(){
     const active=volume.value<5?0:volume.value<10?1:2;
     const rate=Number(rows[active].cells[1].textContent.replace(/\D/g,''));
     // Tenths of a tonne and integral CHF/t imply increments of ten centimes.
     const totalCentimes=Math.round(weight.value*10)*rate*10;
     rows.forEach((row,index)=>row.classList.toggle('is-selected',index===(example.open?active:1)));
     for(const [field,unit] of [[volume,'m³'],[weight,'t']]){
       const formatted=quantity.format(field.value)+' '+unit;
       field.setAttribute('aria-valuetext',formatted);
       one('[data-value="'+field.id.slice(2)+'"]',example).textContent=formatted;
       field.style.setProperty('--fill',100*(field.value-field.min)/(field.max-field.min)+'%');
     }
     one('[data-amount]',example).textContent=cost(totalCentimes/100,true);
     one('[data-formula]',example).textContent=quantity.format(weight.value)+' t × '+cost(rate)+'/t';
   }
   example.addEventListener('input',updateTariff);
   example.addEventListener('toggle',updateTariff);
   one('[data-defaults]',example).addEventListener('click',()=>{volume.value=volume.defaultValue;weight.value=weight.defaultValue;updateTariff()});
   updateTariff();example.hidden=false;
 }
 const share=one('[data-copy-link]');
 share.hidden=false;let timeout;
 share.addEventListener('click',async()=>{
   const u=new URL(location.href);
   for(const key of ['modus','lang','rahmen'])u.searchParams.delete(key);
   try{
    await navigator.clipboard.writeText(u.href);
    const msg=one('span',share);
    msg.textContent=share.dataset.success;
    clearTimeout(timeout);
    timeout=setTimeout(()=>{msg.textContent=share.dataset.ready},2100);
   }catch{
    const input=one('input',nav);input.value=u.href;input.hidden=false;input.focus();input.select()
   }
 });
 const video=one('.j-player video');
 if(!video)return;
 const player=video.parentElement,bar=one('.j-video-bar',player),toggle=one('[data-switch-video]',bar);
 const seek=one('[data-j-seek]',bar),time=one('.j-time',bar),fs=one('[data-fs]',bar);
 const dayPoster=video.getAttribute('poster');
 let visible=false,manualPause=false,ownPause=false,auto=true,complete=false,loadToken=0,dragging=false,requested=0;
 const allowed=()=>!reduced.matches&&!navigator.connection?.saveData&&!document.body.classList.contains('paused');
 const isFullscreen=()=>document.fullscreenElement===player||document.webkitFullscreenElement===player||video.webkitDisplayingFullscreen;
 const inView=()=>!document.hidden&&(visible||isFullscreen())&&!one('dialog[open]');
 const play=()=>{
  if(!video.paused)return;
  const token=loadToken;
  video.play().catch(()=>{if(token===loadToken)paint()})
 };
 const hold=()=>{
  if(video.paused)return;
  ownPause=true;video.pause()
 };
 const readTime=value=>{const v=Math.floor(value||0);return Math.floor(v/60)+':'+String(v%60).padStart(2,'0')};
 function paint(){
   const current=dragging?Number(seek.value):video.currentTime||requested;
   const duration=Number.isFinite(video.duration)?video.duration:18;
   if(!dragging)seek.value=current;
   seek.max=duration;
   seek.style.setProperty('--j-done',(100*current/duration)+'%');
   const position=readTime(current)+' / '+readTime(duration);
   if(time.textContent!==position)time.textContent=position;
   seek.setAttribute('aria-valuetext',position);
   const state=video.ended||complete?'replay':video.paused?'play':'pause';
   if(toggle.dataset.state!==state){
    toggle.dataset.state=state;toggle.setAttribute('aria-label',toggle.dataset[state]);toggle.title=toggle.dataset[state]
   }
 }
 function sync(){
  if(!inView()||auto&&!allowed()){hold();return}
  if(!manualPause&&!complete&&(!auto||allowed()))play()
 }
 function switchMedia(){
  const file=(media.matches?video.dataset.phone:dayPoster),dark=!!window.KisunoAppearance?.dark;
  const poster=dark?file.replace(/\/([^/]+)$/,'/nacht/$1'):file;
  if(player.dataset.current===poster)return;
  player.dataset.current=poster;
  video.poster=poster;
  const src=poster.replace(/\.webp$/,'.mp4');
  const at=video.currentTime||requested,finish=complete;
  loadToken++;
  const token=loadToken;
  hold();
  requested=at;
  video.src=src;
  if(at){
   video.addEventListener('loadedmetadata',()=>{
     if(token!==loadToken)return;
     video.currentTime=Math.min(at,Math.max(0,video.duration-.04));
     requested=0;complete=finish;paint();sync()
   },{once:true});
   video.load()
  }else{paint();sync()}
 }
 function resume(){complete=false;manualPause=false;auto=false;play()}
 function change(){
   if(video.paused||video.ended){if(complete)video.currentTime=0;resume()}
   else{manualPause=true;auto=false;video.pause()}
 }
 toggle.addEventListener('click',change);
 one('[data-rewind]',bar).onclick=()=>{video.currentTime=0;requested=0;resume()};
 video.addEventListener('click',()=>{if(!video.controls)change()});
 video.addEventListener('play',()=>{manualPause=false;complete=false;paint()});
 video.addEventListener('pause',()=>{
   if(!ownPause&&!video.ended)manualPause=true;
   ownPause=false;paint()
 });
 video.addEventListener('ended',()=>{complete=manualPause=true;paint()});
 video.addEventListener('error',()=>{
    one('.j-unavailable',player).hidden=false;bar.hidden=true;
    one('.j-transcript').open=true
 });
 video.addEventListener('loadeddata',()=>{one('.j-unavailable',player).hidden=true;bar.hidden=false;paint()});
 video.addEventListener('timeupdate',paint);
 seek.addEventListener('input',()=>{
   dragging=true;complete=false;
   if(video.readyState>=1)video.currentTime=Number(seek.value);
   else{
    requested=Number(seek.value);
    video.addEventListener('loadedmetadata',()=>{video.currentTime=requested;requested=0},{once:true});
    video.load()
   }
   paint()
 });
 seek.addEventListener('change',()=>{dragging=false;paint()});
 const fullscreen=()=>{const active=isFullscreen();fs.classList.toggle('active',!!active);fs.setAttribute('aria-label',active?fs.dataset.out:fs.dataset.full);fs.title=fs.getAttribute('aria-label')};
 if(!player.requestFullscreen&&!player.webkitRequestFullscreen&&!video.webkitEnterFullscreen)fs.hidden=true;
 fs.onclick=async()=>{
   try{
     if(isFullscreen())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
     else if(player.requestFullscreen||player.webkitRequestFullscreen)await (player.requestFullscreen||player.webkitRequestFullscreen).call(player);
     else video.webkitEnterFullscreen()
   }catch{if(video.webkitEnterFullscreen)video.webkitEnterFullscreen();else fs.hidden=true}
 };
 for(const e of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(e,fullscreen);
 video.controls=false;player.classList.add('j-enhanced');
 bar.hidden=false;fullscreen();switchMedia();
 const observer=new IntersectionObserver(entries=>{
   const fraction=entries.at(-1).intersectionRatio;
   visible=fraction>=(visible?.20:.55);sync()
 },{threshold:[0,.19,.2,.55,.56,1]});
 observer.observe(video);
 reduced.addEventListener('change',sync);media.addEventListener('change',switchMedia);
 document.addEventListener('visibilitychange',sync);addEventListener('kisuno-motion',sync);
 addEventListener('appearancechange',switchMedia);
 addEventListener('pagehide',hold);addEventListener('pageshow',sync);
})();

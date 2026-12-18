/* Local preview. There is no server, microphone, analytics or model call. */
(() => {
'use strict';
const $=(s,el=document)=>el.querySelector(s), $$=(s,el=document)=>[...el.querySelectorAll(s)];
const body=document.body;

if(window.parent!==window&&new URLSearchParams(location.search).get('rahmen')==='1')body.classList.add('in-frame');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const narrow=matchMedia('(max-width: 960px)');
const isPointer=matchMedia('(hover:hover) and (pointer:fine)');
const pauseButton=$('.motion-toggle');
const topbar=$('.topbar');
const menus=$$('.menu');
const handset=matchMedia('(max-width:700px)');
const ctl=$('.review-ctl'),end=$('.nav-end');
const positionCtl=()=>{if(ctl.classList.contains('solo-motion'))return;if(handset.matches)end.before(ctl);else body.append(ctl)};
positionCtl();handset.addEventListener('change',positionCtl);
let hoverTimer;
function closeMenus(except=null,restore=false){
 clearTimeout(hoverTimer);
 if(except||restore)$('.appearance').open=false;
 for(const m of menus) if(m!==except&&m.open){
  m.open=false;
  if(restore)$('summary',m).focus();
 }
}
function mobileMenu(show,restore=false){
 if(show)$('.appearance').open=false;
 const trigger=$('.hamb');
 topbar.classList.toggle('expanded',show);
 trigger.setAttribute('aria-expanded',String(show));
 trigger.setAttribute('aria-label',show?"Fermer le menu":"Ouvrir le menu");
 if(!show){closeMenus();if(restore)trigger.focus()}
}
$('.hamb').onclick=e=>{mobileMenu(!topbar.classList.contains('expanded'));if(!e.detail&&topbar.classList.contains('expanded'))$('.nav-home',topbar).focus()};
narrow.addEventListener('change',()=>mobileMenu(false));
for(const menu of menus){
 const summary=$('summary',menu);
 const show=()=>{closeMenus(menu);menu.open=true};
 menu.ontoggle=()=>{if(menu.open)closeMenus(menu)};
 summary.onkeydown=e=>{
  if(e.key==='ArrowDown'){e.preventDefault();show();$('.menu-row',menu).focus()}
 };
 menu.onkeydown=event=>{
  if(!menu.open || event.target===summary || !['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
  event.preventDefault();
  const entries=$$('.menu-row',menu),index=entries.indexOf(document.activeElement);
  entries[event.key==='Home'?0:event.key==='End'?entries.length-1:(index+(event.key==='ArrowDown'?1:-1)+entries.length)%entries.length].focus();
 };
 let byHover=false;
 menu.onpointerenter=e=>{
  if(!narrow.matches&&isPointer.matches&&e.pointerType!=='touch'){
   clearTimeout(hoverTimer);
   if(!menu.open)hoverTimer=setTimeout(()=>{byHover=true;show()},125);
  }
 };
 summary.addEventListener('click',e=>{
  if(e.detail>0 && byHover && menu.open && !narrow.matches){e.preventDefault();byHover=false}
 });
 menu.onpointerleave=()=>{if(narrow.matches||!isPointer.matches)return;
  clearTimeout(hoverTimer);
  if(!menu.matches(':focus-within')||!body.classList.contains('keyboard'))hoverTimer=setTimeout(()=>{menu.open=false;byHover=false},200);
 };
 for(const row of $$('.menu-row',menu)){
  function swap(){for(const [n,el] of $$('.menu-shot',menu).entries())el.classList.toggle('on',n===Number(row.dataset.preview))}
  row.onfocus=swap;row.onpointerenter=swap;
 }
}
document.addEventListener('pointerdown',e=>{
 body.classList.remove('keyboard');
 if(!topbar.contains(e.target))mobileMenu(false);
 else if(!e.target.closest('.menu,.hamb'))closeMenus();
});
document.addEventListener('focusin',e=>{
 if(!topbar.contains(e.target))mobileMenu(false);
 else if(body.classList.contains('keyboard'))closeMenus(e.target.closest('.menu'));
});
document.addEventListener('keydown',e=>{
 if(e.key==='Tab'||e.key.startsWith('Arrow'))body.classList.add('keyboard');
 if(e.key==='Escape'&&!$('dialog[open]')&&!e.defaultPrevented){
   if(menus.some(m=>m.open))closeMenus(null,true);
   else if(topbar.classList.contains('expanded'))mobileMenu(false,true)
 }
});
$('nav',topbar).addEventListener('click',e=>{if(e.target.closest('a,button'))mobileMenu(false)});
let reducedChoice=reduced.matches,paused=false;
const observers=[];
function syncMotion(){
 body.classList.toggle('paused',paused);
 pauseButton.setAttribute('aria-pressed',String(paused));
 const name=paused?"Reprendre les animations":"Suspendre les animations";
 pauseButton.setAttribute('aria-label',name);
 pauseButton.title=name;
 observers.forEach(cb=>cb());
 window.dispatchEvent(new CustomEvent("kisuno-motion",{detail:{paused}}));
}
function updatePause(value){
 paused=!!value;
 reducedChoice=reduced.matches&&paused;
 body.classList.toggle('play-requested',reduced.matches&&!paused);
 syncMotion();
}
pauseButton.onclick=()=>updatePause(!paused);
reduced.addEventListener('change',()=>updatePause(reduced.matches));
if(window.self!==window.parent&&document.body.classList.contains('in-frame')){
 addEventListener('message',e=>{
  if(e.source!==window.parent)return;
  const msg=e.data;
  if(msg?.kind==='KisunoBewegung'&&typeof msg.paused==='boolean')updatePause(msg.paused);
  if(msg?.kind==='VorschauSprung'&&['anfang','produkt','mobile','betrieb','branchen','vergleich','messung','fragen','zugang'].includes(msg.id)){
   const n=document.getElementById(msg.id);
   if(!n)return;
   document.querySelectorAll('dialog[open]').forEach(d=>d.close());
   mobileMenu(false);document.querySelector('.appearance').open=false;
   n.scrollIntoView({block:'start',behavior:'instant'});
  }
 });
}
document.addEventListener('visibilitychange',syncMotion);
function whenVisible(element,callback,threshold=.02){
 let visible=false;
 const run=()=>callback(visible && !document.hidden && !paused && !$('dialog[open]'));
 observers.push(run);
 const io=new IntersectionObserver(entries=>{visible=entries.at(-1).isIntersecting;run()},{threshold});
 io.observe(element);
}
function configureView(){
 const github=$('[data-open="github"].git-link');
 if(!$('#rundgang')){
  $$('a[href="#rundgang"]').forEach(el=>{el.href='#tour';el.dataset.open='tour'})
 }
 for(const a of $$('a[href^="#"]')){
  const id=a.getAttribute('href').slice(1);
  if(id&&!document.getElementById(id))a.href="/fr#"+id;
 }
 
}
configureView();narrow.addEventListener('change',configureView);
const video=$('#film video');
const focusStack=new Map();
function showDialog(id,button){
 const target=document.getElementById(id);
 if(!(target instanceof HTMLDialogElement))return;
 const open=$('dialog[open]');
 const focus=(open?focusStack.get(open):button)||$('.brand');
 if(open&&open!==target)open.close();
 document.querySelector('.appearance').open=false;
 mobileMenu(false);
 focusStack.set(target,focus);
 target.showModal();target.scrollTop=0;
 if(target.id==='diktat')resetDictation();

 if(target.id==='tour')target.dispatchEvent(new CustomEvent('tour-start'));
 if(target.id==='film'){
  if(video.dataset.deferredPoster&&video.getAttribute('poster')!==video.dataset.deferredPoster)video.poster=video.dataset.deferredPoster;
  video.currentTime=0;video.play().catch(()=>{})}
 syncMotion();
}
for(const dialog of $$('dialog')){if(!dialog.id||!dialog.classList.contains('pop'))continue;
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{
  if(dialog.id==='film')video.pause();
  if(location.hash==='#'+dialog.id){
   const url=new URL(location.href);url.hash='';
   try{history.replaceState(null,'',url.href)}catch{}
  }
  const trigger=focusStack.get(dialog);focusStack.delete(dialog);
  if(!$('dialog[open]')&&(document.activeElement===body||dialog.contains(document.activeElement))){
   if(trigger?.getClientRects().length)trigger.focus({preventScroll:true});
   else if(narrow.matches)$('.hamb').focus({preventScroll:true});
   else $('.brand').focus({preventScroll:true});
  }
  syncMotion();
 });
}
document.addEventListener('click',async e=>{
 const btn=e.target.closest('[data-open],[data-close],[data-copy]');
 if(!btn)return;
 e.preventDefault();
 if(btn.hasAttribute('data-open'))showDialog(btn.dataset.open,btn);
 else if(btn.hasAttribute('data-close'))btn.closest('dialog').close();
 else{
  let ok=false;
  try{await navigator.clipboard.writeText(btn.dataset.copy);ok=true}catch{
    const a=document.createElement('textarea');a.value=btn.dataset.copy;document.body.append(a);a.select();
    try{ok=document.execCommand('copy')}catch{}a.remove();btn.focus();
  }
  const span=$('span',btn);span.textContent=ok?"Copié":"Sélectionner le texte";span.setAttribute('role','status');
  setTimeout(()=>span.textContent="Copier",2400);
 }
});
function selectPeer(button,selector){
 $$(selector,button.parentElement).forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
}
$$('[data-vendor]').forEach(btn=>btn.onclick=()=>{
 selectPeer(btn,'[data-vendor]');
 $$('[data-comparison]').forEach(article=>article.hidden=article.dataset.comparison!==btn.dataset.vendor);
});
for(const view of $$('.feature-view')){
 const shot=$('.detail-screenshot',view),clip=$('video',view);
 const still=$('[data-show-shot]',view),play=$('[data-show-clip]',view);
 function pick(moving){
  still.setAttribute('aria-pressed',String(!moving));play.setAttribute('aria-pressed',String(moving));
  shot.hidden=moving;clip.hidden=!moving;
  if(!moving){clip.pause();return}
  const src=KisunoAppearance.asset(clip.dataset.short);
  if(clip.getAttribute('src')!==src)clip.src=src;
  clip.currentTime=0;clip.play().catch(()=>{});
 }
 still.onclick=()=>pick(false);
 play.onclick=()=>pick(true);
 view.closest('dialog').addEventListener('close',()=>pick(false));
}
const dict=$('.dict-body'),boxes=$$('input',dict),times=$$('[data-time]',dict);
function dictPart(n){
 for(const [ix,el] of $$('[data-part]',dict).entries())el.hidden=n!==ix;
 dict.dataset.state=String(n);
 if(dict.closest('dialog').open){
  const active=$('[data-part="'+n+'"]',dict);
  $('h4',active).setAttribute('tabindex','-1');
  $('h4',active).focus({preventScroll:true});
 }
}
function chooseTime(t){
 selectPeer(t,'[data-time]');
 const conflict=t.dataset.time==='10';
 $('.slot-feedback',dict).textContent=conflict?"Nina est en réunion. Tout le monde est libre à 14 h.":"Tout le monde est libre à 14 h.";
 $('[data-plan]',dict).disabled=conflict;
}
function resetDictation(){boxes.forEach(b=>b.checked=true);chooseTime(times[1]);dictPart(0)}
$('[data-choose]',dict).onclick=()=>dictPart(1);
$('[data-repeat]',dict).onclick=resetDictation;
for(const btn of times)btn.onclick=()=>chooseTime(btn);
$('[data-plan]',dict).onclick=()=>{
 const tasks=boxes.filter(el=>el.checked).map(el=>el.parentElement.textContent);
 $('[data-outcome]',dict).textContent=tasks.length?"Sélection · "+tasks.join(' · '):"Aucune tâche supplémentaire sélectionnée.";
 dictPart(2)
};
let scrollFrame=0;
function onScroll(){
 scrollFrame=0;
 if(scrollY>58||scrollY<24) topbar.classList.toggle('is-fixed',scrollY>58);
}
addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(onScroll)},{passive:true});
const dust=$('.dust');
if(dust){
 const ctx=dust.getContext('2d');
 let seed=197;
 const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 const pts=Array.from({length:310},()=>[rand(),rand(),rand(),rand()*Math.PI*2]);
 let x=0,y=0,tx=0,ty=0,raf,t0=0,dt=0;
 function size(){
  const dpr=Math.min(1.6,devicePixelRatio||1);
  const w=Math.round(dust.clientWidth*dpr),h=Math.round(dust.clientHeight*dpr);
  if(w<1||h<1||dust.width===w&&dust.height===h)return;
  dust.width=w;dust.height=h;
  ctx.setTransform(dpr,0,0,dpr,0,0)
 }
 let paintSize;
 const ro=new ResizeObserver(()=>{cancelAnimationFrame(paintSize);paintSize=requestAnimationFrame(size)});ro.observe(dust);size();
 dust.parentNode.addEventListener('pointermove',ev=>{
  if(!isPointer.matches||paused)return;
  tx=(ev.clientX-innerWidth/2)*.017;ty=(ev.clientY-innerHeight/2)*.017
 });
 function stars(now){
  const w=dust.clientWidth,h=dust.clientHeight;
  if(now-t0>33){
   dt+=t0?Math.min(.09,(now-t0)/1e3):0;t0=now;
   x+=(tx-x)*.08;y+=(ty-y)*.08;
   ctx.clearRect(0,0,w,h);
   for(const [u,v,r,angle] of pts){
    const px=u*w+Math.cos(dt*.14+angle)*7+x*r, py=v*h+Math.sin(dt*.14+angle)*7+y*r;
    const pulse=.55+.45*Math.sin(angle+dt*r*1.5);
    ctx.fillStyle='rgba(201,225,255,'+(.22+pulse*.72)*r+')';
    ctx.beginPath();ctx.arc(px,py,.38+.86*r,0,6.29);ctx.fill();
    if(r>.925){
     const glow=ctx.createRadialGradient(px,py,0,px,py,8);
     glow.addColorStop(0,'rgba(123,177,255,'+pulse*.62+')');glow.addColorStop(1,'rgba(102,141,255,0)');
     ctx.fillStyle=glow;ctx.fillRect(px-8,py-8,16,16)
    }
   }
  }
  raf=requestAnimationFrame(stars)
 }
 whenVisible(dust,visible=>{cancelAnimationFrame(raf);if(visible&&!reducedChoice)raf=requestAnimationFrame(stars)});
}
const canvas=$('[data-login]');
if(canvas){
 let renderer,loaded,visible=false,listener;
 const lose=()=>{renderer?.pause();canvas.parentNode.classList.remove('rendered')};
 function boot(){
  if(!visible||reducedChoice||!window.KisunoStage)return;
  if(!renderer){
   try{
    renderer=window.KisunoStage.create(canvas,{story:'short',still:false,onLost:lose});
    if(!renderer)return;
    const update=()=>renderer.setRegion({x:0,y:0,width:canvas.clientWidth,height:canvas.clientHeight});
    let pending;
    update();listener=new ResizeObserver(()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(update)});listener.observe(canvas);
   }catch{lose();return}
  }
  canvas.parentNode.classList.add('rendered');renderer.resume();
 }
 whenVisible(canvas,show=>{
  visible=show;
  if(!show||reducedChoice){renderer?.pause();return}
  if(!loaded){
   loaded=document.createElement('script');loaded.src=(document.documentElement.dataset.base||'')+'assets/kisuno-stage.js';loaded.onload=boot;document.head.append(loaded)
  }else boot()
 });
}
const hero=$('.hero');
if(hero)whenVisible(hero,visible=>hero.classList.toggle('asleep',!visible));
updatePause(reducedChoice);
onScroll();
function visitHash(){
 const id=location.hash.slice(1),target=document.getElementById(id);
 const current=$('dialog[open]');
 if(!id||!(target instanceof HTMLDialogElement)){current?.close();return}
 if(current!==target)showDialog(id,null);
}
visitHash();
addEventListener('hashchange',visitHash);
const frameJump=body.classList.contains('in-frame')&&new URLSearchParams(location.search).get('abschnitt');
const initial=frameJump||location.hash.slice(1),target=document.getElementById(initial);
if(target&&target.nodeName!=='DIALOG'){
 let disturbed=false;
 const cancel=()=>{disturbed=true};
 const events=['pointerdown','keydown','wheel','touchstart','hashchange'];
 events.forEach(type=>addEventListener(type,cancel,{once:true,passive:true}));
 document.documentElement.classList.add('opening-section');
 document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(!disturbed&&(frameJump||location.hash==='#'+initial)){
     if(body.classList.contains('in-frame')){
       const gap=(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0)+(parseFloat(getComputedStyle(target).scrollMarginTop)||0);
       window.scrollBy({top:target.getBoundingClientRect().top-gap,behavior:'instant'});
     }else target.scrollIntoView({block:'start',behavior:'instant'})
   }
   events.forEach(type=>removeEventListener(type,cancel));
   document.documentElement.classList.remove('opening-section');
 })));
}
})();


if(window.self!==window.top && new URLSearchParams(location.search).get('studie')==='1'){
 document.documentElement.classList.add('study-embed');
}


(() => {
 const surfaces=[...document.querySelectorAll('.managed,.closing')];
 if(!surfaces.length)return;
 if(!('IntersectionObserver' in window)){surfaces.forEach(el=>el.classList.add('scenery'));return}
 const arrive=new IntersectionObserver(all=>{
   for(const item of all)if(item.isIntersecting){
    item.target.classList.add('scenery');
    arrive.unobserve(item.target);
   }
 },{rootMargin:'800px 0px'});
 surfaces.forEach(el=>arrive.observe(el));
})();


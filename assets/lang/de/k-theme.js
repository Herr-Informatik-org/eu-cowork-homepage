
/* Read before styles and images. file:// origins may be isolated per document,
   so carry a manual preference along local links as well as storing it. */
(() => {
 'use strict';
 // A crossorigin font preload fails on file URLs. The local version
 // uses the normal @font-face path instead.
 if(location.protocol==='https:'||location.protocol==='http:'){
  const font=document.createElement('link');
  Object.assign(font,{rel:'preload',as:'font',href:(document.documentElement.dataset.base||'')+'assets/fonts/geist.woff2',type:'font/woff2',crossOrigin:'anonymous'});
  document.head.append(font)
 }
 const root=document.documentElement, os=matchMedia('(prefers-color-scheme:dark)');
 const key='kisuno.design.appearance.v4',param='modus';
 const valid=v=>['auto','hell','dunkel'].includes(v);
 const read=()=>{try{return localStorage.getItem(key)}catch{return null}};
 const query=new URLSearchParams(location.search).get(param);
 let choice=[query,read(),'auto'].find(valid);
 let ready=false;
 const dark=()=>choice==='dunkel'||(choice==='auto'&&os.matches);
 function asset(src){
  if(!dark()||!src)return src;
  if(src.startsWith('../'))return '../'+asset(src.slice(3));
  if(/^assets\/home\/\w+\/[^/]+\.webp$/.test(src))return src.replace(/^(assets\/home\/\w+)\//,'$1/nacht/');
  if(src==='assets/pics/alpen.webp')return 'assets/pics/nacht.webp';
  if(/^assets\/(app|iphone)\/[^/]+\.webp$/.test(src))return src.replace(/^(assets\/[^/]+)\//,'$1/nacht/');
  if(/^assets\/entwuerfe\/(alpin|atelier|mobil|system)(-m)?\.webp$/.test(src))return src.replace('entwuerfe/','entwuerfe/nacht/');
  if(/^(?:bisher\/)?assets\/filme\/(aufgaben|routine|zahlen|modelle)\.(webp|mp4)$/.test(src))return src.replace('filme/','filme/nacht/');
  return src;
 }
 function updateImages(){
  for(const source of document.querySelectorAll('source[data-night]')){
   const selected=choice==='auto'?'(prefers-color-scheme: dark)':dark()?'all':'not all';
   if(source.media!==selected)source.media=selected;
  }
  for(const art of document.querySelectorAll('source[data-mobile-art]')){
   const src=asset(art.dataset.mobileArt);
   if(art.getAttribute('srcset')!==src)art.srcset=src;
  }
  for(const el of document.images){
   const src=el.dataset.original||el.getAttribute('src');
   if(!src||el.hasAttribute('data-fixed')||el.parentElement?.classList.contains('paired-art'))continue;
   const url=asset(src);
   if(url!==el.getAttribute('src')){
    el.dataset.original=src;
    el.src=url;
   }
  }
 }
 function link(url){
   if(!url||!/^\/[a-z0-9/-]*(?:$|[?#])/.test(url))return url;
   const local=new URL(url,location.href);
   if(choice==='auto'&&location.protocol!=='file:')local.searchParams.delete(param);else local.searchParams.set(param,choice);
   return url.split(/[?#]/)[0]+local.search.replace(/%2C/g,',')+local.hash
 }
 const notifyChild=()=>{
   const win=document.querySelector('#preview iframe')?.contentWindow;
   win?.postMessage({kind:'KisunoDarstellung',mode:choice},'*')
 };
 function apply(mode,save=false){
  if(!valid(mode))return;
  choice=mode;
  root.dataset.theme=dark()?'dark':'light';
  root.dataset.mode=choice;
  root.style.colorScheme=dark()?'dark':'light';
  if(save){
   try{localStorage.setItem(key,mode)}catch{}
   const url=new URL(location.href);
   if(location.protocol==='file:'||url.searchParams.has(param)){
    url.searchParams.set(param,mode);try{history.replaceState(null,'',url.href)}catch{}
   }
  }
  if(!ready)return;
  const toggle=document.querySelector('[data-colour-toggle]');
  if(toggle){
   const label=dark()?'Helle Darstellung aktivieren':'Dunkle Darstellung aktivieren';
   toggle.setAttribute('aria-label',label);
   toggle.title=label;
   toggle.dataset.current=dark()?'dunkel':'hell';
  }
  updateImages();
  notifyChild();
  window.dispatchEvent(new CustomEvent('appearancechange',{detail:{choice,dark:dark()}}));
 }
 apply(choice);
 const api=Object.freeze({asset,link,choose:mode=>apply(mode,true),get mode(){return choice},get dark(){return dark()}});
 window.KisunoAppearance=api;
 os.addEventListener('change',()=>{if(choice==='auto')apply(choice)});
 addEventListener('storage',e=>{if(e.key===key&&valid(e.newValue))apply(e.newValue)});
 addEventListener('message',e=>{
   if(e.data?.kind!=='KisunoDarstellung'||!valid(e.data.mode))return;
   if(window.parent!==window&&e.source===window.parent)apply(e.data.mode);
   if(e.source&&e.source===document.querySelector('#preview iframe')?.contentWindow&&e.data.mode!==choice)apply(e.data.mode,true);
 });
 function propagate(e){
  const a=e.target.closest('a[href]');
  if(!a)return;
  const before=a.getAttribute('href'),url=link(before);
  if(before!==url)a.setAttribute('href',url)
 }
 document.addEventListener('click',propagate,true);
 document.addEventListener('auxclick',propagate,true);
 document.addEventListener('contextmenu',propagate,true);
 document.addEventListener('DOMContentLoaded',()=>{
  ready=true;apply(choice);
  const button=document.querySelector('[data-colour-toggle]');
  if(button)button.addEventListener('click',()=>{
   // Switching back to today's system colour follows subsequent system changes.
   const next=!dark();
   apply(next===os.matches?'auto':next?'dunkel':'hell',true);
   if(window.parent!==window)window.parent.postMessage({kind:'KisunoDarstellung',mode:choice},'*');
  });
  const frame=document.querySelector('#preview iframe');
  if(frame)frame.addEventListener('load',notifyChild)
 });
})();

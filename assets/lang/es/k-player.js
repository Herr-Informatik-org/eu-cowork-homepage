
(() => {
 'use strict';
 const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
 const video=$('[data-story-film]'),start=$('.start-cut'),sheet=$('.cinema');
 const playOne=$('[data-play-one]'),slower=$('[data-slow]'),read=$('[data-read]');
 const args=new URLSearchParams(location.search); if(args.get('kapitel')==='odoo')args.set('kapitel','buchungen');
 const report=document.body.classList.contains('report-film');
 const preferred=matchMedia('(max-width:655px) and (orientation:portrait)');
 const variants=$$('[data-take]');
 let chosen=args.get('schnitt'),cut,group,steps,selected=0,started=false;
 let sceneEnd=null,waiting=null,rate=1,token=0,themeWas;
 const activeTab=()=>steps?.[selected];
 const updateCount=n=>String(n).padStart(2,'0');
 function updateStep(k){
   selected=Math.min(steps.length-1,Math.max(k,0));
   steps.forEach((li,n)=>{
     const btn=$('button',li);
     if(n===selected)btn.setAttribute('aria-current','step');else btn.removeAttribute('aria-current');
   });
   const unit=activeTab();
   $('[data-count]').textContent=updateCount(selected+1)+' / '+updateCount(steps.length);
   $('[data-role]').textContent=$('b',unit).textContent;
   $('[data-description]').textContent=$('p',unit).textContent;
   $('[data-before]').disabled=selected===0;$('[data-after]').disabled=selected===steps.length-1;
 }
 function interaction(still=false){
   started=true;
   video.controls=!still;
   start.hidden=!still;
   start.classList.toggle('from-here',still);
   start.setAttribute('aria-label',still?"Reproducir desde este capítulo":"Reproducir vídeo");
 }
 function revealMovie(){
   const box=video.getBoundingClientRect();
   const bar=$('.topbar').getBoundingClientRect().bottom;
   if(box.top<bar-1||box.bottom>innerHeight+1)sheet.scrollIntoView({block:'start',behavior:'instant'});
 }
 function syncPlayer(){
  $('span',playOne).textContent=sceneEnd!==null&&!video.paused?"Pausar escena":"Reproducir escena";
  playOne.classList.toggle('running',sceneEnd!==null&&!video.paused);
 }
 function place(t){
   token++;
   const v=token;
   if(waiting)video.removeEventListener('loadedmetadata',waiting);
   waiting=null;
   function jump(){
    if(v!==token)return;
    video.currentTime=t;video.playbackRate=rate;
   }
   if(video.readyState>=1)jump();
   else{
    waiting=jump;video.addEventListener('loadedmetadata',jump,{once:true});
    if(video.networkState!==HTMLMediaElement.NETWORK_LOADING)video.load();
   }
 }
 function stopAt(k,ensure=false){
   sceneEnd=null;video.pause();interaction(true);updateStep(k);place(+activeTab().dataset.still);
   // An explicitly chosen still can be shared or reloaded at exactly this chapter.
   const url=new URL(location.href);
   url.searchParams.set('kapitel',activeTab().dataset.unit);
   if(chosen)url.searchParams.set('schnitt',cut);
   try{history.replaceState(null,'',url)}catch{}
   if(ensure)revealMovie();
   syncPlayer()
 }
 function show(type,first=false){
  const old=activeTab()?.dataset.unit||args.get('kapitel');
  const same=cut===type;
  const t=video.currentTime;
  cut=type;
  themeWas=KisunoAppearance.dark;
  const root=(document.documentElement.dataset.base||'')+'assets/home/es/'+(themeWas?'nacht/':'');
  const prefix=(document.documentElement.dataset.base||'')+'assets/film/es/Plan-'+(type==='mobil'?'hoch':'quer')+(themeWas?'-dunkel':'');
  const rel=(report?prefix:root+(type==='mobil'?'Kisuno-Mobile':'Kisuno'))+'.mp4';
  const url=(report?prefix:root+(type==='mobil'?'titel-mobil':'titel'))+'.webp';
  group=$('[data-cut="'+cut+'"]');
  steps=$$('li',group);
  sheet.classList.toggle('vertical',cut==='mobil');
  for(const c of $$('[data-cut]'))c.hidden=c!==group;
  variants.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.take===cut)));
  if(video.getAttribute('src')!==rel){
   if(waiting)video.removeEventListener('loadedmetadata',waiting);
   video.pause();waiting=null;sceneEnd=null;
   video.setAttribute('src',rel);
   video.poster=url;
  }
  $('[data-save-cut]').href=rel;
  if(chosen){
    const href=(report?'/es/projektfilm':'/es/demo')+'?schnitt='+type;
    const next=KisunoAppearance.link(href+((first||started)&&old?'&kapitel='+encodeURIComponent(old):'')+location.hash);
    try{history.replaceState(null,'',next)}catch{}
  }
  const next=steps.findIndex(el=>el.dataset.unit===old);
  updateStep(Math.max(next,0));
  if(started||(first&&old&&next>-1)){
    if(same&&t>0){place(t);interaction(true)}
    else stopAt(next)
  }else{
   video.controls=false;start.hidden=false;
  }
  syncPlayer()
 }
 function playAt(t,single=false){
  interaction();revealMovie();
  sceneEnd=single?(steps[selected+1]?+steps[selected+1].dataset.from-.28:report?36.52:cut==='film'?29.1:28.23):null;
  place(t);video.playbackRate=rate;
  video.play().catch(()=>{syncPlayer()});syncPlayer()
 }
 const automatic=()=>preferred.matches?'mobil':'film';
 for(const btn of variants)btn.onclick=()=>{
  chosen=btn.dataset.take;
  if(chosen!==cut)show(chosen)
 };
 preferred.addEventListener('change',()=>{if(!['film','mobil'].includes(chosen)&&!started)show(automatic())});
 addEventListener('appearancechange',()=>{if(KisunoAppearance.dark!==themeWas)show(cut)});
 video.addEventListener('timeupdate',()=>{
  if(waiting&&video.readyState<1)return;
  if(sceneEnd!==null&&video.currentTime>=sceneEnd){stopAt(selected);return}
  if(!video.paused&&sceneEnd===null){
   const index=Math.max(0,steps.findLastIndex(li=>+li.dataset.from<=video.currentTime));
   if(index!==selected)updateStep(index);
  }
 });
 video.addEventListener('loadedmetadata',()=>{video.playbackRate=rate});
 video.addEventListener('play',()=>{interaction();syncPlayer()});
 video.addEventListener('pause',syncPlayer);
 video.addEventListener('seeked',()=>{
   if(sceneEnd===null&&video.paused){
    const index=Math.max(0,steps.findLastIndex(li=>+li.dataset.from<=video.currentTime));
    if(index!==selected)updateStep(index);
   }
 });
 video.addEventListener('ended',()=>{sceneEnd=null;syncPlayer()});
 for(const item of $$('[data-chapter]'))item.onclick=()=>stopAt(+item.dataset.chapter,true);
 start.onclick=()=>{if(!started)updateStep(0);playAt(+activeTab().dataset.from)};
 $('[data-before]').onclick=()=>stopAt(selected-1);
 $('[data-after]').onclick=()=>stopAt(selected+1);
 $('[data-again]').onclick=()=>{updateStep(0);playAt(0)};
 slower.onclick=()=>{
  rate=rate===1 ? .75 : 1;
  slower.setAttribute('aria-pressed',String(rate!==1));video.playbackRate=rate
 };
 playOne.onclick=()=>{
   if(sceneEnd!==null&&!video.paused)stopAt(selected);
   else playAt(+activeTab().dataset.from,true);
 };
 read.onclick=()=>{
   const open=sheet.classList.toggle('reading');
   read.setAttribute('aria-pressed',String(open));
   $('span',read).textContent=open?"Contraer":"Leer todo";
   if(open){video.pause();sceneEnd=null;syncPlayer()}
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause()});
 show(['mobil','film'].includes(chosen)?chosen:automatic(),true);
})();


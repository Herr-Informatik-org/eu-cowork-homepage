/* A card plays a non-interactive preview and links to the matching interactive example. */
(()=>{
 'use strict';
 const {one,many,clock,text}=AlpinMotion;
 const root=one('#arbeitstag');
 if(!root)return;
 const deck=one('.side-show',root),row=one('.travel',deck),cards=many('[data-day]',row);
 const more=one('.day-more',root),openers=many('.day-link',row);
 const films=cards.map(card=>({
   key:card.dataset.day,template:one('template',card).content,preview:one('.day-film',card),
   duration:+card.dataset.length,poster:+card.dataset.poster
 }));
 document.addEventListener('DOMContentLoaded',init,{once:true});
 function init(){
  let selected=0,railTime,drag,settle,hover,target;
  const max=films.length-1;
  const cancelHover=()=>{clearTimeout(hover);hover=null};
  const motion=()=>!document.body.classList.contains('paused')&&!document.body.classList.contains('keyboard');
  const left=n=>Math.min(cards[n].offsetLeft-cards[0].offsetLeft,row.scrollWidth-row.clientWidth);
  const nearest=()=>row.scrollLeft>=row.scrollWidth-row.clientWidth-2?max:
   cards.reduce((best,card,n)=>Math.abs(left(n)-row.scrollLeft)<Math.abs(left(best)-row.scrollLeft)?n:best,0);
  const active=()=>films[selected];
  function draw(film,t,stage=film.preview){
   if(!stage.firstElementChild)stage.append(film.template.cloneNode(true));
   AlpinFilms(stage.firstElementChild,film.key)(t)
  }
  // Keep adjacent cards on a useful still. Only the selected card needs animation frames.
  const nearby=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(!entry.isIntersecting)continue;
    const film=films[cards.indexOf(entry.target)];
    if(film!==active())draw(film,film.poster);
    nearby.unobserve(entry.target)
   }
  },{rootMargin:'350px'});
  cards.forEach(card=>nearby.observe(card));
  function player(surface,controls,render,name){
   const button=one('.day-play',controls),pauseLabel=button.getAttribute('aria-label');
   const timer=clock(surface,render,{name,duration:()=>active().duration,still:()=>active().poster,threshold:.2});
   function label(){
    const paused=timer.paused();
    button.dataset.paused=String(paused);
    button.setAttribute('aria-label',paused?button.dataset.playLabel:pauseLabel)
   }
   new MutationObserver(label).observe(surface,{attributes:true,attributeFilter:['data-hold']});
   label();
   button.onclick=()=>{timer.toggle();label()};
   return timer
  }
  function choose(n){
   if(selected!==n){
    const old=active();draw(old,old.poster);
    selected=n;
    railTime.reset(railTime.paused()?active().poster:0);
   }
   more.setAttribute('href',openers[n].getAttribute('href'));
   more.setAttribute('aria-labelledby','day-more-text '+openers[n].id);
   cards.forEach((card,j)=>card.classList.toggle('current',n===j));
   for(const b of many('[data-day-step]',root))b.disabled=b.dataset.dayStep==='-1'?n===0:n===max;
   text(one('.slide-count',deck),String(n+1).padStart(2,'0')+' / '+films.length);
   one('.slide-meter span',deck).style.transform='translateX('+100*n+'%)';
  }
  function go(n,smooth=motion()){
   cancelHover();clearTimeout(settle);settle=null;
   n=Math.max(0,Math.min(n,max));choose(n);
   target=left(n);
   row.scrollTo({left:target,behavior:smooth?'smooth':'instant'})
  }
  railTime=player(row,deck,t=>draw(active(),t),'arbeitstag');
  const initial=new URLSearchParams(location.search).get('beispiel');
  go(Math.max(0,films.findIndex(f=>f.key===initial)),false);
  for(const b of many('[data-day-step]',root))b.onclick=()=>go(selected+Number(b.dataset.dayStep));
  row.addEventListener('keydown',e=>{
   const index={ArrowLeft:selected-1,ArrowRight:selected+1,Home:0,End:max}[e.key];
   if(index===undefined)return;
   e.preventDefault();go(index,false);
   if(e.target!==row)openers[selected].focus({preventScroll:true})
  });
  const stop=()=>{target=null;cancelHover()};
  row.addEventListener('wheel',stop,{passive:true});
  function settled(){
   clearTimeout(settle);settle=null;
   if(drag)return;
   if(target===null||Math.abs(row.scrollLeft-target)>2)choose(nearest());
   target=null
  }
  row.addEventListener('scroll',()=>{
   cancelHover();clearTimeout(settle);
   if(!drag)settle=setTimeout(settled,145)
  },{passive:true});
  if('onscrollend' in row)row.addEventListener('scrollend',()=>{
   if(settle&&target===null)settled()
  });
  cards.forEach((card,n)=>{
   openers[n].addEventListener('click',()=>choose(n));
   openers[n].addEventListener('focus',()=>{if(document.body.classList.contains('keyboard'))go(n,false)});
   card.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||drag||!motion()||selected===n||hover||(!e.movementX&&!e.movementY))return;
    hover=setTimeout(()=>{
     hover=null;const r=card.getBoundingClientRect();
     if(!drag&&r.left>=0&&r.right<=innerWidth)choose(n)
    },215)
   });
   card.addEventListener('pointerleave',()=>cancelHover());
  });
  // Let a normal click follow the card link. Capture only after a mouse drag starts.
  // Touch and trackpads keep their native scrolling and link behaviour.
  row.addEventListener('pointerdown',e=>{
   stop();
   if(e.pointerType!=='mouse'||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   drag={id:e.pointerId,x:e.clientX,start:row.scrollLeft,from:nearest()};
  });
  row.addEventListener('pointermove',e=>{
   if(drag?.id!==e.pointerId)return;
   const dx=drag.x-e.clientX;
   if(!drag.moved){
    if(Math.abs(dx)<6)return;
    row.setPointerCapture(e.pointerId);
    drag.moved=true;row.classList.add('dragging')
   }
   row.scrollLeft=drag.start+dx
  });
  function release(e){
   if(drag?.id!==e.pointerId)return;
   const {start,from,moved}=drag;drag=null;
   if(!moved)return;
   const near=nearest(),dx=row.scrollLeft-start;
   row.classList.remove('dragging');
   go(near===from&&Math.abs(dx)>45?from+Math.sign(dx):near)
  }
  row.addEventListener('pointerup',release);
  row.addEventListener('pointercancel',release);
  row.addEventListener('lostpointercapture',release);
  row.addEventListener('pointerleave',e=>{if(!drag?.moved)release(e)});
  new ResizeObserver(()=>{
   if(!drag){
    row.scrollTo({left:left(selected),behavior:'instant'});
   }
  }).observe(row)
 }
})();

(()=>{
'use strict';
const {one,many,text,ease,style}=AlpinMotion;
const art=one('[data-network]'),sources=many('.pick-systems button',art),destinations=many('.pick-dest button',art),hosts=many('.pick-host button',art);
const incoming=many('.incoming .thread',art),outgoing=many('.outgoing .thread',art);
let source=sources[2],destination=destinations[0],host=hosts[0];
function route(button,initial=false){
 if(sources.includes(button))source=button;
 if(destinations.includes(button))destination=button;
 if(hosts.includes(button))host=button;
 KisunoDemo.select(hosts,host);
 KisunoDemo.select(sources,source);KisunoDemo.select(destinations,destination);
 incoming.forEach((el,j)=>el.classList.toggle('chosen',sources[j]===source));
 outgoing.forEach((el,j)=>el.classList.toggle('chosen',destinations[j]===destination));
 const link=one('[data-route-link]');
 link.setAttribute('href','/es/daten?host='+(host.dataset.host==='own'?'server':'hosting')+'&region='+destination.dataset.channel+(source.dataset.channel==='m365'?'&task=termin':''));
 if(initial)return;
 if(host===button)KisunoDemo.animate(one('.host-title .k-sign',art),[{transform:'scale(.92)'},{transform:'scale(1)'}],{duration:260})
}
for(const group of [sources,hosts,destinations]){
 group.forEach(btn=>btn.onclick=()=>route(btn));KisunoDemo.arrows(group,btn=>route(btn))
}
route(source,true);
KisunoDemo.schedule(art,ok=>art.dataset.flow=String(ok));

// Horizontal gestures never intercept ordinary vertical scrolling.
const wall=one('.case-reel'),belt=one('.case-belt'),stories=many('.single-case'),labels=many('[data-case]'),count=one('[data-count]');
let active=0,gesture=null,swiped=false,after=0,pan=0;
const reduced=()=>document.body.classList.contains('paused')||document.body.classList.contains('keyboard');
function update(index,{initial=false,chosen=false}={}){
 const prev=active;
 active=(index+stories.length)%stories.length;
 const changed=prev!==active;
 if(changed&&stories[prev].contains(document.activeElement))wall.focus({preventScroll:true});
 stories.forEach((el,j)=>{el.inert=j!==active;el.setAttribute('aria-hidden',String(j!==active))});
 KisunoDemo.select(labels,labels[active]);
 const dx=-100*active;
 belt.classList.toggle('switching',!initial&&!reduced());
 style(belt,'transform',`translate3d(${dx}%,0,0)`);
 if(!initial&&changed){
   if(Math.abs(active-prev)>1){
    belt.classList.remove('switching');
    KisunoDemo.animate(stories[active],[{opacity:.25},{opacity:1}],{duration:280})
   }
   KisunoDemo.animate(one('.case-story',stories[active]),[{opacity:.25,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:330,delay:75,fill:'backwards'});
   text(one('[data-case-now]'),stories[active].getAttribute('aria-label')+'. '+one('h3',stories[active]).textContent)
 }
 count.firstChild.nodeValue=String(active+1).padStart(2,'0')+' ';
 if(chosen){
   try{const u=new URL(location.href);u.searchParams.set('praxis',stories[active].dataset.example);u.hash='branchen';history.replaceState(null,'',u)}catch{}
 }
}
const go=n=>update(n,{chosen:true});
labels.forEach((button,j)=>button.onclick=()=>go(j));
KisunoDemo.arrows(labels,btn=>go(labels.indexOf(btn)));
for(const btn of many('.story-tools button'))btn.onclick=()=>go(active+Number(btn.dataset.step));
wall.addEventListener('keydown',e=>{
 const n={ArrowRight:active+1,ArrowLeft:active-1,Home:0,End:stories.length-1}[e.key];
 if(n!=null){e.preventDefault();go(n)}
});
wall.addEventListener('wheel',e=>{
 if(e.ctrlKey||Math.abs(e.deltaX)<Math.max(2,Math.abs(e.deltaY)*1.5))return;
 e.preventDefault();
 const time=performance.now();
 if(time<after)return;
 pan+=e.deltaX;
 if(Math.abs(pan)>34){go(active+Math.sign(pan));after=time+765;pan=0}
},{passive:false});
wall.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 swiped=false;gesture={id:e.pointerId,x:e.clientX,y:e.clientY,start:e.timeStamp,moving:false}
});
wall.addEventListener('pointermove',e=>{
 if(!gesture||gesture.id!==e.pointerId)return;
 let dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
 if(!gesture.moving){
  if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){gesture=null;return}
  if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)*1.25)return;
  gesture.moving=true;swiped=true;wall.setPointerCapture(e.pointerId);belt.classList.remove('switching');
 }
 if(reduced())return;
 if((active===0&&dx>0)||(active===stories.length-1&&dx<0))dx*=.14;
 style(belt,'transform',`translate3d(calc(${-active*100}% + ${dx}px),0,0)`)
});
function up(e){
 if(!gesture||gesture.id!==e.pointerId)return;
 const dx=e.clientX-gesture.x,dt=e.timeStamp-gesture.start;
 const drag=gesture.moving;gesture=null;
 if(drag&&e.type==='pointerup'&&(Math.abs(dx)>.12*wall.clientWidth||(Math.abs(dx)>33&&dt<495)))go(active+(dx<0?1:-1));
 else if(drag)update(active);
 if(drag)setTimeout(()=>swiped=false,110)
}
wall.addEventListener('pointerup',up);wall.addEventListener('pointercancel',up);
// Touch devices implicitly capture the initial child (often a heading).
// Its release bubbles during the handover to the carousel. Only the
// carousel's own release ends an unfinished drag.
wall.addEventListener('lostpointercapture',e=>{if(e.target===wall)up(e)});
wall.addEventListener('click',e=>{if(swiped){e.preventDefault();e.stopPropagation()}},true);
const requested=new URLSearchParams(location.search).get('praxis');
update(Math.max(0,stories.findIndex(story=>story.dataset.example===requested)),{initial:true});
})();

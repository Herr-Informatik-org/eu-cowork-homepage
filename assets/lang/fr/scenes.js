/* Only local sample data. The graph never takes control away from a pointer or keyboard user. */
(()=>{
'use strict';
const $=(s,e=document)=>e.querySelector(s),all=(s,e=document)=>[...e.querySelectorAll(s)];
const body=document.body;
const touch=matchMedia('(hover:hover) and (pointer:fine)');
const held=()=>body.classList.contains('paused')||document.hidden;
const blocked=()=>held()||!!$('dialog[open]');
const select=(items,selected)=>items.forEach(el=>el.setAttribute('aria-pressed',String(el===selected)));
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
function arrows(items,callback){
 for(const [idx,item] of items.entries())item.addEventListener('keydown',e=>{
   const j={ArrowUp:idx-1,ArrowLeft:idx-1,ArrowRight:idx+1,ArrowDown:idx+1,Home:0,End:items.length-1}[e.key];
   if(j===undefined)return;
   e.preventDefault();
   const next=items[(j+items.length)%items.length];next.focus({preventScroll:true});callback(next);
 });
}
function animate(el,frames,opts){
 if(!el||blocked()||body.classList.contains('keyboard')||!el.animate)return;
 for(const a of el.getAnimations())if(a.id==='kinetic')a.cancel();
 el.animate(frames,{id:'kinetic',duration:210,easing:'cubic-bezier(.23,1,.32,1)',...opts});
}
const actions=[];
function schedule(el,callback){
 let active=false;
 function notify(){callback(active&&!blocked()&&!!el.getClientRects().length)}
 const ob=new IntersectionObserver(entries=>{active=entries.at(-1).isIntersecting;notify()},{threshold:.04});
 ob.observe(el);
 actions.push(notify);
}
const refresh=()=>actions.forEach(fn=>fn());
for(const type of ['kisuno-motion','appearancechange','kisuno-layout'])addEventListener(type,refresh);
addEventListener('pageshow',refresh);
document.addEventListener('visibilitychange',refresh);
for(const g of all('[data-graph]')){
 const btns=all('[data-month]',g),tip=$('.probe-tip',g),point=$('.probe-pointer',g),scene=g.closest('.product-set');
 const both=scene?all('.k-graph',scene):[g];
 let active=-1,manual=false,cycle=0,timer,turn=0,run=false,hovered=false,hasFocus=false,pinned=false,endTimer;
 const seq=[2,4,5,3,4,5];
 function place(j,auto=false){
  const prev=active;
  if(j===active)return;
  active=j;
  const b=btns[j],num=+b.dataset.margin;
  select(btns,b);
  for(const k of both){
   k.dataset.active=String(j);
   for(const sel of ['.plot-dot','.bar-lane'])all(sel,k).forEach((u,n)=>u.classList.toggle('selected',j===n));
   k.style.setProperty('--guide',((j+.5)*100/6)+'%');k.style.setProperty('--level',100-num*2.5+'%');
   k.style.setProperty('--high',num<22?'6%':'0%');
   const guide=$('.probe-tip',k);
   $('strong',guide).textContent=b.dataset.title;$('span',guide).textContent='CHF '+b.dataset.sales;$('em',guide).textContent=num+" % de marge";
  }
  if(scene){
   $('.read-month b',scene).textContent=b.dataset.title+' · '+num+" % de marge";
   $('.read-month span',scene).textContent='CHF '+b.dataset.sales+" de chiffre d’affaires"
  }
  if(prev!==-1){
   animate(tip,[{opacity:.2,transform:'translateY(4px) scale(.98)'},{opacity:1,transform:'none'}],{duration:auto?225:130});
  }
 }
 function next(){
   clearTimeout(timer);if(manual||!run||blocked())return;
   const j=seq[cycle++%seq.length],dy=(+btns[active].dataset.margin- +btns[j].dataset.margin)*2.5;
   const rect=$('.plot',g).getBoundingClientRect(),x=(j-active)*rect.width/6,y=dy*rect.height/100;
   if(j!==active){
    animate(point,[{transform:'none'},{transform:'translate('+x*.42+'px,'+(y*.5+rect.height*.16)+'px)',offset:.44},{transform:'translate('+x+'px,'+y+'px)'}],{duration:580,fill:'forwards',easing:'cubic-bezier(.49,.025,.19,1)'});
    endTimer=setTimeout(()=>{point.getAnimations().filter(a=>a.id==='kinetic').forEach(a=>a.cancel());if(!manual&&!blocked())place(j,true)},569)
   }
   timer=setTimeout(next,j===5?4100:2720);
 }
 function stop(){
   clearTimeout(timer);clearTimeout(endTimer);
   point.getAnimations().filter(a=>a.id==='kinetic').forEach(a=>a.cancel());
 }
 function hold(){
   stop(); manual=hovered||hasFocus||pinned;
   g.classList.toggle('manual',manual);
   scene?.classList.toggle('inspect-month',manual);
   if(!manual&&run)timer=setTimeout(next,3850)
 }
 function pick(b){place(+b.dataset.month)}
 btns.forEach(b=>{
   b.onpointerenter=e=>{if(touch.matches&&e.pointerType!=='touch'){hovered=true;hold();pick(b)}};
   b.onfocus=()=>{hasFocus=true;hold();pick(b)};
   b.onclick=()=>{pinned=true;hold();pick(b)}
 });
 arrows(btns,pick);
 g.addEventListener('pointerleave',()=>{hovered=false;hold()});
 g.addEventListener('focusout',e=>{if(!g.contains(e.relatedTarget)){hasFocus=false;hold()}});
 g.addEventListener('keydown',e=>{if(e.key==='Escape'){pinned=false;hasFocus=false;hold()}});
 document.addEventListener('pointerdown',e=>{if(pinned&&!g.contains(e.target)){pinned=false;hasFocus=false;hold()}},{passive:true});
 place(5);
 schedule(g,v=>{run=v;hold()});
}
const sky=$('[data-sky]');
if(sky){
 const bs=all('[data-example-id]',sky),results=all('[data-question]',sky),text=$('.question-line span',sky),ui=$('.question-line',sky);
 let typing,selected=0,word=results[0].dataset.question;
 function reveal(b,manual,again){
   const next=+b.dataset.exampleId,changed=next!==selected;selected=next;
   const active=results[selected];
   clearInterval(typing);
   select(bs,b);
   word=active.dataset.question;
   ui.setAttribute('aria-label',word);
   text.setAttribute('aria-hidden','true');
   const smooth=!blocked()&&!body.classList.contains('keyboard');
   if(smooth){
     let n=manual?0:Math.min(9,word.length);
     text.textContent=word.slice(0,n);
     typing=setInterval(()=>{
       if(blocked()||n>=word.length){clearInterval(typing);text.textContent=word;return}
       n++;text.textContent=word.slice(0,n)
     },manual?18:28);
   }else text.textContent=word;
   results.forEach((el,j)=>el.hidden=j!==next);
   if(smooth){
     animate(active,[{opacity:.28,transform:'translateY(7px) scale(.991)'},{opacity:1,transform:'none'}],{duration:260});
     const plot=$('.k-graph',active);
     if(plot){
      plot.classList.remove('plot-in');
      requestAnimationFrame(()=>requestAnimationFrame(()=>plot.classList.add('plot-in')));
     }
   }
   if(changed||again)refresh();
 }
 bs.forEach(b=>b.onclick=()=>reveal(b,true));
 arrows(bs,b=>reveal(b,true));
 $('[data-again]',sky).onclick=()=>reveal(bs[selected],true,true);
 reveal(bs[+new URLSearchParams(location.search).get("frage")]||bs[0],false);
 addEventListener('kisuno-motion',()=>{if(blocked()){clearInterval(typing);text.textContent=word}});
 const row=all('[data-cost-id]',sky);
 function pickCost(b){
   select(row,b);$('.cost-ring b',sky).textContent=$('b',b).textContent;
   $('.cost-ring small',sky).textContent=$('span',b).firstChild.textContent;
   all('circle', $('.cost-ring',sky)).forEach((p,n)=>p.style.opacity=+b.dataset.costId===n?'1':'.42')
 }
 function onPick(group,set){
  group.forEach(b=>{
    b.onclick=()=>set(b);
    b.onpointerenter=e=>{if(touch.matches&&e.pointerType!=='touch')set(b)};
    b.onfocus=()=>set(b);
  });
  arrows(group,set)
 }
 onPick(row,pickCost);
 const plan=all('button[data-plan]',sky);
 onPick(plan,b=>{
   select(plan,b);
   $('.plan-detail span',sky).textContent=b.getAttribute('aria-label').replaceAll(', ',' · ');
 });
}
const deck=$('.sheet-scene');
if(deck){
 const steps=all('[data-file-id]'),items=all('[data-sheet]',deck);
 const labels=["Chiffre d’affaires et coûts vérifiés","Brouillon Word créé","PDF créé"];
 const show=b=>{
   const n=+b.dataset.fileId;deck.dataset.docStep=n;select(steps,b);
   $('.prompt-note small span',deck).textContent=labels[n];
   all('[data-save]',deck).forEach((e,k)=>e.hidden=k!==n);
   items.forEach((e,k)=>e.dataset.position=(2+k-n+3)%3);
   animate($('.prompt-note',deck),[{transform:'translateY(5px) scale(.985)',opacity:.72},{transform:'none',opacity:1}]);
 };
 steps.forEach(b=>b.onclick=()=>show(b));arrows(steps,show);
 const fileID=['excel','word','pdf'].indexOf(new URLSearchParams(location.search).get('datei'));
 show(steps[fileID<0?2:fileID]);
}
for(const tour of all('.touch-tour')){
 const pop=tour.closest('dialog'),allStops=all('[data-stop]',tour),stops=all('.hot-location',tour),articles=all('.stop-copy article',tour),
       next=$('[data-tour-next]',tour),back=$('[data-tour-back]',tour);
 let index=0,timer;
 function move(n){
  clearTimeout(timer);
  n=(n+articles.length)%articles.length;
  tour.dataset.tourActive=n;
  articles.forEach((e,j)=>e.hidden=n!==j);
  all(".magnified>div",tour).forEach((e,j)=>e.hidden=n!==j);
  allStops.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.stop===n)));
  $('span',next).textContent=n===articles.length-1?"Recommencer":"Suivant";
  back.disabled=n===0;
  if(index!==n&&!held()&&!body.classList.contains('keyboard')){
    const target=articles[n];target.getAnimations().forEach(a=>a.cancel());
    target.animate([{opacity:.22,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:210,easing:'cubic-bezier(.23,1,.32,1)'});
  }
  index=n;
 }
 next.onclick=()=>move(index+1);back.onclick=()=>move(index-1);
 allStops.forEach(b=>{
   const n=+b.dataset.stop;
   b.onclick=()=>move(n);b.onfocus=()=>{if(body.classList.contains('keyboard'))move(n)};
   b.onpointerenter=e=>{if(touch.matches&&e.pointerType!=='touch'){clearTimeout(timer);timer=setTimeout(()=>move(n),68)}};
   b.onpointerleave=()=>clearTimeout(timer);
 });
 for(const arr of [stops,all('.tour-select button',tour)])arrows(arr,b=>move(+b.dataset.stop));
 pop?.addEventListener('tour-start',()=>move(0));
 move(0);
}
window.KisunoDemo={schedule,animate,refresh,arrows,blocked,held,select};
})();


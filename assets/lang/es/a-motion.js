/* An animation clock is local to each visible surface. Nothing runs behind a dialog. */
(()=>{
'use strict';
const one=(q,r=document)=>r.querySelector(q);
const many=(q,r=document)=>[...r.querySelectorAll(q)];
const bound=x=>Math.max(0,Math.min(x,1));
const lin=(t,a,b)=>bound((t-a)/(b-a));
const ease=(t,a,b)=>{let x=lin(t,a,b);return x*x*(3-2*x)};
const out=(t,a,b)=>1-(1-lin(t,a,b))**3;
const win=(t,a,b,ms=260)=>ease(t,a,a+ms)*(1-ease(t,b,b+ms));
const mix=(a,b,x)=>a+(b-a)*x;
const fixed=x=>Math.round(x*10000)/10000;
const writes=new WeakMap();
function style(el,prop,value){
 if(!el)return;
 let last=writes.get(el);
 if(!last){last={};writes.set(el,last)}
 if(last[prop]===value)return;
 last[prop]=value;
 if(prop.startsWith('--'))el.style.setProperty(prop,value);
 else el.style[prop]=value;
}
function text(el,value){if(el&&el.textContent!==value)el.textContent=value}
function alpha(el,value){style(el,'opacity',fixed(bound(value)))}
function move(el,x=0,y=0,scale=1,angle=0){
 style(el,'transform',`translate3d(${fixed(x)}%,${fixed(y)}%,0) scale(${fixed(scale)}) rotate(${fixed(angle)}deg)`)
}
function appear(el,f,dy=7,s=.985){alpha(el,f);move(el,0,dy*(1-f),mix(s,1,f))}
function typing(el,t,a,b,content,empty=''){
 const n=bound(lin(t,a,b)+.018*Math.sin(lin(t,a,b)*8*Math.PI));
 const chars=Math.min(content.length,Math.ceil(n*content.length));
 text(el,t<a?empty:content.slice(0,chars));el.classList.toggle('writing',t>=a&&t<b+260)
}
function nodes(root){
 const cache=new Map();
 return [q=>{if(!cache.has(q))cache.set(q,one(q,root));return cache.get(q)},q=>many(q,root)]
}
// Measured destinations, including the selected points in the graph. Measurements are reused until resize.
function cursor(root,pointer){
 let coords=new Map(),invalidate=()=>coords.clear();
 const ro=new ResizeObserver(invalidate);ro.observe(root);
 document.fonts?.ready.then(invalidate);
 function measure(p){
  if(Array.isArray(p))return p;
  if(coords.has(p))return coords.get(p);
  const b=root.getBoundingClientRect(),r=(typeof p==='string'?one(p,root):p).getBoundingClientRect();
  if(!b.width||!b.height)return [0,0];
  let point=[100*(r.x+r.width/2-b.x)/b.width,100*(r.y+r.height/2-b.y)/b.height];
  coords.set(p,point);return point
 }
 function place(t,stops,show=1,taps=[]){
  let i=0;while(i+1<stops.length&&t>=stops[i+1][0])i++;
  const [a,p]=stops[i],[b,q,bend=0]=stops[i+1]||[a+1,p];
  const f=ease(t,a,b),[x,y]=measure(p),[X,Y]=measure(q);
  const px=mix(x,X,f),py=mix(y,Y,f)-bend*Math.sin(f*Math.PI);
  const press=taps.reduce((x,n)=>Math.max(x,win(t,n-92,n,95)),0);
  style(pointer,'transform',`translate3d(${fixed(px)}%,${fixed(py)}%,0)`);
  style(one('svg',pointer),'transform',`rotate(-7deg) scale(${fixed(1-.18*press)})`);
  alpha(pointer,show)
 }
 place.clear=invalidate;place.destroy=()=>ro.disconnect();
 return place
}
function clock(root,draw,{duration,finish,still=0,name,threshold=.24,enabled=()=>true}={}){
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const body=document.body;
 let inView=false,stamp,raf,localPause=false,override=false,running=false,frozen=false;
 const globallyPaused=()=>body.classList.contains('paused');
 const durationMs=()=>typeof duration==='function'?duration():duration;
 const poster=()=>typeof still==='function'?still():still;
 let t=globallyPaused()?poster():0;
 function tick(now){
  if(!running)return;
  t+=stamp===undefined?0:Math.min(105,now-stamp);stamp=now;
  if(t>=durationMs()){t%=durationMs();finish?.()}
  draw(t);
  if(running)raf=requestAnimationFrame(tick)
 }
 function sync(){
  const modal=one('dialog[open]');
  const ok=!frozen&&inView&&!document.hidden&&(!modal||modal.contains(root))&&(!globallyPaused()||override)&&!localPause&&enabled();
  root.dataset.playing=String(ok);
  root.dataset.hold=String(localPause||(globallyPaused()&&!override));
  if(ok===running)return;
  running=ok;cancelAnimationFrame(raf);stamp=undefined;
  if(ok)raf=requestAnimationFrame(tick)
 }
 const io=new IntersectionObserver(entries=>{
  const last=entries.at(-1);inView=last.isIntersecting&&last.intersectionRatio>=threshold-.001;sync()
 },{threshold:[0,threshold]});
 io.observe(root);
 const reset=(time=0)=>{stamp=undefined;t=time;draw(t);sync()};
 let prev=globallyPaused();
 addEventListener('kisuno-motion',()=>{
  const next=globallyPaused();
  if(prev!==next){
   override=false;
   if(next&&reduced.matches)reset(poster());
   if(!next){localPause=false;if(reduced.matches)reset()}
  }
  prev=next;sync()
 });
 document.addEventListener('visibilitychange',sync);
 document.addEventListener('close',sync,true);
 for(const type of ['pageshow','kisuno-layout','appearancechange'])addEventListener(type,sync);
 new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['open'],subtree:true});
 draw(t);sync();
 const api={reset,sync,current:()=>t,paused:()=>localPause||(globallyPaused()&&!override),
  toggle(){if(api.paused()){override=true;localPause=false}else localPause=true;sync()},
  hold(){localPause=true;sync()}
 };
 // Only the frame-capture harness injects a receiver, with no public seek control.
 window.__captureKisuno?.(name,{frame(at){frozen=true;reset(at)},resume(){frozen=false;sync()},duration:durationMs});
 return api
}
window.AlpinMotion={one,many,bound,lin,ease,out,win,mix,fixed,style,alpha,move,appear,text,typing,nodes,cursor,clock};
})();

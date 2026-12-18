/* The microphone is a visual simulation. No recording APIs used. */
(()=>{
 'use strict';
 const root=document.querySelector('[data-voice]');if(!root)return;
 const $=q=>root.querySelector(q),all=q=>[...root.querySelectorAll(q)];
 // Keep the mobile demonstration out of the initial transfer. The dedicated
 // app page and the isolated study have real images from the first paint.
 let assetsReady=!$('source[data-standby]'),warming=false;
 if(!assetsReady){
  const stage=$('.phone-shot');
  const closer=new IntersectionObserver(items=>{if(items.some(e=>e.isIntersecting))prime()},{rootMargin:'680px 0px'});
  function prime(){
   if(warming)return;
   warming=true;closer.disconnect();
   const media=all('.phone-shot img');
   media.forEach(i=>i.loading='eager');
   all('source[data-standby]').forEach(s=>s.remove());
   requestAnimationFrame(async()=>{
    await Promise.allSettled(media.map(img=>img.decode()));
    assetsReady=true;sync()
   });
  }
  if(location.hash==='#mobile')prime();else closer.observe(stage);
  root.addEventListener('focusin',prime,{once:true});
 }
 const indicator=$('.voice-play'),duration=18000,times=[0,2010,8570,13390,duration];
 const rec=$('.listening small'),transcript=$('.mini-transcript span'),data="Preventivo entro venerdì, pianta a Nina. Trova un orario giovedì con Nina e Luca.";
 const bars=all('.mini-wave i'),strands=all('.aura path');
 let lastWave=-100;
 function waveform(time,opacity){
   alpha('.aura',opacity);
   if((opacity<.01||Math.abs(time-lastWave)<33)&&time>lastWave)return;
   lastWave=time;
   const phase=time/480;
   strands.forEach((node,k)=>{
    const points=[];
    for(let j=0;j<=90;j++){
      const x=j/90,y=74+Math.sin(Math.PI*x)**2.1*(Math.sin(8.53*x + phase*4.12+k*.27)*14+Math.cos(15*x-phase*2.23+k*.363)*23+Math.sin(32*x-phase*2.82+k*.284)*13);
      points.push((j?'L':'M')+4*j+' '+y.toFixed(2))
    }
    node.setAttribute('d',points.join(' '))
   })
 }
 const span=(v,a,b)=>Math.min(1,Math.max(0,(v-a)/(b-a)));
 const ramp=(v,a,b)=>{const t=span(v,a,b);return t*t*(3-2*t)};
 const show=(t,a,b,j=230)=>ramp(t,a,a+j)*(1-ramp(t,b,b+j));
 const nodes=new Map(),el=s=>{if(!nodes.has(s))nodes.set(s,$(s));return nodes.get(s)};
 const paint=(n,key,value)=>{const a=el(n);if(a.style[key]!==String(value))a.style[key]=String(value)};
 const alpha=(q,o)=>paint(q,'opacity',o.toFixed(3));
 const shift=(q,x,y,s)=>paint(q,'transform','translate3d('+x.toFixed(3)+'%,'+y.toFixed(3)+'%,0) scale('+s.toFixed(4)+')');
 let t=0,visible=false,user=false,stopped=false,raf,prev=null,frame=-1,mirrored='';
 function draw(value,force=false){
  const m=Math.min(value,duration-1),j=times.findLastIndex(s=>s<=m);
  if(root.dataset.cue!==String(j))root.dataset.cue=String(j);
  if(!force&&frame===Math.floor(m/17))return;frame=Math.floor(m/17);
  const z=ramp(m,1180,2560)*(1-ramp(m,7320,8840));
  const pan=ramp(m,8910,9780)*(1-ramp(m,11920,13030));
  const cal=ramp(m,13230,14310)*(1-ramp(m,16430,17500));
  shift('.handheld',45*z+42*pan+17*cal,-19*z+84*pan+37*cal,1+1.01*z+.83*pan+.40*cal);
  const finger=show(m,390,1370,320)+show(m,6590,7380,180);
  const down=show(m,960,1150,110)+show(m,6920,7090,105);
  alpha('.sim-finger',finger);
  shift('.sim-finger',-198*(1-ramp(m,370,1040)),19*(1-ramp(m,390,1040)),1.23-.42*down);
  shift('.mic-control',0,0,1-.16*down);
  const tap=ramp(m,990,1670);
  alpha('.mic-control b',show(m,950,1230,370));shift('.mic-control b',0,0,1+.94*tap);
  const record=show(m,1120,7040),ready=show(m,1110,7700);
  alpha('.mobile-input .halo',ready*.95);alpha('.mic-control .ico-check',ready);
  alpha('.mic-control .ico-mic',1-ready);alpha('.ios-placeholder',1-record);
  alpha('.listening',record);
  const label=show(m,1950,6880,255);
  waveform(m,show(m,2050,6840,416));
  alpha('.title-shield',show(m,1170,14320,260));
  alpha('.audio-label',label);shift('.audio-label',0,-10*(1-label),.98+.02*label);
  const seconds=span(m,1190,7100)*6;
  const elapsed='0:0'+Math.floor(seconds);if(rec.textContent!==elapsed)rec.textContent=elapsed;
  if(record>0||force)bars.forEach((b,k)=>{const v=Math.sin(m*.008+k*.841)*.38+Math.sin(m*.016-k*.28)*.42;const a=(.22+Math.abs(v)*(.82+Math.sin(k*.25)*.17))*(.68+.33*Math.sin(m*.0041)**2);b.style.transform='scaleY('+a.toFixed(3)+')'});
  const sentence=m>7890?'':data.slice(0,Math.floor(span(m,2020,6410)*data.length));
  if(sentence!==mirrored){transcript.textContent=sentence;mirrored=sentence}
  const send=ramp(m,7570,8530);
  alpha('.mobile-input',1-show(m,7380,17000));
  alpha('.sent-bubble',show(m,7550,8500,214));shift('.sent-bubble',0,460*(1-send),.9+.1*send);
  alpha('.ios-plan',show(m,8420,13200,370));
  alpha('.ios-done',show(m,12990,16960,380));
  alpha('.hi-tasks',show(m,9550,11730,330));alpha('.hi-time',show(m,14150,16220,300));
  const finish=show(m,14390,16560,335);alpha('.phone-reminder',finish);shift('.phone-reminder',0,16*(1-finish),.98+.02*finish);
 }
 function tick(now){
   t=(t+(prev===null?0:Math.min(now-prev,115)))%duration;
   prev=now;draw(t);
   raf=requestAnimationFrame(tick)
 }
 function sync(){
   cancelAnimationFrame(raf);prev=null;
   const ok=!testing&&assetsReady&&visible&&!document.hidden&&!stopped&&!document.querySelector('dialog[open]')&&(!document.body.classList.contains('paused')||user);
   root.dataset.voicing=String(ok);indicator.setAttribute('aria-label',ok?"Metti in pausa la dettatura":"Riproduci la dettatura");
   if(ok)raf=requestAnimationFrame(tick)
 }
 let testing=false;
 window.__captureKisuno?.('mobile',{frame(t0){testing=true;stopped=true;t=t0;draw(t0,true);sync()},resume(){testing=false;stopped=false;sync()},duration:()=>duration});
 function jump(time,freeze=true){
   stopped=freeze;user=true;t=Math.min(duration-1,time);draw(t,true);sync()
 }
 indicator.onclick=()=>{stopped=root.dataset.voicing==='true';user=true;sync()};
 $('.voice-repeat').onclick=()=>jump(0,false);
 const io=new IntersectionObserver(entries=>{visible=entries.at(-1).isIntersecting;sync()},{threshold:.13});io.observe($('.speaker-shot'));
 addEventListener('kisuno-motion',()=>{user=false;sync()});
 document.addEventListener('visibilitychange',sync);
 new MutationObserver(sync).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['open']});
 root.addEventListener('voice-overlay',sync);
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 if(root.closest('.mobile-page')){
   function reflect(){
     document.body.classList.toggle('paused',reduced.matches);
     user=false;sync()
   }
   reduced.addEventListener('change',reflect);reflect();
 }
 if(reduced.matches)t=10400;
 draw(t,true);sync();

 // Keep the badges focusable so the release date is also available on touch and keyboard.
 const stores=$('.store-downloads'),tip=$('#store-release');
 const hide=()=>{tip.hidden=true};
 const showDate=()=>{tip.hidden=false};
 stores.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'&&e.target.closest('button'))showDate()});
 stores.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!stores.querySelector(':focus-visible'))hide()});
 stores.addEventListener('focusin',showDate);
 stores.addEventListener('focusout',e=>{if(!stores.contains(e.relatedTarget))hide()});
 stores.addEventListener('click',e=>{if(e.target.closest('button'))showDate()});
 document.addEventListener('pointerdown',e=>{if(!stores.contains(e.target))hide()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
})();

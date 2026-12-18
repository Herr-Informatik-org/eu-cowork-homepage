(()=>{
 'use strict';
 const $=q=>document.querySelector(q),lens=$('.lens'),trigger=$('[data-magnify]'),voice=$('[data-voice]');
 const shots=[...lens.querySelectorAll('[data-shot]')];
 // The second chapter is a live transcription. The first still shows that transcript.
 const fromCue=[0,0,1,2];
 let current=0,start=null;
 function go(n){
   current=(n+shots.length)%shots.length;
   for(const [j,shot] of shots.entries())shot.hidden=j!==current;
   $('[data-title]').textContent=(current+1)+' / '+shots.length+' · '+shots[current].dataset.label;
 }
 function sync(){voice.dispatchEvent(new Event('voice-overlay'))}
 trigger.onclick=()=>{
   go(fromCue[+voice.dataset.cue]);
   lens.showModal();sync()
 };
 lens.querySelector('[data-close]').onclick=()=>lens.close();
 lens.addEventListener('close',()=>{start=null;sync();trigger.focus({preventScroll:true})});
 lens.onclick=e=>{if(e.target===lens)lens.close()};
 $('[data-minus]').onclick=()=>go(current-1);
 $('[data-plus]').onclick=()=>go(current+1);
 lens.addEventListener('keydown',e=>{
   const target={ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:shots.length-1}[e.key];
   if(target!==undefined){e.preventDefault();go(target)}
 });
 lens.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 lens.addEventListener('touchcancel',()=>start=null,{passive:true});
 lens.addEventListener('touchend',e=>{
   if(!start)return;
   const x=e.changedTouches[0].clientX-start.clientX,y=e.changedTouches[0].clientY-start.clientY;
   if(Math.abs(x)>48&&Math.abs(x)>Math.abs(y)*1.5)go(current+(x<0?1:-1));
   start=null;
 },{passive:true});
})();

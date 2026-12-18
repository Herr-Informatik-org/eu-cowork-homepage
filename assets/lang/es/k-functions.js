(() => {
 'use strict';
 const notes=Array.from(document.querySelectorAll('[data-about]'));
 const back=document.querySelector('[data-back-to-day]');
 function select(key){
  const next=notes.find(n=>n.dataset.about===key)||notes[0];
  for(const n of notes)n.hidden=n!==next;
  back.href='/es?beispiel='+next.dataset.about+'#arbeitstag';
 }
 select(new URLSearchParams(location.search).get('beispiel'));
 window.addEventListener('kisuno-example',event=>select(event.detail.key));
})();

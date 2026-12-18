(() => {
 'use strict';
 const one=selector=>document.querySelector(selector);
 const tasks=[...document.querySelectorAll('[data-task]')],hosts=[...document.querySelectorAll('[data-host]')];
 const models=[...document.querySelectorAll('[data-region]')];
 const scene=one('.illustration'),url=new URL(window.location.href);
 const from=(list,key)=>list.find(el=>el.dataset[key]===url.searchParams.get(key))||list[0];
 if(url.searchParams.get('host')==='intern'){
   url.searchParams.set('host','server');url.searchParams.set('region','intern')
 }
 let task=from(tasks,'task'),host=from(hosts,'host'),region=from(models,'region'),step=-1;
 const label=(key,text)=>{const el=one(key);if(el.textContent!==text)el.textContent=text};
 const select=(entries,value)=>entries.forEach(el=>el.setAttribute('aria-pressed',String(el===value)));
 function update(animate=true) {
  const config=host.dataset.host,kind=task.dataset.task;
  const zone=region.dataset.region,owner=config==='server',inhouse=zone==='intern',calendar=kind==='termin';
  const source=calendar?"Calendar":"Minutes",name=owner?"Own server":"Switzerland";
  const model={ch:"Switzerland",eu:'EU',world:"Worldwide",intern:"In-house AI"}[zone];
  const location={ch:"in Switzerland",eu:"in the EU",world:"with an international provider",intern:"on your own hardware"}[zone];
  const platform=owner?"Kisuno runs on your own server.":"Kisuno runs on a hosting partner’s servers in Switzerland.";
  const answer=calendar?"Kisuno suggests Thursday from 14:00 to 14:30. Review the time and add it to the calendar. Guests receive an invitation only when it’s sent.":"Kisuno identifies two jobs for the public works team. References to the minutes make it easy to check the tasks and deadlines before adding them.";
  const material=calendar?"available times from Microsoft 365":"relevant excerpts from the minutes";
  const info=platform+" The model "+location+" processes the question and "+material+'.';
  const heading=inhouse?"Your own AI responds.":zone==='world'?"The model provider decides where processing takes place.":"A model "+location+" responds.";
  const steps=[
   ['platform',"The question arrives in the chat.",platform+' '+(owner?"Your IT team runs the application and database.":"The hosting partner runs the application and database.")],
   ['source',calendar?"Kisuno compares calendars.":"Kisuno searches the minutes.",calendar?"Microsoft 365 provides calendar data for the requested period, subject to the permissions of the signed-in account.":"The minutes are attached as a PDF in the chat. Kisuno looks for decisions about the route to school."],
   ['model',heading,"The model receives the question and "+material+'. '+(inhouse?"Processing requires no external model provider.":zone==='world'?"Processing may also take place outside Switzerland and the EU.":"Processing follows the settings and terms agreed for this model.")],
   ['platform',"The answer appears in the chat.",answer]
  ];
  const state=step===-1?['all',heading,info]:steps[step];
  select(tasks,task);select(hosts,host);select(models,region);
  scene.dataset.config=inhouse?'intern':config;scene.dataset.kind=kind;scene.dataset.node=state[0];
  scene.dataset.step=String(step);
  label('[data-question]',"“"+task.dataset.quote+"”");
  label('[data-label="source"]',source);label('[data-org="source"]',calendar?'Microsoft 365':"PDF in chat");
  label('[data-org="platform"]',name);label('[data-org="model"]',model);
  label('[data-context]',source+'. '+name+". AI model. "+model+'. '+(step===-1?'':"Step "+(step+1)+" of four. "));
  label('[data-result]',state[1]);label('[data-info]',state[2].trim());
  const advancing=step!==-1,back=one('[data-back]'),next=one('[data-next]'),start=one('[data-walk]');
  start.hidden=advancing;
  one('.stepper').hidden=!advancing;one('[data-reset]').hidden=!advancing;
  if(advancing){
   label('[data-position]',(step+1)+' / 4');back.disabled=step===0;
   next.setAttribute('aria-label',step===3?"Show overview":"Next step");
   next.title=next.getAttribute('aria-label')
  }
  if(animate){
   url.searchParams.set('task',kind);url.searchParams.set('host',config);url.searchParams.set('region',zone);
   if(window.KisunoAppearance)url.searchParams.set('modus',window.KisunoAppearance.mode);
   try{history.replaceState(null,'',url.href)}catch{}
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    scene.classList.remove('moved');void scene.offsetWidth;scene.classList.add('moved')
   }
  }
 }
 function goStep(index){
  step=index>3||index<0?-1:index;update();
  const btn=one(step<0?'[data-walk]':'[data-next]');
  if(step<1||document.activeElement.hidden||document.activeElement.disabled)btn.focus({preventScroll:true})
 }
 for(const el of tasks)el.onclick=()=>{task=el;step=-1;update()};
 for(const el of hosts)el.onclick=()=>{host=el;step=-1;update()};
 for(const el of models)el.onclick=()=>{region=el;step=-1;update()};
 one('[data-walk]').onclick=()=>goStep(0);
 one('[data-next]').onclick=()=>goStep(step+1);
 one('[data-back]').onclick=()=>goStep(step-1);
 one('[data-reset]').onclick=()=>goStep(-1);
 scene.addEventListener('keydown',e=>{
  if(step<0||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='Escape'){
    e.preventDefault();goStep(e.key==='Escape'?-1:step+(e.key==='ArrowLeft'?-1:1))
  }
 });
 update(false)
})();

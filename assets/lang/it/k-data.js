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
  const source=calendar?"Calendario":"Verbale",name=owner?"Server interno":"Svizzera";
  const model={ch:"Svizzera",eu:"UE",world:"Mondo",intern:"IA interna"}[zone];
  const location={ch:"in Svizzera",eu:"nell’UE",world:"presso un fornitore internazionale",intern:"sull’hardware dell’organizzazione"}[zone];
  const platform=owner?"Kisuno è in esecuzione su un server proprio.":"Kisuno è ospitato in Svizzera da un partner.";
  const answer=calendar?"Kisuno propone giovedì dalle 14:00 alle 14:30. È possibile verificare l’orario e aggiungere l’appuntamento al calendario. I partecipanti ricevono l’invito solo dopo la conferma dell’invio.":"Kisuno individua due incarichi per la squadra comunale. I riferimenti al verbale permettono di verificare attività e scadenze prima di aggiungerle.";
  const material=calendar?"gli orari disponibili in Microsoft 365":"i passaggi pertinenti del verbale";
  const info=platform+" Il modello "+location+" elabora la domanda e "+material+'.';
  const heading=inhouse?"Risponde l’IA interna.":zone==='world'?"Il fornitore del modello sceglie dove elaborare i dati.":"Un modello "+location+" risponde.";
  const steps=[
   ['platform',"La domanda arriva in chat.",platform+' '+(owner?"Il reparto IT interno gestisce l’applicazione e la banca dati.":"Il partner di hosting gestisce l’applicazione e la banca dati.")],
   ['source',calendar?"Kisuno confronta i calendari.":"Kisuno cerca nel verbale.",calendar?"Microsoft 365 fornisce i dati dei calendari per il periodo richiesto, nel rispetto dei permessi dell’account connesso.":"Il verbale è allegato in chat in formato PDF. Kisuno cerca le decisioni sul percorso casa-scuola."],
   ['model',heading,"Il modello riceve la domanda e "+material+'. '+(inhouse?"L’elaborazione non richiede un fornitore di modelli esterno.":zone==='world'?"L’elaborazione può avvenire anche al di fuori della Svizzera e dell’UE.":"Per l’elaborazione valgono le impostazioni e le condizioni concordate per questo modello.")],
   ['platform',"La risposta appare in chat.",answer]
  ];
  const state=step===-1?['all',heading,info]:steps[step];
  select(tasks,task);select(hosts,host);select(models,region);
  scene.dataset.config=inhouse?'intern':config;scene.dataset.kind=kind;scene.dataset.node=state[0];
  scene.dataset.step=String(step);
  label('[data-question]','«'+task.dataset.quote+'»');
  label('[data-label="source"]',source);label('[data-org="source"]',calendar?'Microsoft 365':"PDF in chat");
  label('[data-org="platform"]',name);label('[data-org="model"]',model);
  label('[data-context]',source+'. '+name+". Modello IA. "+model+'. '+(step===-1?'':"Passaggio "+(step+1)+" su quattro. "));
  label('[data-result]',state[1]);label('[data-info]',state[2].trim());
  const advancing=step!==-1,back=one('[data-back]'),next=one('[data-next]'),start=one('[data-walk]');
  start.hidden=advancing;
  one('.stepper').hidden=!advancing;one('[data-reset]').hidden=!advancing;
  if(advancing){
   label('[data-position]',(step+1)+' / 4');back.disabled=step===0;
   next.setAttribute('aria-label',step===3?"Mostra la panoramica":"Passaggio successivo");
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

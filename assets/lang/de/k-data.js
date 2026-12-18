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
  const source=calendar?'Kalender':'Protokoll',name=owner?'Eigener Server':'Schweiz';
  const model={ch:'Schweiz',eu:'EU',world:'Weltweit',intern:'Eigene KI'}[zone];
  const location={ch:'in der Schweiz',eu:'in der EU',world:'bei einem internationalen Anbieter',intern:'auf eigener Hardware'}[zone];
  const platform=owner?'Kisuno läuft auf dem eigenen Server.':'Kisuno läuft beim Hostingpartner in der Schweiz.';
  const answer=calendar?'Kisuno schlägt Donnerstag von 14.00 bis 14.30 Uhr vor. Der Termin lässt sich prüfen und in den Kalender übernehmen. Die Einladung geht erst nach dem Versand an die Gäste.':'Kisuno nennt zwei Aufträge für den Werkdienst. Die Fundstellen im Protokoll helfen, Aufgaben und Fristen vor der Übernahme zu prüfen.';
  const material=calendar?'die freien Zeiten aus Microsoft 365':'die benötigten Auszüge aus dem Protokoll';
  const info=platform+' Das Modell '+location+' verarbeitet die Frage und '+material+'.';
  const heading=inhouse?'Die eigene KI antwortet.':zone==='world'?'Der Modellanbieter bestimmt den Standort.':'Ein Modell '+location+' antwortet.';
  const steps=[
   ['platform','Die Frage kommt im Chat an.',platform+' '+(owner?'Die eigene IT betreibt die Anwendung und die Datenbank.':'Der Hostingpartner betreibt die Anwendung und die Datenbank.')],
   ['source',calendar?'Kisuno vergleicht die Kalender.':'Kisuno durchsucht das Protokoll.',calendar?'Microsoft 365 liefert Kalenderdaten für den gewünschten Zeitraum. Dabei gelten die Zugriffsrechte des angemeldeten Kontos.':'Im Chat liegt das Protokoll als PDF. Kisuno sucht darin nach den Beschlüssen zum Schulweg.'],
   ['model',heading,'Das Modell erhält die Frage und '+material+'. '+(inhouse?'Für die Berechnung ist kein externer Modellanbieter nötig.':zone==='world'?'Die Verarbeitung kann auch ausserhalb der Schweiz und der EU stattfinden.':'Für die Verarbeitung gelten die Einstellungen und Vereinbarungen zum Modell.')],
   ['platform','Das Ergebnis steht im Chat.',answer]
  ];
  const state=step===-1?['all',heading,info]:steps[step];
  select(tasks,task);select(hosts,host);select(models,region);
  scene.dataset.config=inhouse?'intern':config;scene.dataset.kind=kind;scene.dataset.node=state[0];
  scene.dataset.step=String(step);
  label('[data-question]','«'+task.dataset.quote+'»');
  label('[data-label="source"]',source);label('[data-org="source"]',calendar?'Microsoft 365':'PDF im Chat');
  label('[data-org="platform"]',name);label('[data-org="model"]',model);
  label('[data-context]',source+'. '+name+'. KI-Modell. '+model+'. '+(step===-1?'':'Schritt '+(step+1)+' von vier. '));
  label('[data-result]',state[1]);label('[data-info]',state[2].trim());
  const advancing=step!==-1,back=one('[data-back]'),next=one('[data-next]'),start=one('[data-walk]');
  start.hidden=advancing;
  one('.stepper').hidden=!advancing;one('[data-reset]').hidden=!advancing;
  if(advancing){
   label('[data-position]',(step+1)+' / 4');back.disabled=step===0;
   next.setAttribute('aria-label',step===3?'Übersicht zeigen':'Ein Schritt weiter');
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

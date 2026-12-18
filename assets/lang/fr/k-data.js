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
  const source=calendar?"Calendrier":"Procès-verbal",name=owner?"Serveur interne":"Suisse";
  const model={ch:"Suisse",eu:"UE",world:"Monde",intern:"IA interne"}[zone];
  const location={ch:"en Suisse",eu:"dans l’UE",world:"chez un prestataire international",intern:"sur le matériel de l’organisation"}[zone];
  const platform=owner?"Kisuno fonctionne sur un serveur interne.":"Kisuno est hébergé en Suisse par un partenaire.";
  const answer=calendar?"Kisuno propose le jeudi de 14 h à 14 h 30. Le rendez-vous peut être vérifié puis ajouté au calendrier. Les participants ne reçoivent l’invitation qu’après confirmation de l’envoi.":"Kisuno relève deux missions pour les services techniques. Les passages cités dans le procès-verbal permettent de vérifier les tâches et les délais avant de les ajouter.";
  const material=calendar?"les créneaux disponibles dans Microsoft 365":"les passages utiles du procès-verbal";
  const info=platform+" Le modèle "+location+" traite la question et "+material+'.';
  const heading=inhouse?"L’IA interne répond.":zone==='world'?"Le fournisseur du modèle choisit le lieu de traitement.":"Un modèle "+location+" répond.";
  const steps=[
   ['platform',"La question arrive dans le chat.",platform+' '+(owner?"L’équipe informatique interne gère l’application et la base de données.":"L’hébergeur gère l’application et la base de données.")],
   ['source',calendar?"Kisuno compare les calendriers.":"Kisuno consulte le procès-verbal.",calendar?"Microsoft 365 fournit les données des calendriers pour la période demandée, dans la limite des droits du compte connecté.":"Le procès-verbal est joint au chat au format PDF. Kisuno y cherche les décisions concernant le chemin de l’école."],
   ['model',heading,"Le modèle reçoit la question et "+material+'. '+(inhouse?"Le traitement ne nécessite aucun fournisseur de modèle externe.":zone==='world'?"Le traitement peut aussi avoir lieu en dehors de la Suisse et de l’UE.":"Le traitement dépend des paramètres et des conditions convenues pour ce modèle.")],
   ['platform',"La réponse s’affiche dans le chat.",answer]
  ];
  const state=step===-1?['all',heading,info]:steps[step];
  select(tasks,task);select(hosts,host);select(models,region);
  scene.dataset.config=inhouse?'intern':config;scene.dataset.kind=kind;scene.dataset.node=state[0];
  scene.dataset.step=String(step);
  label('[data-question]',"« "+task.dataset.quote+" »");
  label('[data-label="source"]',source);label('[data-org="source"]',calendar?'Microsoft 365':"PDF du chat");
  label('[data-org="platform"]',name);label('[data-org="model"]',model);
  label('[data-context]',source+'. '+name+". Modèle d’IA. "+model+'. '+(step===-1?'':"Étape "+(step+1)+" sur quatre. "));
  label('[data-result]',state[1]);label('[data-info]',state[2].trim());
  const advancing=step!==-1,back=one('[data-back]'),next=one('[data-next]'),start=one('[data-walk]');
  start.hidden=advancing;
  one('.stepper').hidden=!advancing;one('[data-reset]').hidden=!advancing;
  if(advancing){
   label('[data-position]',(step+1)+' / 4');back.disabled=step===0;
   next.setAttribute('aria-label',step===3?"Voir l’ensemble":"Étape suivante");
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

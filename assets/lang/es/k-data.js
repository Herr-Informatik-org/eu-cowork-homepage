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
  const source=calendar?"Calendario":"Acta",name=owner?"Servidor propio":"Suiza";
  const model={ch:"Suiza",eu:"UE",world:"Global",intern:"IA propia"}[zone];
  const location={ch:"en Suiza",eu:"en la UE",world:"con un proveedor internacional",intern:"en equipos propios"}[zone];
  const platform=owner?"Kisuno se ejecuta en un servidor propio.":"Un socio aloja Kisuno en Suiza.";
  const answer=calendar?"Kisuno propone el jueves de 14:00 a 14:30. Se puede revisar la cita y añadirla al calendario. Los asistentes solo reciben la invitación cuando se confirma el envío.":"Kisuno identifica dos encargos para el servicio de obras. Los fragmentos citados del acta permiten comprobar las tareas y los plazos antes de añadirlos.";
  const material=calendar?"los horarios disponibles en Microsoft 365":"los fragmentos relevantes del acta";
  const info=platform+" El modelo alojado "+location+" procesa la pregunta y "+material+'.';
  const heading=inhouse?"Responde la IA propia.":zone==='world'?"El proveedor del modelo elige dónde se procesan los datos.":"Un modelo "+location+" responde.";
  const steps=[
   ['platform',"La pregunta llega al chat.",platform+' '+(owner?"El equipo de TI interno gestiona la aplicación y la base de datos.":"El proveedor de alojamiento gestiona la aplicación y la base de datos.")],
   ['source',calendar?"Kisuno compara los calendarios.":"Kisuno consulta el acta.",calendar?"Microsoft 365 facilita los datos de calendario del periodo solicitado según los permisos de la cuenta conectada.":"El acta está adjunta al chat en PDF. Kisuno busca las decisiones sobre el camino al colegio."],
   ['model',heading,"El modelo recibe la pregunta y "+material+'. '+(inhouse?"El procesamiento no requiere un proveedor de modelos externo.":zone==='world'?"Los datos también pueden procesarse fuera de Suiza y de la UE.":"El procesamiento se rige por la configuración y las condiciones acordadas para este modelo.")],
   ['platform',"La respuesta aparece en el chat.",answer]
  ];
  const state=step===-1?['all',heading,info]:steps[step];
  select(tasks,task);select(hosts,host);select(models,region);
  scene.dataset.config=inhouse?'intern':config;scene.dataset.kind=kind;scene.dataset.node=state[0];
  scene.dataset.step=String(step);
  label('[data-question]','«'+task.dataset.quote+'»');
  label('[data-label="source"]',source);label('[data-org="source"]',calendar?'Microsoft 365':"PDF en el chat");
  label('[data-org="platform"]',name);label('[data-org="model"]',model);
  label('[data-context]',source+'. '+name+". Modelo de IA. "+model+'. '+(step===-1?'':"Paso "+(step+1)+" de cuatro. "));
  label('[data-result]',state[1]);label('[data-info]',state[2].trim());
  const advancing=step!==-1,back=one('[data-back]'),next=one('[data-next]'),start=one('[data-walk]');
  start.hidden=advancing;
  one('.stepper').hidden=!advancing;one('[data-reset]').hidden=!advancing;
  if(advancing){
   label('[data-position]',(step+1)+' / 4');back.disabled=step===0;
   next.setAttribute('aria-label',step===3?"Ver resumen":"Paso siguiente");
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

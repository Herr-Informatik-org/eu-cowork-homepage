
/* Reusable static plot. Only the visitor can supply a data set.
   No requests, analytics, model invocation, or storage. */
(() => {
 'use strict';
 const example={
  example:true,model:"Modèle fictif M",suite:"Tâches de démonstration 01",protocol:"Comparaison fictive à outils et budget identiques.",
  tasks:50,repetitions:2,
  rows:[['A',47,4,15],['B',78,11,44],['C',60,16,18],['D',91,23,39],['E',69,26,21],['F',82,34,23]].map(([letter,solved,totalUsd,p95Seconds])=>({name:'Variante '+letter,version:"Démo",solved,totalUsd,p95Seconds}))
 };
 function validate(raw){
  const require=(ok,reason)=>{if(!ok)throw new Error(reason)};
  const string=(s,key,limit=95)=>{
   require(typeof s==='string'&&s.trim()&&s.length<=limit&& !/[\u0000-\u0008\u000b-\u001f\u202a-\u202e]/.test(s),"Le texte du champ « "+key+" » est absent ou incorrect. Limite de "+limit+" caractères.");
   return s.trim()
  };
  require(raw&&typeof raw==='object'&&!Array.isArray(raw),"Choisir un fichier JSON conforme au modèle.");
  require(typeof raw.example==='boolean',"« example » doit valoir true ou false.");
  const {tasks,repetitions}=raw;
  require([tasks,repetitions].every(n=>Number.isSafeInteger(n)&&n>0)&&Number.isSafeInteger(tasks*repetitions)&&tasks*repetitions<=1e9,"« tasks » et « repetitions » doivent être des entiers positifs non nuls. Le nombre d’essais ne peut pas dépasser un milliard.");
  require(Array.isArray(raw.rows)&&raw.rows.length>0&&raw.rows.length<=32,"« rows » doit contenir de 1 à 32 entrées.");
  const total=tasks*repetitions,used=new Set();
  const rows=raw.rows.map((row,index)=>{
   const lead="Ligne "+(index+1)+' – ';
   require(row&&typeof row==='object',lead+"Ligne manquante.");
   const name=string(row.name,lead+'name',48),version=string(row.version,lead+'version',48);
   const key=JSON.stringify([name,version]);
   require(!used.has(key),lead+"Le nom et la version figurent déjà dans le fichier.");used.add(key);
   require(Number.isInteger(row.solved)&&row.solved>=0&&row.solved<=total,lead+"« solved » doit être un entier compris entre 0 et le nombre d’essais.");
   for(const field of ['totalUsd','p95Seconds']){
    const n=row[field];
    require(Number.isFinite(n)&&n>=0&&n<=1e10&&(n===0||n>=1e-10),lead+"« "+field+" » doit être un nombre supérieur ou égal à zéro dans les limites admises.");
   }
   return {name,version,index,solved:row.solved,rate:100*row.solved/total,cost:row.totalUsd/total,latency:row.p95Seconds}
  });
  return {total,tasks,repetitions,rows,example:raw.example,model:string(raw.model,'model'),suite:string(raw.suite,'suite'),protocol:string(raw.protocol,'protocol',500)};
 }
 function frontier(rows,axis){
  if(!['cost','latency'].includes(axis))throw new Error("Axe inconnu.");
  return rows.filter(p=>!rows.some(q=>q[axis]<=p[axis]&&q.solved>=p.solved&&(q[axis]<p[axis]||q.solved>p.solved))).sort((a,b)=>a[axis]-b[axis]||a.index-b.index)
 }
 function scale(vals){
  const x=Math.max(0,...vals);
  if(x===0)return 1;
  const step=Math.pow(10,Math.floor(Math.log10(x/4)));
  return 4*step*[1,1.25,1.5,2,2.5,3,4,5,6,8,10].find(n=>4*step*n>=x);
 }
 if(typeof module!=='undefined'&&module.exports){module.exports={example,validate,frontier,scale};return}
 const fmt=(v,n=3)=>v>0&&v<10**-n?v.toExponential(2):v.toLocaleString("fr-FR",{maximumFractionDigits:n});
 const container=document.querySelector('[data-pareto]');
 if(!container)return;
 const $=s=>container.querySelector(s),$$=s=>[...container.querySelectorAll(s)];
 const make=(tag,str,cls)=>{
  const el=document.createElement(tag);if(str!==undefined)el.textContent=str;if(cls)el.className=cls;return el
 };
 const listing=$('tbody'),points=$('.dots'),labels=$('.planes'),state=$('.data-mark'),read=$('.reading'),msg=$('.err');
 let data=null,axis='cost',selected=0,front=[],revision=0;
 function err(message=''){msg.hidden=!message;msg.textContent=message}
 const isFront=p=>front.includes(p);
 function highlight(index){
  selected=index;
  const row=data.rows[index];
  for(const el of $$('.point'))el.classList.toggle('picked',el.dataset.ids.split(',').includes(String(index)));
  for(const el of $$('tbody tr'))el.classList.toggle('picked',Number(el.dataset.idx)===index);
  const sub=axis==='cost'?fmt(row.cost,5)+" USD par essai":fmt(row.latency)+" s au 95ᵉ centile";
  const status=isFront(row)?"Sur le front de Pareto":"Dépassé dans cette comparaison";
  read.replaceChildren(make('strong',row.name+' · '+row.version),make('b',fmt(row.rate,2)+' %'),make('span',sub),make('small',status));
 }
 function render(){
  const cost=axis==='cost';
  $('#metric-title').textContent="Taux de réussite et "+(cost?"coût":"durée");
  $('figcaption').textContent=cost?"Coût par essai (USD) →":"Durée p95 (secondes) →";
  $$('[data-axis]').forEach(b=>b.setAttribute('aria-pressed',String(axis===b.dataset.axis)));
  $('.empty-graph').hidden=!!data;$('.chart-details').hidden=!data;
  $('[data-clear]').hidden=!data;read.hidden=!data;
  listing.replaceChildren();labels.replaceChildren();points.replaceChildren();$('.context').replaceChildren();read.replaceChildren();
  const max=data?scale(data.rows.map(r=>r[axis])):1;
  for(let t=0;t<=4;t++){
   const y=make('span',String(100-25*t),'y-tick');y.style.top=t*25+'%';labels.append(y);
   const x=make('span',data?fmt(max*t/4,6):'','x-tick');x.style.left=t*25+'%';labels.append(x);
  }
  state.textContent=data?(data.example?"Données fictives · aucune mesure":"Import personnel · non vérifié"):"Aucune mesure";
  container.classList.toggle('has-rows',!!data);
  if(!data)return;
  const context=$('.context');
  context.append(make('strong',data.model+' · '+data.suite),make('span',data.tasks+" tâches × "+data.repetitions+" répétitions"),make('p',data.protocol));
  $('caption').textContent=data.example?"Exemples fictifs sans rapport avec des produits réels":"Données importées, chiffres non vérifiés";
  front=frontier(data.rows,axis);
  const posX=r=>100*r[axis]/max,posY=r=>100-r.rate;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
  const curve=document.createElementNS(svg.namespaceURI,'polyline');
  curve.setAttribute('points',front.map(r=>posX(r)+','+posY(r)).join(' '));
  curve.setAttribute('vector-effect','non-scaling-stroke');
  svg.append(curve);points.append(svg);
  const grouped=new Map();
  for(const r of data.rows){
   const key=r[axis]+','+r.solved;
   if(!grouped.has(key))grouped.set(key,[]);
   grouped.get(key).push(r);
   const tr=make('tr');tr.dataset.idx=r.index;
   const title=make('th');title.scope='row';
   const name=make('button',r.name+' · '+r.version);
   name.onfocus=name.onclick=()=>highlight(r.index);title.append(name);
   tr.append(title,make('td',r.solved+' / '+data.total),make('td',fmt(r.rate,2)+' %'),make('td',fmt(r.cost,5)),make('td',fmt(r.latency)),make('td',isFront(r)?"Oui":"Non"));
   tr.onpointerenter=()=>highlight(r.index);
   tr.onclick=()=>highlight(r.index);listing.append(tr)
  }
  for(const group of grouped.values()){
   const r=group[0],btn=make('button','','point'+(isFront(r)?' best':''));
   btn.dataset.ids=group.map(r=>r.index).join(',');
   const names=group.map(r=>r.name+' '+r.version).join(' · ');
   const label=names+' · '+fmt(r.rate,2)+' % · '+fmt(r[axis],5)+(cost?' USD':' s');
   btn.title=label;btn.setAttribute('aria-label',label);
   btn.style.left=posX(r)+'%';btn.style.top=posY(r)+'%';
   if(group.length>1)btn.append(make('em','×'+group.length));
   btn.onpointerenter=btn.onfocus=()=>highlight(r.index);
   btn.onclick=()=>highlight(group[(1+group.findIndex(p=>p.index===selected))%group.length].index);
   points.append(btn);
  }
  highlight(Math.min(selected,data.rows.length-1));
 }
 function setData(set){data=set;selected=0;err();render()}
 for(const b of $$('[data-axis]'))b.onclick=()=>{axis=b.dataset.axis;render()};
 $('[data-example]').onclick=()=>{revision++;setData(validate(example));$('.point')?.focus({preventScroll:true})};
 $('[data-clear]').onclick=()=>{revision++;setData(null);$('[data-example]').focus({preventScroll:true})};
 $('[data-import]').onclick=()=>$('#import').click();
 $('#import').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  const tick=++revision;e.target.value='';
  try{
   if(file.size>262144)throw new Error("La taille maximale est de 256 Kio par fichier.");
   const txt=await file.text();if(tick!==revision)return;
   setData(validate(JSON.parse(txt.replace(/^\uFEFF/,''))));
  }catch(error){
   err("Échec de l’import. "+(error instanceof SyntaxError?"Le fichier contient du JSON non valide.":error.message)+(data?" L’affichage précédent est conservé.":''));
  }
 };
 $('[data-download]').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify(example,null,2)+'\n'],{type:'application/json'}));
  const a=make('a');a.href=url;a.download="Kisuno-modele-fictif.json";container.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
 };
 render()
})();


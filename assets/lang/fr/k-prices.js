// Same plan selection for the overview, the calculator and the unsent email draft.
(()=>{
 'use strict';
 const root=document.querySelector('[data-rates]');
 if(!root)return;
 const one=s=>root.querySelector(s), all=s=>[...root.querySelectorAll(s)];
 const r=JSON.parse(root.dataset.rates), count=one('#people'),alert=one('#number-note');
 const total=one('[data-total]'),label=one('[data-month]'),period=one('[data-period]'),lines=one('[data-cost-lines]'),offer=one('[data-offer]');
 const format=new Intl.NumberFormat(r.locale,{minimumFractionDigits:2,maximumFractionDigits:2});
 const intFormatter=new Intl.NumberFormat(r.locale,{maximumFractionDigits:0});
 const number=n=>intFormatter.format(n).replaceAll("'",'’');
 const money=c=>r.currency+' '+(c%100===0?number(c/100):format.format(c/100).replaceAll("'",'’'));
 const tabs=all('[data-plan]'),switches=all('[data-mode]'),max=99999;
 const readPeople=value=>/^\d{1,5}$/.test(value.trim())&&+value>=1&&+value<=max?+value:null;
 let host='managed',subscription='standard',source='own',last=Number(count.value);
 let small=10,large=r.subscriptionFrom;
 const clearMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('paused');
 const selected=(b,v)=>b.setAttribute('aria-pressed',String(v));
 const planName=key=>tabs.find(tab=>tab.dataset.plan===key).textContent;
 const info=one('.tier-info'),trigger=one('.tier-info button'),note=one('#tier-example');
 let pinned=false;
 function showInfo(show){
  note.hidden=!show;
  trigger.setAttribute('aria-expanded',String(show));
  if(!show)pinned=false;
 }
 info.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')showInfo(true)});
 info.addEventListener('pointerleave',()=>{if(!pinned&&!trigger.matches(':focus-visible'))showInfo(false)});
 trigger.addEventListener('focus',()=>{if(trigger.matches(':focus-visible'))showInfo(true)});
 trigger.addEventListener('blur',()=>showInfo(false));
 trigger.addEventListener('click',()=>{pinned=!pinned;showInfo(pinned)});
 document.addEventListener('pointerdown',e=>{if(!note.hidden&&!info.contains(e.target))showInfo(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')showInfo(false)});
 const request=(key,n)=>{
  const tar=planName(key);
  const name=host==='self'?"Hébergement interne avec "+(key==='own'?"nos propres clés API":"les modèles de Kisuno"):"Hébergement par Kisuno · offre "+tar;
  const title="Demande d’offre pour Kisuno · "+number(n)+(n===1?" personne":" personnes");
  const body="Bonjour,\n\nKisuno nous intéresse. Pourriez-vous nous adresser une offre pour la configuration suivante ?\n\n"+name+"\nÉquipe de "+number(n)+(n===1?" personne":" personnes")+"\n\nMeilleures salutations";
  return 'mailto:info@herr-informatik.ch?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(body)
 };
 function render(){
  const n=readPeople(count.value);
  if(n){last=n;if(n<r.subscriptionFrom)small=n;else large=n}
  count.setAttribute('aria-invalid',String(!n));alert.hidden=!!n;
  one('[data-delta="-1"]').disabled=last===1&&!!n;
  one('[data-delta="1"]').disabled=last===max&&!!n;
  const self=host==='self',flex=last<r.subscriptionFrom;
  const allowed=self?['own','services']:flex?['flex']:['standard','plus'];
  const key=self?source:flex?'flex':subscription;
  root.dataset.operation=host;
  root.dataset.selection=key;
  for(const b of switches)selected(b,b.dataset.mode===host);
  for(const el of all('[data-hosted]'))el.hidden=self;
  for(const el of all('[data-own]'))el.hidden=!self;
  for(const b of tabs){
   b.hidden=!allowed.includes(b.dataset.plan);
   selected(b,b.dataset.plan===key);
   b.disabled=allowed.length===1;
  }
  one('#calc-label').textContent=self?"Modèles d’IA":"Offre";
  const next=self?(last>=r.selfFrom?r.self:0):r[key];
  const price=n?money(n*next):'–';
  const old=total.textContent;total.textContent=price;
  if(n&&old!==price&&!clearMotion()){
   total.getAnimations().forEach(a=>a.cancel());
   total.animate([{opacity:.6,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:205,easing:'cubic-bezier(.2,.76,.24,1)'})
  }
  total.classList.toggle('many',price.length>10);
  const persons=number(last)+(last===1?" personne":" personnes");
  label.textContent=n?persons+' · '+planName(key):"Vérifier l’effectif";
  period.textContent=n?(self?"par mois pour Kisuno":flex?"par mois, hors consommation d’IA":"par mois, hébergement inclus"):"Saisir le nombre de personnes.";
  lines.replaceChildren();
  if(!n){
   offer.removeAttribute('href');offer.setAttribute('aria-disabled','true');
   return
  }
  const line=(text)=>{
    const el=document.createElement('span');el.textContent=text;lines.append(el)
  };
  const models="Modèles de ChatGPT et Claude hébergés en Europe et IA de fournisseurs suisses.";
  if(self){
   line(next?number(n)+' × '+money(next)+" pour l’hébergement interne":"La plateforme est gratuite jusqu’à 79 personnes.");
   line(key==='own'?"Le fournisseur d’IA facture directement la consommation.":"Kisuno facture l’IA à part, selon la consommation.");
   if(key==='services')line(models);
   line("Les coûts du serveur s’ajoutent à ce montant.");
  }else{
   line(number(n)+' × '+money(next)+(flex?" pour l’hébergement":''));
   if(key==='plus'){
    line(models);
    line("L’équipe partage un crédit d’IA limité.");
   }else line(flex?"Le coût de l’IA dépend du modèle et de l’usage.":"DeepSeek sans limite en Europe ou ailleurs dans le monde.");
  }
  offer.href=request(key,n);offer.removeAttribute('aria-disabled')
 }
 function setCount(n){count.value=String(Math.min(max,Math.max(1,n)));render()}
 function step(delta){setCount(last+delta)}
 count.addEventListener('input',render);
 count.addEventListener('keydown',e=>{
   if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();step(e.key==='ArrowUp'?1:-1)}
   if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();setCount(last);count.select()}
 });
 count.addEventListener('blur',()=>{if(alert.hidden)count.value=String(last)});
 for(const el of all('[data-delta]'))el.addEventListener('click',()=>step(Number(el.dataset.delta)));
 function changeHost(next,scroll){
  if(host===next)return;
  const offset=one('#rechner').getBoundingClientRect().top;
  showInfo(false);host=next;render();
  // Prevent the active control from jumping when the number of cards changes above it.
  if(scroll==='keep'){
   const shift=one('#rechner').getBoundingClientRect().top-offset;
   if(Math.abs(shift)>1)window.scrollBy({top:shift,behavior:'instant'})
  }
 }
 for(const el of switches)el.addEventListener('click',()=>changeHost(el.dataset.mode,el.parentElement.dataset.switch==='calculator'?'keep':'top'));
 for(const el of all('[data-alt]'))el.addEventListener('click',()=>{
   changeHost(el.dataset.alt,'top');
   one('[data-switch="overview"] [aria-pressed="true"]').focus({preventScroll:true});
   one('#vergleich').scrollIntoView({behavior:clearMotion()?'instant':'smooth'})
 });
 for(const b of tabs)b.addEventListener('click',()=>{
   if(host==='self')source=b.dataset.plan;
   else subscription=b.dataset.plan;
   render()
 });
 function choose(plan){
  if(plan==='own'||plan==='services'){host='self';source=plan;setCount(last)}
  else if(plan==='flex'){host='managed';setCount(small)}
  else{host='managed';subscription=plan;setCount(large)}
 }
 for(const link of all('[data-calculate]'))link.addEventListener('click',e=>{
   if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();showInfo(false);
   choose(link.dataset.calculate==='self'?source:link.dataset.calculate);
   one('#rechner').setAttribute('tabindex','-1');
   one('#rechner').focus({preventScroll:true});
   one('#rechner').scrollIntoView({block:'start',behavior:clearMotion()?'instant':'smooth'})
 });
 const params=new URLSearchParams(location.search);
 const amount=readPeople(params.get('personen')||'');
 if(amount)setCount(amount);
 const plan=params.get('tarif');
 if(tabs.some(b=>b.dataset.plan===plan)){
   if(!amount)choose(plan);
   else if(plan==='own'||plan==='services'){host='self';source=plan}
   else if(plan==='plus')subscription='plus';
 }else if(params.get('betrieb')==='eigen')host='self';
 render();
 function openQuestion(){
  const target=document.getElementById(location.hash.slice(1));
  if(target?.matches('.tariffs details')){
   target.open=true;
   target.querySelector('summary').focus({preventScroll:true});
   target.scrollIntoView({block:'start',behavior:'instant'});
  }
 }
 window.addEventListener('hashchange',openQuestion);
 one('a[href="#fair-use"]').addEventListener('click',()=>{if(location.hash==='#fair-use')openQuestion()});
 openQuestion();
})();


(() => {
 'use strict';
 const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
 const search=$('.catalog-search input');
 if(search){
  const raw=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[\s-]/g,'');
  const select=$('.service-select select');
  $('.service-tools').hidden=false;
  const tabs=$$('[data-filter]'),rows=$$('article[data-type]');
  let current=new URLSearchParams(location.search).get('filter')||'alle';
  if(!tabs.some(t=>t.dataset.filter===current))current='alle';
  const keys=new Map(rows.map(row=>[row,raw(row.textContent+' '+row.dataset.keywords)]));
  function apply(){
   const q=raw(search.value);
   let count=0;
   for(const item of rows){
    item.hidden=!(current==='alle'||item.dataset.type.split(' ').includes(current))||!!q&&!keys.get(item).includes(q);
    if(!item.hidden)count++;
   }
   select.value=current;
   for(const b of tabs)b.setAttribute('aria-pressed',String(current===b.dataset.filter));
   $('[role=status]').textContent=count+' '+(count===1?"resultado":"resultados");
   $('.no-results').hidden=count>0;
  }
  function reset(){
   search.value='';current='alle';apply();
  }
  function showTarget(){
   const el=rows.find(t=>t.id===location.hash.slice(1));
   if(!el){apply();return}
   reset();el.scrollIntoView({block:'center',behavior:'instant'});
  }
  select.onchange=()=>{current=select.value;apply()};
  for(const b of tabs)b.onclick=()=>{current=b.dataset.filter;apply()};
  $('[data-reset]').onclick=()=>{reset();search.focus()};
  search.oninput=apply;
  addEventListener('hashchange',showTarget);showTarget()
 }
 const toc=$('.guide-toc');
 if(!toc)return;
 const links=$$('a[href^="#"]',toc);
 const sections=links.map(a=>document.getElementById(a.hash.slice(1)));
 function currentSection(){
  let n=0;
  for(const [index,sec] of sections.entries())if(sec.getBoundingClientRect().top<Math.max(innerHeight*.27,155))n=index;
  for(const [index,link] of links.entries()){
   if(index===n)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
  }
 }
 for(const b of $$('[data-code]'))b.onclick=async()=>{
   const code=$('code',b.parentElement),notice=$('span',b);
   try{await navigator.clipboard.writeText(code.textContent);notice.textContent="Copiado"}
   catch{
     const selection=getSelection();selection.removeAllRanges();selection.selectAllChildren(code);notice.textContent="Seleccionado";
   }
   notice.setAttribute('role','status');setTimeout(()=>notice.textContent="Copiar",2250)
 };
 let busy=false;
 addEventListener('scroll',()=>{if(busy)return;busy=true;requestAnimationFrame(()=>{currentSection();busy=false})},{passive:true});
 currentSection();
})();


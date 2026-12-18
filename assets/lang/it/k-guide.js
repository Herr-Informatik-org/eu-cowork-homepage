// Build the index from the translated, visible handbook. Also works offline.
(()=>{
 'use strict';
 const tools=document.querySelector('.docs-tools'),index=tools.querySelector('details');
 const phone=matchMedia('(max-width: 850px)');
 const fit=()=>{index.open=!phone.matches};
 fit();phone.addEventListener('change',fit);
 const dismiss=()=>{if(phone.matches)index.open=false};
 // Keep the active chapter in view on short screens. Scroll the chapter list
 // alone, leaving the article and any manual movement within the list intact.
 const toc=index.querySelector('.guide-toc');
 let last;
 function reveal(){
   const active=toc.querySelector('[aria-current]');
   if(!index.open||!active||active===last)return;
   last=active;
   const box=toc.getBoundingClientRect(),row=active.getBoundingClientRect();
   if(row.top<box.top||row.bottom>box.bottom)
     toc.scrollTop+=row.top-box.top-(box.height-row.height)/2;
 }
 index.addEventListener('toggle',()=>{last=null;reveal()});
 new MutationObserver(reveal).observe(toc,{subtree:true,attributeFilter:['aria-current']});
 reveal();
 for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
   if(!index.contains(e.target))dismiss();
 });
 index.addEventListener('keydown',e=>{
   if(phone.matches&&index.open&&e.key==='Escape'){
    e.preventDefault();dismiss();index.querySelector('summary').focus()
   }
 });
 index.addEventListener('click',e=>{
   const link=e.target.closest('a');
   if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   dismiss();
   if(link.hash)document.getElementById(link.hash.slice(1))?.focus({preventScroll:true});
 });
 const trigger=tools.querySelector('[data-doc-search]'),dialog=document.getElementById('docs-find');
 const input=dialog.querySelector('input'),results=dialog.querySelector('#docs-hits'),empty=dialog.querySelector('p');
 const clean=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
 const text=n=>n.textContent.replace(/\s+/g,' ').trim();
 const chapters=[...index.querySelectorAll('a[href^="#"]')].map(link=>{
   const block=document.getElementById(link.hash.slice(1));
   const title=text(block.querySelector('h2'));
   const paragraphs=[...block.querySelectorAll('p,li,blockquote,dt,dd,figcaption,code')].map(text);
   const heading=clean(title+' '+text(link));
   return {link,title,paragraphs,heading,full:heading+' '+clean(paragraphs.join(' '))};
 });
 function excerpt(str,terms){
   const lower=clean(str),start=Math.max(0,Math.max(0,...terms.map(t=>lower.indexOf(t)))-32);
   const pos=start>0?str.lastIndexOf(' ',start)+1:0;
   const end=str.length>pos+135?Math.max(str.lastIndexOf(' ',pos+135),pos+95):str.length;
   return (pos?'… ':'')+str.slice(pos,end).trim()+(str.length>end?'…':'');
 }
 function highlight(container,str,terms){
   const lower=clean(str);
   let from=0;
   while(from<str.length){
    const term=terms.find(t=>lower.includes(t,from));
    if(!term)break;
    const pos=lower.indexOf(term,from);
    const mark=document.createElement('mark');
    mark.textContent=str.slice(pos,pos+term.length);
    container.append(str.slice(from,pos),mark);from=pos+term.length;
   }
   container.append(str.slice(from));
 }
 function search(){
   const terms=clean(input.value.trim()).split(/\s+/).filter(Boolean);
   const matches=chapters.filter(c=>terms.every(t=>c.full.includes(t)));
   const score=c=>terms.filter(t=>c.heading.includes(t)).length;
   matches.sort((a,b)=>score(b)-score(a));
   empty.hidden=matches.length>0;
   results.replaceChildren(...matches.map(({link,title,paragraphs})=>{
    const row=document.createElement('a'),name=document.createElement('strong');
    row.href=link.hash;
    highlight(name,title,terms);
    row.append(link.querySelector('svg').cloneNode(true),name);
    if(terms.length){
     const snippets=paragraphs.filter(p=>terms.some(t=>clean(p).includes(t)));
     const line=document.createElement('small');
     highlight(line,excerpt(snippets.find(p=>terms.every(t=>clean(p).includes(t)))||snippets[0]||paragraphs[0],terms),terms);
     row.append(line);
    }
    return row;
   }));
   results.scrollTop=0;
 }
 function show(){
   dismiss();input.value='';search();
   dialog.showModal();input.focus({preventScroll:true});
 }
 trigger.hidden=false;
 trigger.querySelector('kbd').textContent=/Mac|iPhone|iPad/.test(navigator.platform)?'⌘ K':'Ctrl K';
 trigger.addEventListener('click',show);
 input.addEventListener('input',search);
 document.addEventListener('keydown',e=>{
   if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')){
    e.preventDefault();show()
   }
 });
 dialog.querySelector('button').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{
   if(e.target===dialog)dialog.close();
   const link=e.target.closest('a');
   if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   dialog.close();
   document.getElementById(link.hash.slice(1))?.focus({preventScroll:true})
 });
 dialog.addEventListener('keydown',e=>{
   if(e.isComposing)return;
   if(e.key==='Escape'){e.preventDefault();dialog.close();return}
   if(e.key==='Enter'&&e.target===input){e.preventDefault();results.firstElementChild?.click();return}
   if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
   e.preventDefault();
   const rows=[input,...results.children],i=rows.indexOf(document.activeElement);
   rows[(Math.max(i,0)+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length].focus()
 });
})();

(()=>{
 const board=document.querySelector('.routes'),all=(s,c=document)=>[...c.querySelectorAll(s)],$=(s,c=document)=>c.querySelector(s);
 const {arrows,select,animate}=KisunoDemo;
 if(board){
   const svg=$('.wires',board),pins=all('[data-node]',board);
   const from=all('.from button',board),to=all('.to button',board);
   const space='http://www.w3.org/2000/svg';
   const labels=$('.route-description',board);
   const make=(tag,attributes)=>{const el=document.createElementNS(space,tag);for(const [k,v] of Object.entries(attributes))el.setAttribute(k,v);return el};
   const paths=pins.map((b,k)=>{
    const g=make('g',{class:'bundle '+(from.includes(b)?'input':'output')}),path=make('path',{pathLength:100}),m=make('path',{pathLength:100,class:'pulse'});
    g.append(path,m);$('.networks',svg).append(g);return g;
   });
   function fit(){
    const frame=svg.getBoundingClientRect(),node=$('.map-node',board).getBoundingClientRect();
    if(frame.width<1)return;
    svg.setAttribute('viewBox','0 0 '+frame.width+' '+frame.height);
    const mid=node.left+node.width/2-frame.left,h=node.top+node.height/2-frame.top;
    pins.forEach((b,j)=>{
      const rect=b.getBoundingClientRect(),isLeft=from.includes(b);
      const y=rect.y+rect.height/2-frame.top,x=(isLeft?rect.right:rect.left)-frame.left;
      const xx=x+(mid-x)*.49;
      const route=isLeft?'M '+x+' '+y+' C '+xx+' '+y+' '+xx+' '+h+' '+mid+' '+h:'M '+mid+' '+h+' C '+xx+' '+h+' '+xx+' '+y+' '+x+' '+y;
      paths[j].querySelectorAll('path').forEach(e=>e.setAttribute('d',route))
    });
   }
   function redraw(){
    const active=b=>b.getAttribute('aria-pressed')==='true';
    paths.forEach((p,k)=>p.classList.toggle('running',active(pins[k])));
    const a=from.find(active),b=to.find(active);
    $('h3',labels).textContent=a.dataset.text;
    $('p span:first-child',labels).textContent=a.dataset.detail;
    $('p span:last-child',labels).textContent=b.dataset.text;
   }
   for(const family of [from,to]){
     const change=b=>{
       if(b.getAttribute('aria-pressed')==='true')return;
       select(family,b);redraw();
       animate($('p',labels),[{transform:'translateY(3px)',opacity:.55},{transform:'none',opacity:1}],{duration:180});
       animate($('.map-node .k-sign',board),[{transform:'scale(1)'},{transform:'scale(1.065)'},{transform:'scale(1)'}],{duration:280})
     };
     arrows(family,change);family.forEach(b=>b.onclick=()=>change(b));
   }
   let fitting;
   const ro=new ResizeObserver(()=>{cancelAnimationFrame(fitting);fitting=requestAnimationFrame(fit)});ro.observe(svg.parentElement);for(const n of pins)ro.observe(n);
   document.fonts.ready.then(fit);fit();redraw();
   KisunoDemo.schedule(svg.parentElement,on=>board.classList.toggle('awake',on));
 }
 const lab=$('.policy-lab');
 if(lab){
   const people=all('[data-actor]',lab),space=$('[data-space]',lab),graph=$('[data-graph-login]',lab);
   const grants=[true,true];let person=0;
   function refresh(){
     const visible=space.checked,sp=visible&&grants[person]&&person===0;
     const name=person?'Nina':'Livia';
     $('[data-who]',lab).textContent=name;
     $('[data-reply]',lab).textContent=!visible?"Non trovo fonti del progetto condivise con questo gruppo.":sp?"La consegna è prevista per fine giugno. L’accordo integrativo prevede una garanzia di 24 mesi.":"La consegna è prevista per fine giugno. Non ho trovato informazioni sulla garanzia nelle fonti disponibili.";
     $('[data-why]',lab).textContent=!visible?"Il gruppo non ha accesso allo spazio di conoscenza. La ricerca esclude quindi entrambe le fonti.":!grants[person]?"Il piano di progetto condiviso indica la data di consegna. Per cercare in SharePoint serve anche una connessione Microsoft personale.":!sp?"Nina vede il piano di progetto del gruppo. Non ha il permesso di leggere l’accordo integrativo in SharePoint.":"Livia accede al piano di progetto tramite il gruppo. La connessione Microsoft e i permessi di SharePoint le consentono anche di leggere l’accordo integrativo.";
     const found=$('.found-files',lab);found.replaceChildren();
     for(const t of [...visible?["Piano di progetto.pdf · File server"]:[],...sp?["Accordo integrativo.docx · SharePoint"]:[]]){
       const f=document.createElement('span');f.textContent=t;found.append(f)
     }
     animate($('.policy-answer',lab),[{transform:'translateY(4px)',opacity:.5},{transform:'none',opacity:1}],{duration:215})
   }
   const step=b=>{person=+b.dataset.actor;select(people,b);graph.checked=grants[person];refresh()};
   people.forEach(b=>b.onclick=()=>step(b));arrows(people,step);
   space.onchange=refresh;graph.onchange=()=>{grants[person]=graph.checked;refresh()};refresh();
 }
})();
(()=>{
 const list=document.querySelector('.case-list');
 if(list){
   const entries=[...list.querySelectorAll('input')];
   const update=()=>{
    const count=entries.filter(e=>e.checked).length;
    list.querySelector('output').textContent=count+" su "+entries.length;
    list.style.setProperty('--done',count/entries.length)
   };
   list.onchange=update;
   list.querySelector('[data-start-again]').onclick=()=>{entries.forEach(e=>e.checked=false);update()};
   update();
 }
 const mat=[...document.querySelectorAll('[data-tons]')];
 if(mat.length){
  const aside=document.querySelector('.weight-detail');
  function choose(b){KisunoDemo.select(mat,b);aside.querySelector('span').textContent=b.dataset.note;aside.querySelector('b').textContent=b.dataset.caption}
  mat.forEach(b=>{b.onclick=()=>choose(b);b.onpointerenter=e=>{if(e.pointerType==='mouse'&&matchMedia('(hover:hover)').matches)choose(b)}});
  KisunoDemo.arrows(mat,choose)
 }
})();


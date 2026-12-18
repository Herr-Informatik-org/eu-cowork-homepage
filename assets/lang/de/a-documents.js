/* All selections are simulated in the captured UI. There are no contentEditable
   nodes, native selections or focusable controls in a product demonstration. */
(()=>{
'use strict';
const {one,many,alpha,style,fixed,ease,out,win,mix,move,appear,text,typing}=AlpinMotion;
function common(p,index){
 const {root,$,all,mouse}=p;
 const app=$('.kf-app'),chat=$('.kf-chat'),input=$('.kf-query'),box=$('.kf-box'),send=$('.kf-tools>div');
 const previous=$('.kf-start'),sent=$('.kf-sent'),reply=$('.kf-answer'),waiting=$('.kf-wait'),glow=$('.kf-box .halo'),bubbles=all('.kf-wait i');
 const card=$('.kf-asset');
 const location=(el,x=.5,y=.5)=>{
   const r=root.getBoundingClientRect(),b=el.getBoundingClientRect();
   return [(b.x+b.width*x-r.x)*100/r.width,(b.y+b.height*y-r.y)*100/r.height]
 };
 function chatStep(t,end,quote=0){
  const incoming=1-ease(t,1720,2230),back=ease(t,end-830,end-130);
  
  const asking=t<2110&&t>105;
  if(asking)typing(input,t,125,1770,input.dataset.copy);
  else{input.classList.remove('writing');text(input,'Nachricht an Kisuno …')}
  box.classList.toggle('is-typing',asking);
  const busy=win(t,2100,3290,157);
  alpha(glow,busy);box.classList.toggle('running',busy>0);
  move(send,0,0,1-.13*win(t,1970,2110,128));
  const intro=Math.max(incoming,back);
  appear(previous,intro,t<4200?-9:7,1);
  const question=win(t,2140,end-1080,325);
  const ready=win(t,3390,end-1110,320)*(1-quote);
  alpha(sent,question);move(sent,0,t<2500?115*(1-out(t,2110,2520)):0,.98+.02*question);
  appear(waiting,win(t,2480,3150,240),9,1);
  bubbles.forEach((el,k)=>move(el,0,49*Math.sin((t-k*135)*.008)));
  appear(reply,ready,10,1);
  if(card){
   const hot=t>=4290&&t<4820;
   card.classList.toggle('hovered',hot);
   move(card,0,0,1-.025*win(t,4510,4700,140))
  }
  if(t<4700){
   const stops=[[0,[31,83]],[1380,[39,82]],[1990,location(send),4],[2260,location(send)],[3090,[75,71],-3],[3640,[63,66],1],[4360,card?location(card,.76):[48,54],1],[4740,card?location(card,.76):[48,54]]];
   mouse(t,stops,Math.max(win(t,960,2210,255),index<3?win(t,3320,4630,270):0),[2110,4650])
  }
 }
 return {app,chat,location,chatStep}
}
const progressBar=(el,f)=>style(el,'transform','scaleX('+fixed(f)+')');
function highlight(root,pick){
 const line=one('.kf-edit-line',root),span=one('.kf-selection',line);
 let rects=[],geometry='';
 function draw(progress){
  const key=line.clientWidth+':'+line.clientHeight+':'+span.getClientRects().length;
  if(!rects.length||geometry!==key){
   geometry=key;
   rects.forEach(el=>el.remove());
   const origin=line.getBoundingClientRect();
   rects=[...span.getClientRects()].filter(r=>r.width>0).map(r=>{
    const m=document.createElement('div');m.className='kf-selected-band';
    m.style.cssText='left:'+(r.left-origin.left)+'px;top:'+(r.top-origin.top)+'px;width:'+r.width+'px;height:'+r.height+'px;';
    line.prepend(m);return m
   });
  }
  if(!rects.length)return [[24,48],[54,48]];
  const n=rects.length,w=rects.map(el=>el.offsetWidth),sum=w.reduce((s,x)=>s+x,0);
  let left=progress*sum,tip;
  for(let j=0;j<n;j++){
   const f=Math.max(0,Math.min(1,left/Math.max(1,w[j])));
   if(rects[j].style.transform!=='scaleX('+fixed(f)+')')progressBar(rects[j],f);
   if(!tip&&left<=w[j]+.01)tip=pick(rects[j],1,.54);
   left-=w[j];
  }
  return [pick(rects[0],0,.52),tip||pick(rects.at(-1),1,.52)]
 }
 return draw
}
function file(p,n){
 const {$,mouse,root}=p;
 const {app,location:at,chatStep}=common(p,n);
 const asset=$('.kf-asset');
 const panel=$('.kf-panel'),max=$('.kf-max');
 const select=n?highlight(root,at):null,table=$('.kf-spread');
 const end=[13900,16300,14600][n];
 const editor=$('.kf-edit'),entry=$('.kf-edit>span:not(.halo)'),old=$('.kf-copy-old'),short=$('.kf-copy-new');
 const revised='Die Marge stieg im Juni von 26 auf 32 Prozent.';
 const insert=$('.kf-citation'),tool=$('.kf-quote-btn');
 return t=>{
  const open=win(t,4660,end-1490,565);
  const large=win(t,6650,n===2?10220:end-1960,495);
  style(app,'--open',fixed(open));style(app,'--shrink',fixed(open));style(app,'--big',fixed(large));
  app.classList.toggle('partial',open>.28);
  panel.classList.toggle('expanded',large>.58);
  style(panel,'transform','translate3d('+fixed(100-open*100)+'%,0,0)');
  alpha(panel,Math.min(1,open*3));
  max.classList.toggle('hovered',t>=6070&&t<6830);
  move(max,0,0,1-.145*win(t,6530,6660,141));
  const quote=n===2?win(t,10400,end-1570,470):0;
  if(insert){
   insert.hidden=quote===0;appear(insert,quote,18,.985)
  }
  chatStep(t,end,quote);
  if(t>=4700&&t<7370){
    const tip=at(max),from=at(asset,.76);
    mouse(t,[[4700,from],[5100,from],[6020,tip,4.5],[6900,tip],[7360,[78,23],-2]],
    Math.max(1-ease(t,4630,4900),win(t,5180,6840,385)),[4650,6660])
  }
  if(n===0){
   const selected=win(t,8530,11940,240);
   table.classList.toggle('is-checked',selected>.17);
   text($('.kf-formula b'),selected>.17?'D11':'A1');alpha($('.kf-formula strong'),selected);
   if(t>=7370){
    const cell=at($('.kf-line .last-4'),.38,.55),formula=at($('.kf-formula strong'),.94,.6);
    mouse(t,[[7370,[76,22]],[8340,cell,-2],[9230,cell],[10110,formula,9],[11210,formula],[11820,[41,31],-3]],
      win(t,7370,11170,410),[8530])
   }
  }else{
   const isWord=n===1;
   const start=isWord?7860:7780,finish=isWord?9240:8650;
   let first=[23,47],tip=first;
   const band=win(t,start-70,isWord?11750:10150,196);
   if(large>.92&&t>=7050){
    [first,tip]=select(ease(t,start,finish));
   }
   for(const el of many('.kf-selected-band',root))alpha(el,band);
   if(isWord){
    const edit=win(t,9330,11710,322);
    alpha($('.kf-report-values'),1-win(t,9200,11980,247));
    appear(editor,edit,15,.96);
    typing(entry,t,9740,11170,'Kürze die Einleitung.');
    const rewriting=win(t,11390,11920,175);
    alpha($('.kf-edit .halo'),rewriting);editor.classList.toggle('running',rewriting>0);
    move($('.kf-edit i'),0,0,1-.14*win(t,11300,11430,138));
    const replace=win(t,11880,15430,154);
    alpha(old,1-replace);
    alpha(short,replace);typing(short,t,12000,13390,revised);
    style($('.kf-report-values'),'transform','translateY('+fixed(-15*ease(t,13450,13970)*(1-ease(t,15100,15620)))+'%)');
    if(t>=7370){
     const submit=at($('.kf-edit i'));
     mouse(t,[[7370,[39,47]],[7830,first,-2],[7860,tip],[9270,tip],[9950,[64,68],5],[11070,submit,3],[11650,submit],[12280,[80,74],-3]],
       Math.max(win(t,7370,9310,287),win(t,10370,11680,243)),[7870,11420])
    }
   }else{
    const act=win(t,8700,10110,246);
    appear(tool,act,11,.96);
    if(t>=7370){
     const target=at(tool);
     mouse(t,[[7370,[24,37]],[7760,first,2],[7780,tip],[8670,tip],[9470,target,-5],[10180,target],[10800,[66,65]]],win(t,7370,10150,247),[7785,10040])
    }
   }
  }
 }
}
function chart(p){
 const {all,$,mouse}=p;
 const {location:at,chatStep}=common(p,3);
 const legend=all('.kf-part'),series=all('.kf-ring circle'),ring=$('.kf-ring'),amount=$('.kf-ring b'),label=$('.kf-ring span');
 const aim=k=>{
   const angle=[84,245,329][k]*Math.PI/180;
   return at(ring,.5+.384*Math.sin(angle),.5-.384*Math.cos(angle))
 };
 return t=>{
  chatStep(t,12500);
  const turn=t<5330||t>11100?-1:t<7200?0:t<9100?1:2;
  const title=turn===-1?'Gesamt':legend[turn].dataset.category;
  text(amount,turn===-1?'100 %':legend[turn].dataset.pct+' %');text(label,title);
  const visible=ease(t,3720,4340);
  alpha($('.kf-ring>div'),visible);
  legend.forEach((row,k)=>{
   const point=[[5320,6960],[7200,8730],[9100,10750]][k];
   const strong=win(t,point[0],point[1],256);
   const stroke=(Number(row.dataset.pct)-1.21)*ease(t,3420+k*145,4390+k*145);
   style(series[k],'strokeDasharray',fixed(stroke)+' '+fixed(100-stroke));
   style(series[k],'transform','scale('+fixed(.966+.079*strong)+')');
   alpha(series[k],turn===-1?1:.68+.32*strong);
   row.classList.toggle('hovered',turn===k);
   appear(row,out(t,3620+k*172,4090+k*172),15,.99)
  });
  if(t>=4700)mouse(t,[[4700,[43,78]],[5340,aim(0),5],[6550,aim(0)],[7240,aim(1),-8],[8490,aim(1)],[9100,aim(2),6],[10410,aim(2)],[11160,[47,53],2]],
   win(t,4700,10660,410),[])
 }
}
window.KisunoDocuments={file,chart};
})();

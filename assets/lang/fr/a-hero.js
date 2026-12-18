/* A single clock drives both screens. Keep the chat header and composer still,
   advance the transcript to measured message boundaries, and never seek on hover. */
(()=>{
'use strict';
const {one,many,nodes,alpha,move,appear,ease,out,win,mix,style,fixed,text,typing,cursor,clock}=AlpinMotion;
for(const scene of many('[data-film-hero]')){
const [$,all]=nodes(scene);
const lane=$('.kc-lane'),field=$('.kc-field'),box=$('.kc-box'),name=$('.nina-mouse b');
const questions=all('.kc-desktop .kc-q .kc-sent').map(b=>b.textContent);
const months=JSON.parse(scene.dataset.margins);
const small=matchMedia('(max-width:700px)');
const length=34600;
const prompt=[
 [340,1840,2230,3510,"Vérification des tâches"],
 [5490,7170,7640,10700,"Lecture de l’export Abacus"],
 [18150,19960,20350,21840,"Chargement du planning"],
 [24400,26480,26910,28450,"Mise à jour du planning"]
];
const look=[[11660,12400],[12690,13480],[13790,14510],[14810,15570],[15870,16820],[17150,18830]];
const mouse=cursor(lane,$('.nina-mouse'));
const dots=all('.kc-desktop .plot-dot');
const graphData=g=>({
 bars:many('.bar-lane b',g),dots:many('.plot-dot',g),line:one('.plot-line',g),tip:one('.probe-tip',g),
 label:one('.probe-tip strong',g),sales:one('.probe-tip span',g),profit:one('.probe-tip em',g)
});
const scrollers=all('.kc-feed').map(feed=>{
 const stream=one('.kc-stream',feed),items=many('.kc-item',stream),isPhone=!!feed.closest('.kc-phone');
 const contents=items.map(item=>item.firstElementChild);
 return {stream,items,feed,contents,isPhone,measurements:null,
  progress:many('.kc-progress>b',feed),graph:graphData(one('.k-graph',feed)),
  act:one('.kc-result',feed),read:one('.kc-retrieval',feed),rows:many('.kc-read-row',feed).map(el=>[el,one('b',el),one('.ico-loader-circle',el),one('.ico-circle-check',el)]),
  calc:one('.kc-compute',feed),calcLine:one('.kc-compute b',feed),
  events:many('.kc-task i',feed),target:one('.kc-target',feed),days:many('.kc-days>div span',feed)
 };
});
let stops;
function measure(c){
 const {feed,stream,items,isPhone}=c;
 const origin=stream.getBoundingClientRect(),breath=origin.width*(isPhone?.031:.015),view=feed.getBoundingClientRect().height;
 const bottom=n=>view-breath-(n.getBoundingClientRect().bottom-origin.top);
 const y=items.map(bottom);
 const marks=[
  [0,y[0]],[2240,y[1]],[3500,y[2]],[7710,y[3]],[8240,bottom(c.read)],[10590,y[4]],
  [20400,y[5]],[21840,y[6]],[26970,y[7]],[28430,y[8]]
 ];
 if(isPhone)marks.push([30730,y[9]]);
 c.measurements=marks;
 if(isPhone)return;
 const r=lane.getBoundingClientRect(),page=feed.getBoundingClientRect().top-r.top;
 const points=dots.map(dot=>{
   const d=dot.getBoundingClientRect();
   return [100*(d.left+d.width/2-r.left)/r.width,100*(page+d.top+d.height/2-origin.top+y[4])/r.height]
 });
 const fieldRect=field.getBoundingClientRect(),control=$('.kc-controls').getBoundingClientRect();
 const ask=[4,100*(fieldRect.top-r.top+fieldRect.height*.53)/r.height];
 // Once the field has focus, park below the baseline so the moving name
 // badge can never cover the typing or the caret.
 const row=100*(control.top-r.top+control.height*.16)/r.height;
 const wait=[78,row+3],send='.kc-send',standby=[28,row];
 stops=[[0,standby],[330,ask,2],[670,[20,row],-1],[1600,[24,row]],[2100,send,1.5],[2360,send],[3150,wait,-3],[5020,wait],
 [5460,ask,4],[5810,[23,row],-2],[6970,[26,row]],[7500,send,1.8],[7850,send],[8520,wait,-3],[10970,wait],
 ...look.flatMap(([on,off],j)=>[[on+18,points[j],j?1.54:9],[off,points[j]]]),
 [19340,[22,row],3],[19700,[25,row]],[20230,send,1.5],[20610,send],[21430,wait,-2],[23770,wait],
 [24340,ask,4],[24650,[24,row],-2],[26270,[27,row]],[26790,send,1.5],[27140,send],[28050,wait,4],[30760,wait],[32700,standby,-3],[length,standby]];
}
function scroll(t,c){
 if(!c.measurements)measure(c);
 let y=c.measurements[0][1];
 for(let j=1;j<c.measurements.length;j++){
   const [from,end]=c.measurements[j];
   if(t<from)break;
   y=mix(y,end,ease(t,from,from+(j===5?610:460)))
 }
 style(c.stream,'transform','translate3d(0,'+fixed(y)+'px,0)');
 c.stream.toggleAttribute('data-ready',true);
 const arrivals=[-1000,2250,3520,7700,8220,20410,21850,26940,28460,30790];
 for(let k=0;k<c.items.length;k++){
   const from=arrivals[k],f=ease(t,from,from+(k%2===1?265:383));
   alpha(c.items[k],f);
   if(k%2===1)move(c.contents[k],0,(1-f)*56,1-.019*(1-f))
 }
 c.progress.forEach((el,j)=>style(el,'transform','scaleX('+fixed(out(t,3710+j*52,4120+j*52))+')'));
}
let lastMonth;
function respond(t,c,j,f){
 const {graph,read,act,calc,calcLine,events,days}=c;
 // Data is loaded before the answer is revealed.
 alpha(read,win(t,8220,10460,275));
 c.rows.forEach(([el,amount,loader,ok],k)=>{
  const a=8360+475*k,done=ease(t,a+382,a+536);
  appear(el,out(t,a,a+320),15);alpha(amount,done);alpha(loader,1-done);alpha(ok,done);
  if(done<1&&t>a)style(loader,'transform','rotate('+Math.round((t-a)*.51)+'deg)')
 });
 alpha(calc,ease(t,9730,10010));
 style(calcLine,'transform','scaleX('+fixed(ease(t,9760,10490))+')');
 alpha(act,ease(t,10710,11060));
 graph.bars.forEach((bar,k)=>{
   const value=out(t,10810+k*65,11470+k*65);
   style(bar,'transform','scaleY('+fixed(value)+')');
   alpha(graph.dots[k],ease(t,11050+k*111,11270+k*111));
   if(lastMonth!==j){
    graph.dots[k].classList.toggle('selected',k===j);
    bar.parentNode.classList.toggle('selected',k===j)
   }
 });
 style(graph.line,'clipPath','inset(-9% '+fixed(94-100*ease(t,11010,11780))+'% -9% -8%)');
 if(!c.isPhone&&j>=0&&j!==lastMonth){
   const [m,s,p]=months[j];
   text(graph.label,m);text(graph.sales,s+" CHF");text(graph.profit,p+" % de marge");
   style(graph.tip,'left',fixed((j+.5)*100/6+(j<3?4.9:-36))+'%')
 }
 if(!c.isPhone)appear(graph.tip,f,6,.98);
 const moveDate=ease(t,27760,28690);
 events.forEach((bar,k)=>{
  const extend=out(t,22130+k*94,22770+k*94);
  // Each day occupies one tenth of the rail. Translate by two grid columns.
  style(bar,'transform','translateX('+fixed(k===3?moveDate*(20/7.6)*100:0)+'%) scaleX('+fixed(extend)+')')
 });
 style(c.target,'--ghost',fixed(win(t,27820,30040,370)*.85));
 days[5].classList.toggle('kc-old',t>=28220);
 days[5].classList.toggle('kc-hit',t>=22850&&t<28220);
 days[7].classList.toggle('kc-hit',t>=28220)
}
const note=$('.a-note'),actor=$('.a-note b'),caption=$('.a-note div span'),face=$('.a-note .face');
function subtitle(t){
 const working=(t>=2260&&t<5490)||(t>=7630&&t<11160)||(t>=20330&&t<22350)||(t>=26920&&t<30650);
 const luca=t>=30650&&t<33700;
 text(actor,luca?"Luca Frei":working?"Kisuno":"Nina Keller");
 const idx=Math.max(0,look.findLastIndex(([a])=>a<=t));
 const label=t<2260?"Demande où en est le projet":t<3520?"Vérifie les tâches":t<5490?"Deux dates à retenir":t<7630?"Demande les ventes et la marge":t<9010?"Lit l’export Abacus":t<9820?"Vérifie les coûts directs":t<11160?"Calcule les marges mensuelles":t<11660?"De janvier à juin":t<18840?months[idx][0]+' · '+months[idx][2]+" % de marge":t<20330?"Demande le planning":t<22350?"Charge le planning":t<24400?"Vérifie les dates de juillet":t<26920?"Reporte la réception":t<28300?"Met à jour le planning":t<30650?"Réception reportée au 15 juillet":luca?"Le 15 me convient.":"Demande où en est le projet";
 text(caption,label);text(face,luca?"LF":"NK");
 note.classList.toggle('is-luca',luca);note.classList.toggle('is-working',working);
 const show=small.matches?Math.max(1-ease(t,33360,33650),ease(t,33930,34530)):win(t,30860,33260,380);
 appear(note,show,9,.965)
}
const halo=$('.kc-box .halo'),arrow=$('.kc-send'),fade=all('.kc-feed');
function draw(time){
 const t=time>33800?0:time;
 const work=prompt.find(([,end,send,done])=>t>=send&&t<=done+187),ask=prompt.find(([a,b,send])=>t>=a&&t<send);
 const busy=work?win(t,work[2],work[3],187):0;
 if(ask){
  typing(field,t,ask[0],ask[1],questions[prompt.indexOf(ask)]);
 }else{
  field.classList.remove('writing');text(field,work?work[4]+' …':"Écrire à Kisuno…");
 }
 field.classList.toggle('ink',!!ask);
 box.classList.toggle('active',!!ask);
 box.classList.toggle('running',!!work);
 alpha(halo,busy);style(box,'--work',fixed(busy));
 const press=prompt.reduce((v,[a,b,s])=>Math.max(v,win(t,s-106,s,114)),0);
 move(arrow,0,0,1-.115*press);
 const j=look.findIndex(([start,end])=>t>=start&&t<end+160);
 const tip=j<0?0:win(t,look[j][0],look[j][1],140);
 const visible=Math.max(1-ease(time,33360,33790),ease(time,33815,34560));
 for(const c of scrollers){scroll(t,c);respond(t,c,j,tip);alpha(c.feed,visible)}
 lastMonth=j;
 const showMouse=Math.max(1-ease(t,2330,2940),win(t,4990,7710,490),win(t,10980,20480,460),win(t,23760,27050,440),ease(t,33230,33800));
 if(stops)mouse(t,stops,showMouse*visible,[300,2230,5410,7640,20350,24330,26910]);
 alpha(name,Math.max(1-ease(t,1380,1710),win(t,5050,6450,265),win(t,11000,12440,275),win(t,23950,25320,240),ease(t,33100,33670)));
 subtitle(time);
}
let previous=0;
clock(scene,t=>{previous=t;draw(t)},{name:scene.dataset.filmHero||'hero',duration:length,still:18000,threshold:.12});
const resize=()=>{mouse.clear();scrollers.forEach(c=>c.measurements=null);draw(previous)};
const ro=new ResizeObserver(resize);ro.observe(lane);scrollers.forEach(c=>{ro.observe(c.stream);ro.observe(c.feed)});
document.fonts.ready.then(resize);
}
})();

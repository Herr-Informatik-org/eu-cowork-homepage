(()=>{
'use strict';
const {one,many,alpha,style,fixed,lin,ease,out,win,mix,move,appear,text,typing,nodes,cursor}=AlpinMotion;

const phonePoints={
 aufgaben:{2210:[86,81.5],2490:[86,81.5],3100:[74,79],3560:[74,79],4550:[48,56],4990:[43,52.4],5310:[43,52.4],5910:[61,58],6260:[61,58],6940:[25,46],7260:[25,46],8380:[70,46],8600:[70,46]},
 projekt:{2020:[85,81.5],2380:[85,81.5]},
 routine:{1960:[16,54],2910:[62,54],3800:[85,26],4230:[85,26]},
 wissen:{1930:[86,25],2460:[86,25],6600:[40,83],7300:[40,83],8150:[71,50],9620:[72,48]},
 modell:{2980:[58,52],3870:[58,52],4540:[60,63],5520:[60,63],6240:[57,52],6940:[57,52]}
};
function shot(root,key){
 const [$,all]=nodes(root);
 let compact=root.offsetWidth<=610;
 new ResizeObserver(entries=>compact=entries.at(-1).contentRect.width<=610).observe(root);
 const ptr=$('.editor-pointer'),point=ptr?cursor(root,ptr):null;
 const mouse=(t,stops,visibility,taps)=>{
  if(!point)return;
  const map=compact?phonePoints[key]:null;
  point(t,map?stops.map(([ms,pos,curve])=>[ms,map[ms]||pos,curve]):stops,visibility,taps)
 };
 const box=$('.chat-compose'),field=$('.typed-prompt'),edge=$('.chat-compose .halo'),send=$('.send-demo');
 function compose(t,a,b,when,done){
   const empty='Nachricht an Kisuno …';
   if(t<a||t>=when){text(field,empty);field.classList.remove('writing')}
   else typing(field,t,a,b,field.dataset.ask);
   field.classList.toggle('idle',t<a||t>=when);
   const busy=win(t,when,done,150);
   alpha(edge,busy);
   style(one('span',edge),'animationPlayState',busy>0?'running':'paused');
   move(send,0,0,1-.18*win(t,when-90,when+20,100));
 }
 const scaleX=(n,f)=>style(n,'transform',`scaleX(${fixed(f)})`);
 return {root,$,all,mouse,box,compose,scaleX,phone:()=>compact}
}
function aufgaben({$,all,mouse,compose,box,phone}){
 const counts=all('.kan-head>span');
 const stops=[
 [0,[57,82]],[1500,[61,82]],[2210,[78.3,84],3],[2490,[78.3,84]],[3100,[70,81],1],[3560,[70,81]],
 [4550,[32,57],5],[4990,[29.5,53],0],[5310,[29.5,53]],[5910,[40,52],-2],[6260,[40,52]],
 [6940,[20,44],3],[7260,[20,44]],[8380,[49,44],4],[8600,[49,44]],[9390,[67,70],-2],[11350,[67,70]]
 ];
 return (t)=>{
  const end=ease(t,11240,11900),proposed=win(t,2610,3480,240),
   add=win(t,3490,11310,450),assigned=win(t,6020,11320,260),drag=ease(t,7250,8380);
 
  const ready=Math.max(1-ease(t,2440,2700),end);
  compose(t,275,1950,2310,2520);appear(box,ready,18,.965);
  appear($('.suggest-task'),proposed,18,.95);
  move($('.suggest-task strong'),0,0,1-.055*win(t,3310,3460,120));
  const lift=win(t,7010,8380,245);
  alpha($('.task-move'),add);
  const shiftTo=(phone()?113.26:115.76)*drag;
  move($('.task-move'),shiftTo,(1-add)*95-lift*14-21*Math.sin(drag*Math.PI),.87+.13*add+.055*lift,-3.2*lift);
  move($('.push-one'),0,add*111*(1-ease(t,7540,8000)));
  move($('.push-two'),0,add*111*ease(t,7560,7970));
  alpha($('.landing'),win(t,7650,8390,205));alpha($('.assign-to'),1-assigned);
  alpha($('.priority .face'),assigned);appear($('.assign-picker'),win(t,5060,6140,238),7,.94);
  alpha($('.assign-picker b .ico'),ease(t,5820,6080));
  text(counts[0],t>=3570&&t<7860?'2':'1');text(counts[1],t>=7860&&t<11580?'2':'1');
  appear($('.assignment-toast'),win(t,8700,11010,325),30,.98);
  mouse(t,stops,win(t,1410,9100,310),[2310,3410,5050,6000,7150,8400]);
 }
}
function projekt({$,all,mouse,compose,box,scaleX}){
 const labels=all('.time-task>span'),phases=all('.duration'),details=all('.phase-note');
 const target=j=>phases[j];
 const stops=[
  [0,[70,77]],[1510,[70,77]],[2020,[78,84],-1],[2380,[78,84]],[3950,[66,55],3],[4700,target(1),5],
  [6160,target(1)],[6850,target(4),-3],[8370,target(4)],[9020,target(5),3],[10100,target(5)],
  [10660,target(7),2],[11920,target(7)],[12830,[72,77],0]
 ];
 return ms=>{
  const begin=1-ease(ms,1920,2400),finish=ease(ms,12250,13120);
  const passed=win(ms,2450,12170,495),active=(ms<6550?1:ms<8850?4:ms<10580?5:7);
  compose(ms,200,1640,2080,2350);
  appear(box,Math.max(begin,finish),15,.965);
  alpha($('.phase-summary'),win(ms,4360,12170,350));
  alpha($('.phase-layout'),.47+.53*passed);
  labels.forEach((el,j)=>{
   const f=out(ms,2330+134*j,3050+134*j)*(1-finish);
   const bar=phases[j];
   const diamond=bar.classList.contains('milestone');
   alpha(bar,f);
   if(!diamond)scaleX(bar,f);
   bar.classList.toggle('is-select',active===j&&ms>=4550&&!finish);
   style(el,'color',active===j&&ms>=4550?'var(--k-link)':'var(--k-text)');
   const stage=j===1?win(ms,4500,6330):j===4?win(ms,6550,8620):j===5?win(ms,8850,10360):j===7?win(ms,10580,12120):0;
   const show=stage;
   appear(details[j],show,8,.998)
  });
  style($('.plan-arrows'),'clipPath','inset(0 0 '+(100*(1-win(ms,2700,11980,1080))).toFixed(2)+'% 0)');
  mouse(ms,stops,win(ms,1370,11760,300),[2060,4810,6970,9120,10770]);
 }
}
function routine({$,all,mouse}){
 const weekdays=all('.days>span');
 const stops=[[0,[43,54]],[1240,[35,54]],[1960,[26.5,52.7],-2],[2910,[58,52.7],1.1],[3800,[73.7,23.2],-5],[4230,[73.7,23.2]],[4730,[83,17]]];
 return t=>{
  const finish=ease(t,9880,10560);
  const on=win(t,3970,9450,250),open=win(t,4470,9660,525);
  const settings=$('.routine-set');
  typing($('.routine-task'),t,250,1680,'Neue E-Mails zusammenfassen');
  if(finish>.4)text($('.routine-task'),'');
  weekdays.forEach((day,j)=>{
    const selected=win(t,1870+j*205,9700,180);
    day.classList.toggle('checked',selected>.21&&j<5);
    move(day,0,0,1-(j<5?.13:0)*win(t,1790+j*205,1880+j*205,91))
  });
  $('.routine-switch').classList.toggle('on',on>.36);
  move($('.routine-switch b'),101.7*on);
  move(settings,0,-13*open,1-.08*open);alpha(settings,1-open*.9);
  appear($('.routine-paper'),open,20,.965);
  appear($('.routine-paper>strong'),ease(t,4810,5160),19);
  all('.brief-item').forEach((el,j)=>appear(el,out(t,5090+j*865,5710+j*865),23));
  appear($('.next-brief'),out(t,6850,7310),27);
  mouse(t,stops,win(t,920,4230,280),[1900,2720,4030])
 }
}



const excel=p=>KisunoDocuments.file(p,0),word=p=>KisunoDocuments.file(p,1),pdf=p=>KisunoDocuments.file(p,2);
function team({$,all,compose,box,phone}){
 const dots=all('.team-status i'),answer='Ich bringe ihn mit. Nimm ihn bitte auf.';
 return t=>{
  compose(t,245,1770,2070,2970);
  const shift=win(t,4450,10280,550);
  move($('.teamroom'),phone()?0:-12*shift,phone()?-5.5*shift:0,1-.065*shift);
  appear(box,Math.max(1-ease(t,2950,3370),ease(t,10500,11180)),12);
  appear($('.t-one'),win(t,2070,10310,396),45,.99);
  appear($('.t-two'),win(t,3030,10200,345),38,.99);
  appear($('.team-status'),win(t,3770,4690,273),26);
  dots.forEach((n,j)=>move(n,0,Math.sin((t-j*112)*.009)*50));
  const chat=win(t,4870,10180,258);
  appear($('.t-three'),chat,21);
  typing($('.t-three div span'),t,5010,6740,answer);
  appear($('.t-four'),win(t,7330,10050,375),28);
  const file=$('.shared-doc');
  alpha(file,shift);move(file,29*(1-shift),5*(1-shift),.945+.055*shift);
  appear($('.shared-doc span:last-child'),out(t,7610,8020),33)
 }
}
const zahlen=p=>KisunoDocuments.chart(p);
function modell({$,all,mouse,phone}){
 const items=all('.model-choice'),pick=$('.model-chat .compose-tools>span:first-of-type'),check=all('.model-choice>.ico');
 const name=pick.firstChild,choices=items.map(el=>one('b',el).textContent);
 const points=[
  [0,[45,62]],[850,[72,65],4],[1130,[72,65]],[1680,[73,34]],[2220,[66,43],3],
  [2980,[63,51.1],1.2],[3870,[63,51.1]],[4540,[62,62],-1],[5520,[62,62]],
  [6240,[60,51.1],-2],[6940,[60,51.1]],[7400,[70,66],-3],[8120,[70,66]],[8600,[70,66]],
  [9240,[70,34]],[9720,[62.5,42],-2],[10310,[62.5,42]],[11010,[70,66],-4],[11800,[45,62]]
 ];
 return t=>{
  const opening=win(t,1010,6620,540)+win(t,8480,10160,540);
  const menu=win(t,1420,6580,228)+win(t,8890,10130,228);
  const selected=t>=6530&&t<10120?1:0;
  if(name.nodeValue!==choices[selected]+' ')name.nodeValue=choices[selected]+' ';
  const hover=t<2660?0:t<4270?1:t<5950?2:t<8650?1:0;
  style($('.model-chat'),'transform',`translateY(${fixed((phone()?-30.55:-18.3)*opening)}cqw)`);
  alpha($('.model-chat>.k-sign'),1-opening);
  move($('.model-chat>strong'),0,0,1-.18*opening);
  appear($('.real-menu'),menu,-2.1,.948);
  style(one('svg',pick),'transform','rotate('+fixed(-180*opening)+'deg)');
  items.forEach((el,j)=>{el.classList.toggle('on',j===hover);alpha(check[j],Number(selected===j))});
  mouse(t,points,win(t,0,11010,503),[1030,6520,8520,10120])
 }
}
function wissen({$,all,mouse,scaleX,phone}){
 const rows=all('.source-hit'),prompt='Wann ist die Übergabe?';
 const visits=[[0,[71,29]],[1520,[72,27]],[1930,[80,25.4],1],[2460,[80,25.4]],[4220,[71,60],-3],[5620,[70,64]],[6600,[39,84],2],[7300,[39,84]],[8150,[72,69],-4],[9620,[72,56]],[11200,[64,56]],[12200,[80,67]]];
 return t=>{
  const reset=ease(t,11990,12850);
  typing($('.lookup span'),t,235,1620,prompt);
  if(reset>.55)text($('.lookup span'),'');
  const work=win(t,1940,12050,400),response=win(t,4970,11910,354),open=win(t,7240,11540,526);
  move($('.lookup .ico-arrow-up'),0,0,1-.17*win(t,1930,2070,118));
  rows.forEach((row,j)=>{
    const start=2100+j*781;
    appear(row,win(t,start-230,11870,312),24);
    const ready=out(t,start,start+1070);
    scaleX(one('i',row),ready);alpha(one('.ico-circle-check',row),ease(t,start+730,start+970));
    const matched=j===2&&t>=4610;
    style(one('b',row),'color',matched?'var(--k-good)':'var(--k-text)');
    alpha(one('.loading-track',row),.2+.8*(1-ease(t,start+735,start+1040)));
  });
  alpha($('.seek-lines'),work*(1-.74*response));move($('.seek-lines'),0,0,1-.01*response);
  appear($('.search-answer'),response,18);
  move($('.hit-link'),0,0,1-.05*win(t,6960,7150,140));
  move($('.library'),phone()?-2.2*open:-16*open,phone()?1.65*open:0,1-(phone()?.03:.116)*open);
  const page=$('.original');alpha(page,open);move(page,(1-open)*30,0,.934+.066*open);
  style($('.source-selected'),'backgroundSize',fixed(ease(t,8160,9330)*100)+'% 100%');
  mouse(t,visits,win(t,1070,2170,290)+win(t,5680,9760,363),[2030,7060])
 }
}


/* The Memory illustration is a deterministic 3-D point cloud. Its two hemispheres
   are linked on the surface, then projected to the canvas with a shallow orbit. */
function galaxy(canvas){
 const ctx=canvas.getContext('2d',{alpha:true});
 if(!ctx)return ()=>{};
 let seed=289,bucket=-1;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const field=Array.from({length:186},()=>[rand()*1000,rand()*582,.35+rand()*1.25,rand()*Math.PI*2]);
 const points=[],wires=[];
 for(const sign of [-1,1]){
   const count=270;
   for(let n=0;n<count;n++){
    const v=1-2*(n+.5)/count,az=n*2.399963229728653,r=Math.sqrt(1-v*v);
    const u=Math.cos(az)*r,z=Math.sin(az)*r;
    const folds=1+.07*Math.sin(12*v+u*4.6)+.038*Math.sin(11*u-2*v+10*z);
    const x=sign*(3.2+(u+1)*(77+6*Math.cos(7*v))*(1-.13*v*v)*folds);
    const y=v*127*folds+10*u+5*Math.sin(4*u+4*v),depth=z*89*folds;
    points.push({x,y,z:depth,sign,r:rand()<.14?1.67+rand()*1.27:.56+rand(),phase:rand()*6.28});
   }
 }
 for(let j=0;j<points.length;j++){
  const a=points[j],near=[];
  for(let k=j+1;k<points.length;k++){
   const b=points[k];if(a.sign!==b.sign)continue;
   const d=(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2;
   if(d<950)near.push([k,d])
  }
  near.sort((u,v)=>u[1]-v[1]);
  for(const [k] of near.slice(0,4))wires.push([j,k]);
 }
 const flares=[];
 for(const shade of ['#62baff','#ba8cff','#8bfff7']){
  const img=document.createElement('canvas');img.width=img.height=48;
  const p=img.getContext('2d'),g=p.createRadialGradient(24,24,0,24,24,24);
  g.addColorStop(0,'#ffffff');g.addColorStop(.11,shade);g.addColorStop(.35,shade+'59');g.addColorStop(1,shade+'00');
  p.fillStyle=g;p.fillRect(0,0,48,48);flares.push(img)
 }
 return (t,active,card)=>{
  const tick=Math.floor(t/33);
  if(bucket===tick)return;bucket=tick;
  const theta=t*2*Math.PI/11500;
  const cx=500,cy=211+3*Math.sin(theta),rot=.145*Math.sin(theta),cs=Math.cos(rot),sn=Math.sin(rot);
  ctx.setTransform(canvas.width/1000,0,0,canvas.height/582,0,0);ctx.clearRect(0,0,1000,582);
  ctx.save();ctx.fillStyle='#bfd5ff';
  for(const [x,y,r,phase] of field){
    ctx.globalAlpha=.29+.2*Math.sin(phase+2*theta);ctx.beginPath();ctx.arc(x,y,r,0,6.29);ctx.fill()
  }
  ctx.restore();
  const pulse=lin(t,2140,3950);
  const speed=.94+.065*active+.03*Math.sin(theta),orbit=rot*.61;
  for(const p of points){
   const x=p.x*cs-p.z*sn,z=p.z*cs+p.x*sn;
   const projection=780/(780-z);
   const local=Math.sin(pulse*Math.PI)*(1-Math.min(1,Math.abs((145-p.y)/295-pulse)*5.3));
   p.u=cx+projection*x*(speed+.36*card);p.v=cy+projection*(p.y-orbit*p.z)*(speed+.2*card);
   p.weight=.26+.7*(z/180+.5);
   p.glow=active*(.3+Math.max(0,local)+.18*Math.sin(p.phase+5*theta));
  }
  const amount=(.69+.27*active)*(1-.91*card);
  ctx.globalCompositeOperation='lighter';
  for(let half=0;half<2;half++){
   const sign=half?1:-1;
   for(let group=0;group<2;group++){
    ctx.beginPath();ctx.strokeStyle=half?'#c385f2':'#6fbcff';ctx.lineWidth=group?1.12:.83;ctx.globalAlpha=amount*(group?.28:.1);
    for(const [i,j] of wires){
     const a=points[i],b=points[j];if(a.sign!==sign||Number(a.weight>.61)!==group)continue;
     ctx.moveTo(a.u,a.v);ctx.lineTo(b.u,b.v)
    }
    ctx.stroke()
   }
  }
  for(const p of points){
   ctx.globalAlpha=amount*p.weight;
   ctx.fillStyle=p.sign===1?'#dfb5ff':'#96e7ff';
   ctx.beginPath();ctx.arc(p.u,p.v,p.r*(.9+p.glow*.83),0,6.29);ctx.fill();
   if(p.r>1.6||p.glow>.72){
    const d=(p.r+1+p.glow*3.2)*(3.54+Math.sin(2*theta+p.phase));
    ctx.drawImage(flares[p.glow>.9?2:p.sign===1?1:0],p.u-d,p.v-d,d*2,d*2)
   }
  }
  if(pulse>0&&pulse<1){
   ctx.globalAlpha=Math.sin(Math.PI*pulse);
   for(let j=0;j<15;j++){
    const p=points[33*j];
    const a=ease(pulse,.011*j,.7+.015*j);
    const x=mix(500,p.u,a)+Math.sin(a*3.14)*Math.cos(j)*61;
    const y=mix(420,p.v,a);
    ctx.drawImage(flares[j%3],x-12,y-12,24,24)
   }
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
 }
}
function memory({$,compose,box}){
 const paint=galaxy($('canvas'));
 return t=>{
   const lit=win(t,2140,6500,929),next=win(t,6820,10400,552);
   compose(t,335,2010,2280,3220);
   appear(box,Math.max(1-ease(t,2900,3360),ease(t,10760,11430)),13);
   appear($('.mem-saved'),win(t,3290,6480,424),19,.96);
   appear($('.mem-return'),next,10,.96);
   appear($('.mem-return .request-sent'),ease(t,7120,7510),14);
   appear($('.mem-sum'),ease(t,7850,8270),16);
   appear($('.mem-reason'),ease(t,8530,8920),16);
   paint(t,lit,next)
 }
}

const movies={aufgaben,projekt,routine,excel,word,pdf,team,zahlen,modell,wissen,memory};
const available=new WeakMap();
window.AlpinFilms=(r,key)=>{
 if(!available.has(r))available.set(r,movies[key]?.(shot(r,key)));
 return available.get(r);
};
})();

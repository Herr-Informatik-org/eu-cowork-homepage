// Local, guided example chats. Playback and the visitor operate on the same
// artefacts, so a chart, task or document remains usable at any point.
(()=>{
const root=document.querySelector('[data-lab]');
if(!root)return;
const t=JSON.parse(root.dataset.lbStrings);
const format=(text,value)=>text.replace('{value}',()=>value);
const sentenceList=new Intl.ListFormat(t.lang,{style:'long',type:'conjunction'});
const one=(q,el=root)=>el.querySelector(q), all=(q,el=root)=>[...el.querySelectorAll(q)];
const action=(cmd,el=root)=>one(`[data-lb="${cmd}"]`,el);
const pressed=(el,value)=>el.setAttribute('aria-pressed',String(value));
const active=el=>el.getAttribute('aria-pressed')==='true';
const label=(el,text)=>{el.title=text;el.setAttribute('aria-label',text)};
const templates=all('template[data-scene]');
const examples=templates.map(t=>JSON.parse(t.dataset.info));
const nav=one('.lb-nav'), stream=one('.lb-stream'), art=one('.lb-art');
const question=one('.lb-question'), answer=one('.lb-answer span'), prompt=one('.lb-prompt span');
const track=one('.lb-track div'), play=action('play'), pop=one('.lb-model-pop'), overlay=one('.lb-overlay');
const search=one('input',overlay), mobile=matchMedia('(max-width:840px)');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const length=examples.length, duration=19200;
const fromKey=key=>Math.max(0,examples.findIndex(ex=>ex[0]===key));
const fromURL=()=>fromKey(new URL(location.href).searchParams.get('beispiel'));
let index=fromURL(), stage=0, timer, pickerOpener;
const scene=()=>examples[index], key=()=>scene()[0];
const select=(type,n)=>all(`[data-lb^="${type}:"]`).forEach(el=>pressed(el,el.dataset.lb===type+':'+n));
const isPaused=()=>timer?.paused()??document.body.classList.contains('paused');

function revealTopic(){
 const item=one('[aria-pressed=true]',nav);
 const left=item.offsetLeft+item.clientWidth/2-nav.clientWidth/2;
 nav.scrollTo({left,behavior:reduced.matches?'instant':'smooth'});
}
function edges(){
 const left=nav.scrollLeft>2, right=nav.scrollWidth-nav.clientWidth-nav.scrollLeft>2;
 nav.style.setProperty('--lb-left',left?'transparent':'black');
 nav.style.setProperty('--lb-right',right?'transparent':'black');
 nav.style.setProperty('--lb-in',left?'16px':'0px');
 nav.style.setProperty('--lb-out',right?'calc(100% - 16px)':'100%')
}
nav.addEventListener('scroll',edges,{passive:true});
function fit(){
 one('.lb-arrows').hidden=nav.scrollWidth<=one('.lb-browse').clientWidth+1;
 revealTopic();edges()
}
// Keep keyboard focus on a visible control when a panel disappears. In
// narrow layouts the two sidebar controls swap places when it opens.
function focusSidebarControl(){
 const visible=all('[data-lb="sidebar"]').find(el=>el.getClientRects().length);
 visible?.focus({preventScroll:true})
}
function dismiss(){
 overlay.hidden=true;
 pop.hidden=true;
 action('models').setAttribute('aria-expanded','false');
 if(mobile.matches)root.classList.remove('lb-show-sidebar')
}
function mount(n,historyMode){
 index=(n+length)%length;
 const [id,,name,title,ask,reply]=scene();
 stage=0;
 dismiss();
 select('goto',id);
 one('[data-lb-title]').textContent=one('.lb-current').textContent=title;
 one('[data-lb-count]').textContent=`${String(index+1).padStart(2,'0')} / ${length}`;
 const nextName=examples[(index+1)%length][2];
 one('.lb-next span').textContent=nextName;
 label(one('.lb-next'),t.next+' · '+nextName);
 question.textContent=ask;
 answer.textContent=reply;
 art.dataset.kind=id;
 art.replaceChildren(templates[index].content.cloneNode(true));
 art.setAttribute('aria-label',name);
 art.setAttribute('role','group');
 changeModel(0);
 if(id==='projekt')phase(0);
 if(id==='excel')cell('5-2');
 stream.scrollTop=0;
 revealTopic();
 edges();
 if(historyMode){
  const url=new URL(location.href);
  url.searchParams.set('beispiel',id);
  if(historyMode==='pushState')url.hash='demo';
  if(url.href!==location.href){
   try{history[historyMode](history.state,'',url)}
   catch(e){if(location.protocol!=='file:'||e.name!=='SecurityError')throw e}
  }
 }
 window.dispatchEvent(new CustomEvent('kisuno-example',{detail:{key:id}}));
}
function phase(n){
 const el=action('phase:'+n);
 select('phase',n);
 one('[data-phase-note] span').textContent=one('span',el).textContent+' · '+el.dataset.owner+' · '+el.dataset.span
}
function cell(id){
 const [n,k]=id.split('-').map(Number), row=6+n;
 select('cell',id);
 one('[data-fx-id]').textContent='BCD'[k]+row;
 one('[data-fx-line]').textContent=k===2?`=(B${row}-C${row})/B${row}`:action('cell:'+id).dataset.value
}
function cost(n){
 const el=action('cost:'+n);
 select('cost',n);
 one('.lb-ring b').textContent=one('small',el).textContent;
 one('.lb-ring span').textContent=one('span',el).textContent;
 all('[data-ring]').forEach((part,j)=>{
  part.classList.toggle('lb-faint',n!==3&&j!==n);
  part.classList.toggle('lb-lift',j===n)
 })
}
function changeModel(n){
 select('model',n);
 const model=one('span',action('model:'+n,pop)).firstChild.textContent;
 one('.lb-model span').textContent=model;
 return model
}
function source(n){
 const el=action('source:'+n);
 select('source',n);
 one('.lb-cite').hidden=false;
 one('.lb-cite small').textContent=one('b',el).textContent+' · '+el.dataset.cite;
 one('.lb-cite span').textContent=format(t.quote,el.dataset.sentence)
}
function schedule(on){
 const el=action('routine:toggle');
 pressed(el,on);
 el.textContent=on?t.active:t.turnOn
}
function preview(show){
 const el=action('routine:preview');
 el.setAttribute('aria-expanded',String(show));
 one('span',el).textContent=show?t.hideReport:t.showReport;
 one('.lb-mail').hidden=!show
}
function task(slot,assign){
 const tile=one('.lb-move');
 const target=one(`[data-slot="${slot}"]`);
 const before=!tile.hidden&&tile.parentElement!==target&&!reduced.matches?tile.getBoundingClientRect():null;
 if(tile.parentElement!==target)target.append(tile);
 tile.hidden=false;
 if(before){
  tile.getAnimations().forEach(anim=>anim.cancel());
  const after=tile.getBoundingClientRect();
  tile.animate([
   {transform:`translate(${before.left-after.left}px,${before.top-after.top}px)`},
   {transform:`translate(${(before.left-after.left)*.52}px,-9px) rotate(-1deg)`,offset:.48},
   {transform:'none'}
  ],{duration:450,easing:'cubic-bezier(.3,.01,.24,1)'})
 }
 action('task:add').hidden=true;
 action('task:move').hidden=false;
 action('task:move').lastChild.textContent=[t.started,t.done,t.reopen][slot];
 const face=one('.face',tile);
 if(assign!==undefined){
  face.textContent=assign?'NK':'LM';
  face.className='face '+(assign?'lilac':'sun')
 }
 action('task:assign').hidden=false;
 action('task:assign').lastChild.textContent=face.textContent==='NK'?t.assignLivia:t.assignNina;
 return slot
}
function mark(on){
 all('[data-lb="report:select"]').forEach(el=>pressed(el,on))
}
function revise(short){
 const intro=one('.lb-intro'), apply=action('report:apply');
 intro.dataset.original??=intro.textContent;
 intro.textContent=short?t.shorter:intro.dataset.original;
 apply.lastChild.textContent=short?t.undo:t.shorten;
 mark(false)
}
function askLuca(){
 one('[data-chat-note]').textContent=t.planReady;
 action('team:ask').hidden=true
}
function preference(n,on){
 const el=action('pref:'+n);
 pressed(el,on);
 one('[data-pref-note]').textContent=format(on?t.saved:t.removed,el.textContent)
}
const steps={
 aufgaben:[()=>task(0,false),()=>task(1,true)],
 projekt:[()=>phase(5),()=>phase(7)],
 routine:[()=>{schedule(true);one('[data-lb-time]').selectedIndex=1;all('.lb-days button').forEach((el,j)=>pressed(el,j<5))},()=>preview(true)],
 excel:[()=>cell('4-2'),()=>cell('5-2')],
 word:[()=>mark(true),()=>revise(true)],
 pdf:[()=>mark(true),()=>mark(true)],
 team:[askLuca,()=>all('.lb-list button').forEach(el=>pressed(el,true))],
 zahlen:[()=>cost(0),()=>cost(1)],
 modell:[()=>changeModel(1),()=>changeModel(0)],
 wissen:[()=>source(2),()=>source(0)],
 memory:[()=>preference(2,true),()=>{one('[data-pref-note]').textContent=t.currencyApplied}]
};
function follow(n){
 const [ask,reply]=scene()[n+6];
 stage=n+1;
 question.textContent=ask;
 answer.textContent=reply;
 steps[key()][n]();
 if(!reduced.matches){
  for(const el of [question,answer.parentElement])el.getAnimations().forEach(a=>a.cancel());
  question.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320});
  answer.parentElement.animate([{opacity:.15},{opacity:1}],{duration:500})
 }
 stream.scrollTop=0
}

// Playback pauses when the section is off screen, a site dialog is open,
// the tab is in the background or motion is disabled in the page settings.
const stops=[5200,12400];
function draw(time){
 if(!stage&&time>=stops[0]){
  if(time>=stops[1]){steps[key()][0]();stage=1}
  else follow(0)
 }
 if(stage===1&&time>=stops[1])follow(1);
 track.style.transform=`scaleX(${time/duration})`;
 const next=stage===2?t.next+' · '+examples[(index+1)%length][2]:scene()[stage+6][0];
 const elapsed=time-(stage===0?1100:8400);
 const writing=!isPaused()&&!reduced.matches&&stage<2;
 // Longer translations still finish before the simulated send action.
 const typingWindow=(stage===0?stops[0]-1100:stops[1]-8400)-980;
 const interval=Math.min(62,typingWindow/next.length);
 const text=writing?next.slice(0,Math.max(0,Math.floor(elapsed/interval))):next;
 const busy=writing&&time>=stops[stage]-940;
 if(prompt.textContent!==text)prompt.textContent=text;
 if(one('.lb-prompt').getAttribute('aria-label')!==next)label(one('.lb-prompt'),next);
 root.classList.toggle('lb-writing',writing&&elapsed>0&&text!==next);
 root.classList.toggle('lb-busy',busy);
 root.classList.toggle('lb-done',stage===2);
 const send=action('send',one('.lb-actions'));
 const name=stage===2?t.next:t.send;
 if(send.title!==name)label(send,name)
}
function controls(){
 label(play,isPaused()?t.play:t.pause);
 draw(timer.current())
}
function pause(){
 timer.hold();
 controls()
}
function go(n,mode='pushState',playOn=false){
 const fromPanel=!overlay.hidden||root.classList.contains('lb-show-sidebar');
 mount(n,mode);
 if(fromPanel)one('[aria-pressed=true]',nav).focus({preventScroll:true});
 timer.reset();
 if(playOn&&timer.paused())timer.toggle();
 controls()
}
function handle(cmd,el){
 const [kind,arg]=cmd.split(':'), n=Number(arg);
 if(kind!=='models'&&pop.hidden===false){
  pop.hidden=true;action('models').setAttribute('aria-expanded','false')
 }
 if(kind==='goto')return go(fromKey(arg));
 if(kind==='forward'||kind==='back')return go(index+(kind==='forward'?1:-1));
 if(kind==='current')return go(index);
 if(kind==='play'){dismiss();timer.toggle();controls();return}
 if(kind==='restart')return go(index,null,true);
 if(kind==='expand'){
  const expanded=root.classList.toggle('lb-expanded');
  label(el,expanded?t.restore:t.expand);
  if(expanded)one('.lb-box').scrollTop=0;
  return
 }
 if(kind==='sidebar'){
  root.classList.toggle(mobile.matches?'lb-show-sidebar':'lb-no-sidebar');
  focusSidebarControl();
  return
 }
 if(kind==='dismiss'){
  dismiss();
  if(pickerOpener?.getClientRects().length)pickerOpener.focus({preventScroll:true});
  else focusSidebarControl();
  return
 }
 pause();
 if(kind==='new'||kind==='search'||kind==='project'){
  pickerOpener=el;
  overlay.hidden=false;
  search.value='';filter();
  search.focus({preventScroll:true});return
 }
 if(kind==='models'){
  pop.hidden=!pop.hidden;
  el.setAttribute('aria-expanded',String(!pop.hidden));
  return
 }
 if(kind==='send'){
  if(stage===2)return go(index+1);
  timer.reset(stops[stage]);
  controls();return
 }
 if(kind==='model'){
  const text=changeModel(n);
  if(key()==='modell')answer.textContent=format(t.selectedModel,text);
  if(el.closest('.lb-model-pop'))action('models').focus({preventScroll:true});
  return
 }
 if(kind==='task'){
  if(arg==='add'){timer.reset(stops[0]);action('task:assign').focus({preventScroll:true});return}
  const slot=Number(one('.lb-move').parentElement.dataset.slot);
  const assign=one('.lb-move .face').textContent!=='NK';
  if(arg==='move'){
   task((slot+1)%3);
   answer.textContent=[t.restored,t.reviewing,t.reviewed][ (slot+1)%3 ]
  }else{
   task(slot,assign);
   answer.textContent=format(t.assigned,assign?'Nina':'Livia')
  }
 }
 if(kind==='phase')phase(n);
 if(kind==='cell')cell(arg);
 if(kind==='cost')cost(n);
 if(kind==='source')source(n);
 if(kind==='pref')preference(n,!active(el));
 if(kind==='weekday'){
  if(active(el)&&all('.lb-days [aria-pressed=true]').length===1)return;
  pressed(el,!active(el));
  answer.textContent=t.weekdaysUpdated
 }
 if(kind==='routine'){
  if(arg==='preview')preview(one('.lb-mail').hidden);
  else{schedule(!active(el));answer.textContent=active(el)?t.routineOn:t.routineOff}
 }
 if(kind==='report'){
  if(arg==='select'){
   mark(!active(el));
   if(active(el)&&stage===0)timer.reset(stops[0])
  }else if(key()==='pdf'||stage<2)timer.reset(stops[1]);
  else{revise(false);timer.reset(stops[0]);stage=1;follow(0);controls()}
 }
 if(kind==='team')timer.reset(stops[0]);
 if(kind==='check'){
  pressed(el,!active(el));
  const labels=[t.missingMinutes,t.missingKeys,t.missingPlan];
  const missing=all('.lb-list button').flatMap((button,j)=>active(button)?[]:[labels[j]]);
  const plural=missing.length>1||missing.includes(t.missingKeys);
  answer.textContent=missing.length?format(plural?t.pendingMany:t.pendingOne,sentenceList.format(missing)):t.ready
 }
}
function filter(){
 const normalize=s=>s.toLocaleLowerCase(t.lang).normalize('NFD').replace(/\p{Mark}/gu,'').trim();
 const q=normalize(search.value);
 const list=all('.lb-results button');
 list.forEach((el,j)=>el.hidden=!normalize(examples[j].slice(2).flat().join(' ')).includes(q));
 one('.lb-results>small').hidden=list.some(el=>!el.hidden)
}
search.addEventListener('input',filter);
root.addEventListener('click',e=>{
 const segment=e.target.closest('[data-ring]');
 if(segment){pause();cost(Number(segment.dataset.ring));return}
 const el=e.target.closest('[data-lb]');
 if(el)return handle(el.dataset.lb,el);
 if(e.target===overlay)return handle('dismiss');
 if(e.target===one('.lb-main'))dismiss();
 if(e.target.closest('.lb-art'))pause();
 if(e.target.closest('.lb-chat'))dismiss()
});
root.addEventListener('change',e=>{
 if(e.target.matches('[data-lb-time]')){
  pause();answer.textContent=format(t.deliveryTime,e.target.value)
 }
});
root.addEventListener('pointerdown',e=>{
 if(e.target.closest('.lb-art'))pause()
});
root.addEventListener('pointerover',e=>{
 if(e.pointerType!=='mouse')return;
 const ring=e.target.closest('[data-ring]'), row=e.target.closest('[data-lb^="cost:"]');
 if(ring||row)cost(Number(ring?.dataset.ring??row.dataset.lb.split(':')[1]))
});
root.addEventListener('focusin',e=>{
 if(e.target.closest('.lb-art')&&e.target.matches(':focus-visible'))pause()
});
root.addEventListener('keydown',e=>{
 if(e.key==='Tab'&&!overlay.hidden){
  const options=all('button:not([hidden]),input',overlay);
  if(e.shiftKey&&e.target===options[0]){e.preventDefault();options.at(-1).focus()}
  else if(!e.shiftKey&&e.target===options.at(-1)){e.preventDefault();options[0].focus()}
 }
 if(e.key==='Enter'&&e.target===search)one('.lb-results button:not([hidden])')?.click();
 if(!e.target.closest('.lb-nav')||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
 e.preventDefault();
 go(e.key==='Home'?0:e.key==='End'?length-1:index+(e.key==='ArrowLeft'?-1:1));
 one('[aria-pressed=true]',nav).focus({preventScroll:true})
});
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||document.querySelector('dialog[open]'))return;
 if(!overlay.hidden)handle('dismiss');
 else if(!pop.hidden){dismiss();action('models').focus({preventScroll:true})}
 else if(root.classList.contains('lb-show-sidebar')){dismiss();focusSidebarControl()}
 else if(root.classList.contains('lb-expanded'))action('expand').click()
});
addEventListener('popstate',()=>go(fromURL(),null));
addEventListener('kisuno-motion',()=>controls());
mobile.addEventListener('change',()=>root.classList.remove('lb-show-sidebar','lb-no-sidebar'));
mount(index);
timer=AlpinMotion.clock(root,draw,{duration,name:'funktionsdemo',threshold:.3,finish:()=>mount(index+1,'replaceState')});
controls();
new ResizeObserver(fit).observe(one('.lb-browse'));
document.fonts.ready.then(fit)
})();

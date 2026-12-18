(()=>{
 const install=[...document.querySelectorAll('[data-install]')];
 const filters=[...document.querySelectorAll('[data-market]')];
 const rows=[...document.querySelectorAll('[data-locations]')];
 const requested=new URLSearchParams(location.search);
 const isOwn=()=>location.hash==='#eigenbetrieb'||(location.hash!=='#hosting'&&requested.get('betrieb')==='eigen');
 function show(id){
  for(const tab of install){
   const active=tab.dataset.install===id;
   document.getElementById(tab.dataset.install).hidden=!active;
   tab.setAttribute('aria-pressed',String(active))
  }
 }
 function filter(region){
  for(const tab of filters)tab.setAttribute('aria-pressed',String(tab.dataset.market===region));
  for(const place of document.querySelectorAll('[data-area]'))place.hidden=region!=='all'&&place.dataset.area!==region;
  document.querySelector('[data-vendors]').hidden=region==='ch';
  document.querySelector('[data-open-models]').hidden=!['all','world'].includes(region);
  for(const row of rows)row.hidden=region!=='all'&&!row.dataset.locations.split(' ').includes(region);
 }
 function update(){
  const url=new URL(location.href);
  const region=filters.find(el=>el.getAttribute('aria-pressed')==='true').dataset.market;
  if(region==='all')url.searchParams.delete('region');else url.searchParams.set('region',region);
  if(document.getElementById('hosting').hidden)url.searchParams.set('betrieb','eigen');else url.searchParams.delete('betrieb');
  if(['#hosting','#eigenbetrieb'].includes(url.hash))url.hash='';
  try{history.replaceState(history.state,'',url)}catch{}
 }
 for(const el of install)el.addEventListener('click',()=>{show(el.dataset.install);update()});
 for(const el of filters)el.addEventListener('click',()=>{filter(el.dataset.market);update()});
 addEventListener('hashchange',()=>{
  if(location.hash==='#eigenbetrieb'||location.hash==='#hosting')show(location.hash.slice(1))
 });
 show(isOwn()?'eigenbetrieb':'hosting');
 filter(filters.some(el=>el.dataset.market===requested.get('region'))?requested.get('region'):'all');
 document.querySelector('.host-choice').hidden=false;
 document.querySelector('.host-zones').hidden=false;
})();

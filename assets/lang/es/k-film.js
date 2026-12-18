// A page can contain both an inline app film and the product film in the site menu.
// Keep choice of language, orientation and theme independent for each player.
document.querySelectorAll('video[data-film]').forEach(video=>{
 const container=video.closest('section,dialog')||video.parentElement;
 const actions=container.querySelectorAll('button[data-format]');
 const download=container.querySelector('[data-get-film]');
 const project=container.id==='film';
 const portrait=matchMedia('(max-width:655px) and (orientation:portrait)');
 let choice=video.dataset.film;
 let pending=false;
 function set(keep=false){
  if(keep&&!video.paused){pending=true;return}
  const mobile=choice==='auto'?portrait.matches:choice==='mobil';
  const name=mobile?'mobil':'film';
  const root=(document.documentElement.dataset.base||'')+'assets/home/es/'+(KisunoAppearance.dark?'nacht/':'');
  const report=(document.documentElement.dataset.base||'')+'assets/film/es/Plan-'+(mobile?'hoch':'quer')+(KisunoAppearance.dark?'-dunkel':'');
  const file=(project?report:root+(mobile?'Kisuno-Mobile':'Kisuno'))+'.mp4';
  const poster=(project?report:root+(mobile?'titel-mobil':'titel'))+'.webp';
  for(const b of actions)b.setAttribute('aria-pressed',String(name===b.dataset.format));
  container.classList.toggle('portrait',mobile);
  if(video.getAttribute('src')!==file){
   video.pause();video.setAttribute('src',file);
  }
  if(container.matches('dialog:not([open])'))video.dataset.deferredPoster=poster;
  else if(video.getAttribute('poster')!==poster)video.poster=poster;
  if(download)download.href=file;
  pending=false;
 }
 for(const b of actions)b.onclick=()=>{choice=b.dataset.format;set()};
 addEventListener('appearancechange',()=>set(true));
 portrait.addEventListener('change',()=>set(true));
 video.addEventListener('ended',()=>{if(pending)set()});
 video.closest('dialog')?.addEventListener('close',()=>{if(pending)set()});
 set()
});

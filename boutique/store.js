const stage = document.querySelector('.unveil');
const video = stage.querySelector('video');
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
function closeStage(){stage.classList.add('done');}
function reveal(){
  if(reduced.matches){closeStage();return;}
  stage.classList.remove('done');
  video.currentTime=0;
  video.play().catch(closeStage);
}
video.addEventListener('ended',closeStage);
video.addEventListener('error',closeStage);
by('#replay').addEventListener('click',reveal);
reveal();
const searchBox=by('#search').closest('label');
by('#searchToggle').addEventListener('click',()=>{
  searchBox.hidden=!searchBox.hidden;
  by('#searchToggle').setAttribute('aria-expanded',String(!searchBox.hidden));
  if(!searchBox.hidden)by('#search').focus();
});
by('#all').addEventListener('click',()=>{
  category='all';by('#search').value='';showCatalog();
  by('#products').scrollIntoView({block:'start'});
});
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-favorite]');
  if(!button)return;
  const id=button.dataset.favorite;
  if(favorites.has(id))favorites.delete(id);else favorites.add(id);
  button.setAttribute('aria-pressed',String(favorites.has(id)));
  try{localStorage.setItem('rano.favorites',JSON.stringify([...favorites]));}catch{}
});

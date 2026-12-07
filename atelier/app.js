const $ = selector => document.querySelector(selector);
const looks = [
  ['Espresso manicure','Autumn','Almond shape'],
  ['Sculpted black nails','Autumn','Almond shape'],
  ['Soft nude tips','Nude','Almond shape'],
  ['Midnight gloss','Autumn'],
  ['Rose almond nails','Nude','Almond shape']
];
const filters=['Autumn','Almond shape','Nude'];
const active=new Set(filters);
const selected=new Set([1]);
const liked=new Set();
let onlyLiked=false, following=false;
function go(open){
  document.body.classList.toggle('inspo',open);
  const target=open?$('.gallery'):$('.booking');
  target.scrollIntoView({block:'start'});
  (open?$('.return'):$('.added')).focus({preventScroll:true});
}
function render(){
  const query=$('input').value.trim().toLowerCase();
  $('.tags').innerHTML=filters.map((name,i)=>'<button data-tag="'+i+'" aria-pressed="'+active.has(name)+'">'+name+(active.has(name)?' ×':' +')+'</button>').join('');
  $('.tiles').innerHTML=query||onlyLiked?'':'<article class="profile"><img src="assets/stylist.webp" alt=""><span>Emily Taylor</span><button class="follow">'+(following?'Following':'Follow')+'</button></article>';
  const ids=looks.map((_,i)=>i).filter(i=>(!onlyLiked||liked.has(i))&&looks[i].join(' ').toLowerCase().includes(query)&&(!active.size||looks[i].slice(1).some(tag=>active.has(tag))));
  ids.forEach(i=>{
    $('.tiles').insertAdjacentHTML('beforeend','<article class="tile"><img src="assets/look'+i+'.webp" alt="'+looks[i][0]+'"><button class="like" data-like="'+i+'" aria-label="Favorite '+looks[i][0]+'" aria-pressed="'+liked.has(i)+'">♥</button><button class="pick" data-pick="'+i+'" aria-label="Select '+looks[i][0]+'" aria-pressed="'+selected.has(i)+'">'+(selected.has(i)?'✓':'+')+'</button></article>');
  });
  if(!ids.length)$('.tiles').insertAdjacentHTML('beforeend','<p class="empty">No matching references</p>');
  $('.count').textContent='Added '+selected.size+' '+(selected.size===1?'Pic':'Pics');
  $('.stack').innerHTML=Array.from(selected).slice(0,3).map(i=>'<img src="assets/look'+i+'.webp" alt="'+looks[i][0]+'">').join('')+(selected.size>3?'<b>+'+(selected.size-3)+'</b>':'');
  if(!selected.size)$('.stack').textContent='+ Add';
}
function toggle(set,key){if(set.has(key))set.delete(key);else set.add(key);}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.matches('.back,.added'))return go(true);
  if(b.matches('.return,.apply,.count'))return go(false);
  if(b.matches('.pay'))return $('dialog').showModal();
  if(b.matches('.dismiss'))return $('dialog').close();
  if(b.matches('.search')){const field=$('input');field.hidden=!field.hidden;if(!field.hidden)field.focus();else field.value='';}
  else if(b.matches('.fav')){onlyLiked=!onlyLiked;b.setAttribute('aria-pressed',String(onlyLiked));}
  else if(b.matches('.follow'))following=!following;
  else if(b.hasAttribute('data-like'))toggle(liked,Number(b.dataset.like));
  else if(b.hasAttribute('data-pick'))toggle(selected,Number(b.dataset.pick));
  else if(b.hasAttribute('data-tag'))toggle(active,filters[Number(b.dataset.tag)]);
  render();
});
$('input').addEventListener('input',render);render();

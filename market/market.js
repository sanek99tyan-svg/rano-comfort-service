const $=s=>document.querySelector(s);
const cats={all:'Все',laundry:'Стирка',dish:'Посуда',kitchen:'Кухня',clean:'Уборка',pro:'Бизнес'};
const icons={person:'<circle cx="12" cy="8" r="3.6"/><path d="M4 21v-2a8 7 0 0 1 16 0v2"/>',heart:'<path d="M20 5c-3-3-6-1-8 1-2-2-5-4-8-1-4 4 1 9 8 15 7-6 12-11 8-15z"/>',bag:'<path d="M4 8h16l-1 13H5zM8 8V6a4 4 0 0 1 8 0v2"/>',home:'<path d="m3 10 9-7 9 7v11h-7v-7h-4v7H3z"/>',grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">'+icons[k]+'</svg>';
const photo=p=>'assets/studio-'+p.id+'.webp';
const byId=id=>PRODUCTS.find(p=>p.id===id);
const price=n=>n.toLocaleString('ru-RU')+' ₸';
let category='all',query='',current=PRODUCTS[0],quantity=1,group='home',favoritesOnly=false;
let saved=[],cart={};
try{saved=JSON.parse(localStorage.ranoMarketFavorites||'[]');cart=JSON.parse(localStorage.ranoMarketBag||'{}')}catch{}
function persist(){try{localStorage.ranoMarketFavorites=JSON.stringify(saved);localStorage.ranoMarketBag=JSON.stringify(cart)}catch{}}
function go(id){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('active',s.id===id));let s=document.getElementById(id);s.scrollTop=0;if(matchMedia('(max-width:840px)').matches)window.scrollTo(0,0)}
function quickCart(p){
 const count=cart[p.id]||0;
 return '<div class="buy-control" data-counter="'+p.id+'"><button class="quick-add" data-adjust="1" data-id="'+p.id+'" '+(count?'hidden':'')+'>В корзину</button><div class="quick-qty qty" '+(count?'':'hidden')+'><button data-adjust="-1" data-id="'+p.id+'" aria-label="Уменьшить количество">−</button><span>'+count+'</span><button data-adjust="1" data-id="'+p.id+'" aria-label="Увеличить количество">+</button></div></div>';
}
function adjust(id,delta){
 const count=(cart[id]||0)+delta;
 if(count>0)cart[id]=count;else delete cart[id];
 persist();
}
function updateCart(id){
 const count=cart[id]||0;
 document.querySelectorAll('[data-counter="'+id+'"]').forEach(control=>{
   control.querySelector('.quick-add').hidden=Boolean(count);
   control.querySelector('.quick-qty').hidden=!count;
   control.querySelector('span').textContent=count;
 });
 const total=Object.values(cart).reduce((a,b)=>a+b,0);
 document.querySelectorAll('[data-bag] b').forEach(badge=>{badge.hidden=!total;badge.textContent=total});
}
function card(p){return '<article class="item"><button class="open" data-open="'+p.id+'"><img loading="lazy" src="'+photo(p)+'" alt=""><span>'+p.title+'</span><strong>'+price(p.price)+'</strong></button><button class="heart" data-like="'+p.id+'" aria-label="В избранное" aria-pressed="'+saved.includes(p.id)+'">'+(saved.includes(p.id)?'♥':'♡')+'</button>'+quickCart(p)+'</article>'}
function render(){
 const total=Object.values(cart).reduce((a,b)=>a+b,0);
 document.querySelectorAll('.tools').forEach(el=>el.innerHTML='<button data-fav aria-label="Избранное">'+svg('heart')+'</button><button data-account aria-label="Профиль">'+svg('person')+'</button><button data-bag aria-label="Корзина">'+svg('bag')+'<b '+(total?'':'hidden')+'>'+total+'</b>'+'</button>');
 $('.filters').innerHTML=Object.entries(cats).map(([k,v])=>'<button data-cat="'+k+'" aria-pressed="'+(category===k)+'">'+v+'</button>').join('');
 $('.categories').innerHTML=Object.entries(cats).slice(1).map(([k,v])=>{const p=PRODUCTS.find(p=>p.cat===k);return p?'<button data-cat="'+k+'"><img src="'+photo(p)+'" alt="">'+v+'</button>':''}).join('');
 const featured=PRODUCTS.filter(p=>group==='home'?p.cat!=='pro':p.cat==='pro');$('.featured').innerHTML=featured.slice(0,4).map(card).join('');
 $('.all').innerHTML=PRODUCTS.filter(p=>(category==='all'||category===p.cat)&&(!favoritesOnly||saved.includes(p.id))&&p.title.toLowerCase().includes(query.toLowerCase())).map(card).join('')||'<p class="empty">'+(favoritesOnly?'Пока нет избранных товаров':'Товары не найдены')+'</p>';
 $('#catalog header h2').textContent=favoritesOnly?'Избранное':'Каталог';
 $('.stage').innerHTML='<img src="'+photo(current)+'" alt="'+current.title+'">';
 $('.product-info').innerHTML='<small>'+cats[current.cat]+'</small><div class="line"><h1>'+current.title+'</h1><strong>'+price(current.price)+'</strong></div><div class="qty"><button data-qty="-1" aria-label="Уменьшить">−</button><span>'+quantity+'</span><button data-qty="1" aria-label="Увеличить">+</button></div><h3>О товаре</h3><p>'+current.title+' из каталога RANO Comfort Service.</p><button class="black purchase" data-add>В корзину · '+price(quantity*current.price)+'</button><a class="details-link" href="'+current.url+'" target="_blank" rel="noopener">Подробнее у производителя ↗</a>';
}
function bag(){
 const panel=$('#basket');
 const scrollTop=$('.bag').scrollTop;
 const container=$('.bag');
 const ids=Object.keys(cart).filter(id=>byId(id)&&cart[id]>0);
 container.replaceChildren();
 for(const id of ids){
   const p=byId(id);
   const row=document.createElement('article');
   row.className='bag-row';
   row.innerHTML='<img src="'+photo(p)+'" alt=""><div class="bag-product"><h3></h3><small></small><div class="qty"><button data-step="-1" aria-label="Уменьшить количество">−</button><span></span><button data-step="1" aria-label="Увеличить количество">+</button></div></div><strong></strong>';
   row.dataset.id=id;
   row.querySelector('h3').textContent=p.title;
   row.querySelector('small').textContent=price(p.price)+' за шт.';
   row.querySelector('.qty span').textContent=cart[id];
   row.querySelector('strong').textContent=price(p.price*cart[id]);
   container.append(row);
 }
 const total=ids.reduce((sum,id)=>sum+cart[id]*byId(id).price,0);
 const summary=$('#basket footer');
 if(ids.length){
   summary.innerHTML='<span>Итого</span><strong></strong>';
   summary.querySelector('strong').textContent=price(total);
 }else{
   summary.textContent='Корзина пока пуста';
 }
 container.scrollTop=scrollTop;
 if(!panel.open)panel.showModal();
}
function clearSearch(){query='';document.querySelectorAll('.search input').forEach(i=>i.value='')}
document.querySelectorAll('.search').forEach(f=>{const input=f.querySelector('input');function search(){category='all';favoritesOnly=false;query=input.value.trim();$('#catalog input').value=input.value;render()}f.onsubmit=e=>{e.preventDefault();search();go('catalog')};if(f.closest('#catalog'))input.oninput=search});
let timer;
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;let d=b.dataset;
 if(b.closest('#account')||'account'in d)return;
 if(d.view)return go(d.view);
 if(d.open){current=byId(d.open);quantity=1;render();return go('detail')}
 if(d.like){saved=saved.includes(d.like)?saved.filter(x=>x!==d.like):[...saved,d.like];persist()}
 else if(d.cat||'reset'in d||'fav'in d){category=d.cat||'all';favoritesOnly='fav'in d;clearSearch();go('catalog')}
 else if(d.group){group=d.group;document.querySelectorAll('[data-group]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.group===group));const p=group==='home'?PRODUCTS[0]:PRODUCTS.find(p=>p.cat==='pro');if(p){$('.hero img').src=photo(p);$('.hero button').dataset.open=p.id;$('.hero h1').textContent=group==='home'?'Уход за домом':'Для бизнеса';$('.hero small').textContent=group==='home'?'TAZA ÜI':'RANO';$('.hero p').textContent=group==='home'?'Средства для стирки и ежедневной уборки':'Профессиональные средства для уборки'}}
 else if(d.adjust){adjust(d.id,Number(d.adjust));updateCart(d.id);return;}
 else if(d.qty){
   quantity=Math.max(1,Math.min(99,quantity+Number(d.qty)));
   $('.product-info .qty span').textContent=quantity;
   $('.purchase').textContent='В корзину · '+price(quantity*current.price);
   return;
 }
 else if('add'in d){adjust(current.id,quantity);updateCart(current.id);$('.notice').textContent='Добавлено в корзину';clearTimeout(timer);timer=setTimeout(()=>$('.notice').textContent='',1500);return;}
 else if('bag'in d)return bag();
 else if(d.step){
   const id=b.closest('.bag-row').dataset.id;
   adjust(id,Number(d.step));
   updateCart(id);
   if(cart[id]){
     const row=b.closest('.bag-row');
     row.querySelector('.qty span').textContent=cart[id];
     row.querySelector('strong').textContent=price(cart[id]*byId(id).price);
     $('#basket footer strong').textContent=price(Object.entries(cart).reduce((sum,[k,n])=>sum+byId(k).price*n,0));
   }else{
     b.closest('.bag-row').remove();
     if($('.bag-row'))$('#basket footer strong').textContent=price(Object.entries(cart).reduce((sum,[k,n])=>sum+byId(k).price*n,0));
     else $('#basket footer').textContent='Корзина пока пуста';
   }
   return;
 }
 else if('close'in d)return $('#basket').close();
 else return;
 render()
});
render();

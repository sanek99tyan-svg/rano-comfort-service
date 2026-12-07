const $=s=>document.querySelector(s);
const cats={all:'Все',laundry:'Стирка',dish:'Посуда',kitchen:'Кухня',clean:'Уборка',pro:'Бизнес'};
const icons={heart:'<path d="M20 5c-3-3-6-1-8 1-2-2-5-4-8-1-4 4 1 9 8 15 7-6 12-11 8-15z"/>',bag:'<path d="M4 8h16l-1 13H5zM8 8V6a4 4 0 0 1 8 0v2"/>',home:'<path d="m3 10 9-7 9 7v11h-7v-7h-4v7H3z"/>',grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">'+icons[k]+'</svg>';
const photo=p=>['p14','p7','p8','p2'].includes(p.id)?'assets/'+p.id+'-cut.webp':p.image;
const byId=id=>PRODUCTS.find(p=>p.id===id);
const price=n=>n.toLocaleString('ru-RU')+' ₸';
let category='all',query='',current=PRODUCTS[0],quantity=1,group='home',favoritesOnly=false;
let saved=[],cart={};
try{saved=JSON.parse(localStorage.ranoMarketFavorites||'[]');cart=JSON.parse(localStorage.ranoMarketBag||'{}')}catch{}
function persist(){try{localStorage.ranoMarketFavorites=JSON.stringify(saved);localStorage.ranoMarketBag=JSON.stringify(cart)}catch{}}
function go(id){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('active',s.id===id));let s=document.getElementById(id);s.scrollTop=0;if(matchMedia('(max-width:840px)').matches)window.scrollTo(0,0)}
function card(p){return '<article class="item"><button class="open" data-open="'+p.id+'"><img loading="lazy" src="'+photo(p)+'" alt=""><span>'+p.title+'</span><strong>'+price(p.price)+'</strong></button><button class="heart" data-like="'+p.id+'" aria-label="В избранное" aria-pressed="'+saved.includes(p.id)+'">'+(saved.includes(p.id)?'♥':'♡')+'</button></article>'}
function render(){
 const total=Object.values(cart).reduce((a,b)=>a+b,0);
 document.querySelectorAll('.tools').forEach(el=>el.innerHTML='<button data-fav aria-label="Избранное">'+svg('heart')+'</button><button data-bag aria-label="Корзина">'+svg('bag')+(total?'<b>'+total+'</b>':'')+'</button>');
 $('.filters').innerHTML=Object.entries(cats).map(([k,v])=>'<button data-cat="'+k+'" aria-pressed="'+(category===k)+'">'+v+'</button>').join('');
 $('.categories').innerHTML=Object.entries(cats).slice(1).map(([k,v])=>{const p=PRODUCTS.find(p=>p.cat===k);return p?'<button data-cat="'+k+'"><img src="'+photo(p)+'" alt="">'+v+'</button>':''}).join('');
 const featured=PRODUCTS.filter(p=>group==='home'?p.cat!=='pro':p.cat==='pro');$('.featured').innerHTML=featured.slice(0,4).map(card).join('');
 $('.all').innerHTML=PRODUCTS.filter(p=>(category==='all'||category===p.cat)&&(!favoritesOnly||saved.includes(p.id))&&p.title.toLowerCase().includes(query.toLowerCase())).map(card).join('')||'<p class="empty">'+(favoritesOnly?'Пока нет избранных товаров':'Товары не найдены')+'</p>';
 $('#catalog header h2').textContent=favoritesOnly?'Избранное':'Каталог';
 $('.stage').innerHTML='<img src="'+photo(current)+'" alt="'+current.title+'">';
 $('.product-info').innerHTML='<small>'+cats[current.cat]+'</small><div class="line"><h1>'+current.title+'</h1><strong>'+price(current.price)+'</strong></div><div class="qty"><button data-qty="-1" aria-label="Уменьшить">−</button>'+quantity+'<button data-qty="1" aria-label="Увеличить">+</button></div><h3>О товаре</h3><p>'+current.title+' из каталога RANO Comfort Service.</p><button class="black purchase" data-add>В корзину · '+price(quantity*current.price)+'</button><a class="details-link" href="'+current.url+'" target="_blank" rel="noopener">Подробнее у производителя ↗</a>';
}
function bag(){const ids=Object.keys(cart).filter(id=>byId(id)&&cart[id]>0);$('dialog h2').textContent='Корзина';$('.bag').innerHTML=ids.map(id=>'<p><button data-remove="'+id+'" aria-label="Убрать одну единицу">−</button>'+byId(id).title+'<br>'+cart[id]+' × '+price(byId(id).price)+'</p>').join('')+(ids.length?'<strong>Итого '+price(ids.reduce((a,id)=>a+cart[id]*byId(id).price,0))+'</strong><p>Демонстрационный заказ</p>':'<p>Корзина пока пуста</p>');if(!$('dialog').open)$('dialog').showModal()}
function clearSearch(){query='';document.querySelectorAll('.search input').forEach(i=>i.value='')}
document.querySelectorAll('nav').forEach(nav=>nav.innerHTML='<button data-view="home" aria-label="Главная">'+svg('home')+'</button><button data-reset aria-label="Каталог">'+svg('grid')+'</button><button data-fav aria-label="Избранное">'+svg('heart')+'</button><button data-bag aria-label="Корзина">'+svg('bag')+'</button>');
document.querySelectorAll('.search').forEach(f=>{const input=f.querySelector('input');function search(){category='all';favoritesOnly=false;query=input.value.trim();$('#catalog input').value=input.value;render()}f.onsubmit=e=>{e.preventDefault();search();go('catalog')};if(f.closest('#catalog'))input.oninput=search});
let timer;
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;let d=b.dataset;
 if(d.view)return go(d.view);
 if(d.open){current=byId(d.open);quantity=1;render();return go('detail')}
 if(d.like){saved=saved.includes(d.like)?saved.filter(x=>x!==d.like):[...saved,d.like];persist()}
 else if(d.cat||'reset'in d||'fav'in d){category=d.cat||'all';favoritesOnly='fav'in d;clearSearch();go('catalog')}
 else if(d.group){group=d.group;document.querySelectorAll('[data-group]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.group===group));const p=group==='home'?PRODUCTS[0]:PRODUCTS.find(p=>p.cat==='pro');if(p){$('.hero img').src=photo(p);$('.hero button').dataset.open=p.id;$('.hero h1').textContent=group==='home'?'Уход за домом':'Для бизнеса';$('.hero small').textContent=group==='home'?'TAZA ÜI':'RANO';$('.hero p').textContent=group==='home'?'Средства для стирки и ежедневной уборки':'Профессиональные средства для уборки'}}
 else if(d.qty)quantity=Math.max(1,Math.min(99,quantity+Number(d.qty)));
 else if('add'in d){cart[current.id]=(cart[current.id]||0)+quantity;persist();$('.notice').textContent='Добавлено в корзину';clearTimeout(timer);timer=setTimeout(()=>$('.notice').textContent='',1500)}
 else if('bag'in d)return bag();
 else if(d.remove){if(--cart[d.remove]<=0)delete cart[d.remove];persist();bag()}
 else if('close'in d)return $('dialog').close();
 render()
});
render();

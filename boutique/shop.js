'use strict';
const KZT = value => new Intl.NumberFormat('ru-KZ').format(value) + ' ₸';
const by = s => document.querySelector(s);
const labels = {all:'Все товары',laundry:'Стирка',dish:'Посуда',kitchen:'Кухня',clean:'Уборка дома',pro:'Профессиональные'};
const titles = {laundry:'Для стирки',dish:'Для посуды',kitchen:'Для кухни',clean:'Для дома',pro:'Профессиональные'};
const productMap = Object.fromEntries(PRODUCTS.map(p => [p.id,p]));
const cutouts = new Set(['p14','p7','p8','p2']);
let favorites = new Set();
try { favorites = new Set(JSON.parse(localStorage.getItem('rano.favorites') || '[]')); } catch {}
let category = 'all';
let cart = {};
try { cart = JSON.parse(localStorage.getItem('rano.reference.cart') || '{}') || {}; } catch {}
const readCart = () => Object.entries(cart).filter(([id,n]) => productMap[id] && Number.isInteger(n) && n > 0);
const save = () => { try { localStorage.setItem('rano.reference.cart', JSON.stringify(cart)); } catch {} };
const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const cartDlg=by('#cartDlg'), productDlg=by('#prodDlg'), serviceDlg=by('#serviceDlg');
const toast=by('#toast');
let toastTimer;
function notice(t){toast.textContent=t;toast.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('on'),1500);}
function showCatalog(){
 const q = by('#search').value.trim().toLocaleLowerCase('ru').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const list = [...PRODUCTS].sort((a,b)=>Number(cutouts.has(b.id))-Number(cutouts.has(a.id))).filter(p => (category==='all'||p.cat===category)&&p.title.toLocaleLowerCase('ru').normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(q));
 by('#productCount').textContent = 'В подборке: '+list.length;
 by('#products').innerHTML = list.map(p=>'<article class="product"><button class="heart" data-favorite="'+p.id+'" aria-label="Избранное" aria-pressed="'+favorites.has(p.id)+'">♡</button><button type="button" class="product-media" data-product="'+p.id+'" aria-label="'+esc(p.title)+'"><img src="'+(cutouts.has(p.id)?'assets/'+p.id+'-cut.webp':p.image)+'" loading="lazy" alt="'+esc(p.title)+'"></button><div class="product-body"><p class="product-tiny">'+titles[p.cat]+'</p><h3>'+esc(p.title)+'</h3><div class="prod-action"><span class="price">'+KZT(p.price)+'</span><button class="add" data-add="'+p.id+'" aria-label="В корзину: '+esc(p.title)+'">+</button></div></div></article>').join('') || '<p class="empty">Ничего не найдено. Попробуйте изменить запрос или категорию.</p>';
 document.querySelectorAll('[data-filter]').forEach(b=> b.setAttribute('aria-pressed',b.dataset.filter===category));
}
by('#filters').innerHTML=Object.entries(labels).map(([key,label])=>'<button class="chip" type="button" data-filter="'+key+'">'+label+'</button>').join('');
function cartRender(){
 const rows=readCart();
 by('#cartCount').textContent=rows.reduce((total,[,qty])=>total+qty,0);
 by('#cartItems').innerHTML=rows.map(([id,n])=>{const p=productMap[id];return '<div class="cart-item"><img src="'+p.image+'" alt=""><div><h3>'+esc(p.title)+'</h3><div class="qty"><button data-sub="'+id+'" aria-label="Уменьшить количество">−</button><span>'+n+'</span><button data-add="'+id+'" aria-label="Увеличить количество">+</button></div></div><strong>'+KZT(p.price*n)+'</strong></div>';}).join('')||'<p class="empty">Вы ещё ничего не добавили.</p>';
 by('#sum').textContent=KZT(rows.reduce((sum,[id,n])=>sum+productMap[id].price*n,0));
 by('#checkout').disabled=!rows.length;by('#orderPreview').hidden=true;
}
function change(id,delta){if(!productMap[id])return;cart[id]=Math.max(0,Math.min(99,(cart[id]||0)+delta));if(!cart[id])delete cart[id];save();cartRender();if(delta>0&&!cartDlg.open){if(productDlg.open){const b=productDlg.querySelector('[data-add]');b.textContent='Добавлено · '+cart[id];}else notice('Добавлено в корзину');}}
function showProduct(id){const p=productMap[id];if(!p)return;by('#productDetails').innerHTML='<img class="details-image" src="'+p.image+'" alt="'+esc(p.title)+'"><p class="eyebrow">'+titles[p.cat]+'</p><h2>'+esc(p.title)+'</h2><p class="price">'+KZT(p.price)+'</p><div class="details-actions"><button class="btn green" data-add="'+id+'">В корзину</button><a class="btn pale" href="'+esc(p.url)+'" target="_blank" rel="noopener">На сайте RANO</a></div>';productDlg.showModal();}
function showService(kind){
 by('#serviceTitle').textContent=kind;by('#serviceResult').hidden=true;
 const fields=kind.includes('клининг')?'<label>Тип помещения<select name="type" required><option value="">Выберите</option><option>Квартира или дом</option><option>Офис</option><option>Другое помещение</option></select></label><label>Площадь, м²<input type="number" name="area" min="1" max="50000" required placeholder="70"></label><label>Желаемая дата<input type="date" name="date"></label>':kind.includes('Обучение')?'<label>Размер группы<input type="number" name="group" min="1" max="200" required placeholder="8"></label><label>Тема<input name="topic" required maxlength="120" placeholder="Организация уборки"></label>':'<label>Тип бизнеса<select name="type" required><option value="">Выберите</option><option>Гостиница</option><option>Ресторан</option><option>Клининговая компания</option><option>Другое</option></select></label><label>Что нужно подобрать<input name="topic" required maxlength="120" placeholder="Средства для кухни и пола"></label>';
 by('#serviceFields').innerHTML=fields;by('#serviceForm').reset();serviceDlg.showModal();
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-filter],[data-go],[data-add],[data-sub],[data-product],[data-close],[data-service]');if(!el)return;
 const d=el.dataset;
 if(d.filter){category=d.filter;showCatalog();}
 else if(d.go){category=d.go;by('#search').value='';showCatalog();}
 else if(d.add)change(d.add,1);
 else if(d.sub)change(d.sub,-1);
 else if(d.product)showProduct(d.product);
 else if(d.service)showService(d.service);
 else el.closest('dialog').close();
});
by('#search').addEventListener('input',showCatalog);
by('#openCart').addEventListener('click',()=>{cartRender();cartDlg.showModal();});
by('#checkout').addEventListener('click',()=>{const target=by('#orderPreview');target.textContent='Предпросмотр · заказ не отправлен\n\n'+readCart().map(([id,n])=>productMap[id].title+' × '+n).join('\n')+'\n\nИтого за товары: '+by('#sum').textContent;target.hidden=false;});
by('#serviceForm').addEventListener('submit',e=>{e.preventDefault();const labels={type:'Тип',area:'Площадь, м²',date:'Дата',group:'Участников',topic:'Тема',note:'Комментарий'};const out=by('#serviceResult');out.textContent='Предпросмотр · заявка не отправлена\n'+by('#serviceTitle').textContent+'\n'+[...new FormData(e.target)].filter(([,v])=>v).map(([k,v])=>labels[k]+': '+v).join('\n');out.hidden=false;});
showCatalog();cartRender();

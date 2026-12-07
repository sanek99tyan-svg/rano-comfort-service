(() => {
 const modal=document.querySelector('#account');
 const form=modal.querySelector('form');
 const tabs=modal.querySelector('.auth-tabs');
 const note=modal.querySelector('.local-note');
 const key='rano.demo.accounts.v1',session='rano.demo.session.v1';
 let mode='login',step=1,user='',name='',active='';
 function accounts(){return JSON.parse(localStorage.getItem(key)||'{}')}
 function signedIn(){try{const id=sessionStorage.getItem(session);return id&&Object.hasOwn(accounts(),id)?id:''}catch{return ''}}
 function draw(){
   const signed=Boolean(active);
   tabs.hidden=signed;note.hidden=signed;
   tabs.style.display=signed?'none':'';
   for(const tab of tabs.children){
     const on=tab.dataset.tab===mode;
     tab.setAttribute('aria-selected',String(on));tab.tabIndex=on?0:-1;
   }
   modal.querySelector('#auth-panel').setAttribute('aria-labelledby',signed?'account-title':mode+'-tab');
   if(signed){profile();return}
   const registration=mode==='register';
   const label=step===1?'Логин':registration?'Придумайте PIN':'Введите PIN';
   const fields=step===1?(registration?'<label>Имя<input name="name" required maxlength="50" autocomplete="off"></label>':'')+'<label>Логин<input name="user" required minlength="3" maxlength="36" autocapitalize="none" spellcheck="false" autocomplete="off"></label>':'<label>PIN из 6 цифр<input name="pin" type="password" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="off"></label>'+(registration?'<label>Повторите PIN<input name="confirm" type="password" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="off"></label>':'');
   form.innerHTML='<span class="auth-progress">Шаг '+step+' из 2</span><h3>'+(step===1&&registration?'Создать профиль':label)+'</h3>'+fields+'<p class="auth-error" role="alert"></p><button class="black" type="submit">'+(step===1?'Продолжить':registration?'Зарегистрироваться':'Войти')+'</button>'+(step===2?'<button type="button" class="auth-back" data-back>Назад</button>':'');
   if(step===1)form.insertAdjacentHTML('beforeend', `<div class="social-choice"><div class="social-divider">Или</div><div class="social-buttons">
     <button type="button" data-provider="Apple" aria-label="Продолжить с Apple"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.05 12.54c.02 3.04 2.67 4.05 2.7 4.07-.02.07-.43 1.45-1.4 2.88-.84 1.24-1.72 2.47-3.1 2.5-1.36.03-1.8-.81-3.36-.81-1.55 0-2.04.79-3.33.84-1.33.05-2.35-1.34-3.2-2.58-1.74-2.53-3.07-7.15-1.28-10.26A5 5 0 0 1 8.3 6.61c1.32-.03 2.57.89 3.37.89s2.3-1.1 3.87-.94c.66.03 2.53.27 3.73 2.03-.1.06-2.24 1.31-2.22 3.95ZM14.49 4.9c.7-.85 1.18-2.04 1.05-3.22-1.02.04-2.25.68-2.98 1.53-.65.75-1.22 1.95-1.07 3.1 1.14.09 2.3-.58 3-1.41Z"/></svg></button>
     <button type="button" data-provider="Google" aria-label="Продолжить с Google"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.2A20.4 20.4 0 0 0 24 44z"/><path fill="#FBBC05" d="M12.6 27.5a12.2 12.2 0 0 1 0-7.2v-5.2H5.8a20 20 0 0 0 0 17.6z"/><path fill="#EA4335" d="M24 12c3 0 5.6 1 7.7 3l5.8-5.8A19.2 19.2 0 0 0 24 4 20.4 20.4 0 0 0 5.8 15.1l6.8 5.2C14.2 15.5 18.7 12 24 12z"/></svg></button>
     </div><p class="provider-status" role="status"></p></div>`);
   if(step===1){form.elements.user.value=user;if(registration)form.elements.name.value=name}
 }
 function avatar(record,el){
   if(record.photo){const image=new Image();image.src=record.photo;image.alt='Фото профиля';el.replaceChildren(image)}
   else el.textContent=Array.from(record.name.trim())[0]?.toUpperCase()||'Р';
 }
 function profile(){
   const record=accounts()[active];
   const orders='<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M8 5V3h8v2M8 11h8M8 15h5"/>';
   const heart='<path d="M20 5.7c-2.3-2.2-5.7-1.6-8 1.2-2.3-2.8-5.7-3.4-8-1.2C.8 9.1 4.2 14.3 12 20c7.8-5.7 11.2-10.9 8-14.3Z"/>';
   const tile=(key,label,icon)=>'<button type="button" class="profile-tile" data-section="'+key+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+icon+'</svg><span>'+label+'</span></button>';
   form.innerHTML='<div class="profile-id"><div class="avatar"></div><div><h3></h3><button class="edit-link" type="button" data-edit>Редактировать профиль</button></div></div><div class="profile-tiles">'+tile('orders','Мои заказы',orders)+tile('liked','Избранное',heart)+'</div><h4>Мои рекомендации</h4><div class="recommend"></div><button type="button" class="exit-profile" data-exit>Выйти</button>';
   avatar(record,form.querySelector('.avatar'));form.querySelector('h3').textContent=record.name;
   for(const id of ['p14','p8','p2','p15']){
     const item=byId(id),btn=document.createElement('button');
     btn.type='button';btn.dataset.recommend=id;
     btn.innerHTML='<img alt=""><span></span><strong></strong>';
     btn.querySelector('img').src=photo(item);btn.querySelector('span').textContent=item.title;btn.querySelector('strong').textContent=price(item.price);
     form.querySelector('.recommend').append(btn);
   }
 }
 function editProfile(){
   const record=accounts()[active];
   form.innerHTML='<h3>Редактировать профиль</h3><label>Имя<input name="displayName" required maxlength="50"></label><label>Фото<input type="file" name="picture" accept="image/*"></label><p class="auth-error" role="alert"></p><button class="black" type="submit">Сохранить</button><button type="button" class="auth-back" data-profile>Отмена</button>';
   form.elements.displayName.value=record.name;
 }
 async function readPhoto(file){
   const src=URL.createObjectURL(file);
   try{
     const img=new Image();img.src=src;await img.decode();
     const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
     const size=Math.min(img.width,img.height);
     canvas.getContext('2d').drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,256,256);
     return canvas.toDataURL('image/jpeg',.87);
   }finally{URL.revokeObjectURL(src)}
 }
 async function digest(pin,salt){
   const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);
   const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:Uint8Array.from(salt),iterations:310000},k,256);
   return Array.from(new Uint8Array(bits)).map(n=>n.toString(16).padStart(2,'0')).join('');
 }
 let version=0;
 function reset(next){version++;mode=next;step=1;user='';name='';draw()}
 document.addEventListener('click',e=>{
   const btn=e.target.closest('button');if(!btn)return;
   if(btn.hasAttribute('data-account')){active=signedIn();reset('login');modal.showModal();return}
   if(!modal.contains(btn))return;
   if(btn.hasAttribute('data-edit')){editProfile();return}
   if(btn.hasAttribute('data-profile')){version++;profile();return}
   if(btn.dataset.section==='orders'){
     form.innerHTML='<h3>Мои заказы</h3><p>У вас пока нет заказов.</p><button type="button" class="auth-back" data-profile>Назад в профиль</button>';return;
   }
   if(btn.dataset.section==='liked'){
     modal.close();category='all';favoritesOnly=true;clearSearch();render();go('catalog');return;
   }
   if(btn.dataset.recommend){
     modal.close();current=byId(btn.dataset.recommend);quantity=1;render();go('detail');return;
   }
   if(btn.dataset.provider){
     form.querySelector('.provider-status').textContent='Вход через '+btn.dataset.provider+' пока не подключён. В демо доступен вход по логину и PIN.';
     return;
   }
   if(btn.hasAttribute('data-account-close'))modal.close();
   if(btn.dataset.tab)reset(btn.dataset.tab);
   if(btn.hasAttribute('data-back')){version++;step=1;draw()}
   if(btn.hasAttribute('data-exit')){sessionStorage.removeItem(session);active='';reset('login')}
 });
 modal.addEventListener('close',()=>version++);
 tabs.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();reset(e.key==='Home'?'login':e.key==='End'?'register':mode==='login'?'register':'login');modal.querySelector('[aria-selected="true"]').focus()}});
 form.addEventListener('submit',async e=>{
   e.preventDefault();const submit=form.querySelector('[type=submit]');if(!submit||submit.disabled)return;
   const error=form.querySelector('.auth-error');error.textContent='';
   const generation=version;
   try{
     const db=accounts();
     if(active && form.elements.displayName){
       const displayName=form.elements.displayName.value.trim();
       if(!displayName)throw Error('Введите имя.');
       submit.disabled=true;
       const file=form.elements.picture.files[0];
       let image;
       if(file){try{image=await readPhoto(file)}catch{throw Error('Выберите изображение в формате JPEG, PNG или WebP.')}}
       if(version!==generation)return;
       const latest=accounts();latest[active].name=displayName;
       if(image)latest[active].photo=image;
       localStorage.setItem(key,JSON.stringify(latest));profile();return;
     }
     if(step===1){
       user=form.elements.user.value.trim().toLowerCase();
       if(!/^[а-яёa-z0-9_.-]{3,36}$/iu.test(user))throw Error('Введите от 3 до 36 букв, цифр, точек, дефисов или подчёркиваний.');
       if(mode==='register'){
         name=form.elements.name.value.trim();if(!name)throw Error('Введите имя.');
         if(Object.hasOwn(db,user))throw Error('Такой логин уже есть на этом устройстве.');
       }else if(!Object.hasOwn(db,user))throw Error('Профиль с таким логином не найден на этом устройстве.');
       step=2;draw();return;
     }
     submit.disabled=true;
     const pin=form.elements.pin.value;
     if(mode==='register'&&pin!==form.elements.confirm.value)throw Error('PIN не совпали. Повторите ввод.');
     const salt=mode==='register'?Array.from(crypto.getRandomValues(new Uint8Array(16))):db[user].salt;
     const hash=await digest(pin,salt);if(generation!==version)return;
     if(mode==='register'){
       const latest=accounts();if(Object.hasOwn(latest,user))throw Error('Логин уже занят.');
       Object.defineProperty(latest,user,{value:{salt,hash,name},enumerable:true});
       localStorage.setItem(key,JSON.stringify(latest));
     }else if(hash!==db[user].hash)throw Error('Неверный PIN.');
     sessionStorage.setItem(session,user);active=user;draw();
   }catch(err){error.textContent=err instanceof DOMException?'Не удалось открыть локальное хранилище.':err.message}
   finally{submit.disabled=false}
 });
})();

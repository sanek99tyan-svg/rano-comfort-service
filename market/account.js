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
   if(signed){
     form.innerHTML='<h3></h3><p class="local-note">Вы вошли в демо-профиль на этом устройстве.</p><button type="button" class="black" data-exit>Выйти</button>';
     form.querySelector('h3').textContent=accounts()[active].name;return;
   }
   const registration=mode==='register';
   const label=step===1?'Логин':registration?'Придумайте PIN':'Введите PIN';
   const fields=step===1?(registration?'<label>Имя<input name="name" required maxlength="50" autocomplete="off"></label>':'')+'<label>Логин<input name="user" required minlength="3" maxlength="36" autocapitalize="none" spellcheck="false" autocomplete="off"></label>':'<label>PIN из 6 цифр<input name="pin" type="password" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="off"></label>'+(registration?'<label>Повторите PIN<input name="confirm" type="password" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="off"></label>':'');
   form.innerHTML='<span class="auth-progress">Шаг '+step+' из 2</span><h3>'+(step===1&&registration?'Создать профиль':label)+'</h3>'+fields+'<p class="auth-error" role="alert"></p><button class="black" type="submit">'+(step===1?'Продолжить':registration?'Зарегистрироваться':'Войти')+'</button>'+(step===2?'<button type="button" class="auth-back" data-back>Назад</button>':'');
   if(step===1){form.elements.user.value=user;if(registration)form.elements.name.value=name}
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

/* корзина, оформление заказа и запись — отправка в WhatsApp */
window.O=(()=>{
const C={wa:'',name:'',modes:[{v:'pickup',t:'Заберу сам'}],hours:[600,1260],step:30,days:7};
const cart=[];let mode=null,day=0;
const $=s=>document.querySelector(s);
const el=(h)=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild};
const toastEl=el('<div class="toast" role="status"></div>');document.body.appendChild(toastEl);
const toast=t=>{toastEl.textContent=t;toastEl.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>toastEl.classList.remove('on'),1700)};
const sh=el('<div class="sheet" role="dialog" aria-modal="true"><div class="bg"></div><div class="pn"><button class="x" type="button" aria-label="Закрыть">×</button><div class="ct"></div></div></div>');
document.body.appendChild(sh);
const close=()=>{sh.classList.remove('on');document.body.style.overflow=''};
sh.querySelector('.bg').onclick=close;sh.querySelector('.x').onclick=close;addEventListener('keydown',e=>{if(e.key==='Escape')close()});
const show=()=>{sh.classList.add('on');document.body.style.overflow='hidden'};
const bar=el('<button class="cartbar" type="button"><span><span class="cc">0</span> · <span class="ctot">0 сом</span></span><span class="btn">Оформить</span></button>');
document.body.appendChild(bar);bar.onclick=()=>open();
const sum=()=>cart.reduce((s,c)=>s+c.p*c.q,0),cnt=()=>cart.reduce((s,c)=>s+c.q,0);
function sync(){const n=cnt();bar.classList.toggle('on',n>0);document.body.classList.toggle('has-cart',n>0);bar.querySelector('.cc').textContent=n+' '+(n%10===1&&n%100!==11?'позиция':[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?'позиции':'позиций');bar.querySelector('.ctot').textContent=U.fmt(sum());
 document.querySelectorAll('[data-cart-total]').forEach(e=>e.textContent=U.fmt(sum()));document.querySelectorAll('[data-cart-count]').forEach(e=>e.textContent=n);
 document.querySelectorAll('[data-q]').forEach(e=>{const it=cart.find(c=>c.n===e.dataset.q);e.textContent=it?it.q:0;e.closest('[data-has]')?.classList.toggle('has',!!it)});
 if(sh.classList.contains('on')&&sh.dataset.t==='cart')render()}
function add(n,p,q=1,silent){const it=cart.find(c=>c.n===n);if(it)it.q+=q;else cart.push({n,p,q});if(it&&it.q<=0)cart.splice(cart.indexOf(it),1);if(!silent&&q>0)toast(n+' — в заказе');sync()}
function times(){const out=[];let [o,c]=C.hours;if(c<=o)c+=1440;c=Math.min(c,o+16*60);for(let m=o+30;m<=c-30;m+=C.step){if(day===0&&m<U.now.min+40)continue;out.push(m)}return out}
const chipRow=(items,cur,cls='')=>items.map(x=>`<button type="button" class="chip ${cls}" data-v="${x.v}" aria-pressed="${String(x.v)===String(cur)}">${x.t}${x.s?`<small>${x.s}</small>`:''}</button>`).join('');
function render(){const ct=sh.querySelector('.ct');const m=C.modes.find(x=>x.v===mode)||C.modes[0];mode=m.v;
 const ds=U.days(C.days),ts=times();
 ct.innerHTML=`<h3>${C.title||'Ваш заказ'}</h3><p class="nt" style="margin:0 0 8px">Откроется WhatsApp с готовым сообщением.</p>
 ${cart.length?cart.map((c,i)=>`<div class="ln"><span>${U.esc(c.n)}</span><div class="q"><button type="button" data-i="${i}" data-d="-1" aria-label="Меньше">−</button><b style="min-width:22px;text-align:center">${c.q}</b><button type="button" data-i="${i}" data-d="1" aria-label="Больше">+</button></div><b>${U.fmt(c.p*c.q)}</b></div>`).join('')+`<div class="tot"><span>Итого</span><b>${U.fmt(sum())}</b></div>`:`<p class="nt">${C.empty||'В заказе пока пусто — можно просто забронировать.'}</p>`}
 ${C.modes.length>1?`<span class="lab">Как получить</span><div class="chips" data-r="mode">${chipRow(C.modes,mode)}</div>`:''}
 <span class="lab">${mode==='book'?'Когда придёте':mode==='delivery'?'Когда привезти':'Когда заберёте'}</span><div class="chips scr" data-r="day">${chipRow(ds.map(d=>({v:d.i,t:d.label,s:d.sub})),day)}</div>
 <select class="inp" data-r="time" style="margin-top:8px" aria-label="Время">${ts.length?ts.map(t=>`<option value="${t}">${U.hh(t)}</option>`).join(''):'<option value="">Сегодня уже поздно — выберите другой день</option>'}</select>
 ${mode==='book'?`<span class="lab">Гостей</span><select class="inp" data-r="g">${['2','3','4','5–6','7–10','Больше 10'].map(x=>`<option>${x}</option>`).join('')}</select>`:''}
 ${mode==='delivery'?`<span class="lab">Адрес</span><input class="inp" data-r="addr" placeholder="Улица, дом, ориентир" autocomplete="street-address">`:''}
 <span class="lab">Имя</span><input class="inp" data-r="nm" placeholder="Как к вам обращаться" autocomplete="given-name">
 <span class="lab">Комментарий</span><textarea class="inp" data-r="com" placeholder="${C.comment||'Пожелания к заказу'}"></textarea>
 <button class="btn wa send" type="button" data-r="send">Отправить в WhatsApp</button><p class="nt">${C.note||'Подтвердим заказ и время в ответ.'}</p>`;
 ct.querySelector('[data-r=send]').onclick=()=>{
  if(mode!=='book'&&!cart.length){toast('Добавьте хотя бы одну позицию');return}
  const a=ct.querySelector('[data-r=addr]');if(a&&!a.value.trim()){a.focus();toast('Укажите адрес');return}
  const d=ds[day],t=ct.querySelector('[data-r=time]').value,g=ct.querySelector('[data-r=g]'),nm=ct.querySelector('[data-r=nm]').value.trim(),com=ct.querySelector('[data-r=com]').value.trim();
  U.wa(C.wa,[mode==='book'?`Здравствуйте! Хочу забронировать стол в «${C.name}».`:`Здравствуйте! Хочу сделать заказ в «${C.name}».`,'',
   cart.length?cart.map(c=>`• ${c.n} × ${c.q} — ${U.fmt(c.p*c.q)}`).join('\n')+`\nИтого: ${U.fmt(sum())}\n`:null,
   `Способ: ${m.t}`,C.extra||null,`Когда: ${d.label} (${d.sub})${t?', '+U.hh(+t):''}`,g?`Гостей: ${g.value}`:null,a?`Адрес: ${a.value.trim()}`:null,nm?`Имя: ${nm}`:null,com?`Комментарий: ${com}`:null])};
}
sh.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||sh.dataset.t!=='cart')return;
 if(b.dataset.d){const c=cart[+b.dataset.i];c.q+=+b.dataset.d;if(c.q<=0)cart.splice(+b.dataset.i,1);sync();render();return}
 const r=b.closest('[data-r]')?.dataset.r;if(r==='mode'){mode=b.dataset.v;render()}if(r==='day'){day=+b.dataset.v;render()}});
function open(m){sh.dataset.t='cart';if(m)mode=m;render();show()}
/* запись: курсы, сад, залы */
function lead(o){sh.dataset.t='lead';const ct=sh.querySelector('.ct');const ds=U.days(o.days||7).filter(d=>!o.noSun||d.wd!==0);let di=o.day??(ds[1]?.i??0),ti=null;
 ct.innerHTML=`<h3>${o.title}</h3>${o.sub?`<p class="nt" style="margin:0 0 6px">${o.sub}</p>`:''}${(o.lines||[]).filter(Boolean).map(l=>`<div class="ln"><span>${U.esc(l[0])}</span><b>${U.esc(l[1])}</b></div>`).join('')}
 <span class="lab">День</span><div class="chips scr" data-l="day">${chipRow(ds.map(d=>({v:d.i,t:d.label,s:d.sub})),di)}</div>
 ${o.times?`<span class="lab">Время</span><div class="chips" data-l="time">${chipRow(o.times.map(t=>({v:t,t:typeof t==='number'?U.hh(t):t})),'')}</div>`:''}
 ${(o.fields||[]).map(f=>`<span class="lab">${f.l}</span>${f.opts?`<select class="inp" data-f="${f.id}">${f.opts.map(x=>`<option>${x}</option>`).join('')}</select>`:`<input class="inp" data-f="${f.id}" placeholder="${f.ph||''}">`}`).join('')}
 <span class="lab">Имя</span><input class="inp" data-f="nm" placeholder="Как к вам обращаться">
 <button class="btn wa send" type="button" data-l="send">${o.btn||'Записаться в WhatsApp'}</button><p class="nt">${o.note||'Подтвердим время в ответном сообщении.'}</p>`;
 ct.querySelector('[data-l=day]').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;di=+b.dataset.v;ct.querySelectorAll('[data-l=day] .chip').forEach(c=>c.setAttribute('aria-pressed',c===b))};
 ct.querySelector('[data-l=time]')?.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;ti=b.dataset.v;ct.querySelectorAll('[data-l=time] .chip').forEach(c=>c.setAttribute('aria-pressed',c===b))});
 ct.querySelector('[data-l=send]').onclick=()=>{const d=U.days(o.days||7)[di];const f={};ct.querySelectorAll('[data-f]').forEach(x=>f[x.dataset.f]=x.value.trim());
  const tt=ti==null?'':(isNaN(+ti)?ti:U.hh(+ti));
  U.wa(C.wa,[o.intro||`Здравствуйте! Хочу записаться в «${C.name}».`,'',...(o.lines||[]).filter(Boolean).map(l=>`${l[0]}: ${l[1]}`),`Когда: ${d.label} (${d.sub})${tt?', '+tt:''}`,...(o.fields||[]).map(x=>f[x.id]?`${x.l}: ${f[x.id]}`:null),f.nm?`Имя: ${f.nm}`:null])};
 show()}
return{init:o=>{Object.assign(C,o);mode=C.modes[0].v},add,open,lead,toast,cart,sync};
})();

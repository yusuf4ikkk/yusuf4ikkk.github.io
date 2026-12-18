(()=>{
const C=JSON.parse(document.getElementById('cfg').textContent);
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m]);
const fmt=n=>n.toLocaleString('ru-RU').replace(/\u00a0/g,' ')+' сом';
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2400)};
const send=lines=>{const url='https://wa.me/'+C.wa+'?text='+encodeURIComponent(lines.filter(Boolean).join('\n'));window.open(url,'_blank','noopener')};

/* время в Кыргызстане */
const P=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Bishkek',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());
const g=t=>+P.find(x=>x.type===t).value;
const NOW={y:g('year'),m:g('month'),d:g('day'),min:(g('hour')%24)*60+g('minute')};
const hh=m=>{m=((m%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const isOpen=()=>{if(C.h24)return true;if(C.open==null||C.close==null)return null;const o=C.open,c=C.close,m=NOW.min;return c>o?(m>=o&&m<c):(m>=o||m<c)};

/* статус */
const st=$('#st');
if(st){const o=isOpen(),s=st.querySelector('span');
 if(C.h24){st.classList.add('on');s.textContent='Открыто круглосуточно'}
 else if(o===null){if(C.open!=null)s.textContent='Работаем с '+hh(C.open);else st.remove()}
 else{st.classList.toggle('on',o);s.textContent=o?'Открыто до '+hh(C.close):'Откроемся в '+hh(C.open)}}
$$('[data-open]').forEach(e=>{const o=isOpen();if(o===null&&!C.h24){e.textContent=C.open!=null?'Работаем с '+hh(C.open):'Ответим в WhatsApp';return}e.textContent=C.h24?'Открыто 24/7':o?'Сейчас открыто':'Сейчас закрыто'});

/* часы */
const DN=['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'];
const DS=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
const todayIdx=(new Date(Date.UTC(NOW.y,NOW.m-1,NOW.d)).getUTCDay()+6)%7;
const hr=$('#hrs');
if(hr){
 const line=C.h24?'Круглосуточно':(C.open!=null&&C.close!=null?hh(C.open)+'–'+(C.close===1440?'24:00':hh(C.close)):'');
 if(C.daily&&line)hr.innerHTML=DN.map((d,i)=>`<div class="${i===todayIdx?'t':''}"><span>${d}${i===todayIdx?' · сегодня':''}</span><span>${line}</span></div>`).join('');
 else hr.innerHTML=`<p>${esc(C.hnote||(line?'Обычно '+line+'. Точное время уточняйте по телефону.':'Часы работы уточняйте по телефону или в WhatsApp.'))}</p>`;
}

/* дни и время */
function days(n){const out=[];const base=Date.UTC(NOW.y,NOW.m-1,NOW.d);
 for(let i=0;i<n;i++){const dt=new Date(base+i*864e5);const wd=dt.getUTCDay();
  out.push({i,label:i===0?'Сегодня':i===1?'Завтра':DS[wd],sub:dt.getUTCDate()+'.'+String(dt.getUTCMonth()+1).padStart(2,'0'),wd})}
 return out}
function times(day,from,to,step){ // day: индекс от сегодня
 let o=from??C.open??600,c=to??C.close??1260;if(C.h24){o=from??480;c=to??1440}
 if(c<=o)c+=1440; c=Math.min(c,o+16*60);
 const out=[];for(let m=o;m<=c;m+=step){if(day===0&&m<=NOW.min+30)continue;out.push(m)}return out}
function chipRow(el,items,cur,onPick){el.innerHTML=items.map(x=>`<button type="button" class="chip" data-v="${esc(x.v)}" aria-pressed="${x.v==cur}">${esc(x.t)}${x.s?`<small>${esc(x.s)}</small>`:''}</button>`).join('');
 el.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;el.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',c===b));onPick(b.dataset.v)}}

/* общее: появление, шапка, адрес */
document.documentElement.classList.add('js');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
$$('.rv').forEach(e=>io.observe(e));
const nav=$('.nav');addEventListener('scroll',()=>nav&&nav.classList.toggle('up',scrollY>20),{passive:true});
$('#copy')?.addEventListener('click',()=>{navigator.clipboard?.writeText(C.addrFull).then(()=>toast('Адрес скопирован'),()=>toast(C.addrFull))});
$('#share')?.addEventListener('click',()=>{if(navigator.share)navigator.share({title:C.name,url:location.href}).catch(()=>{});else navigator.clipboard?.writeText(location.href).then(()=>toast('Ссылка скопирована'))});
$$('.band .tr').forEach(t=>{t.innerHTML+=t.innerHTML.replace(/<span>/g,'<span class="dup" aria-hidden="true">')});

/* ===================== ЕДА ===================== */
if(C.mod==='food'){
 const cart={};const items={};let k=0;
 C.menu.forEach(c=>c.items.forEach(it=>{it.k='i'+(k++);items[it.k]=it}));
 const tabs=$('#tabs'),menu=$('#menu');
 tabs.innerHTML=C.menu.map((c,i)=>`<button type="button" class="chip" data-i="${i}" aria-pressed="${i===0}">${esc(c.c)}</button>`).join('');
 const row=it=>`<div class="mi" data-k="${it.k}"><div class="t"><b>${esc(it.n)}</b><span class="p">${fmt(it.p)}</span>${it.d?`<span class="d">${esc(it.d)}</span>`:''}</div>
  <div class="qty"><button type="button" class="minus" aria-label="Убрать">−</button><output>0</output><button type="button" class="add plus" aria-label="Добавить ${esc(it.n)}">+</button></div></div>`;
 menu.innerHTML=C.menu.map((c,i)=>`<div class="mcat" id="mc${i}"><h3>${esc(c.c)}</h3><div class="list">${c.items.map(row).join('')}</div></div>`).join('')+`<p class="note">Цены и наличие блюд уточним, когда подтвердим заказ.</p>`;
 tabs.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;tabs.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',c===b));$('#mc'+b.dataset.i).scrollIntoView({behavior:'smooth',block:'start'})};
 const total=()=>Object.entries(cart).reduce((s,[k,q])=>s+items[k].p*q,0);
 const count=()=>Object.values(cart).reduce((s,q)=>s+q,0);
 function upd(){
  $$('.mi[data-k]').forEach(r=>{const q=cart[r.dataset.k]||0;r.querySelector('output').textContent=q;r.querySelector('.qty').classList.toggle('has',q>0)});
  const t=total(),n=count();
  $$('[data-total]').forEach(e=>e.textContent=fmt(t));$$('[data-count]').forEach(e=>e.textContent=n);
  const list=Object.keys(cart).map(k=>`<div class="mi" data-k="${k}"><div class="t"><b>${esc(items[k].n)}</b><span class="d">${cart[k]} × ${fmt(items[k].p)}</span></div><div class="qty has"><button type="button" class="minus" aria-label="Убрать">−</button><output>${cart[k]}</output><button type="button" class="add plus" aria-label="Добавить">+</button></div></div>`).join('');
  $$('[data-list]').forEach(e=>e.innerHTML=list||'<p class="note">Корзина пока пустая — добавьте блюда из меню или просто забронируйте стол.</p>');
  $('#cartbar').classList.toggle('on',n>0);
  $('#sumBtn').disabled=n===0;
 }
 document.addEventListener('click',e=>{const b=e.target.closest('.qty button');if(!b)return;const k=b.closest('[data-k]').dataset.k;
  cart[k]=(cart[k]||0)+(b.classList.contains('plus')?1:-1);if(cart[k]<=0)delete cart[k];
  if(b.classList.contains('plus')&&count()===1)toast('Добавлено в заказ');upd()});
 /* оформление */
 const sh=$('#sheet');let mode=C.modes[0].v,day=0,time=null;
 const openSheet=m=>{if(m)mode=m;chipRow($('#mode'),C.modes,mode,v=>{mode=v;form()});form();sh.classList.add('on');document.body.style.overflow='hidden'};
 const close=()=>{sh.classList.remove('on');document.body.style.overflow=''};
 sh.querySelector('.bg').onclick=close;sh.querySelector('.x').onclick=close;addEventListener('keydown',e=>{if(e.key==='Escape')close()});
 $('#cartbar').onclick=()=>openSheet();$('#sumBtn').onclick=()=>openSheet();
 $$('[data-book]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();openSheet(C.modes.find(m=>m.v==='book')?'book':C.modes[0].v)}));
 function form(){
  const ds=days(7);chipRow($('#fday'),ds.map(d=>({v:d.i,t:d.label,s:d.sub})),day,v=>{day=+v;time=null;tl()});
  function tl(){const ts=times(day,null,null,30).filter(m=>mode!=='book'||true);if(time==null||!ts.includes(time))time=ts[0]??null;
   const sel=$('#ftime');sel.innerHTML=ts.length?ts.map(m=>`<option value="${m}" ${m===time?'selected':''}>${day===0&&mode!=='book'&&m===ts[0]?'Как можно скорее · ':''}${hh(m)}</option>`).join(''):'<option value="">Сегодня уже поздно — выберите другой день</option>';
   sel.onchange=()=>time=+sel.value}
  tl();
  $('#fAddr').hidden=mode!=='delivery';$('#fGuests').hidden=mode!=='book';
  $('#fWhen').textContent=mode==='book'?'Когда придёте':mode==='delivery'?'Когда привезти':'Когда заберёте';
 }
 $('#fSend').onclick=()=>{
  const n=count(),name=$('#fName').value.trim(),addr=$('#fAddrI').value.trim();
  if(mode==='delivery'&&!addr){$('#fAddrI').focus();toast('Укажите адрес доставки');return}
  if(mode!=='book'&&!n){toast('Добавьте хотя бы одно блюдо');return}
  const ds=days(7)[day];const when=ds.label+' ('+ds.sub+')'+(time!=null?', '+hh(time):'');
  const m=C.modes.find(x=>x.v===mode).t;
  send([mode==='book'?`Здравствуйте! Хочу забронировать стол в «${C.name}».`:`Здравствуйте! Хочу сделать заказ в «${C.name}».`,'',
   n?Object.keys(cart).map(k=>`• ${items[k].n} × ${cart[k]} — ${fmt(items[k].p*cart[k])}`).join('\n'):'',
   n?`Итого: ${fmt(total())}`:'', '',
   `Способ: ${m}`, `${mode==='book'?'Когда':'Время'}: ${when}`,
   mode==='book'?`Гостей: ${$('#fGuestsI').value}`:'', mode==='delivery'?`Адрес: ${addr}`:'',
   name?`Имя: ${name}`:'', $('#fCom').value.trim()?`Комментарий: ${$('#fCom').value.trim()}`:'']);
 };
 upd();
}

/* ===================== ЦВЕТЫ ===================== */
if(C.mod==='flowers'){
 const F=C.flowers;let pick=null,budget=F.base,pal=F.pals[0].v,how='delivery',day=0,win=F.wins[0];
 $('#cat').innerHTML=F.items.map((it,i)=>`<article class="card rv"><div class="ph" style="background-image:url(${it.img})"></div><div class="bd"><b>${esc(it.n)}</b><span class="d">${esc(it.d)}</span><div class="ft"><span class="pr">${it.from?'от ':''}${fmt(it.p)}</span><button class="btn" type="button" data-pick="${i}">Выбрать</button></div></div></article>`).join('');
 $$('#cat .rv').forEach(e=>io.observe(e));
 const sw=$('#pal');sw.innerHTML=F.pals.map(p=>`<button type="button" data-v="${esc(p.v)}" aria-pressed="${p.v===pal}"><i style="background:${p.c}"></i>${esc(p.v)}</button>`).join('');
 sw.onclick=e=>{const b=e.target.closest('button');if(!b)return;pal=b.dataset.v;sw.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));sum()};
 const rg=$('#budget');rg.min=F.min;rg.max=F.max;rg.step=500;rg.value=budget;
 rg.oninput=()=>{budget=+rg.value;pick=null;$('#picked').hidden=true;sum()};
 chipRow($('#how'),[{v:'delivery',t:'Доставка'},{v:'pickup',t:'Заберу сам'}],how,v=>{how=v;$('#addrF').hidden=how!=='delivery';sum()});
 chipRow($('#fday'),days(7).map(d=>({v:d.i,t:d.label,s:d.sub})),day,v=>{day=+v;sum()});
 chipRow($('#win'),F.wins.map(w=>({v:w,t:w})),win,v=>{win=v;sum()});
 $('#cat').onclick=e=>{const b=e.target.closest('[data-pick]');if(!b)return;pick=F.items[+b.dataset.pick];budget=pick.p;rg.value=Math.min(F.max,Math.max(F.min,budget));
  $('#picked').hidden=false;$('#picked b').textContent=pick.n;sum();$('#builder').scrollIntoView({behavior:'smooth',block:'start'})};
 $('#unpick').onclick=()=>{pick=null;$('#picked').hidden=true;sum()};
 function sum(){$('#bOut').textContent=fmt(budget);$('#sB').textContent=pick?pick.n:'Свой букет';$('#sP').textContent=pal;
  const d=days(7)[day];$('#sW').textContent=d.label+', '+win;$('#sH').textContent=how==='delivery'?'Доставка':'Самовывоз';$('[data-total]').textContent=(pick&&pick.from?'от ':'')+fmt(budget)}
 $('#fSend').onclick=()=>{const a=$('#addr').value.trim();if(how==='delivery'&&!a){$('#addr').focus();toast('Укажите адрес доставки');return}
  const d=days(7)[day];
  send([`Здравствуйте! Хочу заказать букет в «${C.name}».`,'',`Букет: ${pick?pick.n:'соберите на ваш вкус'}`,`Бюджет: ${(pick&&pick.from?'от ':'')+fmt(budget)}`,`Гамма: ${pal}`,
   `${how==='delivery'?'Доставка':'Самовывоз'}: ${d.label} (${d.sub}), ${win}`,how==='delivery'?`Адрес: ${a}`:'',
   $('#to').value.trim()?`Получатель: ${$('#to').value.trim()}`:'',$('#card').value.trim()?`Текст открытки: «${$('#card').value.trim()}»`:'',$('#nm').value.trim()?`Моё имя: ${$('#nm').value.trim()}`:'',
   '','Пришлите, пожалуйста, фото букета перед отправкой.'])};
 sum();
}

/* ===================== КУРСЫ ===================== */
if(C.mod==='course'){
 const Q=C.course;const a={d:Q.dirs[0].v,who:Q.who[Q.who.length-1].v,goal:Q.goals[0].v,fmt:Q.fmts[0].v};let day=1,part='Вечер';
 chipRow($('#q1'),Q.dirs.map(d=>({v:d.v,t:d.v})),a.d,v=>{a.d=v;res()});
 chipRow($('#q2'),Q.who,a.who,v=>{a.who=v;res()});
 chipRow($('#q3'),Q.goals,a.goal,v=>{a.goal=v;res()});
 chipRow($('#q4'),Q.fmts,a.fmt,v=>{a.fmt=v;res()});
 chipRow($('#rday'),days(7).map(d=>({v:d.i,t:d.label,s:d.sub})),day,v=>day=+v);
 chipRow($('#rpart'),[{v:'Утро',t:'Утро'},{v:'День',t:'День'},{v:'Вечер',t:'Вечер'}],part,v=>part=v);
 function res(){const d=Q.dirs.find(x=>x.v===a.d),w=Q.who.find(x=>x.v===a.who),gg=Q.goals.find(x=>x.v===a.goal),f=Q.fmts.find(x=>x.v===a.fmt);
  $('#rT').textContent=`${d.v}: ${gg.r||gg.t.toLowerCase()}`;
  $('#rP').textContent=`${w.t} · ${f.t.toLowerCase()}.`;
  $('#rL').innerHTML=[f.b,gg.b||d.b,'Пробный урок: определим уровень и цель'].filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join('')}
 res();
 $('#progs').onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;a.d=b.dataset.d;$$('#q1 .chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.v===a.d));res();$('#quiz').scrollIntoView({behavior:'smooth'})};
 $('#fSend').onclick=()=>{const d=days(7)[day],w=Q.who.find(x=>x.v===a.who),gg=Q.goals.find(x=>x.v===a.goal),f=Q.fmts.find(x=>x.v===a.fmt);
  send([`Здравствуйте! Хочу записаться на пробный урок в «${C.name}».`,'',`Направление: ${a.d}`,`Кто учится: ${w.t}`,`Цель: ${gg.t}`,`Формат: ${f.t}`,`Удобно: ${d.label} (${d.sub}), ${part.toLowerCase()}`,
   $('#nm').value.trim()?`Имя: ${$('#nm').value.trim()}`:''])};
}

/* ===================== ДЕТСКИЙ САД ===================== */
if(C.mod==='kids'){
 const K=C.kids;let gi=0,day=1,t='10:30';
 chipRow($('#grp'),K.groups.map((x,i)=>({v:i,t:x.n,s:x.age})),0,v=>{gi=+v;grp()});
 function grp(){const x=K.groups[gi];$('#gT').textContent=x.n;$('#gA').textContent=x.age;$('#gD').textContent=x.d;
  $('#gL').innerHTML=x.b.map(b=>`<li>${esc(b)}</li>`).join('');
  $('#tl').innerHTML=x.day.map(([tm,txt])=>`<li><time>${tm}</time><span>${esc(txt)}</span></li>`).join('')}
 grp();
 chipRow($('#kday'),days(8).filter(d=>d.wd!==0).slice(0,6).map(d=>({v:d.i,t:d.label,s:d.sub})),day,v=>day=+v);
 chipRow($('#kt'),['09:30','10:30','11:30','15:30','16:30','17:30'].map(v=>({v,t:v})),t,v=>t=v);
 $('#fSend').onclick=()=>{const d=days(8)[day];
  send([`Здравствуйте! Хотим прийти на экскурсию в «${C.name}».`,'',`Группа: ${K.groups[gi].n} (${K.groups[gi].age})`,$('#age').value.trim()?`Возраст ребёнка: ${$('#age').value.trim()}`:'',`Когда удобно: ${d.label} (${d.sub}), ${t}`,
   $('#nm').value.trim()?`Имя родителя: ${$('#nm').value.trim()}`:'',$('#q').value.trim()?`Вопрос: ${$('#q').value.trim()}`:''])};
}

/* ===================== ЗАЛЫ ===================== */
if(C.mod==='slots'){
 const Hs=C.halls;let hi=0,day=0,start=null,dur=C.minDur||1;const ex=new Set();
 $('#halls').innerHTML=Hs.map((h,i)=>`<button type="button" class="card hall" data-i="${i}" aria-pressed="${i===0}"><div class="ph" style="background-image:url(${h.img})"></div><div class="bd"><b>${esc(h.n)}</b><span>${esc(h.d)}</span><span class="pr">${fmt(h.p)} <small style="font-size:14px;font-family:var(--bf)">/ ${esc(h.u||'час')}</small></span></div></button>`).join('');
 $('#halls').onclick=e=>{const b=e.target.closest('.hall');if(!b)return;hi=+b.dataset.i;$$('.hall').forEach(x=>x.setAttribute('aria-pressed',x===b));sum()};
 chipRow($('#sday'),days(7).map(d=>({v:d.i,t:d.label,s:d.sub})),day,v=>{day=+v;tl()});
 function tl(){const ts=times(day,null,(C.close??1260)-60,60);if(!ts.includes(start))start=ts[0]??null;
  chipRow($('#stime'),ts.map(m=>({v:m,t:hh(m)})),start,v=>{start=+v;sum()});if(!ts.length)$('#stime').innerHTML='<p class="note">На сегодня свободного времени уже нет — выберите другой день.</p>';sum()}
 const o=$('#dur');$('#dm').onclick=()=>{dur=Math.max(C.minDur||1,dur-1);sum()};$('#dp').onclick=()=>{dur=Math.min(8,dur+1);sum()};
 $('#extras')?.addEventListener('change',e=>{const c=e.target;c.checked?ex.add(c.value):ex.delete(c.value);sum()});
 const exP=()=>[...ex].reduce((s,v)=>s+(C.extras.find(x=>x.n===v)?.p||0),0);
 function sum(){const h=Hs[hi];o.textContent=dur+' ч';$('#sH').textContent=h.n;const d=days(7)[day];
  $('#sW').textContent=start!=null?`${d.label}, ${hh(start)}–${hh(start+dur*60)}`:'—';
  $('#sE').textContent=ex.size?[...ex].join(', '):'—';$('[data-total]').textContent=fmt(h.p*dur+exP());$('#fSend').disabled=start==null}
 tl();
 $('#fSend').onclick=()=>{const h=Hs[hi],d=days(7)[day];
  send([`Здравствуйте! Хочу забронировать в «${C.name}».`,'',`Зал: ${h.n}`,`Дата: ${d.label} (${d.sub})`,`Время: ${hh(start)}–${hh(start+dur*60)} (${dur} ч)`,ex.size?`Дополнительно: ${[...ex].join(', ')}`:'',
   `Ориентировочно: ${fmt(h.p*dur+exP())}`,$('#nm').value.trim()?`Имя: ${$('#nm').value.trim()}`:'',$('#q').value.trim()?`Комментарий: ${$('#q').value.trim()}`:''])};
}
})();

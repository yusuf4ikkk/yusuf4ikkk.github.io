{
const C=JSON.parse(document.getElementById('cfg').textContent);
const $=id=>document.getElementById(id);
if(/[?&]video=1/.test(location.search))document.documentElement.classList.add('video');
const toast=t=>{const el=$('toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),2200)};

/* local time at the business */
function now(){const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Bishkek',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());const g=t=>+p.find(x=>x.type===t).value;return{y:g('year'),m:g('month'),d:g('day'),h:g('hour')%24,mi:g('minute')}}
const N=now(), mins=N.h*60+N.mi, hh=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');

/* status pill */
const st=$('status');
if(st){const s=st.querySelector('span');
 if(C.h24){st.classList.add('open');s.textContent='Открыто круглосуточно'}
 else if(C.close){const o=mins>=C.open&&mins<C.close;st.classList.toggle('open',o);s.textContent=o?'Открыто до '+hh(C.close):'Откроемся в '+hh(C.open)}
 else{s.textContent='Работаем с '+hh(C.open)}}

/* hours table */
const DN=['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'];
const today=(new Date(Date.UTC(N.y,N.m-1,N.d)).getUTCDay()+6)%7;
if($('hours')&&C.close)$('hours').innerHTML=DN.map((d,i)=>`<div class="${i===today?'today':''}"><span>${d}</span><span>${C.h24?'Круглосуточно':hh(C.open)+'–'+hh(C.close)}</span></div>`).join('');

/* booking */
const MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const WD=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const days=[...Array(7)].map((_,i)=>{const dt=new Date(Date.UTC(N.y,N.m-1,N.d+i));return{i,d:dt.getUTCDate(),m:dt.getUTCMonth(),w:(dt.getUTCDay()+6)%7}});
const dayLabel=x=>x.i===0?'Сегодня':x.i===1?'Завтра':WD[x.w];
const dayFull=x=>`${x.i===0?'сегодня, ':x.i===1?'завтра, ':''}${x.d} ${MON[x.m]}`;
const esc=s=>String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[m]);
const chip=(t,on,extra='')=>`<button type="button" aria-pressed="${on}" ${extra}>${t}</button>`;
const sel={svc:'',day:null,time:''};
const slots=[];{const end=C.slotEnd,step=C.step;for(let m=C.slotStart;m<=end;m+=step)slots.push(m)}
const past=m=>sel.day===0&&m<=mins+20;
function render(){
 $('svc').innerHTML=C.services.map(s=>chip(esc(s),sel.svc===s,`data-v="${esc(s)}"`)).join('');
 $('days').innerHTML=days.map(x=>chip(`${dayLabel(x)}<small>${x.d} ${MON[x.m].slice(0,3)}</small>`,sel.day===x.i,`class="day" data-v="${x.i}"`)).join('');
 $('times').innerHTML=slots.map(m=>chip(hh(m),sel.time===hh(m),`data-v="${hh(m)}"${past(m)?' disabled':''}`)).join('');
 $('s-svc').textContent=sel.svc||'—';
 $('s-day').textContent=sel.day===null?'—':dayFull(days[sel.day]);
 $('s-time').textContent=sel.time||'—';
 const ok=sel.svc&&sel.day!==null&&sel.time;
 $('send').disabled=!ok;
 $('hint').textContent=ok?C.okHint:'Выберите услугу, день и время';
}
$('svc').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sel.svc=b.dataset.v;render()});
$('days').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sel.day=+b.dataset.v;if(sel.time){const[h,m]=sel.time.split(':').map(Number);if(past(h*60+m))sel.time=''}render()});
$('times').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;sel.time=b.dataset.v;render()});
document.querySelectorAll('[data-pick]').forEach(b=>b.addEventListener('click',()=>{sel.svc=b.dataset.pick;render();$('book').scrollIntoView({behavior:'smooth'});toast('Выбрано: '+sel.svc)}));
function message(){
 const nm=$('name').value.trim(), ex=$('extra')?$('extra').value.trim():'';
 return `Здравствуйте!${nm?' Меня зовут '+nm+'.':''} ${C.verb} в ${C.name}.\n${C.svcLabel}: ${sel.svc}\nДень: ${dayFull(days[sel.day])}\nВремя: ${sel.time}${ex?'\n'+C.extraLabel+': '+ex:''}`;
}
$('send').addEventListener('click',()=>{const a=document.createElement('a');a.href='https://wa.me/'+C.wa+'?text='+encodeURIComponent(message());a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove()});
render();

/* copy / share */
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(e){return false}}
$('copyAddr').addEventListener('click',async()=>toast(await copy(C.addr)?'Адрес скопирован':'Не удалось скопировать'));
$('share').addEventListener('click',async()=>{const d={title:C.name,text:C.kick,url:location.href.split('?')[0]};if(navigator.share){try{await navigator.share(d)}catch(e){}}else toast(await copy(d.url)?'Ссылка скопирована':'Не удалось скопировать')});

/* sticky bar */
const bar=$('mbar'),bk=$('book');
const onS=()=>{const r=bk.getBoundingClientRect();bar.classList.toggle('on',scrollY>innerHeight*.5&&!(r.top<innerHeight&&r.bottom>0))};
addEventListener('scroll',onS,{passive:true});onS();

/* reveal */
const els=document.querySelectorAll('.rv');
if(document.documentElement.classList.contains('video')||!('IntersectionObserver' in window))els.forEach(x=>x.classList.add('in'));
else{const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}}),{rootMargin:'0px 0px -8% 0px'});els.forEach(x=>io.observe(x))}
}

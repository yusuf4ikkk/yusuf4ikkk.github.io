/* Кабинет учителя. С сервером работает по-настоящему, без него показывает пример с придуманными учениками */
{
const DEMO=/[?&]demo\b/.test(location.search),API=DEMO?null:window.SABAK_API,app=$('app'),SUBJ={m:['Математика','Математика'],k:['Кыргыз тили','Кыргызский язык'],r:['Орус тили','Русский язык']};
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
let D=null,gid=null,open=new Set();
try{S.lang=JSON.parse(localStorage.getItem('bolchok1')).lang}catch{}
if(DEMO||!['ky','ru'].includes(S.lang))S.lang='ru';
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const plus=n=>{const d=new Date();d.setDate(d.getDate()+n);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const day=s=>{const d=new Date(s.length===10?s+'T12:00':s);return `${d.getDate()}.${String(d.getMonth()+1).padStart(2,'0')}`};

/* ---------- темы и умения ---------- */
const find=part=>{const[b,t,p]=part.split('.'),T=BOOK[b]?.[t],P=T?.parts[p];return P&&{b,T,P}};
const partName=part=>{const f=find(part);return f?L(...f.T.n)+(f.P.n?': '+L(...f.P.n):''):part};
const partsOf=g=>Object.keys(SUBJ).map(s=>[s,BOOK[s+g].flatMap((t,i)=>t.parts.map((_,p)=>`${s}${g}.${i}.${p}`))]);
const skills=st=>Object.entries(st.parts).flatMap(([part,r])=>Object.entries(r.score).map(([j,[ok,all]])=>({part,j,ok,all,name:find(part)?L(...find(part).P.g[j].k):part})));
const last=st=>Object.values(st.parts).map(p=>p.at).sort().pop();
const pct=st=>{const a=skills(st),n=a.reduce((s,x)=>s+x.all,0);return n?Math.round(100*a.reduce((s,x)=>s+x.ok,0)/n):null};

/* похоже ли, что решал сам: только подсказки, не доказательства */
const signs=st=>Object.entries(st.parts).flatMap(([part,r])=>{const o=[],n=`«${partName(part)}»`,all=Object.values(r.score).reduce((s,x)=>s+x[1],0);
  if(r.later){const v=Object.values(r.later.score),ok=v.reduce((s,x)=>s+x[0],0),a=v.reduce((s,x)=>s+x[1],0);o.push([ok/a<.6,L(`${n}: бир нече күндөн кийин ${a} тапшырмадан ${ok} туура`,`${n}: через несколько дней верно ${ok} из ${a}`)])}
  if(all&&r.seconds&&r.seconds<all*5)o.push([true,L(`${n}: ${all} тапшырма ${r.seconds} секундда бүттү`,`${n}: ${all} заданий за ${r.seconds} секунд`)]);
  if(r.away>=3)o.push([true,L(`${n}: тапшырма учурунда беттен ${r.away} жолу чыкты`,`${n}: выходил со страницы во время заданий, раз: ${r.away}`)]);
  return o});

/* ---------- запросы ---------- */
async function call(method,path,body){
  if(!API)return sample(method,path,body);
  let r;try{r=await fetch(API+path,{method,credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRFToken':(document.cookie.match(/csrftoken=([^;]+)/)||[])[1]||''},body:body?JSON.stringify(body):undefined})}catch{throw Error(L('Интернет жок.','Нет интернета.'))}
  const j=await r.json().catch(()=>({}));if(!r.ok){const e=Error(j.error||L('Бир нерсе туура эмес болду.','Что-то пошло не так.'));e.status=r.status;throw e}return j;
}
function makeSample(){
  let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  const names=['Токтогулов Айбек','Асанова Айгерим','Маматов Бекзат','Садыкова Жибек','Осмонов Нурлан','Ким Асель','Алиев Тимур','Бакирова Мээрим','Усупов Данияр','Петрова Алина','Жумабеков Эрлан','Исакова Салтанат'];
  const mk=(id,name,code,grade,from,to,plan)=>({id,name,code,grade,homework:[{id:id*10,...(grade===7?{book:'Алгебра, 7',page:'45',tasks:'213, 215, 218',topic:L('Квадраттык теңдемелер','Квадратные уравнения')}:{book:'Математика, 5',page:'62',tasks:'304, 306',topic:L('Бөлчөктөрдү кошуу','Сложение дробей')}),ready:[0,1,2,3,4,5].map(i=>id*100+i),part:plan[0],due:plus(2),created:new Date(Date.now()-3*864e5).toISOString()}],students:names.slice(from,to).map((n,i)=>{
    const lvl=.35+rnd()*.6,parts={};plan.forEach((p,k)=>{if(k&&rnd()<.22)return;if(!k&&i%5===3)return;const score={};for(let j=0;j<3;j++){const hard=(p==='m7.1.0'&&j===2)||(p==='m5.0.3'&&j===0)?.38:0;score[j]=[[0,1].filter(()=>rnd()<lvl-hard).length,2]}parts[p]={runs:1+Math.floor(rnd()*3),score,seconds:i===2&&!k?21:140+i*9,away:i===2&&!k?4:0,...(i<5&&!k?{later:{score:{0:[+(i>1),1],1:[+(i!==2),1],2:[+(i===4),1]}}}:{}),at:new Date(Date.now()-Math.floor(rnd()*6)*864e5-36e5).toISOString()}});
    return{id:id*100+i,name:n,parts}})});
  return{teacher:'Гүлнара эже',center:'Билим',paid_until:plus(40),max_students:100,groups:[mk(1,'7Б','482173',7,0,8,['m7.1.0','m7.0.0','m7.2.0','k7.1.0','r7.0.0']),mk(2,'5А','615204',5,6,12,['m5.0.3','m5.0.2','m5.1.0','r5.1.0'])]};
}
let M=null,sid=900;
function sample(method,path,body){
  M=M||makeSample();const[,kind,id,sub]=path.match(/^(\w+)(?:\/(\d+))?(?:\/(\w+))?$/),g=M.groups.find(x=>x.id===+id);
  if(path==='session')return{teacher:M.teacher};
  if(kind==='groups'&&!id){M.groups.push({id:++sid,name:body.name,code:String(100000+Math.floor(Math.random()*9e5)),grade:body.grade,homework:[],students:[]});return{id:sid}}
  if(kind==='groups'&&method==='PATCH')g.code=String(100000+Math.floor(Math.random()*9e5));
  else if(kind==='students'&&method==='PATCH')M.groups.forEach(x=>x.students.forEach(s=>{if(s.id===+id&&body.name)s.name=body.name}));
  else if(kind==='groups'&&sub==='homework'){if(!body.page&&!body.tasks)throw Error(L('Бетин же көнүгүүлөрдү жазыңыз.','Впишите страницу или номера упражнений.'));g.homework.push({id:++sid,...body,ready:[],created:new Date().toISOString()})}
  else if(kind==='groups'&&method==='DELETE')M.groups=M.groups.filter(x=>x!==g);
  else if(kind==='students')M.groups.forEach(x=>x.students=x.students.filter(s=>s.id!==+id));
  else if(kind==='homework')M.groups.forEach(x=>x.homework=x.homework.filter(h=>h.id!==+id));
  return JSON.parse(JSON.stringify(M));
}

/* ---------- отчёт родителям ---------- */
function letter(st){
  const a=skills(st),weak=[...new Set(a.filter(x=>x.ok<x.all).map(x=>x.name))],good=[...new Set(a.filter(x=>x.ok===x.all).map(x=>x.name))];
  return[L(`Саламатсызбы! ${st.name} боюнча отчёт, «${D.center}».`,`Здравствуйте! Отчёт об успехах: ${st.name}, «${D.center}».`),
    L(`Өтүлгөн темалар: ${Object.keys(st.parts).length}. Биринчи жолудан туура: ${pct(st)} %.`,`Пройдено тем: ${Object.keys(st.parts).length}. С первого раза верно: ${pct(st)} %.`),
    good.length&&L('Жакшы чыгып жатат: ','Получается хорошо: ')+good.slice(0,6).join('; ')+'.',weak.length&&L('Үйдө кайталоо керек: ','Дома стоит повторить: ')+weak.slice(0,6).join('; ')+'.'].filter(Boolean).join('\n\n');
}
const home=new URL('./',location.href).href;
const nice=c=>c.slice(0,3)+' '+c.slice(3);
const invite=g=>L(`${g.name} классынын коду: ${nice(g.code)}\nШилтемени ач, фамилияңды жана атыңды жаз:\n${home}${DEMO||!API?'?demo':''}#k-${g.code}`,`Код класса ${g.name}: ${nice(g.code)}\nОткрой ссылку и напиши фамилию и имя:\n${home}${DEMO||!API?'?demo':''}#k-${g.code}`);
async function copy(btn,text){let ok=true;try{await navigator.clipboard.writeText(text)}catch{ok=false}const t=btn.textContent;btn.textContent=ok?L('Көчүрүлдү','Скопировано'):L('Көчүрүлгөн жок','Не получилось');setTimeout(()=>btn.textContent=t,1600)}
const wa=t=>`<a class="btn small" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t)}">WhatsApp</a>`;

/* ---------- экраны ---------- */
function signIn(msg=''){
  app.innerHTML=`<div class="box login"><h2>${L('Мугалимдин кабинети','Кабинет учителя')}</h2><form id="f"><label>${L('Логин','Логин')}<input id="login" autocomplete="username" autocapitalize="none" required></label><label>${L('Сырсөз','Пароль')}<input id="pass" type="password" autocomplete="current-password" required></label><p class="err" role="alert">${esc(msg)}</p><button class="main">${L('Кирүү','Войти')}</button></form><p class="soft" style="margin-top:16px">${L('Логин жана сырсөздү сизге сервистин ээси берет.','Логин и пароль выдаёт владелец сервиса.')}</p></div>`;
  $('f').onsubmit=async e=>{e.preventDefault();try{await call('POST','login',{login:$('login').value,password:$('pass').value});await load()}catch(x){app.querySelector('.err').textContent=x.message}};
}
async function load(){try{D=await call('GET','cabinet');draw()}catch(e){if(e.status===401)signIn();else app.innerHTML=`<div class="box"><p>${esc(e.message)}</p><div class="row" style="margin-top:16px"><button id="again" type="button">${L('Кайра аракет','Попробовать ещё раз')}</button></div></div>`,$('again').onclick=load}}
const act=async(method,path,body)=>{const err=$('err');try{const r=await call(method,path,body);D=await call('GET','cabinet');draw();return r}catch(e){if(e.status===401)return signIn();err.textContent=e.message;err.scrollIntoView({block:'center'})}};

function draw(){
  if(!D.groups.some(g=>g.id===gid))gid=D.groups[0]?.id??null;
  const g=D.groups.find(x=>x.id===gid);
  app.innerHTML=`<h1 style="font-size:clamp(32px,7vw,46px)">${esc(D.center)}</h1><p class="soft" style="margin-top:6px">${esc(D.teacher)}. ${L('Төлөнгөн мөөнөт','Оплачено до')} ${D.paid_until.split('-').reverse().join('.')}</p>
  <div class="tabs" style="margin-top:18px">${D.groups.map(x=>`<button type="button" data-g="${x.id}" aria-pressed="${x.id===gid}">${esc(x.name)}</button>`).join('')}<button type="button" data-g="new" aria-pressed="${!g||gid==='new'}">+ ${L('Жаңы класс','Новый класс')}</button></div><p class="err" id="err" role="alert"></p><div id="body"></div>
  ${API?`<details class="box"><summary><b>${L('Сырсөз жана чыгуу','Пароль и выход')}</b></summary><form id="pw" style="margin-top:14px;max-width:420px"><label>${L('Эски сырсөз','Старый пароль')}<input id="old" type="password" autocomplete="current-password" required></label><label>${L('Жаңы сырсөз, 10 белгиден кем эмес','Новый пароль, не короче 10 знаков')}<input id="new" type="password" autocomplete="new-password" minlength="10" required></label><div class="row"><button>${L('Алмаштыруу','Сменить')}</button><button type="button" id="out">${L('Чыгуу','Выйти')}</button></div></form></details>`:''}`;
  app.querySelector('.tabs').onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;if(b.dataset.g==='new')return newGroup();gid=+b.dataset.g;open.clear();draw()};
  if(API){$('out').onclick=async()=>{await call('POST','logout').catch(()=>{});D=null;signIn()};$('pw').onsubmit=e=>{e.preventDefault();act('POST','password',{old:$('old').value,new:$('new').value}).then(r=>{if(r)$('err').textContent=L('Сырсөз алмашты.','Пароль изменён.')})}}
  if(g)group(g);else newGroup();
}
function newGroup(){
  app.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g==='new'));
  $('body').innerHTML=`<form class="box" id="ng"><h2 style="margin:0">${L('Жаңы класс','Новый класс')}</h2><label>${L('Аталышы','Название')}<input id="gname" maxlength="60" placeholder="7Б" required></label><label>${L('Программа, класс','Программа за класс')}<select id="grade"><option>5</option><option selected>7</option><option>9</option></select></label><button class="main">${L('Түзүү','Создать')}</button></form>`;
  $('ng').onsubmit=async e=>{e.preventDefault();const r=await act('POST','groups',{name:$('gname').value,grade:+$('grade').value});if(r?.id){gid=r.id;draw()}};
}
function group(g){
  const map={};g.students.forEach(s=>skills(s).forEach(x=>{const m=map[x.part+x.j]=map[x.part+x.j]||{...x,n:0,who:[]};m.n++;if(x.ok<x.all)m.who.push(s.name)}));
  const weak=Object.values(map).filter(m=>m.who.length).sort((a,b)=>b.who.length/b.n*Math.min(b.n,5)-a.who.length/a.n*Math.min(a.n,5)).slice(0,5);
  const st=[...g.students].sort((a,b)=>(pct(a)??101)-(pct(b)??101)),done=h=>g.students.filter(s=>s.parts[h.part]?.at>=h.created);
  $('body').innerHTML=`<section class="box pass"><div><h2>${L('Класстын коду','Код класса')}</h2><p class="big">${nice(g.code)}</p></div><div><p>${L('Окуучу кодду, фамилиясын, атын жазып, ПИН ойлоп табат, ошондо тизмеге өзү кошулат.','Ученик вводит код, фамилию и имя, придумывает ПИН и сам появляется в списке.')}</p><div class="row" style="margin-top:12px"><button class="small main" type="button" id="inv">${L('Чакырууну көчүрүү','Скопировать приглашение')}</button>${wa(invite(g))}</div></div></section>`+(!g.students.length?'':`<div class="two"><section class="box"><h2>${L('Класс эмнени түшүнбөдү','Что класс не понял')}</h2>${weak.length?`<ul class="weak">${weak.map(m=>`<li><b>${m.name}</b><span class="soft">${partName(m.part)}</span><div class="track"><i style="width:${100*m.who.length/m.n}%"></i></div><span class="soft">${L(`${m.n} окуучудан ${m.who.length} жаңылды: `,`Ошиблись ${m.who.length} из ${m.n}: `)}${m.who.map(esc).join(', ')}</span></li>`).join('')}</ul>`:`<p>${L('Азырынча жыйынтык жок.','Результатов пока нет.')}</p>`}</section>
  <section class="box"><h2>${L('Окуучулар','Ученики')}</h2>${st.map(s=>{const p=pct(s),l=last(s),bad=skills(s).filter(x=>x.ok<x.all);return`<details class="who" data-s="${s.id}"${open.has(s.id)?' open':''}><summary><b>${esc(s.name)}</b><span class="soft">${l?L(`Тема: ${Object.keys(s.parts).length}, акыркысы ${day(l)}`,`Тем: ${Object.keys(s.parts).length}, последняя ${day(l)}`):L('Али тема бүтө элек','Ещё не прошёл ни одной темы')}</span><span class="pct ${p==null?'':p<60?'low':p>=80?'ok':''}">${p==null?'':p+' %'}</span></summary><div>${bad.length?`<p><b>${L('Кайталоо керек:','Повторить:')}</b></p><ul>${bad.map(x=>`<li>${x.name}</li>`).join('')}</ul>`:''}${signs(s).length?`<p><b>${L('Өзү чыгардыбы:','Сам ли решал:')}</b></p><ul>${signs(s).map(([w,t])=>`<li${w?' class="warn"':''}>${t}</li>`).join('')}</ul>${signs(s).some(x=>x[0])?`<p class="soft" style="margin-bottom:14px">${L('Бул далил эмес. Бир мисалды доскада түшүндүрүп берүүсүн сураныңыз.','Это не доказательство. Попросите объяснить один пример у доски.')}</p>`:''}`:''}
    ${p==null?`<div class="row">`:`<div class="row"><button class="small" type="button" data-rep>${L('Ата-энеге отчёт','Отчёт родителям')}</button>${wa(letter(s))}`}<button class="small" type="button" data-del>${L('Өчүрүү','Удалить')}</button></div><form class="ren"><label>${L('Атын оңдоо','Исправить имя')}<input value="${esc(s.name)}" maxlength="60" required></label><div class="row"><button class="small">${L('Сактоо','Сохранить')}</button><button class="small" type="button" data-pin>${L('ПИНди тазалоо','Сбросить ПИН')}</button></div></form></div></details>`}).join('')}</section></div>`);
  $('body').insertAdjacentHTML('beforeend',`<div class="two"><section class="box"><h2>${L('Үй тапшырма','Домашнее задание')}</h2>${g.homework.map(h=>{const d=h.ready.length,n=g.students.length;return`<div class="hw"><div><b>${esc([h.book,h.page&&L(`${h.page}-бет`,`стр. ${h.page}`),h.tasks&&`№ ${h.tasks}`].filter(Boolean).join(', '))}</b>${h.topic?`<br>${esc(h.topic)}`:''}<br><span class="soft">${L(`${day(h.due)} чейин. Дептерде бүттү: ${d}/${n}`,`До ${day(h.due)}. Отметили, что сделали: ${d} из ${n}`)}${h.part?'<br>'+L(`Теманы колдонмодо өттү: ${done(h).length}/${n}`,`Проверили себя в приложении: ${done(h).length} из ${n}`):''}</span></div><button class="small" type="button" data-hw="${h.id}">${L('Өчүрүү','Удалить')}</button></div>`}).join('')}
  <form id="hw" style="margin-top:16px"><label>${L('Китеп','Книга')}<input id="hb" maxlength="80" placeholder="${L('Алгебра, 7','Алгебра, 7')}" value="${esc(g.homework.at(-1)?.book||'')}" required></label><div class="pair2"><label>${L('Бет','Страница')}<input id="hp" maxlength="20" inputmode="numeric" placeholder="45"></label><label>${L('Көнүгүүлөр','Номера упражнений')}<input id="hn" maxlength="120" placeholder="213, 215"></label></div><label>${L('Тема','Тема')}<input id="ht" maxlength="120"></label>
  <label>${L('Түшүнгөнүн колдонмодо текшерүү','Проверить понимание в приложении')}<select id="part"><option value="">${L('Кереги жок','Не нужно')}</option>${partsOf(g.grade).map(([s,a])=>`<optgroup label="${L(...SUBJ[s])}">${a.map(p=>`<option value="${p}">${partName(p)}</option>`).join('')}</optgroup>`).join('')}</select></label><label>${L('Качанга чейин','Сделать до')}<input id="due" type="date" value="${plus(3)}" min="${today()}"></label><button class="main">${L('Тапшырма берүү','Задать')}</button></form></section>
  <section class="box"><h2>${L('Код','Код')}</h2><p class="soft">${L('Код чоочун кишилерге тарап кетсе, жаңысын алыңыз. Кирген окуучулар калат.','Если код узнали чужие, возьмите новый. Кто уже вошёл, останется в классе.')}</p><div class="row" style="margin-top:14px"><button class="small" type="button" id="nc">${L('Жаңы код алуу','Взять новый код')}</button></div></section></div>
  <div class="row" style="margin-top:20px"><button class="small" type="button" id="dg">${L('Классты өчүрүү','Удалить класс')}</button></div>`);
  $('body').querySelectorAll('.who').forEach(d=>{const s=g.students.find(x=>x.id===+d.dataset.s);d.ontoggle=()=>d.open?open.add(s.id):open.delete(s.id);
    sure(d.querySelector('[data-pin]'),async()=>{if(await act('PATCH','students/'+s.id,{reset_pin:true}))$('err').textContent=L(`${s.name}: ПИН тазаланды. Окуучу кайра кирип, жаңысын ойлоп табат.`,`${s.name}: ПИН сброшен. Пусть войдёт заново и придумает новый.`)});
    d.querySelector('.ren').onsubmit=e=>{e.preventDefault();act('PATCH','students/'+s.id,{name:e.target.querySelector('input').value})};d.querySelector('[data-rep]')?.addEventListener('click',e=>copy(e.target,letter(s)));sure(d.querySelector('[data-del]'),()=>act('DELETE','students/'+s.id))});
  $('body').querySelectorAll('[data-hw]').forEach(b=>sure(b,()=>act('DELETE','homework/'+b.dataset.hw)));
  sure($('dg'),()=>act('DELETE','groups/'+g.id));
  $('hw').onsubmit=e=>{e.preventDefault();act('POST',`groups/${g.id}/homework`,{book:$('hb').value,page:$('hp').value,tasks:$('hn').value,topic:$('ht').value,part:$('part').value,due:$('due').value})};
  sure($('nc'),()=>act('PATCH','groups/'+g.id,{new_code:true}));$('inv').onclick=e=>copy(e.target,invite(g));
}
function sure(b,f){let t;b.onclick=()=>{if(b.dataset.sure)return f();b.dataset.sure=1;const w=b.textContent;b.textContent=L('Чын элеби? Дагы бас','Точно? Нажмите ещё раз');clearTimeout(t);t=setTimeout(()=>{delete b.dataset.sure;b.textContent=w},4000)}}

function lang(l){S.lang=l;document.documentElement.lang=l;$('ky').setAttribute('aria-pressed',l==='ky');$('ru').setAttribute('aria-pressed',l==='ru');
  try{const o=JSON.parse(localStorage.getItem('bolchok1'))||{log:{}};o.lang=l;localStorage.setItem('bolchok1',JSON.stringify(o))}catch{}
  $('demo').hidden=!!API;$('demo').textContent=L('Бул үлгү. Борбор, окуучулар жана жыйынтыктар ойлоп табылган, өзгөртүүлөр сакталбайт.','Это пример. Центр, ученики и результаты придуманы, изменения не сохраняются.')+' ';if(!API){const a=document.createElement('a');a.href='./?demo';a.textContent=L('Окуучу кантип кирет','Посмотреть, как входит ученик');a.style.color='inherit';$('demo').append(a)}
  if(D)draw();else signIn()}
$('ky').onclick=()=>lang('ky');$('ru').onclick=()=>lang('ru');
(async()=>{let who=null;try{who=(await call('GET','session')).teacher}catch{}if(who)try{D=await call('GET','cabinet')}catch(e){lang(S.lang);return load()}lang(S.lang)})();
}

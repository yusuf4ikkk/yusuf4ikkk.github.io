/* Общее для всех предметов: язык, дроби, нан, заготовки заданий.
   Задание: {q вопрос, big пример, say слово или предложение, pic картинка, o варианты [текст, почему неверно]}.
   Вариант без объяснения верный. Вместо o может быть tap: сколько частей нана положить на тарелку. */
const $=i=>document.getElementById(i),R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),mix=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]),pick=a=>a[R(0,a.length-1)];
const gcd=(a,b)=>b?gcd(b,a%b):a;
let S={lang:'ky',log:{}};
const L=(ky,ru)=>S.lang==='ky'?ky:ru;
const fr=(a,b)=>(a+='',b+='',`<span class="fr" role="img" aria-label="${a.replace(/<[^>]*>/g,'')}/${b.replace(/<[^>]*>/g,'')}"><b>${a}</b><b>${b}</b></span>`);
const F=s=>s.replace(/\{([^/{}]+)\/([^{}]+)\}/g,(_,a,b)=>fr(a,b));            // {3/8} в тексте → дробь
const uniq=a=>new Set(a).size===a.length;
/* берёт случайные числа, пока варианты ответа не станут разными */
const until=f=>{for(;;){const q=f();if(q&&uniq(q.o.map(o=>o[0])))return q}};
/* колода: предложения не повторяются, пока не кончатся */
const deck=a=>{let d=[];return()=>{if(!d.length)d=mix(a);return d.pop()}};
const rows=s=>s.trim().split('\n').map(x=>x.trim().split('|'));
/* отнести слово или предложение к одной из групп: строки «текст|номер группы» */
function cls(k,q,cats,hints,items,n=3){
  const next=deck(rows(items));
  return{k,f(){const[t,i]=next(),own=+i;const show=cats.length>n?[own,...mix(cats.map((_,x)=>x).filter(x=>x!==own)).slice(0,n-1)].sort():cats.map((_,x)=>x);
    return{q:L(...q),say:t,keep:1,sign:{ans:L(...cats[own]),yes:L(...hints[own]),no:mix(show.filter(x=>x!==own)).slice(0,2).map(x=>L(...hints[x]))},o:show.map(x=>x===own?[L(...cats[x])]:[L(...cats[x]),L(...hints[own])])}}};
}
/* второй раз то же умение спрашиваем труднее, чтобы нельзя было угадать или списать букву:
   у слов уже дан ответ и надо назвать признак, у чисел вариантов нет и ответ вписывают сам */
const num=s=>{s=String(s).replace(/&nbsp;|\s/g,'').replace(/[−–]/g,'-').replace(',','.');return/^-?\d+(\.\d+)?$/.test(s)?+s:null};
function harder(q){
  if(q.sign){const{ans,yes,no}=q.sign,o=[...new Set(no)].filter(x=>x!==yes);if(!o.length)return q;
    return{q:L(`Туура жооп: <b>${ans}</b>. Муну кантип билсе болот?`,`Верный ответ: <b>${ans}</b>. Как это узнать?`),say:q.say,long:1,o:[[yes],...o.map(x=>[x,L('Бул башка жооптун белгиси. Мисалды дагы бир жолу окуп көр.','Это признак другого ответа. Перечитай пример ещё раз.')])]}}
  if(q.o&&q.o.every(o=>num(o[0])!==null))return{...q,type:num(q.o.find(o=>!o[1])[0])};
  return q;
}
/* выбрать слово вместо пропуска: «предложение|верно|неверно|неверно|номер подсказки» */
function gap(k,q,hints,items){
  const next=deck(rows(items));
  return{k,f(){const[t,ok,a,b,i]=next(),w=L(...hints[+i]);return{q:L(...q),say:t.replace('___','<u class="gap"></u>'),o:[[ok],[a,w],[b,w]]}}};
}

/* нан: n частей, on[i] = 0 пусто, 1 взято, 2 взято и подкрашено. Картинки: tools/nan.py */
let uid=0;
function nan(n,on,tap){
  const id='s'+uid++,t=k=>-Math.PI/2+2*Math.PI*k/n,P=(k,q)=>`${(100+q*Math.cos(t(k))).toFixed(1)} ${(100+q*Math.sin(t(k))).toFixed(1)}`;
  const sec=(i,q)=>`M100 100L${P(i,q)}A${q} ${q} 0 0 1 ${P(i+1,q)}Z`;
  let clip='',cuts='',cut='',hit='';
  for(let i=0;i<n;i++){
    const m=t(i+.5),mv=`translate(${(2.6*Math.cos(m)).toFixed(2)} ${(2.6*Math.sin(m)).toFixed(2)})`;
    clip+=`<clipPath id="${id}-${i}"><path d="${sec(i,90)}"/></clipPath>`;
    cuts+=`<path class="cut" d="M100 100L${P(i,84)}"/>`;
    if(on[i]||tap)cut+=`<g data-s="${i}" class="${on[i]?'':'off'}" transform="${mv}"><path class="sh" d="${sec(i,84)}" transform="translate(1.500 4)"/><image href="nan.webp" x="13" y="13" width="174" height="174" clip-path="url(#${id}-${i})"/>${on[i]===2?`<path class="tint" d="${sec(i,84)}"/>`:''}<path class="edge" d="M${P(i,79)}L100 100L${P(i+1,79)}"/></g>`;
    if(tap)hit+=`<path class="hit" d="${sec(i,88)}" role="button" tabindex="0" data-i="${i}" aria-pressed="${!!on[i]}" aria-label="${i+1}"/>`;
  }
  return `<svg class="nan" viewBox="-20 -20 240 240"${tap?'':` role="img" aria-label="${on.filter(Boolean).length}/${n}"`}><defs>${clip}</defs><circle class="sh" cx="101" cy="107" r="117"/><image href="plate.webp" x="-20" y="-20" width="240" height="240"/><circle class="cut" cx="100" cy="100" r="84"/>${cuts}${cut}${hit}</svg>`;
}
const fill=(n,k,j=0)=>Array.from({length:n},(_,i)=>i<k?1:i<k+j?2:0);
function live(box,n,on,changed){                                              // нан, части которого можно нажимать
  box.innerHTML=nan(n,on,true);
  const tap=e=>{const g=e.target.closest('[data-i]');if(!g||box.dataset.off)return;if(e.type==='keydown'){if(e.key!=='Enter'&&e.key!==' ')return;e.preventDefault()}
    const i=+g.dataset.i;on[i]=on[i]?0:1;g.setAttribute('aria-pressed',!!on[i]);box.querySelector(`[data-s="${i}"]`).classList.toggle('off',!on[i]);changed&&changed()};
  box.onclick=tap;box.onkeydown=tap;
}

/* Темы: BOOK['m5'] = [{n название, glyph знак на карточке, parts: [{n, rule, demo, g}]}] */
const BOOK={};

/* Плавность: появление по словам, маски для фото, параллакс, счётчики, магнитные кнопки. Учитывает «уменьшить движение». */
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fine=matchMedia('(pointer:fine)').matches;
const css=`
[data-split] .wd{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em;margin-bottom:-.08em}
[data-split] .wd>span{display:inline-block;transform:translateY(105%);transition:transform 1.1s cubic-bezier(.16,1,.3,1)}
[data-split].in .wd>span{transform:none}
.rv{opacity:0;transform:translateY(34px);transition:opacity 1s cubic-bezier(.16,1,.3,1),transform 1.1s cubic-bezier(.16,1,.3,1),filter 1s;will-change:transform}
.rv[data-rv=blur]{filter:blur(12px);transform:translateY(20px) scale(.98)}
.rv[data-rv=scale]{transform:scale(.92)}
.rv[data-rv=left]{transform:translateX(-40px)}
.rv[data-rv=right]{transform:translateX(40px)}
.rv.in{opacity:1;transform:none;filter:none}
.mask{clip-path:inset(100% 0 0 0);transition:clip-path 1.4s cubic-bezier(.77,0,.18,1)}
.mask.in{clip-path:inset(0 0 0 0)}
.mask>.zoom,.mask.zoom{transform:scale(1.18);transition:transform 2s cubic-bezier(.16,1,.3,1)}
.mask.in>.zoom,.mask.in.zoom{transform:scale(1)}
[data-par]{will-change:transform}
.btn{position:relative;overflow:hidden;isolation:isolate}
.btn::before{content:"";position:absolute;inset:0;z-index:-1;background:rgba(255,255,255,.18);transform:translateY(101%);transition:transform .5s cubic-bezier(.16,1,.3,1)}
.btn:hover::before{transform:none}
@media(prefers-reduced-motion:reduce){[data-split] .wd>span,.rv,.mask,.mask>.zoom{transform:none!important;opacity:1!important;filter:none!important;clip-path:none!important;transition:none!important}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
/* текст по словам */
document.querySelectorAll('[data-split]').forEach(el=>{
 const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(w));return}const o=document.createElement('span');o.className='wd';const i=document.createElement('span');i.textContent=w;o.appendChild(i);f.appendChild(o)});c.replaceWith(f)}else if(c.nodeType===1&&!c.classList.contains('wd'))walk(c)})};
 walk(el);el.querySelectorAll('.wd>span').forEach((s,i)=>s.style.transitionDelay=(+(el.dataset.delay||0)+i*.07)+'s');
});
/* задержки в группах */
document.querySelectorAll('[data-stagger]').forEach(g=>{const d=+g.dataset.stagger||.08;[...g.children].forEach((c,i)=>{c.classList.add('rv');if(g.dataset.rv)c.dataset.rv=g.dataset.rv;c.style.transitionDelay=(i*d)+'s'})});
/* появление */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const t=e.target;(t._masks||[t]).forEach(m=>m.classList.add('in'));io.unobserve(t);if(t.dataset.count!==undefined)count(t)}}),{rootMargin:'0px 0px -8% 0px',threshold:.02});
/* у маски clip-path скрывает её саму от наблюдателя — следим за родителем */
const watch=()=>{document.querySelectorAll('.rv:not(.in),[data-split]:not(.in),[data-count]:not(.in)').forEach(e=>io.observe(e));
 document.querySelectorAll('.mask:not(.in)').forEach(m=>{const p=m.parentElement;(p._masks=p._masks||[]).includes(m)||p._masks.push(m);io.observe(p)})};
watch();window.M_watch=watch;
/* счётчики */
function count(el){const to=parseFloat(el.dataset.count),dec=(el.dataset.count.split('.')[1]||'').length,suf=el.dataset.suf||'';if(RM){el.textContent=to.toFixed(dec)+suf;return}
 const t0=performance.now(),D=1600;const f=t=>{const p=Math.min(1,(t-t0)/D),e=1-Math.pow(1-p,4);el.textContent=(to*e).toFixed(dec).replace('.',',')+suf;if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
window.M_count=(el,to,fmt)=>{const from=el._v||0;el._v=to;if(RM){el.textContent=fmt(to);return}const t0=performance.now();const f=t=>{const p=Math.min(1,(t-t0)/600),e=1-Math.pow(1-p,3);el.textContent=fmt(Math.round(from+(to-from)*e));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
/* параллакс */
if(!RM){const P=[...document.querySelectorAll('[data-par]')];let tick=false;
 const run=()=>{const vh=innerHeight;P.forEach(el=>{const r=el.parentElement.getBoundingClientRect();if(r.bottom<-200||r.top>vh+200)return;const k=parseFloat(el.dataset.par);const c=(r.top+r.height/2-vh/2);el.style.transform=`translate3d(0,${(-c*k).toFixed(1)}px,0)${el.dataset.parScale?` scale(${el.dataset.parScale})`:''}`});tick=false};
 addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(run)}},{passive:true});run();}
/* магнитные кнопки */
if(fine&&!RM)document.querySelectorAll('.btn,.mag').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.28}px)`});b.addEventListener('pointerleave',()=>b.style.transform='')});
/* шапка: прячется вниз, появляется вверх */
const hd=document.querySelector('header');if(hd){let y0=scrollY;hd.style.transition='transform .45s cubic-bezier(.16,1,.3,1),background .3s,box-shadow .3s';
 addEventListener('scroll',()=>{const y=scrollY;hd.style.transform=y>y0&&y>200?'translateY(-100%)':'';hd.classList.toggle('sc',y>20);y0=y},{passive:true})}
})();

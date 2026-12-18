/* маленькие общие функции: время в Кыргызстане, WhatsApp, дни */
window.U=(()=>{
 const P=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Bishkek',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());
 const g=t=>+P.find(x=>x.type===t).value;
 const now={y:g('year'),m:g('month'),d:g('day'),h:g('hour')%24,mi:g('minute')};now.min=now.h*60+now.mi;
 const hh=m=>{m=((m%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
 const DS=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
 const days=n=>{const b=Date.UTC(now.y,now.m-1,now.d);return Array.from({length:n},(_,i)=>{const d=new Date(b+i*864e5);return{i,wd:d.getUTCDay(),label:i?i===1?'Завтра':DS[d.getUTCDay()]:'Сегодня',sub:d.getUTCDate()+'.'+String(d.getUTCMonth()+1).padStart(2,'0')}})};
 const open=(o,c)=>{if(o==null)return true;const m=now.min;if(c===1440)c=0;return c>o?(m>=o&&m<c):(m>=o||m<c)};
 const fmt=n=>n.toLocaleString('ru-RU').replace(/\u00a0/g,' ')+' сом';
 const wa=(num,lines)=>window.open('https://wa.me/'+num+'?text='+encodeURIComponent(lines.filter(x=>x!==null&&x!==undefined&&x!==false).join('\n')),'_blank','noopener');
 const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m]);
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});
 const reveal=()=>document.querySelectorAll('.rv:not(.in)').forEach(e=>io.observe(e));
 document.addEventListener('DOMContentLoaded',reveal);
 return{now,hh,days,open,fmt,wa,esc,reveal};
})();

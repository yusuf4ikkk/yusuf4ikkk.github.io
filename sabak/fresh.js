/* работа без интернета. Вышла новая версия: страница обновляется сама, если человек ещё ничего не начал */
if('serviceWorker'in navigator){
  const sw=navigator.serviceWorker,had=!!sw.controller;let used=false;
  for(const e of['pointerdown','keydown'])addEventListener(e,()=>used=true,{once:true,capture:true});
  sw.addEventListener('controllerchange',()=>{if(had&&!used)location.reload()});
  addEventListener('load',()=>sw.register('sw.js').catch(()=>{}));
}

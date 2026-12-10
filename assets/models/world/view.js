(() => {
// Automatic playback follows either visible representation of the same instrument.
window.observeLabView = (element, callback, threshold=0) => {
  let onScreen=false, previous;
  function notify() {
    const visible=onScreen || document.body.classList.contains('world-layout');
    if(visible!==previous){previous=visible;callback(visible);}
  }
  new IntersectionObserver(([entry])=>{
    onScreen=entry.isIntersecting && entry.intersectionRatio>=threshold;
    notify();
  },{threshold}).observe(element);
  document.addEventListener('labviewchange',notify);
};
// Load the model only on screens large enough to keep its original instrument beside it.
const script=document.currentScript;
const desktop=matchMedia('(min-width: 900px)');
let started=false;
async function start() {
  if (started || !desktop.matches) return;
  started=true;
  try {
    const {openWorld}=await import('./view-stage.js');
    let key=script.dataset.world;
    if(key==='ep12-stations') {
      const name=new URLSearchParams(location.search).get('lab');
      key='ep12-'+(name||'tokenizer');
    }
    await openWorld(key,desktop);
  } catch (error) {
    console.warn('3D 장면을 열 수 없어 원래 실습을 표시합니다.',error);
  }
}
desktop.addEventListener('change',()=>{if(document.readyState!=='loading')start();});
document.addEventListener('DOMContentLoaded',start,{once:true});
})();

// Keep the observation surface available when a browser declines native fullscreen.
(() => {
  const button=document.querySelector('[data-full-stage]');
  const root=document.documentElement;
  const close=()=>{
    root.classList.remove('model-expanded');
    button.textContent='전체화면';
    button.setAttribute('aria-pressed','false');
  };
  button.onclick=async()=>{
    if(root.classList.contains('model-expanded')){
      close();
      if(document.fullscreenElement) await document.exitFullscreen();
      return;
    }
    root.classList.add('model-expanded');
    button.textContent='전체화면 닫기';
    button.setAttribute('aria-pressed','true');
    window.scrollTo({top:0,behavior:'instant'});
    try{await root.requestFullscreen()}catch{/* Viewport layout stays active. */}
  };
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.fullscreenElement)close()});
})();

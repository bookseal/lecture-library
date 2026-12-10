// Bring the existing controls into a desktop dialog so both views use the same state.
const tag=document.querySelector('script[data-inline-episode]');
const episode=Number(tag.dataset.inlineEpisode);
const desktop=matchMedia('(min-width:900px)');
let installed=false;
async function install() {
  if(installed||!desktop.matches)return;
  installed=true;
  const quantum=episode===1;
  const models=quantum?await import('./inline-quantum.js'):await import('./inline-topics.js');
  const notes=quantum?models.quantumNotes:models.inlineNotes;
  for(const element of document.querySelectorAll('figure.experiment,.reader-lab')) {
    const heading=element.querySelector('h3[id]');
    if(!heading)continue;
    const key='inline-'+episode+'-'+heading.id;
    if(!notes[key])continue;
    const trigger=document.createElement('button');
    trigger.type='button';trigger.className='inline-world-start';trigger.textContent='3D 실습 열기';
    trigger.setAttribute('aria-haspopup','dialog');
    heading.after(trigger);
    trigger.onclick=()=>open(element,trigger,key,notes[key],models);
  }
}
function open(element,trigger,key,note,models) {
  const dialog=document.createElement('dialog');dialog.className='inline-world';
  dialog.setAttribute('aria-label',note[0]+' 3D 실습');
  const frame=document.createElement('iframe');frame.title=note[0]+' 입체 장면';frame.allow='fullscreen';
  const panel=document.createElement('div');panel.className='inline-world-rail';
  const bar=document.createElement('div');bar.className='inline-world-actions';
  const close=document.createElement('button');close.type='button';close.textContent='본문으로 돌아가기';close.autofocus=true;
  bar.append(close);panel.append(bar);
  const spacer=document.createElement('div');spacer.style.height=element.getBoundingClientRect().height+'px';
  element.before(spacer,dialog);
  const wasAt=scrollY;
  panel.append(element);dialog.append(frame,panel);
  close.onclick=()=>dialog.close();
  const hideControls=on=>{dialog.classList.toggle('stage-only',on);panel.inert=on;};
  let timer=0,automatic=false,refresh=()=>{};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function stop(){clearInterval(timer);automatic=false;refresh();}
  const controls=[...element.querySelectorAll('.lab-controls input[type=range],.lab-controls select')];
  // Parameter-only models have no timeline of their own. Step the original control.
  if(element.matches('.reader-lab') && controls.length) {
    const play=document.createElement('button');play.type='button';bar.prepend(play);
    refresh=()=>{play.textContent=automatic?'시연 멈춤':'시연 재생';play.setAttribute('aria-pressed',String(automatic));};
    let fieldIndex=0;
    function start(){
      stop();automatic=true;refresh();
      timer=setInterval(()=>{
        if(document.hidden)return;
        const field=controls[fieldIndex%controls.length];fieldIndex++;
        if(field.tagName==='SELECT')field.selectedIndex=(field.selectedIndex+1)%field.options.length;
        else {
          const min=Number(field.min),max=Number(field.max),val=Number(field.value);
          field.value=val>=max?min:Math.min(max,val+Math.max(Number(field.step)||1,(max-min)/4));
        }
        field.dispatchEvent(new Event('input',{bubbles:true}));
      },3500);
    }
    const manual=e=>{if(e.isTrusted)stop();};
    element.addEventListener('input',manual);
    element.addEventListener('click',manual);
    const preference=e=>{if(e.matches)stop();};
    reduced.addEventListener('change',preference);
    dialog.addEventListener('close',()=>{element.removeEventListener('input',manual);element.removeEventListener('click',manual);reduced.removeEventListener('change',preference);},{once:true});
    play.onclick=()=>automatic?stop():start();
    if(!reduced.matches)start();else refresh();
  }
  frame.labHost={
    key,element,notes:note,
    build:models.buildQuantum||models.buildInlineTopic,read:models.readQuantum||models.readInlineTopic,
    playing:()=>automatic||element.querySelector('.play')?.textContent==='멈춤',
    close:()=>dialog.close(),hideControls
  };
  frame.src=new URL('./inline-stage.html',import.meta.url).href;
  dialog.addEventListener('close',()=>{
    stop();
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    spacer.replaceWith(element);dialog.remove();
    document.documentElement.classList.remove('inline-world-open');
    scrollTo({top:wasAt,behavior:'instant'});trigger.focus({preventScroll:true});
  },{once:true});
  dialog.addEventListener('cancel',e=>{
    if(dialog.classList.contains('stage-only')){e.preventDefault();frame.contentWindow?.dispatchEvent(new Event('inline-narrow'));}
  });
  document.documentElement.classList.add('inline-world-open');
  dialog.showModal();
}
desktop.addEventListener('change',install);
install();

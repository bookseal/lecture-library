import { models } from './models.js';

const byId = id => document.getElementById(id);
const model = models[document.body.dataset.station];
const diagram = byId('diagram');
const condition = byId('condition');
const play = byId('play');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const frameDuration = 4600;
let running = !reduced.matches;
let elapsed = 0;
let previousTime = 0;
let request = 0;
let index = 0;
let visible = true;
let lastProgress = -1;
let previousIndex = -1;

byId('condition-label').textContent = model.label;
byId('assumption').textContent = model.assumption;
model.options.forEach((name,i) => condition.add(new Option(name,String(i))));

function svg(scene,label) {
  return `<svg viewBox="0 0 640 300" role="img" aria-label="${label}">${scene}</svg>`;
}

function render() {
  // Keep the last two thirds of each scene still so the reader can inspect the numbers.
  const progress = Math.floor(Math.min(1,elapsed/1650)*36)/36;
  if (lastProgress!==progress || previousIndex!==index) {
    const [drawing,finding,explanation,world] = model.scene(index,progress);
    document.body.worldModelState = {...world,index,progress};
    diagram.innerHTML = svg(drawing,model.options[index]+' · '+finding);
    if (previousIndex!==index) {
      condition.value=String(index);
      byId('finding').textContent=finding;
      byId('explanation').textContent=explanation;
    }
    previousIndex=index;
    lastProgress=progress;
  }
  document.body.worldModelState.playing = running;
  play.textContent=running?'일시정지':'자동 재생';
  play.setAttribute('aria-label', running?'자동 진행 일시정지':'자동 진행 재생');
}

function frame(time) {
  request=0;
  if (previousTime) elapsed+=Math.min(time-previousTime,150);
  previousTime=time;
  if (elapsed>=frameDuration) {
    elapsed=0;
    index=(index+1)%model.options.length;
  }
  render();
  schedule();
}

function schedule() {
  if (request) cancelAnimationFrame(request);
  request=0;
  if (running && visible && !document.hidden) request=requestAnimationFrame(frame);
  else previousTime=0;
}

function manualSelect(selection) {
  running=false;
  index=selection;
  elapsed=1650;
  render();
  schedule();
}

condition.addEventListener('change',()=>manualSelect(Number(condition.value)));
play.addEventListener('click',()=>{
  running=!running;
  render();
  schedule();
});
byId('reset').addEventListener('click',()=>{
  index=0;
  running=!reduced.matches;
  elapsed=running?0:1650;
  previousTime=0;
  render();
  schedule();
});

const compare = document.createElement('button');
compare.type='button';
compare.textContent='비교용으로 보관';
const snapshot=document.createElement('section');
snapshot.className='saved';
snapshot.setAttribute('aria-label','보관한 비교 기준');
snapshot.hidden=true;
byId('reset').after(compare);
document.querySelector('.reading').after(snapshot);
compare.addEventListener('click',()=>{
  const [drawing,finding,explanation]=model.scene(index,1);
  snapshot.hidden=false;
  snapshot.replaceChildren();
  const title=document.createElement('h2');
  title.textContent='보관한 조건 · '+model.options[index];
  const chart=document.createElement('div');
  chart.innerHTML=svg(drawing,finding);
  const caption=document.createElement('p');
  caption.textContent=finding+' '+explanation;
  const close=document.createElement('button');
  close.textContent='비교 닫기';
  close.onclick=()=>{snapshot.hidden=true;compare.focus();};
  snapshot.append(title,chart,caption,close);
});

document.addEventListener('visibilitychange',schedule);
window.observeLabView(diagram,value=>{visible=value;schedule()});
reduced.addEventListener('change',()=>{
  if (reduced.matches) manualSelect(index);
});
if (!running) elapsed=1650;
render();
schedule();

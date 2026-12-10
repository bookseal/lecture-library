import {startTour} from '../../../assets/labs/optics-tour.js';
import {profile,makeSampler} from './model.js';
import {mountFallback} from './fallback.js';
const $=id=>document.getElementById(id),clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let canvas=$('world'), renderer, playing=!reduced.matches, dirty=true, changeView=null, cameraName='bench';
const state={quality:"high",pixelRatio:1,target:[0,.55,0],azimuth:-.66,elevation:.39,distance:14,time:0,hits:[],wavelength:540,separation:.30,mode:'both',wave:!reduced.matches};
const modes={both:'두 틈 열기',which:'경로 정보 남기기',left:'왼쪽 틈만',right:'오른쪽 틈만'};
const notes={both:'어느 틈을 지났는지 구별할 수 없어 두 경로의 확률진폭이 겹칩니다.',which:'두 경로에 완전히 구별되는 표지를 남깁니다. 경로 표지를 따로 읽지 않아도 검출판의 간섭 줄무늬가 사라집니다.',left:'오른쪽 틈을 닫았습니다. 한 틈이 만드는 넓은 회절 분포를 살펴보세요.',right:'왼쪽 틈을 닫았습니다. 대칭인 장치에서는 한 틈씩 열었을 때의 먼 거리 분포가 같습니다.'};
let sample=makeSampler(state.wavelength,state.separation,state.mode),snapshot=null;
function cameraPose(name){
  const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
  const adaptive=(base,minAspect)=>base*Math.max(1,minAspect/aspect);
  const presets={bench:[-.66,.39,adaptive(12,1.5),[0,.40,0]],source:[.86,.24,adaptive(3.3,1.1),[-4.24,.89,0]],slit:[-.99,.26,adaptive(3.25,1.1),[0,1,0]],screen:[-Math.PI/2,.025,3.35,[4,1,0]]};
  return presets[name];
}
function view(name,instant=false){
  cameraName=name;
  document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===name)));
  const [az,el,dist,target]=cameraPose(name);
  if(instant||reduced.matches){Object.assign(state,{azimuth:az,elevation:el,distance:dist,target:[...target]});changeView=null}
  else{const shortest=Math.atan2(Math.sin(az-state.azimuth),Math.cos(az-state.azimuth));changeView={start:performance.now(),from:[state.azimuth,state.elevation,state.distance,...state.target],to:[state.azimuth+shortest,el,dist,...target]}}
  dirty=true;
}
function manual(){cameraName=null;changeView=null;document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed','false'));dirty=true}
function zoom(factor){manual();state.distance=clamp(state.distance*factor,1.8,48)}
function orbit(dx,dy){manual();state.azimuth+=dx;state.elevation=clamp(state.elevation+dy,-.08,1.48)}
function travel(side,forward,height=0){
 manual();const az=state.azimuth;
 state.target=[clamp(state.target[0]+side*Math.cos(az)-forward*Math.sin(az),-6,6),clamp(state.target[1]+height,-.2,3.5),clamp(state.target[2]-side*Math.sin(az)-forward*Math.cos(az),-3.9,3.9)]
}
const pins=[...document.querySelectorAll('[data-apparatus]')],anchors={source:[-4.4,1.47,0],slit:[0,1.75,0],screen:[4,2.12,0]};
function locateApparatus(){
 const w=canvas.clientWidth,h=canvas.clientHeight,az=state.azimuth,el=state.elevation,sa=Math.sin(az),ca=Math.cos(az),se=Math.sin(el),ce=Math.cos(el);
 const focal=canvas.dataset.renderer==='webgl'?h/(2*Math.tan(19*Math.PI/180)):Math.min(h*1.3,w*1.12);
 for(const b of pins){
  const key=b.dataset.apparatus,[x,y,z]=anchors[key].map((v,i)=>v-state.target[i]),along=x*sa+z*ca,depth=state.distance-along*ce-y*se;
  const u=w*.5+(x*ca-z*sa)*focal/depth,v=h*.5-(y*ce-along*se)*focal/depth;
  b.hidden=depth<=0||u<40||u>w-40||v<82||v>h-62||(state.distance<6&&cameraName!==key);
  if(!b.hidden){b.style.left=u+'px';b.style.top=v+'px'}
 }
}
for(const b of pins)b.onclick=()=>view(b.dataset.apparatus);
let lastChart=0,chartDirty=true,lastFrame=0,carry=0;
function updateStatus(){
 $('count').textContent=state.hits.length.toLocaleString('ko-KR');
 $('run-state').textContent=playing?'광자 검출 중':'검출 정지';$('play').textContent=playing?'일시정지':'연속 검출 시작';
 $('mode-note').textContent=notes[state.mode];$('w-value').textContent=state.wavelength+' nm';$('d-value').textContent=state.separation.toFixed(2)+' mm';
 const spacing=(state.wavelength*1e-9*1.5/(state.separation*.001)*1000).toFixed(2);
 $('spacing').textContent=state.mode==='both'?'밝은 줄 사이의 예상 간격 ≈ '+spacing+' mm':'현재 조건에서는 이중슬릿 간섭 줄무늬가 나타나지 않습니다.';
 $('wave').checked=state.wave;
}
function measure(n){
  const available=10000-state.hits.length;
  for(let i=0;i<Math.min(n,available);i++)state.hits.push(sample());
  if(state.hits.length===10000){playing=false;$('announce').textContent='10,000개 검출 완료. 기록을 지우면 다시 시작합니다.'}
  chartDirty=dirty=true;updateStatus()
}
function reset(message){state.hits=[];carry=0;sample=makeSampler(state.wavelength,state.separation,state.mode);chartDirty=dirty=true;$('announce').textContent=message;updateStatus()}
function condition(){reset('새 조건으로 기록합니다.')}
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{if(state.mode===b.dataset.mode)return;state.mode=b.dataset.mode;for(const el of document.querySelectorAll('[data-mode]'))el.setAttribute('aria-pressed',String(el===b));condition()};
for(const [id,key] of [['wavelength','wavelength'],['separation','separation']])$(id).oninput=()=>{state[key]=Number($(id).value);condition()};
for(const button of document.querySelectorAll('[data-quality]')){
 button.onclick=()=>{
  state.quality=button.dataset.quality;
  for(const item of document.querySelectorAll('[data-quality]'))item.setAttribute('aria-pressed',String(item===button));
  dirty=true;
 };
}
$('wave').onchange=()=>{state.wave=$('wave').checked;dirty=true};
$('play').onclick=()=>{if(!playing&&state.hits.length===10000)reset('새 기록을 시작합니다.');playing=!playing;carry=0;dirty=true;updateStatus()};
$('single').onclick=()=>{playing=false;measure(1)};
$('batch').onclick=()=>measure(500);$('clear').onclick=()=>{playing=false;reset('검출 기록을 지웠습니다.')};
$('pin').onclick=()=>{snapshot={...state,hits:state.hits.slice()};$('reference').hidden=false;$('reference-label').textContent=modes[state.mode]+' · '+state.wavelength+' nm · '+state.separation.toFixed(2)+' mm · '+state.hits.length+'개';profile($('reference-chart'),snapshot.wavelength,snapshot.separation,snapshot.mode,snapshot.hits);$('pin').textContent='현재 분포로 바꾸기'};
$('unpin').onclick=()=>{snapshot=null;$('reference').hidden=true;$('pin').textContent='현재 분포 보관';$('pin').focus()};
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>view(b.dataset.view);
$('near').onclick=()=>zoom(.83);$('far').onclick=()=>zoom(1.2);
let fullFallback=false;
function focusMode(){const on=document.body.classList.toggle('focus-mode');if(!on&&fullFallback){fullFallback=false;$('full').textContent='전체화면'}$('focus').setAttribute('aria-pressed',String(on));$('focus').textContent=on?'조작판 열기':'무대만 보기';dirty=true}
$('focus').onclick=focusMode;
function fullscreenFallback(){if(!document.body.classList.contains('focus-mode'))focusMode();fullFallback=true;$('full').textContent='전체화면 종료'}
$('full').onclick=async()=>{try{if(fullFallback){focusMode();return}if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else fullscreenFallback()}catch{fullscreenFallback()}};
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'전체화면 종료':'전체화면';dirty=true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('focus-mode'))focusMode()});
function bindCanvas(){
 const points=new Map();let lastPinch=0;
 canvas.addEventListener('pointerdown',e=>{points.set(e.pointerId,[e.clientX,e.clientY]);canvas.setPointerCapture(e.pointerId);lastPinch=0});
 canvas.addEventListener('pointermove',e=>{const p=points.get(e.pointerId);if(!p)return;points.set(e.pointerId,[e.clientX,e.clientY]);
 if(points.size===2){const [a,b]=[...points.values()],dist=Math.hypot(a[0]-b[0],a[1]-b[1]);if(lastPinch&&dist>1)zoom(lastPinch/dist);lastPinch=dist}
 else if(e.shiftKey)travel((p[0]-e.clientX)*state.distance*.001,(e.clientY-p[1])*state.distance*.001);else orbit((p[0]-e.clientX)*.008,(e.clientY-p[1])*.007)});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{points.delete(e.pointerId);lastPinch=0});
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-120,120)*.002))},{passive:false});
 canvas.addEventListener('keydown',e=>{const keys={w:()=>travel(0,.22),s:()=>travel(0,-.22),a:()=>travel(-.22,0),d:()=>travel(.22,0),q:()=>travel(0,0,-.15),e:()=>travel(0,0,.15),ArrowLeft:()=>orbit(-.12,0),ArrowRight:()=>orbit(.12,0),ArrowUp:()=>orbit(0,.09),ArrowDown:()=>orbit(0,-.09),'+':()=>zoom(.83),'=':()=>zoom(.83),'-':()=>zoom(1.2)};if(keys[e.key]){e.preventDefault();keys[e.key]()}});
}
function resize(){if(cameraName)view(cameraName,true);dirty=chartDirty=true}
function useFallback(){
 const next=canvas.cloneNode(false);canvas.replaceWith(next);canvas=next;renderer=mountFallback(canvas);canvas.dataset.renderer='canvas';bindCanvas();resize()
}
try{const {mountStage}=await import('./webgl.js');renderer=mountStage(canvas);canvas.dataset.renderer='webgl';bindCanvas();
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();useFallback()},{once:true})}
catch{useFallback()}
new ResizeObserver(resize).observe(document.querySelector('.viewport'));
reduced.addEventListener('change',()=>{if(reduced.matches){playing=false;state.wave=false;changeView=null;updateStatus();dirty=true}});
let frame=0, stageVisible=true, tourRunning=false, tourTarget=0;
function loop(now){
 frame=0;if(document.hidden)return;
 const dt=lastFrame?Math.min((now-lastFrame)/1000,.08):0;
 if(dt<1/32&&lastFrame){frame=requestAnimationFrame(loop);return}lastFrame=now;
 if(changeView){const t=clamp((now-changeView.start)/700,0,1),ease=t*t*(3-2*t),v=changeView.from.map((x,i)=>x+(changeView.to[i]-x)*ease);[state.azimuth,state.elevation,state.distance]=v;state.target=v.slice(3);if(t>=1)changeView=null;dirty=true}
 if(tourRunning && stageVisible && state.wave && cameraName!=='screen'){state.time+=dt;dirty=true}
 if(tourRunning && state.hits.length < tourTarget){
  measure(Math.min(tourTarget-state.hits.length, Math.ceil(dt*320)));
  $('run-state').textContent='자동 시연 중';
 }
 if(playing && stageVisible){state.time+=dt;carry+=dt*55;const n=Math.floor(carry);carry-=n;if(n)measure(n);if(state.wave)dirty=true}
 if(dirty){
  const nativeRatio=window.devicePixelRatio||1;
  const ratio=state.quality==='high'?clamp(nativeRatio,2,3):Math.min(nativeRatio,1.25);
  const pixels=Math.max(1,canvas.clientWidth*canvas.clientHeight);
  state.pixelRatio=Math.min(ratio,Math.sqrt(12000000/pixels));
  renderer.draw(state);locateApparatus();dirty=false}
 if(chartDirty&&(now-lastChart>220||!playing)){profile($('profile'),state.wavelength,state.separation,state.mode,state.hits);chartDirty=false;lastChart=now}
 frame=requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange',()=>{lastFrame=0;if(document.hidden)cancelAnimationFrame(frame);else{dirty=true;frame=requestAnimationFrame(loop)}});
view('bench',true);updateStatus();frame=requestAnimationFrame(loop);

startTour({
  stage: document.querySelector('.viewport'),
  steps: [
    {mode:'both', count:1, separation:.30, caption:'두 틈에서 나온 파면이 겹쳐 퍼지는 모습을 봅니다. 물결선은 위상 모형입니다. 광자 한 개는 오른쪽 검출판에 점 하나를 남깁니다.'},
    {mode:'both', count:800, accumulate:true, separation:.30, caption:'같은 조건에서 검출점을 800개까지 모읍니다. 점이 몰린 밝은 띠와 그 사이의 어두운 자리를 보세요.'},
    {mode:'which', count:800, separation:.30, caption:'두 틈을 그대로 열고 경로를 구별하는 표지를 남겼습니다. 같은 800개의 점이 넓게 모이고 간섭 줄무늬가 사라집니다.'},
    {mode:'both', count:800, separation:.30, caption:'경로 표지를 없애자 줄무늬가 다시 보입니다. 이 조건에서 밝은 줄 사이의 예상 간격은 2.70 mm입니다.'},
    {mode:'both', count:800, separation:.50, caption:'파장은 540 nm로 두고 두 틈을 더 벌렸습니다. 밝은 줄의 간격은 2.70 mm에서 1.62 mm로 좁아집니다.'}
  ],
  show(step, animate) {
    playing = false;
    state.mode = step.mode;
    state.separation = step.separation;
    state.wavelength = 540;
    $('separation').value = step.separation;
    $('wavelength').value = state.wavelength;
    for (const button of document.querySelectorAll('[data-mode]')) {
      button.setAttribute('aria-pressed', String(button.dataset.mode === step.mode));
    }
    reset('');
    tourTarget = step.count;
    measure(animate && step.count>1 ? 1 : step.count);
    view(step.count===1?'bench':'screen', true);
  },
  motion(active, animate, visible) {
    stageVisible = visible;
    tourRunning = animate;
    if(active&&animate&&tourTarget===1&&!state.wave){state.wave=true;$('wave').checked=true;dirty=true}
    if (active) $('run-state').textContent = animate ? '자동 시연 중' : '시연 정지';
    else updateStatus();
  }
});

import * as THREE from '../life-atlas/three.js';
import {buildBench,toolkit} from './bench.js';

export async function openWorld(key,desktop,inline) {
  const language=['pre','fine','series'].includes(key)||/^ep(12|14)-/.test(key);
  const data=inline?null:language?await import('./llm.js'):await import('./topics.js');
  const notes=inline?{[key]:inline.notes}:language?data.worldNotes:data.topicNotes;
  if(!notes[key])return;
  const build=inline?inline.build:language?data.buildLLM:data.buildTopic;
  const read=inline?()=>inline.read(key,inline.element):language?data.readLLM:data.readTopic;
  const playing=inline?inline.playing:language?data.isLLMPlaying:data.isTopicPlaying;
  const scene=new THREE.Scene(),group=new THREE.Group();
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFShadowMap;
  const room=/ep[34678]-lab/.test(key)?'wooden_lounge':/^ep(9|10|11)-|^ep1-/.test(key)?'university_workshop':language&&key!=='ep12-tokenizer'?'reading_room':'artist_workshop';
  buildBench(scene,room);scene.add(group);
  const update=build(toolkit(group),key);
  const camera=new THREE.PerspectiveCamera(38,1,.1,80);
  const stage=document.createElement('div');
  stage.id='world-stage';stage.setAttribute('role','region');stage.setAttribute('aria-label',notes[key][0]+' 3D 실습');
  stage.innerHTML='<div class="world-bar"><button type="button" data-view="diagram">도해만 보기</button><div class="world-tools"><button type="button" data-view="theater" aria-pressed="false">무대 넓히기</button><button type="button" data-view="full">전체화면</button></div></div><div class="world-foot"><div class="world-caption"><strong></strong><p></p></div><div class="world-tools" role="group" aria-label="카메라 조작"><button type="button" data-view="out" aria-label="축소">−</button><button type="button" data-view="in" aria-label="확대">＋</button><button type="button" data-view="home">시점 복원</button></div></div>';
  stage.querySelector('strong').textContent=notes[key][0];
  stage.querySelector('p').textContent=notes[key][1];
  const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label',notes[key][0]+'. 드래그 또는 방향키로 회전, 스크롤 또는 더하기·빼기로 확대와 축소.');
  canvas.title='드래그로 회전 · 스크롤로 확대';
  stage.prepend(canvas);
  const launcher=document.createElement('button');launcher.type='button';launcher.id='world-launch';launcher.textContent='3D 실습으로 보기';
  document.body.prepend(launcher,stage);
  const button=name=>stage.querySelector('[data-view="'+name+'"]');
  let dirty=true,signature='',active=false,wide=false,requested=true,simTime=0,last=0,frame=0,yaw,pitch,zoom,lost=false;
  const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
  function position() {
    const dist=(inline?Math.max(8.5,12.5/camera.aspect):Math.max(7.6,10.9/camera.aspect))*zoom;
    const cy=.78;
    camera.position.set(dist*Math.sin(yaw)*Math.cos(pitch),cy+dist*Math.sin(pitch),dist*Math.cos(yaw)*Math.cos(pitch));
    camera.lookAt(0,cy,0);dirty=true;
  }
  function home(){yaw=.15;pitch=.39;zoom=1;position();}
  home();
  function resize() {
    if(!active || lost)return;
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2700000/(w*h))));
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();position();
  }
  let previousBackground;
  function render(now) {
    frame=0;
    if(!active||document.hidden||lost)return;
    if(!last || now-last>=32) {
      const moving=playing(key);
      if(moving&&last)simTime+=Math.min(now-last,200)/1000;
      last=now;
      const state=read(key);
      const nextSignature=moving?'':JSON.stringify(state);
      if(moving||dirty||signature!==nextSignature||scene.background!==previousBackground){
        if(state)update(state,simTime);
        renderer.render(scene,camera);
        signature=nextSignature;previousBackground=scene.background;dirty=false;
      }
      stage.dataset.ready='true';
    }
    frame=requestAnimationFrame(render);
  }
  function schedule(){cancelAnimationFrame(frame);last=0;if(active&&!document.hidden&&!lost)frame=requestAnimationFrame(render);}
  function theater(on) {
    wide=on;if(inline)inline.hideControls(on);
    document.body.classList.toggle('world-theater',on);
    button('theater').textContent=on?'실습 조작 보기':'무대 넓히기';button('theater').setAttribute('aria-pressed',String(on));
    // Keep the native observation stage intersecting the viewport during automatic playback.
    for(const el of document.body.children)if(el!==stage && !['SCRIPT','STYLE','LINK'].includes(el.tagName))el.inert=on;
    resize();
  }
  function layout() {
    active=requested&&desktop.matches&&!lost;
    if(!active)theater(false);
    stage.hidden=!active;launcher.hidden=!desktop.matches||active||lost;
    document.body.classList.toggle('world-layout',active);
    document.dispatchEvent(new Event('labviewchange'));
    resize();schedule();
  }
  launcher.onclick=()=>{requested=true;layout();canvas.focus({preventScroll:true});};
  button('diagram').onclick=async()=>{
    if(inline){inline.close();return;}
    requested=false;layout();
    if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{});
    launcher.focus();
  };
  button('theater').onclick=()=>theater(!wide);
  const fullDocument=inline?inline.element.ownerDocument:document;
  let full=false,native=false;
  function setFull(on){
    full=on;button('full').textContent=on?'전체화면 닫기':'전체화면';
    button('full').setAttribute('aria-pressed',String(on));theater(on);
  }
  button('full').onclick=async()=>{
    if(full){
      setFull(false);
      if(fullDocument.fullscreenElement)await fullDocument.exitFullscreen().catch(()=>{});
    }else{
      setFull(true);
      try { await fullDocument.documentElement.requestFullscreen(); } catch {/* The viewport stage stays expanded. */}
    }
  };
  function fullscreenChanged(){
    if(native&&!fullDocument.fullscreenElement)setFull(false);
    native=Boolean(fullDocument.fullscreenElement);
  }
  fullDocument.addEventListener('fullscreenchange',fullscreenChanged);
  if(inline){
    button('diagram').textContent='본문으로';
    window.addEventListener('inline-narrow',()=>setFull(false));
    window.addEventListener('pagehide',()=>{
      fullDocument.removeEventListener('fullscreenchange',fullscreenChanged);
      cancelAnimationFrame(frame);renderer.dispose();renderer.forceContextLoss();
    },{once:true});
  }
  function scale(n){zoom=clamp(zoom*n,.47,1.75);position();}
  function turn(dx,dy){yaw=clamp(yaw+dx,-1.48,1.48);pitch=clamp(pitch+dy,.13,1.28);position();}
  let drag=null;
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{
    if(!drag)return;turn((drag[0]-e.clientX)*.006,(e.clientY-drag[1])*.005);drag=[e.clientX,e.clientY];
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  canvas.addEventListener('wheel',e=>{e.preventDefault();scale(Math.exp(clamp(e.deltaY,-100,100)*.0018));},{passive:false});
  canvas.onkeydown=e=>{
    const actions={ArrowLeft:()=>turn(-.1,0),ArrowRight:()=>turn(.1,0),ArrowUp:()=>turn(0,.1),ArrowDown:()=>turn(0,-.1),'+':()=>scale(.86),'=':()=>scale(.86),'-':()=>scale(1.16),Home:home};
    if(actions[e.key]){e.preventDefault();actions[e.key]();}
  };
  button('home').onclick=home;button('in').onclick=()=>scale(.86);button('out').onclick=()=>scale(1.16);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&wide){setFull(false);button('theater').focus();}});
  document.addEventListener('visibilitychange',schedule);
  desktop.addEventListener('change',layout);
  new ResizeObserver(resize).observe(stage);
  canvas.addEventListener('webglcontextlost',()=>{lost=true;layout();});
  layout();
}

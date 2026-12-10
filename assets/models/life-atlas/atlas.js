import {createView} from './scene.js';
const $=id=>document.getElementById(id);
const birth=(document.body.dataset.lesson || new URLSearchParams(location.search).get('lesson'))!=='muscle';
const stages=birth?[
 ['수정란','ZYGOTE','하나의 세포','처음에는 무엇을 기준으로 볼까?','연한 살구색 덩어리 전체가 하나의 세포입니다. 바깥의 옅은 청록색 테두리인 투명대를 기억해 두세요. 다음 단계에서도 이 경계를 같은 크기로 그립니다.'],
 ['2세포','TWO-CELL EMBRYO','두 개의 할구','둘이 되면 전체도 두 배가 될까?','가운데에 갈라진 경계가 생겼습니다. 회전해 보면 두 덩어리 모두 같은 투명대 안에 있습니다. 난할로 생긴 세포 하나하나를 할구라고 합니다.'],
 ['4세포','FOUR-CELL EMBRYO','네 개의 할구','뒤에 가려진 할구는 어디에 있을까?','화면을 돌려 앞쪽과 뒤쪽의 세포 경계를 따라가 보세요. 같은 투명대 안에 네 개가 자리하면서 각 할구는 앞 단계보다 작아졌습니다.'],
 ['8세포','EIGHT-CELL EMBRYO','여덟 개의 할구','바깥 경계와 안쪽 경계 중 무엇이 달라졌을까?','수정란으로 돌아가 비교하세요. 투명대의 지름은 그대로인데 안쪽 경계가 늘었습니다. 이 배열은 여덟 개를 세기 쉽게 단순화했습니다.'],
 ['배반포','BLASTOCYST','배반포의 단면','속이 빈 곳과 한쪽에 모인 세포를 찾을 수 있을까?','8세포기 뒤에는 세포들이 조밀하게 뭉친 상실배 단계를 거칩니다. 이후 액체가 찬 배반포강이 생깁니다. 앞쪽 세포층을 열어 한쪽 벽에 붙은 금빛 속세포덩이를 찾아보세요.']
]:[
 ['종아리','GASTROCNEMIUS','종아리의 장딴지근','발뒤꿈치를 들 때 어디가 짧아질까?','장딴지근의 두 갈래 근육이 아래쪽 힘줄로 이어집니다. 수축을 눌러 근육이 짧아지는 모습을 관찰한 뒤, 다음 단계에서 근육 속 다발을 확대하세요.'],
 ['근육 다발','MUSCLE FASCICLE','근육 속의 한 다발','다발의 잘린 끝에는 무엇이 보일까?','끝이 드러난 쪽으로 돌려 보세요. 가느다란 원기둥 하나가 근육 섬유 하나입니다. 여러 섬유를 결합 조직이 감싸 한 다발을 이룹니다.'],
 ['근육 세포','SKELETAL MUSCLE FIBER','근육 섬유 한 개','세포 한 개가 어떻게 짧아질까?','근육 섬유는 기다란 세포 하나입니다. 안쪽 근원섬유를 따라 수축 단위가 반복됩니다. 수축하면 단위 안에서 필라멘트가 서로 미끄러져 줄무늬 사이가 좁아집니다. 금빛 구조는 미토콘드리아입니다.'],
 ['미토콘드리아','MITOCHONDRION','미토콘드리아의 속막','안쪽 막은 왜 여러 번 접혀 있을까?','잘라 낸 창으로 보이는 주름은 속막이 접힌 크리스타입니다. 접히면 같은 부피 안에 더 넓은 막을 담을 수 있습니다. 이 막에서 ATP 합성효소가 ATP를 만듭니다.']
];
let stage=0,cut=65,stock=4,raf=0,inPulse=false,view;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
document.body.classList.toggle('muscle',!birth);
$('book').href=document.body.dataset.returnHref;
$('eyebrow').textContent=birth?'발생학  /  EMBRYOLOGY':'근육 생리학  /  MUSCLE PHYSIOLOGY';
$('title').textContent=document.title=birth?'한 세포가 나뉘는 동안':'종아리 근육 속으로';
$('intro').textContent=birth?'수정란을 같은 배율로 돌려 보며 세포 수와 크기를 비교하세요. 마지막에는 배반포의 안쪽을 열어 봅니다.':'발뒤꿈치를 들 때 쓰는 근육에서 출발해, 그 안의 세포가 ATP를 다시 만드는 곳까지 확대해 보세요.';
$('pathTitle').textContent=birth?'발생 단계':'확대 경로 · 앞선 구조를 누르면 돌아갑니다';
$('foundationTitle').textContent=birth?'난할은 큰 세포 하나를 나누는 과정입니다.':'근육 섬유 하나가 곧 세포 하나입니다.';
$('foundation').textContent=birth?'수정란이 처음 몇 차례 나뉠 때는 전체 크기가 거의 늘지 않습니다. 나뉜 세포들은 작아지고, 계속 분열하면서 서로 밀착합니다. 배반포에서는 바깥 세포층과 속세포덩이가 구별됩니다. 바깥층은 태반의 태아 쪽 조직 형성에 기여하고, 속세포덩이에서 배아의 몸이 생겨납니다. 단계별 모양과 색은 관찰을 위한 모형입니다.':'근육 안에는 다발이, 다발 안에는 여러 근육 섬유가 있습니다. 근육 세포는 ATP를 사용해 수축하고 이완합니다. 미토콘드리아의 산화적 인산화와 세포질의 해당과정, 크레아틴인산 등을 통해 ATP가 다시 공급됩니다. 실제로 사용과 재합성은 함께 일어납니다. 확대 단계마다 배율이 다릅니다.';
$('source').href='https://openstax.org/books/anatomy-and-physiology-2e/pages/'+(birth?'28-2-embryonic-development':'10-3-muscle-fiber-contraction-and-relaxation');
$('quiz').textContent=birth?'2세포기에서 8세포기가 되면 무엇이 달라질까요?':'근육 다발을 풀어 근육 섬유 하나를 꺼내면 무엇일까요?';
const answers=birth?[['투명대의 지름이 네 배가 된다','투명대의 경계는 거의 같은 크기입니다. 2세포기와 8세포기를 번갈아 보세요.'],['각 할구의 크기가 작아진다','맞습니다. 비슷한 전체 공간을 더 많은 세포가 나누어 차지합니다.']]:[['기다란 근육 세포 하나','맞습니다. 근육 섬유 자체가 세포이며, 그 안에 근원섬유와 미토콘드리아가 있습니다.'],['미토콘드리아 하나','미토콘드리아는 근육 섬유 안에 여럿 있는 세포 소기관입니다. 한 단계 더 들어가 보세요.']];
answers.forEach(([label,feedback])=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>{for(const x of $('answers').children)x.setAttribute('aria-pressed',String(x===b));$('feedback').textContent=feedback};$('answers').append(b)});
function fallback(){const canvas=document.createElement('canvas');$('diagram').replaceChildren(canvas);view=createView(canvas,birth,true);$('model').hidden=true;$('mode').textContent='입체 표본 · 소프트웨어 렌더링';$('hint').textContent='드래그로 방향 변경 · 스크롤 확대';view.set(stage,cut);view.reset()}
try{view=createView($('model'),birth)}catch{fallback()}
$('model').addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
const tour = birth ? [
 [0,'옅은 청록색 투명대 안에서 수정란 가운데가 잘록해집니다. 하나의 세포가 둘로 갈라지는 첫 분열을 빠르게 돌려 봅니다.'],
 [1,'바깥 테두리는 그대로인데 가운데 경계가 생겼습니다. 이제 같은 공간에 세포가 둘입니다.'],
 [2,'뒤편까지 네 세포가 들어 있습니다. 세포 수가 늘면서 세포 하나의 몫은 작아집니다.'],
 [3,'안쪽 경계가 더 늘었습니다. 여덟 세포를 둘러싼 바깥 크기를 첫 장면과 비교해 보세요.'],
 [4,'더 분열해 상실배를 거친 뒤의 배반포입니다. 먼저 바깥을 감싸는 세포층을 봅니다.', 'closed'],
 [4,'앞쪽을 열었습니다. 안에는 빈 공간처럼 보이는 액체 찬 방과 한쪽 벽의 금빛 속세포덩이가 있습니다.', 'open']
] : [
 [0,'살구색 섬유 줄을 따라 아래쪽 힘줄을 보세요. 두 근육 덩이가 짧고 굵어지면 힘줄이 올라가고, 이완하면 내려옵니다.'],
 [1,'잘린 면에 보이는 작은 원 하나가 근육 섬유 하나입니다. 지금은 그 여러 개가 든 다발을 봅니다.'],
 [2,'섬유 한 가닥은 기다란 세포입니다. 줄무늬 간격이 좁아지는 모습을 보세요. 수축에 ATP가 쓰입니다.', 'contract'],
 [3,'같은 세포 안의 미토콘드리아입니다. 속막의 주름을 따라 ATP를 만드는 장치가 자리합니다.'],
 [3,'금빛 ADP와 청록색 무기 인산이 속막의 한 지점에서 만나 ATP가 만들어지는 과정을 단순화했습니다. 한 단위가 만들어지면 눈금이 찹니다.', 'fill']
];
let shot=0, guiding=false, manual=false, finished=false;
const duration=6500;
let elapsed=0, previousTime=null, motionFrame=null, previousPaint=-Infinity, supplied=false;
function present(index) {
 shot=index;elapsed=0;previousPaint=-Infinity;supplied=false;finished=false;
 const [specimen,caption,action]=tour[shot];
 if(action==='closed')cut=0;
 if(action==='open')cut=0;
 guiding=true;
 try {
  show(specimen);
  if(action==='contract')$('use').click();

  $('scene-caption').textContent=(shot+1)+' / '+tour.length+' · '+caption;
 } finally {guiding=false}
}
let wantsPlayback=!reduced.matches, visible=false;
window.readLabWorld = () => ({stage, cut, stock, inPulse, playing: wantsPlayback});
function syncPlayback(){
 const running=wantsPlayback&&visible&&!document.hidden;
 if(running&&motionFrame===null){previousTime=null;motionFrame=requestAnimationFrame(tick)}
 if(!running&&motionFrame!==null){cancelAnimationFrame(motionFrame);motionFrame=null;previousTime=null}
 for(const b of [$('play'),$('viewPlay')]){
   b.textContent=running?'Ⅱ 관찰 멈춤':manual||finished?'↻ 처음부터 관찰':'▶ 연속 관찰';
   b.setAttribute('aria-pressed',String(running));
 }
}
function tick(now){
 if(!wantsPlayback||!visible||document.hidden){motionFrame=null;return}
 if(previousTime!==null)elapsed+=Math.min(250,now-previousTime);
 previousTime=now;
 const phase=Math.min(1,elapsed/duration),action=tour[shot][2];
 if(now-previousPaint>=(view.software?115:30)||phase===1){
   previousPaint=now;
   view.animate(phase,action);
   if(action==='open'){
     cut=Math.round(78*phase*phase*(3-2*phase));$('cut').value=cut;
     $('cutValue').textContent=cut+'%';$('quickControl').querySelector('input').value=cut;
   }
   if(action==='fill'&&phase>=.58&&!supplied){
     supplied=true;guiding=true;try{$('fill').click()}finally{guiding=false}
   }
 }
 if(phase===1){
   if(shot===tour.length-1){finished=true;stop();return}
   present(shot+1);
 }
 motionFrame=requestAnimationFrame(tick);
}
function stop(){if(guiding)return;wantsPlayback=false;syncPlayback()}
function togglePlayback(){
 if(wantsPlayback&&visible&&!document.hidden)return stop();
 if(manual||finished){manual=false;if(!birth)stock=4;present(0)}
 wantsPlayback=true;
 if(!visible)$('viewer').scrollIntoView({block:'center',behavior:'instant'});
 syncPlayback();
}
function pauseOnInteraction(e){
 if(!guiding&&!e.target.closest?.('#play,#viewPlay,#full')&&e.target.closest?.('button,input,select,a,#viewport')){manual=true;stop()}
}
for(const type of ['pointerdown','click','keydown','focusin','input','change','wheel'])document.addEventListener(type,pauseOnInteraction,{capture:true,passive:true});
document.addEventListener('visibilitychange',syncPlayback);
reduced.addEventListener('change',e=>{if(e.matches)stop()});
window.observeLabView($('viewer'),value=>{visible=value;syncPlayback()},.12);
function quickControls(i){
 const wrap=$('quickControl');wrap.replaceChildren();$('quick').value=String(i);
 if(birth&&i===4){const label=document.createElement('label');label.textContent='단면 ';const slider=document.createElement('input');slider.type='range';slider.min=0;slider.max=100;slider.value=cut;slider.oninput=()=>{$('cut').value=slider.value;$('cut').dispatchEvent(new Event('input'))};label.append(slider);wrap.append(label)}
 if(!birth){for(const [text,id] of [['근육 수축','use'],['ATP 재합성','fill']]){const b=document.createElement('button');b.textContent=text;b.onclick=()=>$(id).click();wrap.append(b)}const o=document.createElement('output');o.id='quickStock';wrap.append(o)}
}
function show(i,reset=true){cancelAnimationFrame(raf);inPulse=false;stage=i;if(!guiding)shot=tour.findIndex(frame=>frame[0]===i);const [name,latin,specimen,q,obs]=stages[i];$('latin').textContent=latin;$('specimen').textContent=specimen;$('question').textContent=q;$('observation').textContent=obs;$('scene-caption').textContent=obs;$('legend').textContent=birth?(i===4?'청록 · 바깥 세포층　금빛 · 속세포덩이':'청록 테두리 · 투명대　살구색 · 세포'):(['분홍 · 근육　밝은 부분 · 힘줄','원기둥 하나 · 근육 섬유','가는 줄 · 근원섬유　금빛 · 미토콘드리아','바깥 윤곽 · 겉막　안쪽 주름 · 크리스타'][i]);
 [...$('steps').children].forEach((b,j)=>b.setAttribute('aria-current',String(j===i)));$('back').disabled=i===0;$('next').disabled=i===stages.length-1;$('control').replaceChildren();
 quickControls(i);syncPlayback();view.set(stage,cut);view.contract(0);if(reset)view.reset();
 if(guiding&&i>0&&!reduced.matches)$('viewport').animate([{opacity:.67},{opacity:1}],{duration:380,easing:'ease-out'});
 if(birth&&i===4){$('control').innerHTML='<label for="cut">앞쪽 세포층 열기 <output id="cutValue"></output></label><input id="cut" type="range" min="0" max="100"><small>0%는 닫힌 표면, 100%는 깊게 연 단면입니다.</small>';$('cut').value=cut;$('cutValue').textContent=cut+'%';$('cut').oninput=e=>{stop();cut=Number(e.target.value);$('cutValue').textContent=cut+'%';view.set(stage,cut)}}
 if(!birth){$('control').innerHTML='<strong>사용 가능한 ATP · 모형 단위</strong><meter id="meter" min="0" max="6"></meter><div><button id="use">근육 수축</button><button id="fill">ATP 재합성</button></div><small id="stock" role="status"></small>';function update(note){$('quickStock').textContent='ATP '+stock+' / 6';$('quickControl').children[0].disabled=!stock||inPulse;$('quickControl').children[1].disabled=stock===6;$('meter').value=stock;$('stock').textContent=stock+' / 6 · '+note;$('use').disabled=!stock||inPulse;$('fill').disabled=stock===6}update('한 번 누르면 한 단위씩 변합니다.');$('use').onclick=()=>{stop();stock--;if(guiding){update('근육 세포에서 ATP 한 단위를 사용했습니다.');return}inPulse=true;update('근육 세포에서 ATP를 사용했습니다.');const start=performance.now();function frame(t){let p=Math.min(1,(t-start)/1000);view.contract(stage===3?0:reduced.matches?(p<1?.7:0):Math.sin(Math.PI*p));if(p<1)raf=requestAnimationFrame(frame);else{inPulse=false;update('수축과 이완에 ATP가 쓰였습니다.')}}raf=requestAnimationFrame(frame)};$('fill').onclick=()=>{stop();stock++;update('ADP와 무기 인산으로 ATP를 다시 만들었습니다.')}}
}
$('quick').onchange=e=>{stop();show(Number(e.target.value))};
stages.forEach(([name],i)=>{$('quick').add(new Option(name,i));const b=document.createElement('button');b.textContent=name;b.onclick=()=>{stop();show(i)};$('steps').append(b)});
$('back').onclick=()=>{stop();show(stage-1)};$('next').onclick=()=>{stop();show(stage+1)};$('play').onclick=togglePlayback;$('viewPlay').onclick=togglePlayback;
const vp=$('viewport');let drag;
vp.onpointerdown=e=>{drag=[e.clientX,e.clientY];vp.setPointerCapture(e.pointerId)};vp.onpointermove=e=>{if(!drag)return;view.rotate((e.clientX-drag[0])*.012,(e.clientY-drag[1])*.012);drag=[e.clientX,e.clientY]};vp.onlostpointercapture=()=>drag=null;vp.onwheel=e=>{e.preventDefault();view.zoom(Math.sign(e.deltaY)*.28)};
const actions={ArrowLeft:()=>view.rotate(-.24,0),ArrowRight:()=>view.rotate(.24,0),ArrowUp:()=>view.rotate(0,-.2),ArrowDown:()=>view.rotate(0,.2),'+':()=>view.zoom(-.4),'-':()=>view.zoom(.4)};
vp.onkeydown=e=>{if(actions[e.key]){e.preventDefault();actions[e.key]()}};for(const [id,key] of [['left','ArrowLeft'],['right','ArrowRight'],['plus','+'],['minus','-']])$(id).onclick=actions[key];$('home').onclick=()=>view.reset();
function focusMode(on){$('viewer').classList.toggle('expanded',on);document.body.classList.toggle('expandedView',on);$('full').textContent=on?'전체 화면 닫기 ⛶':'전체 화면 ⛶';view.resize()}
$('full').onclick=async()=>{if($('viewer').classList.contains('expanded')){focusMode(false);if(document.fullscreenElement)await document.exitFullscreen();return}focusMode(true);try{await $('viewer').requestFullscreen?.()}catch{/* The fixed viewport remains available in embedded browsers. */}};
document.onfullscreenchange=()=>focusMode(document.fullscreenElement===$('viewer'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.fullscreenElement)focusMode(false)});
present(0);new ResizeObserver(()=>view.resize()).observe(vp);

const lessons = {
  buddhism: {
    book:'buddhism-and-suffering', chapter:5, title:'씨를 심고 밭을 다시 찾으면',
    intro:'같은 밭에 같은 씨앗을 심었습니다. 농부가 보탠 물과 이후의 날씨를 따로 바꾸면서, 싹을 보고 어디까지 짐작할 수 있는지 살펴보세요.',
    fields:[['농부가 한 일','물을 주지 않았다','심을 때 물을 주었다'],['그 뒤 관찰한 조건','비가 오지 않았다','며칠간 비가 내렸다','물이 빠지지 않고 고였다']],
    result(a,b){
      const sprout=b===1, wet=b===2;
      return {title:wet?'고인 물 아래에서 씨를 찾았습니다':sprout?'며칠 뒤 작은 싹이 보입니다':a?'다음 날, 흙 안쪽이 조금 젖어 있습니다':'다음 날, 겉흙이 말라 있습니다',
        note:(a?'심을 때 준 물은 농부가 보탠 조건입니다. ':'물을 주지 않은 것도 농부의 선택입니다. ')+['오늘 겉에서 싹을 볼 수 없다는 기록만으로 씨앗의 마지막 상태를 단정할 수 있을까요?','이 밭에는 비도 내렸습니다. 싹 하나를 보고 농부가 물을 줬는지 거꾸로 맞혀 보세요.','이 밭에서는 배수 상태도 살펴야 합니다. 농부의 노력만으로 이번 결과를 설명하면 어떤 조건을 놓칠까요?'][b],
        svg:rect(25,98,350,50,'#674f40')+(a||b?rect(27,101,346,21,'#413c36'):'')+ (wet?rect(25,87,350,13,'#6cbbca'):'')+ell(200,112,9,5,'#e5af72')+(sprout?'<path d="M200 109 Q196 89 202 72" fill="none" stroke="#a9d28a" stroke-width="4"/> '+ell(192,80,10,4,'#a9d28a')+ell(209,72,11,5,'#a9d28a'):'')+(b?[82,130,175,236,290,330].map(x=>line(x,34,x-5,47,'#7dbdd2')).join(''):'')+label(200,171,['비가 없는 밭','비가 온 밭','물이 고인 밭'][b])};
    }
  },
  vulnerability:{
    book:'power-of-vulnerability',chapter:2,title:'도움을 청한 뒤의 두 번째 말',
    intro:'처음 맡은 발표를 앞두고 믿는 동료에게 말을 겁니다. 내가 꺼낼 말과 동료에게 실제로 있는 시간을 각각 바꿔 보세요.',
    fields:[['내가 꺼낼 말','괜찮다고 한다','구체적으로 도움을 청한다'],['동료의 오늘 일정','잠깐 여유가 있다','다른 약속이 있다']],
    result(a,b){
      const first=a?'첫 문단만 들어 줄래?':'혼자 해도 괜찮아.', reply=!a?'그래, 알겠어.':b?'오늘은 약속이 있어.':'응, 지금 들어 볼게.';
      return {title:a?(b?'부탁은 전해졌고 오늘 시간은 맞지 않았습니다':'함께 읽어 볼 기회가 생겼습니다'):'동료는 내가 혼자 준비하려는 줄 압니다',note:a?'내가 정한 것은 도움의 범위와 부탁할 상대입니다. 같은 부탁을 두고 일정을 바꿔 보세요. 대답에서 알 수 있는 것은 오늘 함께할 수 있는지까지입니다.':'말하지 않은 부담은 동료가 듣지 못했습니다. 편한 만큼만 이야기할 수 있습니다. 첫 문단을 함께 읽어 달라고 하면 무엇이 새로 전달될까요?',svg:bubble(15,25,first,'#334d47',false)+bubble(143,104,reply,'#48414a',true)};
    }
  },
  leadership:{
    book:'inspire-action',chapter:1,title:'수리 모임의 첫 문장을 고른다면',
    intro:'고장 난 물건을 함께 고치는 모임의 초대장을 편집합니다. 첫 문장을 고르고 실제 운영 방식을 바꿔, 내세운 이유를 행동으로 뒷받침하는지 읽어 보세요.',
    fields:[['초대장의 첫 문장','무엇을 하는가','왜 이 일을 하는가'],['모임이 운영되는 방식','전문가가 대신 수리한다','주인이 직접 고치도록 곁에서 돕는다']],
    result(a,b){
      const why='누구나 자기 물건을 고칠 수 있어야 합니다.', how=b?'도구를 건네고 곁에서 돕습니다.':'전문가가 물건을 받아 수리합니다.',what='토요일 수리 모임을 엽니다.';
      const order=a?[0,1,2]:[2,1,0];return {title:order.map(i=>[why,how,what][i]).join(' '),note:(a?'먼저 듣는 것은 모임이 생긴 이유입니다. ':'먼저 듣는 것은 행사 안내입니다. ')+(b?'참가자가 직접 도구를 쥐는 장면에서 스스로 고친다는 목적을 확인할 수 있습니다.':'전문가가 대신 고치면 물건은 돌아옵니다. 주인이 고치는 법을 익혔는지는 초대장의 어느 구절로 확인할 수 있을까요?'),svg:order.map((i,j)=>rect(28,16+j*54,344,43,['#37594b','#554b3d','#364e61'][i])+label(200,43+j*54,['왜 · 스스로 고칠 기회','어떻게 · '+(b?'함께 연습':'대신 수리'),'무엇을 · 토요일 모임'][i])).join('')};
    }
  },
  dreams:{
    book:'dreams-as-experiments',chapter:6,title:'오늘 밤의 만화가 실험',
    intro:'내가 인물의 표정을 그리는 일을 즐기는지 궁금합니다. 오늘 쓸 수 있는 시간은 20분입니다. 아래 시간은 이 사례에서 정한 예상 소요 시간입니다.',
    fields:[['오늘 할 일','참고 그림 모으기 · 10분','표정이 바뀌는 두 컷 그리기 · 15분','8쪽 만화 그리기 · 120분'],['끝에 남길 기록','작업 시간만 적기 · 2분','즐거웠던 대목 표시하기 · 5분']],
    result(a,b){
      const t=[10,15,120][a], total=t+(b?5:2), pos=min=>36+Math.min(min,20)*16;
      return {title:total>20?'오늘 쓸 수 있는 시간보다 '+(total-20)+'분 더 걸립니다':'예상 '+total+'분 · 남는 시간 '+(20-total)+'분',
        note:['참고 그림은 모을 수 있습니다. 직접 표정을 그리는 순간에 내가 무엇을 느꼈는지 확인하려면 어떤 행동을 넣어야 할까요?',b?'두 컷을 마치고 손이 가장 오래 머문 표정을 짚어 볼 수 있습니다. 다음번에 다시 그려 보고 싶은 대목은 어디인가요?':'두 컷을 그려 실제 창작을 경험합니다. 소요 시간만 남으면 어떤 부분을 즐겼는지 다음번에 되짚기 어렵습니다.','8쪽을 그리는 일에는 실제 창작이 들어 있지만 오늘 한 차례 마치기 어렵습니다. 표정 변화를 남겨 두고 무엇을 덜어낼 수 있을까요?'][a],svg:label(200,35,'오늘 쓸 수 있는 20분')+rect(36,65,320,28,'#303d43')+rect(36,65,pos(t)-36,28,'#81bca9')+(t<20?rect(pos(t),65,pos(total)-pos(t),28,'#e3b87e'):'')+[0,5,10,15,20].map(v=>line(pos(v),96,pos(v),104,'#b4c4c4')+label(pos(v),127,v+'분')).join('')+label(200,163,total>20?'시간 범위 밖에 '+(total-20)+'분이 더 남음':'작업 '+t+'분 + 기록 '+(b?5:2)+'분')};
    }
  },
  work:{
    book:'work-in-2027',chapter:8,title:'처음 온 동료가 읽는 작업 기록',
    intro:'팀이 축제 안내 지도를 만들었습니다. 처음 합류한 동료가 안내판을 고치려 합니다. 공개한 자료와 서명을 바꾸어 누가 어떤 결정을 했는지 찾아보세요.',
    fields:[['공개한 작업물','완성한 지도만','수정 전후 지도와 결정 메모'],['서명','축제 준비팀','역할별 담당자']],
    result(a,b){
      return {title:a?(b?'변경 이유와 질문할 사람을 찾았습니다':'변경 이유를 읽었지만 담당자를 더 찾아야 합니다'):(b?'담당자는 찾았지만 결정 이유를 물어야 합니다':'현재 지도와 팀 이름을 확인했습니다'),note:(a?'메모에는 “입구에서 계단이 보이지 않아 안내 표식을 옮김”이라고 적혀 있습니다. ':'완성 지도에는 표식의 현재 위치만 보입니다. ')+(b?'현장 확인은 지수, 지도 수정은 민호가 맡았습니다. 실제 입구의 시야를 확인하려면 누구에게 물을까요?':'팀 이름만으로는 누가 현장을 확인했고 누가 그림을 고쳤는지 가리키기 어렵습니다.'),svg:(a?mapCard(18,43,false,'수정 전')+mapCard(210,43,true,'수정 후'):mapCard(115,43,true,'완성 지도'))+label(200,165,b?'현장 확인 · 지수　 지도 수정 · 민호':'제작 · 축제 준비팀')};
    }
  }
};
function rect(x,y,w,h,color){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="4" fill="'+color+'"/>'}
function ell(x,y,rx,ry,color){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+color+'"/>'}
function line(x,y,xx,yy,color){return '<path d="M'+x+' '+y+' L'+xx+' '+yy+'" stroke="'+color+'" stroke-width="2"/>'}
function label(x,y,t){return '<text x="'+x+'" y="'+y+'">'+t+'</text>'}
function bubble(x,y,t,color,right){return rect(x,y,240,48,color)+'<path fill="'+color+'" d="M'+(x+(right?210:16))+' '+(y+45)+' l0 13 18 -13z"/>'+label(x+120,y+30,t)}
function mapCard(x,y,after,t){return rect(x,y,170,77,'#304448')+line(x+13,y+58,x+151,y+18,'#d7ddd0')+ell(x+(after?39:116),y+(after?50:29),7,7,'#ffc57e')+label(x+85,y-8,t)+label(x+35,y+72,'입구')}
const guides = {
  buddhism: [
    [0,0,'비가 오지 않은 밭에서 씨앗 위의 흙을 보세요. 다음 날 겉흙은 말라 있습니다.'],
    [1,0,'날씨를 그대로 두고 심을 때 물을 주었습니다. 씨앗 주변 흙의 색이 짙어집니다.'],
    [1,1,'같은 양의 물을 준 뒤 며칠간 비가 내렸습니다. 이번에는 흙 밖으로 싹이 올라옵니다.'],
    [0,1,'처음에 물을 주지 않아도 비가 내린 밭에는 싹이 보입니다. 싹만 보고 농부가 한 일을 알아낼 수 있을까요?']
  ],
  vulnerability: [
    [0,0,'두 사람의 말풍선을 차례로 읽어 보세요. “혼자 해도 괜찮아”라는 말에 동료는 도움이 필요하다는 걸 알지 못합니다.'],
    [1,0,'동료의 일정은 같습니다. “첫 문단만 들어 줄래?”라고 범위를 정해 부탁하자 동료가 지금 들어 보겠다고 답합니다.'],
    [1,1,'부탁은 그대로입니다. 이번에는 동료에게 다른 약속이 있습니다. 이 대답에서 오늘의 일정에 관해 무엇을 알 수 있나요?']
  ],
  leadership: [
    [0,0,'초대장의 맨 위를 보세요. 독자는 토요일에 수리 모임이 열린다는 소식부터 듣습니다.'],
    [1,0,'첫 문장으로 모임의 이유를 옮겼습니다. 그런데 도구를 쥔 사람은 여전히 전문가입니다. 주인이 연습할 기회가 보이나요?'],
    [1,1,'첫 문장은 그대로 두고 진행 방식을 바꿨습니다. 주인에게 직접 도구를 건네는 행동이 초대장의 어느 약속과 이어지나요?']
  ],
  dreams: [
    [0,0,'시간 막대를 보세요. 참고 그림을 모으고 시간을 적으면 12분입니다. 표정을 직접 그려 본 기록은 얼마나 남을까요?'],
    [1,0,'오늘 할 일을 두 컷 그리기로 바꿨습니다. 기록까지 17분이 걸립니다. 시간을 적는 것만으로 가장 즐거웠던 대목을 떠올릴 수 있을까요?'],
    [1,1,'두 컷은 그대로 그리고 즐거웠던 대목을 표시합니다. 작업 15분과 기록 5분이 오늘의 20분 안에 들어옵니다.'],
    [2,1,'기록 방식은 그대로입니다. 여덟 쪽을 그리면 막대가 끝나는 20분 뒤에도 105분이 더 필요합니다. 오늘 마칠 만큼 줄이려면 무엇을 덜어낼까요?']
  ],
  work: [
    [0,0,'지도에서 표식의 위치를 찾아보세요. 완성 지도와 팀 이름만으로는 표식이 왜 여기에 있는지 알기 어렵습니다.'],
    [1,0,'수정 전후 지도를 나란히 놓았습니다. 메모에서 표식을 옮긴 까닭은 읽을 수 있습니다. 현장을 본 사람도 찾을 수 있나요?'],
    [1,1,'같은 지도 아래에 역할별 서명을 붙였습니다. 입구에서 계단이 보이는지 다시 물으려면 어느 담당자를 찾으면 될까요?']
  ]
};
const requested=document.body.dataset.lesson || new URLSearchParams(location.search).get('lesson');
const key=Object.hasOwn(lessons,requested)?requested:'buddhism';
const lesson=lessons[key];
const el=id=>document.getElementById(id);
document.title=lesson.title+' · 장면 실습실';
document.querySelector('h1').textContent=lesson.title;
el('intro').textContent=lesson.intro;
el('back').href=document.body.dataset.returnHref;
el('back').textContent='← '+lesson.chapter+'장으로 돌아가기';
const form=document.querySelector('form');
lesson.fields.forEach(([question,...choices],i)=>{
  const group=document.createElement('fieldset'), legend=document.createElement('legend');
  legend.textContent=question; group.append(legend);
  choices.forEach((choice,j)=>{
    const option=document.createElement('label'), radio=document.createElement('input');
    radio.type='radio'; radio.name='condition'+i;radio.value=j;radio.defaultChecked=j===0;
    option.append(radio,choice);group.append(option);
  });el('inputs').append(group);
});
function conditions(){return lesson.fields.map((_,i)=>Number(form.elements['condition'+i].value))}
let animations=[];
const steps=guides[key], dwell=7800;
let step=0, guided=true, inView=false, timer=null, started=0, remaining=dwell;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let playing=!reduced.matches;
window.readLabWorld = () => ({conditions: conditions(), playing});
function animateScene(){
  animations.forEach(animation=>animation.cancel());
  const shapes=[...el('observation').children];
  const [a]=conditions();
  const add=(nodes,frames,delay=0)=>nodes.map(node=>{
    node.style.transformBox='fill-box';
    node.style.transformOrigin='center bottom';
    const animation=node.animate(frames,{duration:1200,delay,fill:'both',easing:'ease-out'});
    animation.pause();
    return animation;
  });
  const grow=[{transform:'scaleY(.05)',opacity:.1},{transform:'scaleY(1)',opacity:1}];
  const fade=[{opacity:.08},{opacity:1}];
  const uncover=[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}];
  if(key==='buddhism'){
    animations=add(shapes.filter(n=>n.tagName==='ellipse'&&n.getAttribute('fill')==='#e5af72'),[{transform:'translateY(-40px)'},{transform:'translateY(0)'}]);
    const rain=shapes.filter(n=>n.getAttribute('stroke')==='#7dbdd2');
    animations.push(...add(rain,[{transform:'translateY(-20px)',opacity:0},{transform:'translateY(20px)',opacity:1}],500));
    animations.push(...add(shapes.filter(n=>['#a9d28a','#6cbbca','#413c36'].includes(n.getAttribute('fill'))||n.getAttribute('stroke')==='#a9d28a'),grow,900));
  }else if(key==='vulnerability'){
    animations=add(shapes.slice(0,3),fade);
    animations.push(...add(shapes.slice(3),[{transform:'translateY(12px)',opacity:0},{transform:'translateY(0)',opacity:1}],1200));
  }else if(key==='leadership'){
    animations=shapes.flatMap((node,i)=>add([node],uncover,Math.floor(i/2)*750));
  }else if(key==='dreams'){
    animations=add([shapes[2]],uncover);
    if(a!==2) animations.push(...add([shapes[3]],uncover,1150));
  }else{
    const markers=shapes.filter(n=>n.tagName==='ellipse');
    animations=add(markers.slice(0,1),grow);
    if(a) animations.push(...add(markers.slice(1),[{transform:'translate(77px,-21px)'},{transform:'translate(0,0)'}],850));
    animations.push(...add([shapes.at(-1)],fade,1400));
  }
  for(const node of el('scene').querySelectorAll('[data-motion]')){
    const effect=node.dataset.motion;
    const frames=effect==='fall'?[{translate:'0 -8px',opacity:0},{translate:'0 3px',opacity:1}]:
      effect==='tool'?[{translate:'-3px -2px'},{translate:'2px 1px'},{translate:'0 0'}]:
      effect==='grow'?grow:uncover;
    animations.push(...add([node],frames,300));
  }
  if(reduced.matches || !playing) animations.forEach(animation=>animation.finish());
  else if(inView&&!document.hidden) animations.forEach(animation=>animation.play());
}
function suspendTimer(){
  if(timer===null)return;
  clearTimeout(timer);
  remaining=Math.max(0,remaining-(performance.now()-started));
  timer=null;
}
function syncMotion(){
  const active=playing && inView && !document.hidden;
  el('scene').dataset.actors=active&&!reduced.matches?'playing':'paused';
  for(const animation of animations){
    if(!active && animation.playState==='running') animation.pause();
    if(active && !reduced.matches && animation.playState==='paused') animation.play();
  }
  if(!active || !guided){suspendTimer();return}
  if(timer!==null)return;
  started=performance.now();
  timer=setTimeout(()=>{
    timer=null;
    if(step===steps.length-1){
      remaining=0;
      playing=false;
      el('caption').textContent+=' · 안내 끝';
      syncMotion();
      return;
    }
    showStep(step+1);
  },remaining);
}
function showStep(index){
  suspendTimer();
  step=index;
  remaining=dwell;
  guided=true;
  const [a,b,caption]=steps[step];
  form.elements.condition0.value=a;
  form.elements.condition1.value=b;
  el('caption').textContent=(step+1)+' / '+steps.length+' · '+caption;
  render();
  syncMotion();
}
el('next').onclick=()=>{playing=false;showStep(guided?(step+1)%steps.length:0)};
el('play').onclick=()=>{
  playing=true;
  if(!guided || (step===steps.length-1 && remaining===0))showStep(0);
  else syncMotion();
};
el('pause').onclick=()=>{playing=false;syncMotion()};
el('replay').onclick=()=>{playing=true;showStep(0)};
window.observeLabView(el('scene'),value=>{inView=value;syncMotion()});
document.addEventListener('visibilitychange',syncMotion);
reduced.addEventListener('change',()=>{if(reduced.matches){playing=false;syncMotion();animations.forEach(animation=>animation.finish())}});
function render(){
  const values=conditions(), result=lesson.result(...values);
  el('scene').innerHTML=illustrations[key](...values)+'<g id="observation" transform="translate(0 150)">'+result.svg+'</g>';
  el('scene').setAttribute('aria-label',[...el('scene').querySelectorAll('text')].map(node=>node.textContent).join(' · '));
  el('headline').textContent=result.title;
  el('feedback').textContent=result.note;
  animateScene();
  syncMotion();
}
function manual(){
  guided=false;
  playing=true;
  suspendTimer();
  el('caption').textContent='직접 조작 중 · '+conditions().map((v,i)=>lesson.fields[i][v+1]).join(' / ');
  render();
}
form.addEventListener('click',event=>{if(guided && event.target.matches('input:checked'))manual()});
form.addEventListener('change',manual);
form.addEventListener('reset',()=>{suspendTimer();el('saved').textContent='';requestAnimationFrame(manual)});
el('save').addEventListener('click',()=>{const values=conditions();el('saved').textContent='보관한 조건 · '+values.map((v,i)=>lesson.fields[i][v+1]).join(' / ')+'\n'+el('headline').textContent+'\n'+el('feedback').textContent});
const studio=el('studio');
function updateFullscreen(){
  const active=document.fullscreenElement===studio || studio.classList.contains('immersive');
  el('fullscreen').textContent=active?'전체화면 닫기':'전체화면';
  el('fullscreen').setAttribute('aria-pressed',String(active));
}
el('fullscreen').onclick=async()=>{
  if(document.fullscreenElement===studio)await document.exitFullscreen();
  else if(studio.classList.contains('immersive'))studio.classList.remove('immersive');
  else {
    try {await studio.requestFullscreen()} catch {studio.classList.add('immersive')}
  }
  updateFullscreen();
};
document.addEventListener('fullscreenchange',updateFullscreen);
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'){studio.classList.remove('immersive');updateFullscreen()}
});
showStep(0);

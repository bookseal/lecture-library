// Three small teaching models; the values are deliberately exposed in the controls.
(() => {
 const id=s=>document.getElementById(s), kind=document.body.dataset.lesson;
 const cfg={
  pre:{title:'다음 토큰의 확률을 학습시키기',intro:'‘창밖에 눈이’ 뒤에 실제로 나온 단어는 ‘내린다’입니다. 모델이 정답에 얼마의 확률을 주는지, 한 번씩 학습하며 지켜보세요.',label:'학습 횟수',max:8,unit:'회',notes:'세 후보의 로짓에서 소프트맥스로 확률을 구합니다. 정답은 ‘내린다’로 고정하고, 매번 학습률 0.5로 교차 엔트로피의 기울기를 따라 세 로짓을 갱신합니다. 같은 예문을 반복하는 작은 계산입니다.'},
  fine:{title:'같은 모델에 두 가지 대답을 가르치면',intro:'질문에 곧장 답하는 문장과 질문을 되풀이하는 문장 중 어느 쪽의 점수가 높아질까요? 작은 분류 모형에서 업데이트 전과 후를 비교합니다.',label:'업데이트 횟수',max:7,unit:'회',notes:'입력 특징 두 개, 출력 길 두 개로 줄인 교육용 모형입니다. 네 가중치를 모두 학습 대상으로 두고 질문에 답하는 출력을 정답으로 사용합니다. 실제 강의 모델의 생성 결과나 성능 수치를 뜻하지 않습니다.'},
  series:{title:'문장에서 다음 토큰 학습 쌍 꺼내기',intro:'글을 한 칸씩 옮겨 읽으면 같은 문장이 여러 개의 연습 문제가 됩니다. 입력의 각 칸과 바로 다음 정답 칸을 선으로 연결해 보세요.',label:'창 시작 위치',max:4,unit:'칸',notes:'읽기 쉽게 띄어쓰기 단위의 조각을 사용했습니다. 실제 토크나이저는 단어보다 작은 조각도 만듭니다. 여기서는 문맥 길이 3, 이동 간격 1로 고정합니다.'}
 }[kind];
 const canvas=id('scene'),ctx=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 id('title').textContent=document.title=cfg.title;id('intro').textContent=cfg.intro;id('label').textContent=cfg.label;id('notes').textContent=cfg.notes;
 let step=0,phase=0,running=!motion.matches,visible=false,last=0,frame;
 const slider=id('step');slider.max=cfg.max;slider.value=0;
 const tokens=['아침','햇살이','작은','창문을','지나','책상','위로','든다'];
 const source=['내린다','녹는다','달린다'];
 const soft=z=>{const v=z.map(Math.exp),sum=v.reduce((a,b)=>a+b,0);return v.map(x=>x/sum)};
 function values(n){
  const weights=kind==='fine'?[.15,-.1,-.1,.2]:[0,.4,-.3],x=[1,.5];
  const probs=()=>soft(kind==='fine'?[weights[0]*x[0]+weights[1]*x[1],weights[2]*x[0]+weights[3]*x[1]]:weights);
  for(let j=0;j<n;j++){const p=probs();weights.forEach((_,i)=>{const k=kind==='fine'?Math.floor(i/2):i;weights[i]-=.5*(p[k]-(k===0?1:0))*(kind==='fine'?x[i%2]:1)})}
  return {weights,p:probs()};
 }
 const box=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,9);ctx.fill()};
 const txt=(x,y,s,size=20,col='#edf4ef')=>{ctx.fillStyle=col;ctx.font='550 '+size+'px system-ui,sans-serif';ctx.fillText(s,x,y)};
 function line(x,y,a,b,t){ctx.strokeStyle='#56737e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();ctx.beginPath();ctx.arc(x+(a-x)*t,y+(b-y)*t,5,0,Math.PI*2);ctx.fillStyle='#eaca86';ctx.fill()}
 function draw(){
  ctx.clearRect(0,0,840,400);ctx.fillStyle='#11202a';ctx.fillRect(0,0,840,400);
  const t=Math.min(1,phase/1700),c='#8adebf';
  if(kind==='series'){
   txt(25,55,'원문',19);tokens.forEach((s,i)=>{const x=22+i*101;box(x,83,95,56,i>=step&&i<step+3?'#2e5a54':'#263640');txt(x+10,119,s,20)});
   txt(48,208,'입력',19);txt(48,318,'정답',19);
   for(let i=0;i<3;i++){const x=160+i*215;box(x,165,145,55,'#294848');box(x,286,145,55,'#4f4738');txt(x+25,199,tokens[step+i]);txt(x+25,321,tokens[step+i+1]);line(x+72,223,x+72,283,t)}
  }else{
   const {weights,p}=values(step), prev=values(Math.max(0,step-1)).p;
   txt(30,50,kind==='pre'?'입력 문맥':'질문 신호',21);box(25,75,220,128,'#253b46');txt(42,127,kind==='pre'?'창밖에 눈이 …':'질문 → 대답',26);txt(44,168,kind==='pre'?'다음 토큰은?':'입력 특징 [1, 0.5]',17,'#b7cbd2');
   const labels=kind==='pre'?source:['질문에 답하기','질문 반복하기'];labels.forEach((s,i)=>{const y=70+95*i;line(247,142,390,y+20,t);txt(407,y,s,20);box(405,y+12,310,24,'#273842');const prob=prev[i]+(p[i]-prev[i])*Math.min(1,phase/600);box(405,y+12,Math.max(2,310*prob),24,i===0?c:'#91a8c7');txt(733,y+32,(prob*100).toFixed(1)+'%',17)});
   txt(31,355,kind==='pre'?'정답 손실  −ln p = '+(-Math.log(p[0])).toFixed(3):'가중치 네 개   '+weights.map(x=>x.toFixed(2)).join('     '),21,c);
  }
 }
 function update(){
  document.body.worldModelState={step,playing:running,tokens,...values(step)};
  slider.value=step;id('value').textContent=step+cfg.unit;
  id('caption').textContent=kind==='series'?'입력 마지막 칸의 ‘'+tokens[step+2]+'’ 다음에 실제로 오는 조각은 ‘'+tokens[step+3]+'’입니다.':kind==='pre'?'학습 '+step+'회. 정답 ‘내린다’의 확률은 '+(100*values(step).p[0]).toFixed(1)+'%입니다. 이 확률이 높아질수록 아래 손실은 작아집니다.':'업데이트 '+step+'회. 같은 질문에서 직접 답하는 출력의 확률은 '+(100*values(step).p[0]).toFixed(1)+'%입니다. 아래에서 실제로 바뀐 네 가중치를 확인하세요.';
  id('play').textContent=running?'멈춤':step===cfg.max?'처음부터 보기':'재생';id('next').disabled=step===cfg.max;draw();
 }
 function tick(now){phase+=last?Math.min(100,now-last):0;last=now;if(phase>=2400){if(step===cfg.max){running=false;update();return}step++;phase=0;update()}draw();frame=requestAnimationFrame(tick)}
 function sync(){cancelAnimationFrame(frame);last=0;update();if(running&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
 slider.oninput=()=>{step=Number(slider.value);running=false;phase=1700;sync()};
 id('next').onclick=()=>{step++;running=false;phase=1700;sync()};
 id('play').onclick=()=>{if(!running&&step===cfg.max){step=0;phase=0}running=!running;sync()};
 window.observeLabView(canvas,value=>{visible=value;sync()});
 document.addEventListener('visibilitychange',sync);motion.addEventListener('change',()=>{if(motion.matches){running=false;sync()}});sync();
})();

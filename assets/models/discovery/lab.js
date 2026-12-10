'use strict';
const $ = id => document.getElementById(id);
const teal = '#99e4cd', gold = '#f3c77d';
const text = (x,y,s,size=16,color='#ddedea',anchor='middle') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" style="fill:${color}">${s}</text>`;
const line = (x1,y1,x2,y2,color,width=2,extra='') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" ${extra}/>`;
const circle = (x,y,r,color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const path = (d,fill,stroke='none',width=1) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
const group = (label,body) => `<div class="group"><span class="label">${label}</span><div class="buttons">${body}</div></div>`;
const button = (id,label,active=false) => `<button id="${id}" aria-pressed="${active}">${label}</button>`;
const slider = (id,label,min,max,val) => `<div class="group"><label for="${id}">${label} <output id="${id}Out">${val}</output></label><input id="${id}" type="range" min="${min}" max="${max}" value="${val}"></div>`;
const click = (id,fn) => $(id).onclick=fn;
function title(name,slug,intro,station,instrument,limit){
 document.title=name+' · 관찰 실험실';document.querySelector('h1').textContent=name;
 $('back').href=document.body.dataset.returnHref;$('intro').textContent=intro;$('station').textContent=station;$('instrument').textContent=instrument;$('limit').textContent=limit;
}
function scene(svg,desc){$('scene').innerHTML=svg;$('scene').setAttribute('aria-label',desc)}
function note(message){$('readout').textContent=message}
const grid='<defs><pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" stroke="#27414a" fill="none"/></pattern></defs><rect width="760" height="390" fill="url(#grid)" opacity=".55"/>';
// Pause elapsed time while the page is hidden. Reduced motion shows the end state.
function playback(draw,duration){
 let elapsed=duration,last=null,frame=0,paused=false,visible=false,explicitMotion=false;
 const preference=matchMedia('(prefers-reduced-motion: reduce)');
 function stop(){cancelAnimationFrame(frame);last=null}
 function finish(){stop();elapsed=duration;draw(1)}
 function tick(now){
  if(document.hidden||paused||!visible)return;
  if(last!==null)elapsed=Math.min(duration,elapsed+now-last);
  last=now;draw(elapsed/duration);
  if(elapsed<duration)frame=requestAnimationFrame(tick);
 }
 function start(){stop();paused=false;if(preference.matches&&!explicitMotion){finish();return}elapsed=0;draw(0);sync()}
 function sync(){stop();if(visible&&!document.hidden&&!paused&&elapsed<duration)frame=requestAnimationFrame(tick)}
 window.observeLabView($('scene'),value=>{visible=value;sync()});
 document.addEventListener('visibilitychange',sync);
 preference.addEventListener('change',()=>{if(preference.matches)finish()});
 return {start,finish,allowMotion(value){explicitMotion=value},pause(){paused=true;stop()},resume(){if(paused){paused=false;sync()}}};
}
// A guide step changes the same model and controls used in manual exploration.
function guide(steps,animation){
 const panel=document.createElement('section');
 panel.className='guide';
 panel.setAttribute('aria-label','실험 따라 보기');
 panel.innerHTML='<div class="guide-caption"><strong id="guideStep"></strong><span id="guideCaption" aria-live="polite"></span></div><div class="buttons"><button id="guidePlay"></button><button id="guideNext">다음 단계</button><button id="guideReset">처음부터</button></div>';
 document.querySelector('.caption').after(panel);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let index=0,playing=!reduced.matches,manual=false,timer,remaining=0,started=0,visible=false;
 function stopClock(){
  clearTimeout(timer);
  if(started)remaining=Math.max(0,remaining-(performance.now()-started));
  started=0;
 }
 function schedule(){
  if(playing&&visible&&!document.hidden){
   animation?.resume();
   started=performance.now();
   timer=setTimeout(()=>{started=0;remaining=0;if(index+1<steps.length)enter(index+1);else{playing=false;refresh()}},remaining);
  }
 }
 function refresh(){
  $('guidePlay').textContent=playing?'일시정지':manual||(!remaining&&index===steps.length-1)?'시연 재생':'재생';
  $('guideNext').disabled=manual||index===steps.length-1;
 }
 function enter(i){
  stopClock();manual=false;index=i;
  const [name,caption,apply]=steps[i];
  $('guideStep').textContent=(i+1)+' / '+steps.length+' · '+name;
  $('guideCaption').textContent=caption;
  apply();
  if(!playing||document.hidden)animation?.finish();
  remaining=5500;refresh();schedule();
 }
 function pause(){stopClock();playing=false;animation?.pause();refresh()}
 click('guidePlay',()=>{
  if(playing){pause();return}
  playing=true;
  if(reduced.matches){animation?.allowMotion(true);enter(manual||(!remaining&&index===steps.length-1)?0:index);return}
  if(manual||(!remaining&&index===steps.length-1)){enter(0);return}
  refresh();schedule();
 });
 click('guideReset',()=>{playing=!reduced.matches;animation?.allowMotion(false);enter(0)});
 click('guideNext',()=>{playing=false;enter(index+1)});
 function takeControl(event){
  if(!event.target.closest('button,select,input'))return;
  if(!manual){
   pause();manual=true;animation?.finish();
   $('guideStep').textContent='직접 실험';
   $('guideCaption').textContent='조작한 조건과 결과를 실험대에서 확인하세요.';
   refresh();
  }
 }
 for(const el of [$('controls'),$('history')]){
  for(const event of ['click','input','change'])el.addEventListener(event,takeControl,true);
 }
 function visibility(){stopClock();schedule()}
 window.observeLabView($('scene'),value=>{visible=value;visibility()});
 document.addEventListener('visibilitychange',visibility);
 reduced.addEventListener('change',()=>{if(reduced.matches){animation?.allowMotion(false);pause()}});
 enter(0);
}
function brain(){
 title('어느 손이 단서를 보았을까?','the-brain-and-belief','가운데 십자를 보세요. 두 그림이 사라지면 응답 방식을 바꿔 같은 참가자가 어떤 단서를 쓸 수 있었는지 비교하세요.','분리뇌 실험대','VISUAL FIELD / 150 ms','강의 속 분리뇌 사례의 경로를 단순화했습니다. 이 참가자는 주로 왼쪽 반구에서 말하기를 처리하며 양쪽 눈을 뜨고 중앙을 주시한다고 가정합니다. 시야를 나누는 실험이며 개인의 뇌 기능을 측정하지 않습니다. 노출 시간은 브라우저에 따라 달라집니다.');
 let stage='idle',swapped=false,mode=0,timer,entries=[];
 window.readLabWorld = () => ({stage, swapped, mode});
 const modes=['왼손으로 고르기','오른손으로 고르기','말로 답하기'];
 const cueNames=['눈 덮인 풍경','닭발'];
 function icon(i,x,y=155,scale=1){return `<g transform="translate(${x},${y}) scale(${scale})">`+(i===0?path('M-82 32l46-63 23 28 30-49 66 84z','#8cbac4')+path('M-36-31l-15 21 13-4 9 7 7-7zm53-21L-1-22l16-8 12 9 9-6z','#f7fbf4')+[-67,0,60].map((n,i)=>circle(n,-48-i%2*12,3,'#effaff')).join(''):path('M-3-57l12 2-5 64 38 18-4 7L0 23l-24 30-8-5 19-35-40 8-2-7 45-18z',gold,'#b7854c',3))+'</g>'}
 function hemisphere(right,active,col){
  const shape='M-4-54C-15-67-39-58-42-48C-58-47-65-33-61-23C-75-13-70 3-66 9C-72 23-61 40-49 40C-47 57-31 65-19 60C-10 66-4 56-4 46Z';
  const folds=['M-13-42q-18-10-24 5t-15 5','M-8-22q-14-4-17 9t-18 8','M-55-15q14 1 12 13t-13 13','M-13 10q-16-4-16 11t-17 10','M-12 39q-12-5-17 9'];
  return `<g transform="translate(380 207) scale(${right?-1:1} 1)">`+path(shape,active?col:'#374e58','#82969a',2)+folds.map(f=>path(f,'none',active?'#426767':'#637780',2.6)).join('')+'</g>';
 }
 function responseIcon(cue,speech){
  if(speech)return path('M-38-22h71q7 0 7 8v32q0 8-8 8H-7l-16 12 2-12h-15q-8 0-8-8v-32q0-8 6-8z','#385563','#c7e6e3',2)+text(0,9,cue?'닭발':'눈 풍경',16);
  if(!cue)return path('M14-32l12 8-9 10-10-7z','none',gold,4)+path('M11-17L-8 10','none','#c29f78',7)+path('M-20 1l25 16-11 13q-10 11-23 7-7-13 0-25z','#9bb9bc','#e0ece5',2);
  return path('M-25-4q-11-1-16-14-2 20 9 27 8 17 29 16 23 0 26-20l7-8q8-11-1-19-12-7-20 5L4-5z','#eed3a3','#e9e5c9',2)+path('M16-23q-2-13 4-9l4 5q4-11 8-4l1 9z','#e47860')+path('M32-13l13 6-13 3z',gold)+circle(27,-15,2.2,'#1c2932')+path('M-9 26v9l-8 3m23-12v9l8 3','none',gold,3);
 }
 function draw(progress=1){
 function route(d,part,color){
  const fraction=Math.max(0,Math.min(1,2*progress-part));
  return `<path d="${d}" pathLength="1" fill="none" stroke="${color}" stroke-width="4" stroke-dasharray="1" stroke-dashoffset="${1-fraction}"/>`;
 }
 let body=grid+line(380,48,380,222,'#789294',1,'stroke-dasharray="3 7"')+text(180,50,'왼쪽 시야',16,teal)+text(580,50,'오른쪽 시야',16,gold);
 body+=line(370,153,390,153,'white',3)+line(380,143,380,163,'white',3);
 if(stage==='flash')body+=icon(+swapped,180)+icon(+!swapped,580);
 if(stage==='preview'){
  body=grid+text(180,38,'왼쪽 시야',16,teal)+text(580,38,'오른쪽 시야',16,gold)
    +icon(+swapped,180,85,.6)+icon(+!swapped,580,85,.6)
    +line(372,82,388,82,'white',3)+line(380,74,380,90,'white',3);
  for(const left of [true,false]){
   const x=left?180:580, end=left?416:344, color=left?teal:gold;
   const t=Math.min(1,progress*1.25), k=t*t*(3-2*t);
   const traceX=x+(end-x)*k, traceY=119+51*t;
   body+=path(`M${x} 119 C${x} 136 ${end} 153 ${end} 170`,'none','#415966',3);
   body+=circle(traceX,traceY,13,color)+circle(traceX,traceY,5,'#13282e');
  }
  body+=hemisphere(false,progress>.74,gold)+hemisphere(true,progress>.74,teal)
    +text(245,228,'왼쪽 반구',17,gold)+text(519,228,'오른쪽 반구',17,teal);
 }
 if(stage==='observed'){
 const left=mode===0,cue=left?+swapped:+!swapped,x=left?180:580,end=left?420:340,col=left?teal:gold,replyX=mode===2?585:x;
 body=grid+text(180,38,'왼쪽 시야',16,teal)+text(580,38,'오른쪽 시야',16,gold)+icon(+swapped,180,85,.56)+icon(+!swapped,580,85,.56);
 body+=text(x,132,cueNames[cue],16,col)+route(`M${x} 143C${x} 168 ${end} 145 ${end} 177`,0,col);
 body+=hemisphere(false,!left,col)+hemisphere(true,left,col)+text(left?491:269,218,left?'오른쪽 반구':'왼쪽 반구',15,col,left?'start':'end');
 body+=route(`M${end} 265 C${end} 292 ${replyX} 270 ${replyX} 309`,1,col)+circle(replyX,308,4,col);
 body+=`<g transform="translate(${replyX},332) scale(.75)">`+responseIcon(cue,mode===2)+'</g>'+text(replyX,380,mode===2?'말로 답하기':modes[mode]+' · '+['삽','닭'][cue],16,col);

 }else body+=text(380,304,stage==='fix'?'십자에 시선을 고정하세요':stage==='ready'?'응답 방식을 선택하세요':stage==='preview'?'두 단서는 각각 반대쪽 반구로 전달됩니다':stage==='flash'?'':'자극을 제시하면 실험이 시작됩니다',20);
 scene(body,stage==='flash'||stage==='preview'?cueNames[+swapped]+' / '+cueNames[+!swapped]:$('readout').textContent);
 }
 const animation=playback(draw,4200);
 let deadline=0,remaining=0;
 function nextExposure(){
  if(stage==='fix'){stage='flash';draw();scheduleExposure(150)}
  else if(stage==='flash'){stage='ready';note('같은 자극을 본 참가자의 손 또는 말 응답을 선택하세요.');update()}
 }
 function scheduleExposure(delay){
  clearTimeout(timer);remaining=delay;
  if(!document.hidden){deadline=performance.now()+remaining;timer=setTimeout(nextExposure,remaining)}
 }
 document.addEventListener('visibilitychange',()=>{
  if(!['fix','flash'].includes(stage))return;
  if(document.hidden){clearTimeout(timer);remaining=Math.max(0,deadline-performance.now())}
  else scheduleExposure(remaining);
 });
 function run(){stage='fix';note('가운데 십자를 보세요.');update();scheduleExposure(850)}
 function observe(i){mode=i;stage='observed';const left=i===0,cue=left?+swapped:+!swapped,result=i===2?cueNames[cue]:['삽','닭'][cue];const detail=`${left?'왼쪽':'오른쪽'} 시야의 ${cueNames[cue]} → ${left?'오른쪽':'왼쪽'} 반구 → ${result}`;
 entries.push([modes[i],detail]);note(detail);update();animation.start()}
 function update(){draw();modes.forEach((_,i)=>{$('m'+i).disabled=!['ready','observed'].includes(stage);$('m'+i).setAttribute('aria-pressed',stage==='observed'&&mode===i)});$('history').innerHTML=entries.length?entries.map(([m,d],i)=>`<div class="entry"><small>관찰 ${i+1} · ${m}</small>${d}</div>`).join(''):'<span class="empty">응답을 선택하면 단서와 결과가 여기에 쌓입니다.</span>'}
 $('controls').innerHTML='<div class="group"><label for="order">두 그림의 위치</label><select id="order"><option>왼쪽 풍경 · 오른쪽 닭발</option><option>왼쪽 닭발 · 오른쪽 풍경</option></select></div><button class="primary" id="run">자극 제시 / 다시 보기</button>'+group('그림이 사라진 뒤',modes.map((m,i)=>button('m'+i,m)).join(''));
 $('order').onchange=()=>{clearTimeout(timer);swapped=!!$('order').selectedIndex;stage='idle';note('새 배치로 자극을 제시하세요.');update()};click('run',run);modes.forEach((_,i)=>click('m'+i,()=>observe(i)));note('가운데를 주시할 준비가 되면 자극을 제시하세요.');update()
 guide([
  ['두 시야의 단서','가운데 십자를 기준으로 왼쪽에는 눈 덮인 풍경, 오른쪽에는 닭발이 있습니다. 두 빛점이 반대편 반구로 건너가는 경로를 따라가세요.',()=>{
   clearTimeout(timer);animation.finish();entries=[];swapped=false;$('order').selectedIndex=0;stage='preview';note('정보 전달 경로를 느리게 펼친 모형입니다. 직접 실험에서는 두 그림을 150ms 동안 제시합니다.');update();animation.start()
  }],
  ['왼손의 선택','왼쪽 풍경에서 오른쪽 반구로 선을 따라가 보세요. 왼손은 눈을 치울 삽을 고릅니다.',()=>observe(0)],
  ['오른손의 선택','그림의 위치는 그대로입니다. 오른쪽 닭발을 본 왼쪽 반구가 오른손으로 닭을 고르는 경로를 보세요.',()=>observe(1)],
  ['말로 답하기','같은 두 단서로 말하기를 시키면 이 참가자는 “닭발”이라고 답합니다. 아래 기록에서 왼손의 선택과 비교하세요.',()=>observe(2)]
 ],animation);
}
function earth(){
 title('얕은 바다에 층을 남기려면','earth-formation','바닥의 미생물 매트에 퇴적물을 보내고 다음 주기로 넘어가세요. 단면을 열어 각 층이 어떤 환경에서 만들어졌는지 찾아보세요.','얕은 바다 퇴적 수조','SEDIMENT / CROSS SECTION','실제 스트로마톨라이트는 입자 포획·결합, 광물 침전 등 여러 과정으로 자랍니다. 이 수조는 포획과 매몰만 보여 줍니다. 한 주기의 길이와 화면의 두께는 실제 연대·두께를 뜻하지 않습니다.');
 let layers=[],mat=true,cut=false,selected=-1;
 window.readLabWorld = () => ({layers, mat, cut, selected, load: Number($('load').value), growth});
 const colors=['#a98b64','#ceb087','#dbc69d'];
 const base=x=>305-39*Math.exp(-((x-230)**2)/6500)-19*Math.exp(-((x-530)**2)/3800);
 let growth=1;
 function surface(x,n){let h=base(x);for(let i=0;i<n;i++){const l=layers[i];h-=(i===layers.length-1?growth:1)*l.amount*(l.mat?(2.4+2.8*Math.exp(-((x-230)**2)/10000)):1.4)}return h}
 const points=n=>Array.from({length:77},(_,i)=>[i*10,surface(i*10,n)]);
 function detailInset(hasMat,cycle){
  let inset='<g transform="translate(495 44)"><rect width="245" height="114" rx="12" fill="#142f39" stroke="#85b1ae"/>';
  inset+=text(13,23,cycle?cycle+'주기 퇴적 당시':'현재 표면 확대',15,'#d1e9e2','start');
  inset+=path('M10 89Q56 78 108 88T235 88V103H10Z','#aa8b67');
  if(hasMat){
   inset+=path('M10 80Q56 68 108 80T235 80L235 89Q156 100 108 88T10 89Z','#74a770');
   for(let i=0;i<8;i++){let x=18+i*28,y=76+Math.sin(i)*4;inset+=path(`M${x} ${y}q-7 -8 -1 -15t-2 -9`,'none','#a9d18a',3)}
  }
  for(let i=0;i<12;i++){const x=15+i*19,y=(hasMat?72:85)+Math.sin(i*4)*5;inset+=path(`M${x} ${y}l3 -4 4 2-1 4z`,'#f0cf98')}
  return inset+text(232,45,hasMat?'미생물 막에 걸린 입자':'맨바닥에 가라앉은 입자',13,'#f5d6a1','end')+'</g>';
 }
 function paint(progress){
 growth=Math.max(0,(progress-.46)/.54);
 const n=layers.length,a=+$('load').value;let s='<defs><linearGradient id="sea" x2="0" y2="1"><stop stop-color="#79c4be"/><stop offset=".45" stop-color="#357d87"/><stop offset="1" stop-color="#173c51"/></linearGradient></defs><rect width="760" height="390" fill="url(#sea)"/>';
 for(let i=0;i<9;i++)s+=path(`M${i*110-90} 0l-100 260 155-260z`,'#ffffff0b');
 for(let i=0;i<8;i++)s+=path(`M${i*104-12} 25q27-10 52 0t52 0`,'none','#b2e1d5',2);
 const baseLine=points(0);s+=path('M'+baseLine.join(' L')+'L760 390H0Z','#65574c');
 for(let i=0;i<n;i++){let lower=points(i),upper=points(i+1);s+=path('M'+upper.join(' L')+' L'+lower.reverse().join(' L')+'Z',cut&&selected===i?'#ffe7a3':colors[(layers[i].amount-1)],'#695847',.8);if(layers[i].mat)s+=path('M'+upper.join(' L'),'none','#587c58',1.5)}
 const top=points(n);if(mat)s+=path('M'+top.join(' L'),'none','#8fb96f',5);
 if(!cut){for(let i=0;i<45*a;i++){const baseline=(i*119+29)%755;
 const x=baseline+(n?0:13*Math.sin(progress*5+i)),floor=surface(x,n)-5,depth=floor-52;
 const initial=(i*67)%depth,fall=n?initial:Math.min(depth,initial+depth*progress*.93);
 s+=circle(x,52+fall,1.5+i%3,'#f1d2a4bb')}s+=text(28,58,'수면',15,'#10383c','start')+text(740,372,mat?'표면 · 살아 있는 매트':'표면 · 노출된 퇴적물',16,'#fff','end')}
 else {s+=text(26,58,'퇴적 단면',18,'#10383c','start');if(selected>=0){let y=(surface(420,selected)+surface(420,selected+1))/2;s+=circle(420,y,5,'white')+path(`M420 ${y}l45 -42h110`,'none','white',2)+text(524,y-50,`${selected+1}주기 층`,16)}}
 if(progress<1&&n){
  const recent=layers[n-1],old=points(n-1);
  s+=path('M'+old.join(' L'),'none',recent.mat?'#9ac379':'#aa896f',2);
  for(let i=0;i<recent.amount*20;i++){
   const x=(i*109+33)%750,delay=(i%8)*.035,fall=Math.min(1,Math.max(0,(progress-delay)/.54));
   const y=55+(surface(x,n)-55)*fall*fall;
   s+=circle(x,y,1.5+i%3,'#f8dc9c');
  }
 }
 const recent=layers[selected];const desc=cut&&recent?`${selected+1}주기 · 퇴적물 ${recent.amount}단위 · ${recent.mat?'매트가 입자를 붙잡았습니다.':'매트 없이 얇게 가라앉았습니다.'}`:`${n}주기 경과 · 표면에 ${mat?'미생물 매트가 있습니다.':'퇴적물이 드러나 있습니다.'}`;
 const focusY=cut&&recent?(surface(300,selected)+surface(300,selected+1))/2:surface(300,n);
 s+=path(`M300 ${focusY}L475 142h20`,'none','#e3edcf',1.4)+`<circle cx="300" cy="${focusY}" r="8" fill="none" stroke="#e3edcf" stroke-width="2"/>`+detailInset(cut&&recent?recent.mat:mat,cut&&recent?selected+1:0);
 scene(s,desc);if(progress===1)note(desc);
 }
 const animation=playback(paint,4400);
 function render(animate=false){const n=layers.length,a=+$('load').value;if(animate===true){note('입자가 가라앉아 표면에 쌓입니다.');animation.start()}else animation.finish();$('replay').disabled=!n;$('loadOut').textContent=a+'단위';$('mat').setAttribute('aria-pressed',mat);$('mat').textContent=mat?'매트 있음':'매트 없음';$('cut').setAttribute('aria-pressed',cut);$('cut').textContent=cut?'수조로 돌아가기':'단면 열기';$('deposit').disabled=n>=10;
 $('history').innerHTML=n?layers.map((l,i)=>button('layer'+i,`${i+1}주기 · ${l.amount}단위 · ${l.mat?'매트':'맨바닥'}`,cut&&i===selected)).join(''):'<span class="empty">첫 주기를 쌓으면 층을 골라 단면에서 확인할 수 있습니다.</span>';layers.forEach((_,i)=>click('layer'+i,()=>{selected=i;cut=true;render();$('layer'+i).focus()}))
 }
 $('controls').innerHTML=slider('load','다음 주기에 들어올 퇴적물',1,3,2)+group('다음 주기의 표면',button('mat','매트 있음',true))+'<div class="buttons"><button class="primary" id="deposit">한 주기 쌓기</button>'+button('cut','단면 열기')+'<button id="replay">최근 퇴적 다시 보기</button>'+'<button id="reset">수조 초기화</button></div><p>수조 한 개에 최대 10주기를 기록합니다.</p>';
 function reset(){layers=[];selected=-1;mat=true;cut=false;$('load').value=2;render()}
 function deposit(){layers.push({amount:+$('load').value,mat});selected=layers.length-1;render(true)}
 $('load').oninput=render;click('mat',()=>{mat=!mat;render()});click('cut',()=>{cut=!cut;render()});click('deposit',deposit);click('replay',()=>{selected=layers.length-1;render(true)});
 click('reset',reset);render();
 guide([
  ['표면 살피기','초록색 미생물 매트가 바닥을 덮고 있습니다. 물속의 모래 알갱이가 조류에 조금 밀리다 초록 표면에 내려앉습니다.',()=>{reset();animation.start()}],
  ['매트 위에 쌓기','퇴적물 2단위가 내려옵니다. 입자가 매트에 걸리고, 가운데 왼쪽 둔덕 위로 첫 층이 자랍니다.',deposit],
  ['맨바닥에 쌓기','매트를 걷어낸 뒤 같은 2단위를 보냅니다. 이번에는 입자가 맨바닥에 내려앉아 더 얇은 층을 남깁니다.',()=>{mat=false;deposit()}],
  ['두 층 비교하기','단면에서 밝게 표시한 아래층은 매트가 있던 첫 주기입니다. 같은 양을 보낸 둘째 주기의 얇은 층이 그 위에 보입니다.',()=>{cut=true;selected=0;render()}]
 ],animation);
}
function attention(){
 title('‘은행’이 어디를 향할까?','llm-attention','문맥을 고르고 단어 조각을 눌러 보세요. 앞말에 주는 몫을 바꾸면 각 조각이 보태는 값과 최종 좌표, 다음 표현 후보가 함께 바뀝니다.','어텐션 벡터 작업대','ATTENTION / 2 DIMENSIONS','단어 구분, 가중치, 두 축과 후보 점수는 계산을 눈으로 따라가기 위한 예시입니다. 실제 모델은 학습한 Q·K로 가중치를 정하고 여러 층을 거쳐 다음 토큰의 확률을 구합니다.');
 const cases=[['돈을','맡긴','은행'],['불에','볶은','은행']];
 const values=[[[4,0],[3,1],[2,2]],[[0,4],[1,3],[2,2]]];
 let c=0,token=0;const xy=([x,y])=>[88+x*78,325-y*61];
 window.readLabWorld = () => ({context: c, token, share: Number($('share').value)/100});
 function paint(progress){const share=+$('share').value/100, weights=[share*.6,share*.4,1-share],parts=values[c].map((v,i)=>v.map(k=>k*weights[i]));let sum=[0,0],s=grid,colors=[teal,gold,'#cca9ef'];
 for(let i=0;i<=4;i++){const [x,y]=xy([i,i]);s+=line(x,81,x,325,'#344b56',1)+line(88,y,400,y,'#344b56',1)+text(x,346,i,13)+text(67,y+4,i,13)}
 s+=text(400,374,'금융 단서 →',15)+text(82,50,'열매 단서 ↑',15);
 const contributing=weights.filter(weight=>weight>0).length;
 let ordinal=0;
 for(let i=0;i<3;i++){
  if(!weights[i])continue;
  const start=xy(sum);sum=sum.map((v,j)=>v+parts[i][j]);
  const end=xy(sum),fraction=Math.max(0,Math.min(1,progress*contributing-ordinal++));
  if(fraction>0){
   const head=end.map((v,j)=>start[j]+(v-start[j])*fraction);
   const angle=Math.atan2(end[1]-start[1],end[0]-start[0])*180/Math.PI;
   s+=line(...start,...head,colors[i],i===token?8:5)+`<g transform="translate(${head.join(' ')}) rotate(${angle})"><path d="M3 0l-15-8 3 8-3 8z" fill="${colors[i]}"/></g>`;
  }
 }
 const end=xy(sum);s+=`<circle cx="${end[0]}" cy="${end[1]}" r="10" opacity="${progress===1?1:0}" fill="none" stroke="white" stroke-width="2"/>`+text(480,75,'각 조각의 몫 × Value',18,'#e7f1ee','start');
 parts.forEach((p,i)=>{s+=text(480,125+i*62,cases[c][i]+'  '+Math.round(weights[i]*100)+'%',18,colors[i],'start')+text(480,147+i*62,'('+p.map(n=>n.toFixed(2)).join(', ')+')',14,'#b7c5c7','start')});s+=text(480,340,'합  ('+sum.map(v=>v.toFixed(2)).join(', ')+')',22,'white','start');
 const detail=`${cases[c][token]}의 Value (${values[c][token].join(', ')}) × ${Math.round(weights[token]*100)}% = (${parts[token].map(v=>v.toFixed(2)).join(', ')}). 세 기여분의 합이 흰 원의 좌표입니다.`;
  const scores=[sum[0],sum[1],(sum[0]+sum[1])/2-.6],exps=scores.map(x=>Math.exp(x)),z=exps.reduce((a,b)=>a+b);
 if(progress===1){ $('history').innerHTML=['창구','껍질','근처'].map((v,i)=>`<div class="entry"><small>후보 · ${v}</small><strong>${(exps[i]/z*100).toFixed(1)}%</strong></div>`).join('')+'<p>창구 점수는 금융 좌표, 껍질 점수는 열매 좌표, 근처 점수는 두 좌표의 평균에서 0.6을 뺀 값입니다. 소프트맥스로 세 점수를 확률로 바꿉니다.</p>';}
 scene(s,detail);if(progress===1)note(detail);
 }
 const animation=playback(paint,4000);
 function draw(animate=false){const share=+$('share').value/100;if(animate===true){note('세 조각의 기여분을 첫 조각부터 차례로 더합니다.');$('history').textContent='세 조각을 모두 더하면 후보 확률이 표시됩니다.';animation.start()}else animation.finish();$('shareOut').textContent=Math.round(share*100)+'%';$('tokens').innerHTML=cases[c].map((t,i)=>button('t'+i,t,token===i)).join('');cases[c].forEach((_,i)=>click('t'+i,()=>{token=i;draw();$('t'+i).focus()}));

 }
 $('recordTitle').textContent='다음 표현 후보 · 예시 확률';
 $('controls').innerHTML='<div class="group"><label for="context">문맥</label><select id="context"><option>돈을 맡긴 은행</option><option>불에 볶은 은행</option></select></div><div class="group"><span class="label">Value를 살펴볼 조각</span><div class="buttons" id="tokens"></div></div>'+slider('share','앞의 두 조각에 주는 몫',0,100,80)+'<button class="primary" id="vectorReplay">벡터 덧셈 다시 보기</button><p>은행이 앞말을 참고하는 몫을 6 대 4로 나눕니다. 남은 몫은 은행 자신의 값을 가져옵니다.</p>';
 $('context').onchange=()=>{c=$('context').selectedIndex;draw(true)};$('share').oninput=draw;click('vectorReplay',()=>draw(true));draw();
 function condition(context,share){
  c=context;token=share?0:2;$('context').selectedIndex=c;$('share').value=share;draw(true);
 }
 guide([
  ['은행만 보기','앞말에 주는 몫을 0%로 두었습니다. 은행 자체의 값 (2, 2)만 남아 금융과 열매 좌표가 같습니다.',()=>condition(0,0)],
  ['돈을 맡긴 은행','앞말의 몫을 80%로 올립니다. “돈을”과 “맡긴”이 금융 쪽으로 더해져 흰 원이 오른쪽 아래로 옮겨 갑니다.',()=>condition(0,80)],
  ['불에 볶은 은행','80%를 유지하고 앞말만 바꿉니다. “불에”와 “볶은”이 열매 쪽으로 더해져 최종 좌표가 왼쪽 위로 옮겨 갑니다.',()=>condition(1,80)],
  ['앞말의 몫 줄이기','같은 문장에서 앞말의 몫을 20%로 낮춥니다. 은행 자체의 몫이 커지면서 흰 원이 (2, 2)에 가까워집니다.',()=>condition(1,20)]
 ],animation);
}
const lesson=document.body.dataset.lesson || new URLSearchParams(location.search).get('lesson');
if(lesson==='earth')earth();else if(lesson==='attention')attention();else brain();

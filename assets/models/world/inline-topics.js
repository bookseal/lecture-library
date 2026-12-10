// The chapter ranges, choices and outcomes are owned by each reader-lab.
export function readInlineTopic(key,element) {
  return {
    values: Array.from(element.querySelectorAll('.lab-controls input,.lab-controls select'), control=>Number(control.value)),
    result: element.querySelector('.lab-result')?.textContent || ''
  };
}

const cream=0xf4e7ca, ink=0x354b5b, green=0x66bca8, blue=0x69aeca;
const gold=0xe9ad63, clay=0xc58267, wood=0x997052, pink=0xc77987;
function group(k,draw) {
  const index=k.group.children.length;
  draw();
  const children=k.group.children.slice(index);
  const set=new k.THREE.Group();
  set.add(...children);k.group.add(set);
  return set;
}
function board(k,x,y,z,w,h,color=cream){
  return k.box(x,y,z,w,h,.095,color);
}
function oval(k,x,y,z,w,h,d,color){
  const sphere=k.sphere(x,y,z,1,color);
  sphere.scale.set(w,h,d);return sphere;
}
function segment(k,x1,y1,z1,x2,y2,z2,r,color){
  const from=new k.THREE.Vector3(x1,y1,z1),to=new k.THREE.Vector3(x2,y2,z2);
  const delta=to.clone().sub(from),center=from.add(to).multiplyScalar(.5);
  const line=k.cylinder(center.x,center.y,center.z,r,r,delta.length(),color);
  line.quaternion.setFromUnitVectors(new k.THREE.Vector3(0,1,0),delta.normalize());
  return line;
}
function ring(k,x,y,z,r,t,color,horizontal=false){
  const mesh=new k.THREE.Mesh(new k.THREE.TorusGeometry(r,t,8,64),k.material(color));
  mesh.position.set(x,y,z);if(horizontal)mesh.rotation.x=Math.PI/2;
  k.group.add(mesh);return mesh;
}
function choose(k,variants){
  const objects=variants.map(draw=>group(k,draw));
  return ([choice])=>objects.forEach((obj,i)=>obj.visible=i===choice);
}
function lines(k,x,y,z,width,count=3) {
  for(let i=0;i<count;i++)board(k,x,y-i*.16,z,width*(1-(i%3)*.09),.038,ink);
}
function phone(k,x,y,z) {
  board(k,x,y,z,1.06,1.66,ink);board(k,x,y+.04,z+.065,.9,1.36,green);
  k.sphere(x,y-.73,z+.085,.043,cream);
}
function sheet(k,x,y,z,w=1.48,h=1.65){
  board(k,x,y,z,w,h);lines(k,x,y+h*.28,z+.07,w*.71,3);
}
function chair(k,x,z,color) {
  k.box(x,.52,z,.82,.14,.75,color);board(k,x,.91,z-.31,.82,.72,color);
  for(const dx of [-.33,.33])for(const dz of [-.24,.24])k.box(x+dx,.24,z+dz,.09,.48,.09,wood);
}
function figure(k,x,z,color) {
  k.cylinder(x,1.02,z,.24,.33,.72,color);k.sphere(x,1.64,z,.245,0xe4b69a);
}
function digits(k,x,y,z,text) { return k.label(text,x,y,z,Math.min(3.55,.28*text.length+.4)); }

function mix(k){
  k.box(0,.13,0,3.22,.25,2.35,ink);
  for(let i=0;i<5;i++){
    k.box(-1.4+i*.7,.27,0,.018,.025,2,cream);
    k.box(0,.27,-1+i*.5,2.8,.025,.018,cream);
  }
  segment(k,-1.4,.3,-1,1.4,.3,1,.02,gold);
  const bead=k.sphere(0,.42,0,.16,green);
  digits(k,-1.75,.93,-.95,'둘째 (0, 4)');digits(k,1.72,.93,.97,'첫째 (4, 0)');
  return ([p])=>bead.position.set(-1.4+2.8*p/100,.42,-1+2*p/100);
}
function lottery(k){
  const names=['에서','돈을','찾았다'];
  const columns=names.map((name,i)=>{
    const x=(i-1)*1.62;
    k.cylinder(x,.12,0,.57,.61,.19,ink);
    digits(k,x,.45,.75,name);
    return k.cylinder(x,1,0,.38,.38,1,[green,gold,pink][i]);
  });
  return ([temperature])=>{
    const weights=[2,1,0].map(s=>Math.exp(s/temperature)),sum=weights.reduce((a,b)=>a+b,0);
    columns.forEach((v,i)=>{const h=2.17*weights[i]/sum;v.scale.y=h;v.position.y=.23+h/2;});
  };
}
function messages(k){
  phone(k,-1.16,1.08,0);sheet(k,1.12,1.06,-.24);
  return choose(k,[
    ()=>{digits(k,-1.16,1.06,.23,'떨려');digits(k,1.12,.9,.02,'발표 전날');},
    ()=>{digits(k,-1.16,1.06,.23,'들어 줄래?');ring(k,1.12,1,-.04,.36,.035,gold);digits(k,1.12,1,.12,'10분');},
    ()=>{digits(k,-1.16,1.06,.23,'8시에 보자');board(k,1.12,1.05,-.01,.9,.66,gold);digits(k,1.12,1.05,.15,'오후 8시');}
  ]);
}
function replies(k){
  chair(k,-1.32,0,ink);chair(k,1.32,0,green);
  figure(k,-1.32,0,ink);figure(k,1.32,0,green);
  return choose(k,[
    ()=>{board(k,0,.69,.59,1.18,.66,clay);digits(k,0,.72,.8,'준비 부족?');digits(k,0,2.29,-.3,'준비가 부족했겠네');},
    ()=>{sheet(k,0,.76,.56,1.04,1.15);digits(k,0,.57,.75,'모의 면접');digits(k,0,2.29,-.3,'다음엔 연습부터 해 봐');},
    ()=>{digits(k,0,2.29,-.3,'어떤 순간이 힘들었어?');digits(k,1.32,1.98,.22,'…');}
  ]);
}
function invitation(k){
  board(k,0,1.22,-.25,3.65,2.14,wood);
  const phrases=['토요일에 수리 모임을 엽니다','고장 난 물건을 함께 고칩니다','쓸 만한 물건을 오래 쓰고 싶습니다'];
  const cards=phrases.map((text,i)=>group(k,()=>{board(k,0,0,-.12,3.33,.47,[blue,green,gold][i]);digits(k,0,0,.07,text);}));
  return ([choice])=>{const order=[[0,1,2],[1,2,0],[2,1,0]][choice];order.forEach((v,i)=>cards[v].position.y=1.9-i*.66);};
}
function recorder(k){
  const tv=group(k,()=>{board(k,1.1,1.16,-.34,1.72,1.18,ink);board(k,1.1,1.16,-.25,1.52,.98,blue);k.box(1.1,.31,-.32,.8,.15,.4,ink);});
  k.box(-1.12,.36,.14,1.47,.51,.75,ink);board(k,-1.15,.37,.54,.68,.09,cream);
  const cards=choose(k,[
    ()=>{sheet(k,1.08,1,-.1);digits(k,1.08,.87,.13,'오늘 출시');},
    ()=>{board(k,1.08,1,-.1,1.58,1.24);board(k,1.08,1,-.02,1.33,.93,blue);k.box(1.08,1,.07,.83,.35,.24,ink);digits(k,1.08,1.9,-.1,'구매 사진');},
    ()=>{phone(k,-1.15,1.35,-.46);digits(k,1.1,1.18,-.07,'이어 보기');}
  ]);
  return v=>{tv.visible=v[0]===2;cards(v);};
}
function hands(k){
  board(k,0,1.37,-.69,4.5,1.63,ink);
  k.cylinder(-1.15,1.38,-.52,0,.55,.79,cream);
  k.box(1.15,1.46,-.46,.11,.68,.1,gold);
  for(const a of [-.8,0,.8])k.box(1.15+.18*Math.sin(a),1.04,-.46,.075,.47,.1,gold).rotation.z=a;
  k.box(0,1.38,-.51,.32,.04,.05,cream);k.box(0,1.38,-.51,.04,.32,.05,cream);
  const replies=choose(k,[
    ()=>{segment(k,-1.75,.32,.74,-.95,1.13,.74,.068,wood);k.box(-1.79,.31,.74,.43,.5,.08,blue).rotation.z=-.8;digits(k,-1.2,1.55,.8,'왼손 · 삽');},
    ()=>{oval(k,1.15,.57,.6,.47,.32,.23,cream);k.sphere(1.52,.88,.6,.23,cream);k.sphere(1.57,1.08,.6,.11,pink);digits(k,1.25,1.55,.8,'오른손 · 닭');}
  ]);
  return replies;
}
function star(k){
  board(k,-.95,1.25,-.53,2.38,1.89,ink);board(k,-.95,1.25,-.46,2.2,1.72,0xa9cad2);
  function point(i){const a=i*Math.PI/5+Math.PI/2,r=i%2?.32:.7;return [-.95+Math.cos(a)*r,1.26+Math.sin(a)*r,-.36];}
  for(let i=0;i<10;i++)segment(k,...point(i),...point(i+1),.025,cream);
  const errors=Array.from({length:12},(_,i)=>k.sphere(.57+(i%4)*.36,.33+Math.floor(i/4)*.32,.55,.093,clay));
  digits(k,1.1,1.8,.05,'다음 날 이탈 횟수');
  const notes=['떠올리지 못함','어제 장면을 떠올림'].map(t=>digits(k,-.95,.44,.74,t));
  return ([n,r])=>{errors.forEach((v,i)=>v.visible=i<n);notes.forEach((v,i)=>v.visible=i===r);};
}
function ledger(k){
  for(const x of [-1.5,-.5])sheet(k,x,1,-.28,.98,1.42);
  digits(k,-1.5,.88,-.13,'+100');digits(k,-.5,.88,-.13,'−100');
  k.box(1.13,.085,.49,1.62,.15,2.3,wood);
  const steps=Array.from({length:5},(_,i)=>oval(k,1.12+(i%2-.5)*.4,.18,1.33-i*.42,.11,.055,.18,cream));
  digits(k,1.13,1.86,-.45,'다시 걸었던 날');
  return ([n])=>steps.forEach((v,i)=>v.visible=i<n);
}
function umbrella(k){
  k.cylinder(-.91,.84,-.15,.048,.048,1.6,wood);k.cylinder(-.91,1.76,-.15,0,1.04,.55,gold);
  phone(k,1.12,1.06,0);
  const rain=Array.from({length:15},(_,i)=>oval(k,-1.96+i%5*.49,2.05+Math.floor(i/5)*.23,-.2+(i%3)*.25,.025,.075,.025,blue));
  const thanks=digits(k,1.12,1.04,.18,'고마워');
  return ([weather,reply])=>{rain.forEach(v=>v.visible=weather===0);thanks.visible=reply===0;};
}
function writing(k){
  board(k,0,1.18,-.26,2.65,1.96);
  segment(k,1.64,.19,.45,2.07,1.66,.45,.069,gold);
  return choose(k,[
    ()=>{for(let i=0;i<3;i++){digits(k,-.84,1.7-i*.48,0,String(i+1));lines(k,.19,1.72-i*.48,-.15,1.35,2);}ring(k,-.84,1.22,.1,.21,.035,pink);},
    ()=>{for(let i=0;i<3;i++){board(k,(i-1)*.76,1.23,-.1,.68,.58,[gold,green,blue][i]);digits(k,(i-1)*.76,1.23,.05,['인물','사건','결말'][i]);}},
    ()=>{for(let i=0;i<4;i++){board(k,(i%2-.5)*.69,1.82-i*.4,-.1,1.48,.27,i%2?blue:green);lines(k,(i%2-.5)*.69,1.82-i*.4,.01,.98,1);}}
  ]);
}
function study(k){
  return choose(k,[
    ()=>{sheet(k,0,1.08,0,2.25,1.87);digits(k,0,1.87,.18,'이번 학기 강의계획서');digits(k,0,.9,.17,'수업 언어');},
    ()=>{k.box(-.82,.54,0,1.3,.91,1.02,cream);k.cylinder(-.82,1.24,0,0,1.02,.72,clay);for(let i=0;i<4;i++)k.cylinder(.94,.12+i*.15,.26,.39,.39,.13,gold);digits(k,.8,1.82,0,'기숙사 요금 · 입주 조건');},
    ()=>{board(k,0,1.13,0,2.21,1.45,ink);board(k,0,1.13,.07,2,.98,blue);k.box(0,.34,.46,2.18,.11,.95,ink);digits(k,0,1.14,.19,'공개 강의 듣기');}
  ]);
}
function returns(k){
  const parcel=group(k,()=>{k.box(-1,.57,0,1.31,1.04,1.02,wood);k.box(-1,1.1,0,.24,.035,1.02,gold);});
  const wet=oval(k,-1.25,.29,.53,.34,.2,.027,0x585043);
  sheet(k,1.08,1.05,-.1);
  const labels=['반품 1건','포장 문제','비 오는 날 상자가 젖었어요'].map(s=>digits(k,1.08,.91,.15,s));
  return ([choice])=>{parcel.visible=choice>0;wet.visible=choice===2;labels.forEach((v,i)=>v.visible=i===choice);};
}
function coffee(k){
  k.cylinder(-1,.33,0,.37,.28,.58,cream);
  ring(k,-.61,.37,.02,.17,.043,cream);
  k.cylinder(-1,.93,0,.51,.1,.62,wood);
  k.cylinder(-1,1.23,0,.46,.46,.04,0x554030);
  return choose(k,[
    ()=>{board(k,1.05,.84,0,1.08,1.46,ink);board(k,1.05,1.28,.09,.82,.36,green);for(let i=0;i<9;i++)board(k,.79+(i%3)*.26,.96-Math.floor(i/3)*.21,.11,.17,.13,cream);digits(k,1.05,1.95,0,'주문 확인');},
    ()=>{ring(k,1.05,.88,0,.53,.075,ink);segment(k,1.05,.88,.07,1.29,1.16,.07,.035,pink);digits(k,1.05,1.95,0,'추출 관찰');},
    ()=>{sheet(k,1.05,.93,0,1.42,1.59);for(let i=0;i<4;i++)oval(k,.64+i*.21,.66,.19,.09,.14,.055,wood);digits(k,1.05,1.95,0,'취향 질문');}
  ]);
}
function trucks(k){
  const vehicles=Array.from({length:6},(_,i)=>group(k,()=>{
    const x=(i%3-1)*1.65,z=(Math.floor(i/3)-.5)*1.32;
    k.box(x,.31,z,1.42,.17,.72,ink);k.box(x-.53,.59,z,.35,.48,.72,blue);
    for(const dx of [-.45,.45])for(const dz of [-.34,.34]){
      const wheel=k.cylinder(x+dx,.22,z+dz,.18,.18,.09,ink);wheel.rotation.x=Math.PI/2;
    }
  }));
  const boxes=Array.from({length:12},()=>k.box(0,0,0,.26,.25,.26,gold));
  return ([cap])=>{
    vehicles.forEach((v,i)=>v.visible=i<Math.ceil(12/cap));
    boxes.forEach((v,i)=>{
      const car=Math.floor(i/cap),slot=i%cap;
      v.position.set((car%3-1)*1.65-.15+(slot%3)*.28,.54,(Math.floor(car/3)-.5)*1.32+(Math.floor(slot/3)-.5)*.28);
    });
  };
}
function clock(k){
  const hands=[-1.21,1.21].map((x,i)=>{
    ring(k,x,1.18,-.1,.85,.065,i?green:ink);
    for(let h=0;h<12;h++){
      const a=h*Math.PI/6;
      k.sphere(x+.75*Math.sin(a),1.18+.75*Math.cos(a),-.08,.04,ink);
    }
    digits(k,x,2.39,0,i?'주말 수면 중간':'평일 수면 중간');
    return group(k,()=>{k.box(0,.3,0,.053,.62,.07,gold);});
  });
  return ([offset])=>hands.forEach((v,i)=>{v.position.set(i?1.21:-1.21,1.18,.02);v.rotation.z=-(3.5+i*offset)*Math.PI/6;});
}
function ice(k){
  k.box(0,.25,0,4.5,.42,1.7,blue);
  const sheet=k.box(0,.49,0,1,.09,1.7,cream);
  k.sphere(-2,2.19,-.3,.31,gold);
  segment(k,-1.75,1.96,-.25,-.28,.57,0,.045,gold);
  const ray=segment(k,-.28,.56,.03,1.55,2.14,.05,.08,gold);
  return ([p])=>{sheet.visible=p>0;sheet.scale.x=4.5*p/100;sheet.position.x=-2.25+sheet.scale.x/2;ray.scale.x=ray.scale.z=(10+.5*p)/25;};
}
function ridge(k){
  const slabs=[-1,1].map(side=>group(k,()=>{
    k.box(side*.72,.45,0,1.44,.84,1.74,wood);
    k.box(side*.72,.89,0,1.44,.08,1.74,green);
    for(let i=0;i<3;i++)k.cylinder(side*(.24+.4*i),1.15,-.23,0,.28,.47,clay);
  }));
  const ocean=k.box(0,.33,0,1,.6,1.73,blue);
  return ([speed,years])=>{const w=2.82*speed*years/800;ocean.visible=w>0;ocean.scale.x=w;slabs.forEach((v,i)=>v.position.x=(i-.5)*w);};
}
function tracks(k){
  const unit=.023,r=20*unit,start=-2.35;
  k.box(start+100*unit,.13,-.46,200*unit,.09,.12,ink);
  ring(k,start,.17,.75,r,.042,ink,true);
  const a=k.sphere(0,.26,0,.1,green),b=k.sphere(0,.26,0,.1,green);
  k.sphere(start,.2,-.46,.07,pink);k.sphere(start,.2,.75-r,.07,pink);
  return ([t,speed])=>{const d=t*speed,angle=d/20;a.position.set(start+d*unit,.27,-.46);b.position.set(start+r*Math.sin(angle),.27,.75-r*Math.cos(angle));};
}
function division(k){
  const cells=Array.from({length:16},(_,i)=>k.box(0,.33,0,1,.46,1,i?cream:clay));
  const nuclei=Array.from({length:16},()=>k.sphere(0,.59,0,.1,wood));
  return ([n])=>{
    const count=2**n,cols=2**Math.ceil(n/2),rows=count/cols,w=3.8/cols,d=1.84/rows;
    cells.forEach((v,i)=>{
      const nucleus=nuclei[i];v.visible=nucleus.visible=i<count;
      v.scale.set(w-.023,.46,d-.023);v.position.set(-1.9+(i%cols+.5)*w,.33,-.92+(Math.floor(i/cols)+.5)*d);
      nucleus.position.set(v.position.x,.59,v.position.z);
    });
  };
}

const topics={
  '2-c3':[mix,'두 값 사이의 구슬','두 자리의 V를 격자의 양 끝에 놓았습니다. 첫 자리의 몫이 늘면 구슬이 그 값으로 다가갑니다.'],
  '2-c4':[lottery,'다음 표현의 세 확률통','통의 높이는 세 후보가 뽑힐 확률입니다. 온도를 바꿔 세 높이가 얼마나 비슷해지는지 보세요.'],
  '3-c3':[messages,'발표 전날의 휴대전화','동료의 휴대전화로 전한 말에서 부탁의 내용과 시간을 알 수 있는지 보세요.'],
  '3-c4':[replies,'면접 이야기를 듣는 두 자리','첫 대답에 따라 두 의자 사이에 놓이는 단서가 달라집니다. 친구의 실제 반응은 아직 열려 있습니다.'],
  '4-c1':[invitation,'동네 게시판의 수리 초대장','세 띠는 같은 문장입니다. 모임의 이유가 어느 높이에서 처음 보이는지 찾아보세요.'],
  '4-c3':[recorder,'이웃집 방송 녹화기','판매 공지와 구매 사진, 방송을 이어 보는 장면이 각각 무엇을 알려 주는지 비교하세요.'],
  '5-c1':[hands,'시야와 손의 실험대','실험 참가자가 선택한 손을 바꿔 겨울 풍경과 닭발 중 어느 단서에 맞는 물건이 나오는지 보세요.'],
  '5-c9':[star,'별을 비추는 연습 거울','오른쪽 구슬 하나는 다음 날 경계 이탈 한 번입니다. 첫날은 8회였고 어제 장면의 회상은 따로 기록합니다.'],
  '6-c3':[ledger,'두 장의 장부와 산책길','다시 지난 날마다 길에 발자국이 하나 남습니다. 같은 합계에서 길 위의 기록은 어떻게 달라질까요?'],
  '6-c5':[umbrella,'빌려준 우산과 저녁 연락','우산은 계속 그 자리에 있습니다. 빗방울과 휴대전화에 남은 연락을 따로 바꾸어 보세요.'],
  '7-c1':[writing,'저녁 책상에 남은 종이','답안의 풀이, 사건의 순서, 두 사람의 대사에서 다음 날 고쳐 쓸 수 있는 부분을 찾아보세요.'],
  '7-c7':[study,'유학을 알아보는 책상','강의계획서와 기숙사 요금표, 공개 강의 중 지금 궁금한 질문을 확인할 자료를 고르세요.'],
  '8-c3':[returns,'반품 상자를 설명하는 기록','건수, 포장 분류, 고객의 말에서 어디까지 상자의 상태를 확인할 수 있는지 비교하세요.'],
  '8-c5':[coffee,'점심시간의 드립 카페','계산기와 타이머, 원두 메뉴판 중 하나를 놓고 직원이 손님이나 커피에서 살필 일을 확인하세요.'],
  '9-c5':[trucks,'짐 열두 개를 실은 화물차','한 대에 실을 수 있는 수를 바꿔 마지막 차의 짐과 필요한 차량 수를 세어 보세요.'],
  '9-c6':[clock,'평일과 주말의 수면 시계','두 시계는 일곱 시간 수면의 가운데 시각을 가리킵니다. 주말의 취침과 기상을 함께 늦춰 보세요.'],
  '10-c6':[ice,'햇빛을 받는 얼음 바다','흰 면적은 얼음의 몫입니다. 되돌아가는 광선의 굵기로 전체 표면에서 반사하는 에너지를 비교하세요.'],
  '10-c13':[ridge,'벌어지는 두 지각판','주어진 속도는 양쪽 사이의 거리가 늘어나는 속도입니다. 시간을 바꾸고 가운데 새로 열린 너비를 보세요.'],
  '11-c2':[tracks,'직선과 원형 표식 트랙','같은 시간을 같은 속력으로 달린 두 표식이 작은 출발점에서 얼마나 떨어지는지 비교하세요.'],
  '11-c5':[division,'같은 공간을 나누는 세포 블록','전체 면적을 고정한 직사각형 모형입니다. 분열할 때마다 진한 블록 하나가 차지하는 몫을 보세요.']
};
const scenes=Object.fromEntries(Object.entries(topics).map(([key,value])=>['inline-'+key+'-interactive',value]));
export const inlineNotes=Object.fromEntries(Object.entries(scenes).map(([key,[,title,note]])=>[key,[title,note]]));
export function buildInlineTopic(kit,key) {
  const update=scenes[key][0](kit);
  return state=>update(state.values);
}

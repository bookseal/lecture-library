export const topicNotes = {
  'ep1-polarizers': ['회전하는 편광 필터', '흰 선은 각 판의 투과축입니다. 필터를 지난 빛의 세기를 광선 굵기로 비교하세요.'],
  'ep2-lab': ['은행 창구와 은행 열매', '돈과 열매가 놓인 진열대 사이에서 흰 표식이 어느 쪽으로 움직이는지 보세요. 위치는 예시 좌표의 금융·열매 성분 차이입니다.'],
  'ep3-lab': ['발표 원고를 펼친 동료', '첫 문단을 내밀면 동료의 오늘 일정에 따라 함께 읽을 자리가 생기는지 살펴보세요.'],
  'ep4-lab': ['동네 수리 모임', '초대장의 첫 문장과 수리 도구를 쥔 사람이 어떻게 짝을 이루는지 살펴보세요.'],
  'ep5-lab': ['두 시야의 자극 제시대', '가운데 십자를 기준으로 단서를 나눕니다. 응답에 쓰인 쪽은 이 참가자를 가정한 모형입니다.'],
  'ep6-lab': ['씨를 심은 관찰 화분', '농부가 준 물과 그 뒤에 내린 비를 따로 바꾸고, 흙의 색과 싹, 고인 물을 보세요.'],
  'ep7-lab': ['만화가의 스케치 책상', '참고 그림, 두 컷, 여덟 쪽 가운데 오늘 끝낼 분량을 고르고 무엇을 기록할지 비교하세요.'],
  'ep8-lab': ['축제 입구의 안내판', '수정 전후 표식의 위치를 비교하고 현장 확인과 지도 수정 담당자를 찾아보세요.'],
  'ep9-lab': ['종아리에서 미토콘드리아까지', '표본을 바꾸면 확대 배율도 바뀝니다. 옆의 구슬 하나는 사용할 수 있는 ATP 한 모형 단위입니다.'],
  'ep10-lab': ['퇴적 수조의 층', '한 주기씩 쌓고 단면을 여세요. 같은 양의 퇴적물에서 매트가 있을 때와 없을 때의 두께를 비교하세요.'],
  'ep10-accretion': ['충돌로 자라는 천체', '다가오는 조각이 가운데에 닿을 때 질량이 늘어납니다. 단계마다 배율이 바뀌며 크기와 시간은 축척에 맞추지 않았습니다.'],
  'ep11-lab': ['같은 크기의 발생 표본', '같은 테두리 안에 몇 세포가 들어가는지 보세요. 배반포에서는 앞쪽 층을 열어 속세포덩이를 찾으세요.']
};

export function readTopic() { return window.readLabWorld?.() ?? {}; }
export function isTopicPlaying() {
  return window.readLabWorld?.().playing ?? (document.getElementById('guidePlay')?.textContent === '일시정지');
}

const teal = 0x60c6b3, gold = 0xf0b45f, navy = 0x334d63, cream = 0xf8ecd0, wood = 0xa67450;
function assembly(k, build) {
  const start = k.group.children.length;
  build();
  const members = k.group.children.slice(start);
  const group = new k.THREE.Group();
  group.add(...members);
  k.group.add(group);
  return group;
}
function oval(k, x, y, z, sx, sy, sz, color) {
  const object = k.sphere(x,y,z,1,color);
  object.scale.set(sx,sy,sz);
  return object;
}
function person(k,x,color) {
  return assembly(k,()=>{
    k.cylinder(x,.72,-.4,.27,.4,.86,color);
    k.sphere(x,1.48,-.4,.28,0xe7b48f);
    oval(k,x,1.62,-.43,.29,.17,.28,0x473b36);
  });
}
function polarizers(k) {
  k.box(-2.65,1,0,.65,.65,.64,navy);
  k.box(2.7,1,0,.15,1.3,1.25,navy);
  const detector=k.sphere(2.55,1,0,.14,cream);
  const panels=Array.from({length:3},()=>assembly(k,()=>{
    k.box(0,.08,0,.47,.16,.85,navy);
    k.box(0,.48,0,.13,.8,.13,navy);
    const disc=k.cylinder(0,1,0,.66,.66,.12,teal);
    disc.rotation.z=Math.PI/2;
    k.box(-.09,1,0,.06,1.18,.065,cream);
  }));
  const beams=Array.from({length:4},()=>k.box(0,1,0,1,1,1,gold));
  return ({filters,readings,boundary})=>{
    if(!filters)return;
    const centers=filters.length===2?[-.9,.9]:[-1.45,0,1.45];
    panels.forEach((p,i)=>{
      p.visible=i<filters.length;
      if(!p.visible)return;
      p.position.x=centers[i];
      p.children[3].rotation.x=filters[i].angle*Math.PI/180;
      p.children[2].material.color.setHex(filters[i].adjustable?gold:teal);
      p.children[0].material.color.setHex(i===boundary||i===boundary-1?0x7192a3:navy);
    });
    const ends=[-2.35,...centers,2.56];
    beams.forEach((beam,i)=>{
      beam.visible=i<readings.length && readings[i]>0;
      if(!beam.visible)return;
      beam.position.x=(ends[i]+ends[i+1])/2;
      const width=.24*Math.sqrt(readings[i]);
      beam.scale.set(ends[i+1]-ends[i],width,width);
    });
    detector.material.color.setHex(readings.at(-1)>0?gold:0x485463);
  };
}
function attention(k) {
  k.box(-2,.4,-.45,1.55,.8,.95,wood);
  for(let i=0;i<5;i++)k.cylinder(-2,.85+i*.075,-.45,.33,.33,.07,gold);
  k.cylinder(2,.42,-.4,.69,.36,.52,wood);
  for(let i=0;i<6;i++)oval(k,2+.35*Math.cos(i),.72+.11*(i%2),-.4+.33*Math.sin(i),.2,.17,.14,gold);
  k.label('금융',-2,1.75,-.55,1.05);k.label('열매',2,1.75,-.55,1.05);
  k.box(0,.12,.3,4.5,.09,.18,navy);
  const marker=k.sphere(0,.29,.3,.17,cream);
  const words=['돈을','맡긴','불에','볶은','은행'];
  const tiles=words.map((word,i)=>assembly(k,()=>{
    const x=[-1.65,0,-1.65,0,1.65][i];k.box(x,.13,1.1,1.3,.18,.55,navy);
    k.label(word,x,.48,1.1,1);
  }));
  return ({context=0,share=0,token=0})=>{
    marker.position.x=(context?1:-1)*1.92*share;
    tiles.forEach((tile,i)=>{
      tile.visible=i===4||Math.floor(i/2)===context;
      tile.children[0].material.color.setHex((i===4?2:i%2)===token?teal:navy);
    });
  };
}
function conversation(k) {
  person(k,-1.65,teal);const colleague=person(k,1.65,navy);
  k.box(0,.54,.52,4.8,.14,1.06,wood);
  for(const x of [-2,2])k.box(x,.26,.52,.12,.5,.5,wood);
  const paper=k.box(0,.65,.5,.85,.045,.73,cream);
  const lines=[0,1,2].map(i=>k.box(0,.68,.32+i*.14,.55,.018,.025,navy));
  const speech=['혼자 해도 괜찮아','첫 문단만 들어 줄래?','그래, 알겠어','응, 지금 들어 볼게','오늘은 약속이 있어'].map((v,i)=>k.label(v,i<2?-1.5:1.5,2.15,-.4,2.55));
  return ({conditions:[ask,busy]=[0,0]})=>{
    const x=ask?(busy?-.6:0):-1.55;paper.position.x=x;lines.forEach(v=>v.position.x=x);
    colleague.position.z=ask&&!busy?.46:0;
    speech.forEach((v,i)=>v.visible=i===ask||i===(ask?busy?4:3:2));
  };
}
function repair(k) {
  person(k,-1.8,navy);person(k,1.8,teal);
  k.label('전문가',-1.8,1.95,-.45,1);k.label('물건 주인',1.8,1.95,-.45,1.2);
  k.box(0,.48,.52,4.6,.18,1.05,wood);
  for(const x of [-1.95,1.95])k.box(x,.23,.52,.18,.46,.65,wood);
  const appliance=assembly(k,()=>{
    k.box(0,.84,.52,.83,.48,.56,cream);k.box(0,.99,.82,.48,.1,.04,navy);
  });
  const tool=assembly(k,()=>{
    k.cylinder(.47,1.13,.65,.075,.075,.45,navy);k.cylinder(.47,1.5,.65,.13,.13,.32,gold);
  });
  const signs=['토요일 수리 모임','누구나 자기 물건을 고치도록'].map(t=>k.label(t,0,2.55,-.75,3.4));
  return ({conditions:[why,owner]=[0,0]})=>{
    appliance.position.x=tool.position.x=owner?1.17:-1.17;
    signs.forEach((v,i)=>v.visible=i===why);
  };
}
function brain(k) {
  k.box(0,1.22,-.75,4.95,1.98,.18,navy);
  k.box(0,1.25,-.62,.34,.05,.05,cream);k.box(0,1.25,-.62,.05,.34,.05,cream);
  const snow=assembly(k,()=>{for(const [x,r] of [[-.28,.41],[.22,.5]]) {
    k.cylinder(x,1.22,-.47,0,r,.77,0x8fb1c0);k.cylinder(x,1.46,-.47,0,r*.39,.3,cream);
  }});
  const foot=assembly(k,()=>{
    k.box(0,1.36,-.51,.12,.58,.1,gold);
    for(const a of [-.83,0,.83]){const toe=k.box(.19*Math.sin(a),.99,-.51,.08,.45,.12,gold);toe.rotation.z=a;}
  });
  const response=['왼손 · 삽','왼손 · 닭','오른손 · 삽','오른손 · 닭','말 · 눈 풍경','말 · 닭발'].map(v=>k.label(v,0,1.03,1.05,2));
  const hemi=[-.45,.45].map(x=>oval(k,x,.47,.66,.41,.35,.56,teal));
  k.label('왼쪽 시야',-1.35,2.43,-.74,1.3);k.label('오른쪽 시야',1.35,2.43,-.74,1.3);
  return ({stage,swapped,mode=0})=>{
    snow.visible=foot.visible=['preview','flash','observed'].includes(stage);
    snow.position.x=swapped?1.35:-1.35;foot.position.x=-snow.position.x;
    const cue=mode===0?Number(swapped):Number(!swapped);
    response.forEach((v,i)=>v.visible=stage==='observed'&&i===2*mode+cue);
    hemi.forEach((v,i)=>v.material.color.setHex(stage==='preview'||(stage==='observed'&&i===Number(mode===0))?teal:navy));
  };
}
function planter(k) {
  k.box(0,.36,0,3.7,.7,1.65,wood);
  const soil=k.box(0,.74,0,3.46,.22,1.43,wood);
  const seed=oval(k,0,.88,0,.13,.075,.1,gold);
  const sprout=assembly(k,()=>{
    k.cylinder(0,1.15,0,.045,.065,.66,teal);
    for(const n of [-1,1]){const leaf=oval(k,n*.2,1.39,0,.27,.13,.08,0x84c87e);leaf.rotation.z=n*.43;}
  });
  const pool=k.box(0,.9,0,3.37,.065,1.39,0x61bad3);
  const watering=k.label('심을 때 물을 줌',-1.6,1.9,0,1.9);
  const drops=Array.from({length:16},(_,i)=>oval(k,(i%8-3.5)*.4,1.76+(i%3)*.16,Math.floor(i/8)*.65-.3,.035,.1,.035,0x76b7d4));
  return ({conditions:[water,weather]=[0,0]})=>{
    soil.material.color.setHex(water||weather?0x5e4639:0xac805b);
    watering.visible=!!water;seed.visible=weather===0;sprout.visible=weather===1;pool.visible=weather===2;
    drops.forEach(d=>d.visible=weather===1);
  };
}
function sketch(k) {
  const pages=Array.from({length:8},(_,i)=>assembly(k,()=>{
    k.box(0,0,0,1.01,.06,1.24,cream);
    oval(k,0,.05,-.1,.29,.035,.35,0xe7b48f);
    for(const x of [-.11,.11])k.sphere(x,.09,-.2,.037,navy);
    k.box(0,.09,.02,.18,.024,.035,navy).rotation.y=i%2?.42:-.42;
  }));
  k.box(2.02,.12,.23,1.06,.15,1.4,navy);
  k.label('오늘 20분',2.02,1.82,0,1.42);
  const records=['걸린 시간','즐거웠던 표정'].map(t=>k.label(t,2.02,.92,.23,1.47));
  const mark=k.sphere(2.03,.28,.23,.13,gold);
  const titles=['참고 그림 모으기','표정 두 컷 그리기','여덟 쪽 그리기'].map(t=>k.label(t,-.85,1.82,0,2.32));
  return ({conditions:[task,record]=[0,0]})=>{
    pages.forEach((p,i)=>{
      p.visible=i<[3,2,8][task];
      const column=task===0?i:task===1?i:i%4;
      p.position.set(-1.85+column*(task===0?.62:task===1?1.22:.77),.18+i*.035,task===2?(Math.floor(i/4)-.5)*1.0:0);
      p.rotation.y=task===0?(i-1)*.26:0;
    });
    titles.forEach((v,i)=>v.visible=i===task);records.forEach((v,i)=>v.visible=i===record);mark.visible=!!record;
  };
}
function festival(k) {
  function map(before){
    return assembly(k,()=>{
      k.box(0,1,-.32,2.24,1.48,.09,cream);
      for(const x of [-.94,.94])k.box(x,.22,-.32,.11,.44,.15,wood);
      const path=k.box(0,.97,-.23,1.87,.15,.05,navy);path.rotation.z=.29;
      k.sphere(before?.62:-.69,before?1.15:.76,-.16,.14,gold);
      k.label(before?'수정 전':'현재 지도',0,2.02,-.32,1.46);
    });
  }
  const old=map(true),current=map(false);
  const memo=k.label('입구에서 계단이 보이도록',0,.42,1.2,2.85);
  const signatures=['축제 준비팀','현장 지수 · 지도 민호'].map(t=>k.label(t,0,2.54,-.4,2.64));
  return ({conditions:[history,roles]=[0,0]})=>{
    old.visible=memo.visible=!!history;old.position.x=-1.35;current.position.x=history?1.35:0;
    signatures.forEach((s,i)=>s.visible=i===roles);
  };
}
function muscle(k) {
  const stages=[
    assembly(k,()=>{
      for(const x of [-.41,.41])oval(k,x,.99,0,.44,.83,.42,0xe98f80);
      k.cylinder(0,.28,0,.32,.16,.49,cream);
    }),
    assembly(k,()=>{
      for(let i=0;i<13;i++){
        const a=i*2.4,r=Math.sqrt(i)*.19;
        const fiber=k.cylinder(r*Math.cos(a),1+r*Math.sin(a),0,.18,.18,1.58,0xea9d8a);
        fiber.rotation.x=Math.PI/2;
      }
    }),
    assembly(k,()=>{
      for(let i=0;i<7;i++){
        const x=(i%4-1.5)*.29,y=.82+Math.floor(i/4)*.29;
        const fiber=k.cylinder(x,y,0,.13,.13,1.92,0xc5736b);fiber.rotation.x=Math.PI/2;
        for(let j=0;j<5;j++) {
          const band=k.cylinder(x,y,-.74+j*.36,.137,.137,.07,cream);band.rotation.x=Math.PI/2;
        }
      }
      oval(k,.81,.88,.22,.19,.17,.39,gold);
    }),
    assembly(k,()=>{
      oval(k,0,.8,.03,1.28,.47,.63,0xcb8d53);
      oval(k,0,1.03,.1,1.1,.33,.53,0xffce78);
      for(let i=0;i<9;i++){
        const fold=k.box((i-4)*.21,1.32,.05,.08,.08,.58,0xbe774d);fold.rotation.y=(i%2?1:-1)*.43;
      }
    })
  ];
  stages.forEach(s=>s.position.x=-.82);
  const atp=Array.from({length:6},(_,i)=>k.sphere(1.42+(i%2)*.38,.26+Math.floor(i/2)*.35,.2,.16,gold));
  k.label('ATP',1.63,1.65,.2,1.05);
  return ({stage=0,stock=0,inPulse})=>{
    stages.forEach((s,i)=>{s.visible=i===stage;s.scale.set(1,inPulse&&i<3?.86:1,1);});
    atp.forEach((s,i)=>s.visible=i<stock);
  };
}
function sediment(k) {
  k.box(0,.13,0,4.54,.25,2.04,wood);
  for(const x of [-2.19,2.19])for(const z of [-.94,.94])k.box(x,1.12,z,.085,2.22,.085,navy);
  k.box(0,.29,0,4.28,.1,1.83,wood);
  const sheets=Array.from({length:10},()=>k.box(0,0,0,4.24,1,1.76,wood));
  const surface=k.box(0,0,0,4.25,.034,1.77,teal);
  const grains=Array.from({length:27},(_,i)=>k.sphere((i*13%29-14)*.14,0,(i*7%13-6)*.12,.042,gold));
  return ({layers=[],mat=true,cut=false,selected=-1,load=2,growth=1})=>{
    let height=.34;
    sheets.forEach((s,i)=>{
      const l=layers[i];s.visible=!!l;
      if(!l)return;
      const thickness=l.amount*(l.mat?.061:.038)*(i===layers.length-1?growth:1);
      s.scale.y=Math.max(.001,thickness);
      s.position.y=height+thickness/2;height+=thickness;
      s.material.color.setHex(cut&&i===selected?0xffe59c:[0xba8961,0xd9ac76,0x956d56][(l.amount+i)%3]);
    });
    surface.visible=mat;surface.position.y=height+.017;
    grains.forEach((g,i)=>{
      g.visible=!cut&&i<load*9;
      g.position.y=height+.16+(1-growth)*.7+(i*17%19)*.026;
    });
  };
}
function accretion(k) {
  const body=k.sphere(0,1.08,0,1,wood);
  const crust=Array.from({length:34},(_,i)=>{
    const y=1-2*(i+.5)/34,r=Math.sqrt(1-y*y),a=i*2.4;
    const grain=k.sphere(0,0,0,.23,i%3===0?gold:wood);
    return {grain,x:r*Math.cos(a),y,z:r*Math.sin(a)};
  });
  const incoming=Array.from({length:4},()=>k.sphere(0,0,0,.14,cream));
  const impact=k.sphere(0,0,0,.19,0xffcf79);
  return ({stage=0,mass,initialMass,objects=[],flash,impactAngle})=>{
    if(!initialMass)return;
    const radius=Math.min(.97,.59*Math.cbrt(mass/initialMass));
    body.scale.setScalar(radius);body.material.color.setHex([0xc79e73,0xa3866c,0x857e74,0xb77554][stage]);
    crust.forEach(({grain,x,y,z})=>{
      grain.visible=stage<2;grain.position.set(radius*x,1.08+radius*y,radius*z);grain.scale.setScalar(stage===0?.214:.152);
    });
    incoming.forEach((v,i)=>{
      const b=objects[i];if(!b)return;
      const a=b.angle+.42*b.t,d=radius+(1-b.t)*1.82;
      v.position.set(Math.cos(a)*d,1.08+.21*Math.sin(a),Math.sin(a)*d*.7);v.scale.setScalar(.09+stage*.017);
    });
    impact.visible=stage>1&&flash>.05;
    if(impact.visible)impact.position.set(Math.cos(impactAngle)*radius,1.19,Math.sin(impactAngle)*radius);
  };
}
function birth(k) {
  const shell=assembly(k,()=>{
    const ring=new k.THREE.Mesh(new k.THREE.TorusGeometry(1.04,.034,8,64),k.material(teal));
    ring.position.y=1.22;k.group.add(ring);
    const other=ring.clone();other.rotation.x=Math.PI/2;k.group.add(other);
  });
  const cells=Array.from({length:8},()=>k.sphere(0,1.22,0,1,0xe59a85));
  const outer=Array.from({length:58},(_,i)=>{
    const y=1-2*(i+.5)/58,a=i*2.4,r=Math.sqrt(1-y*y);
    return k.sphere(.91*r*Math.cos(a),1.22+.91*y,.91*r*Math.sin(a),.245,teal);
  });
  const inner=Array.from({length:8},(_,i)=>k.sphere(-.32+(i%2)*.22,1.25+(i%3)*.16,-.21+Math.floor(i/4)*.18,.185,gold));
  return ({stage=0,cut=0})=>{
    const count=2**stage; shell.visible=stage<4;
    cells.forEach((v,i)=>{
      v.visible=stage<4 && i<count;if(!v.visible)return;
      const radius=[.92,.62,.48,.4][stage],side=n=>(i & n)?1:-1;
      v.scale.setScalar(radius);v.position.set(stage>0?side(1)*(.98-radius):0,1.22+(stage>=2?side(2)*.35:0),stage>=3?side(4)*.35:0);
    });
    outer.forEach(v=>v.visible=stage===4 && (cut===0||v.position.z<1.16-cut*.013));
    inner.forEach(v=>v.visible=stage===4);
  };
}
const builders={
  'ep1-polarizers':polarizers,'ep2-lab':attention,'ep3-lab':conversation,'ep4-lab':repair,
  'ep5-lab':brain,'ep6-lab':planter,'ep7-lab':sketch,'ep8-lab':festival,'ep9-lab':muscle,
  'ep10-lab':sediment,'ep10-accretion':accretion,'ep11-lab':birth
};
export function buildTopic(kit,key) { return builders[key](kit); }

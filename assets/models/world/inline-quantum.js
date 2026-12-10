// One slider controls both the chapter's measured result and its tabletop companion.
const descriptions = {
  1:['2초 뒤의 수레','속도를 바꾸고 수레의 앞 표식 아래에서 도착 위치를 읽으세요. 눈금 하나는 1 m입니다.'],
  2:['두 펄스의 중첩','뒤의 두 줄은 각 펄스의 높이, 앞줄은 같은 위치에서 더한 높이입니다.'],
  3:['나란히 놓은 두 물결','두 물결의 마루가 정렬되는지 보고, 앞줄의 합성파와 비교하세요.'],
  7:['기체 입자 사이의 눈금','네 중심의 간격을 고정한 채 온도를 낮추세요. 각 중심에 걸친 물결의 폭은 열적 파장에 비례합니다.'],
  9:['고리를 따라 놓은 파형','금빛 이음새 양쪽에서 높이가 일치하는지 보세요. 높이는 파동함수의 값입니다.'],
  12:['검출판에 남은 흔적','검출 횟수를 늘려 두 띠가 생기는 과정을 보세요. 각 점은 본문의 모의 기록 한 건입니다.'],
  13:['세 장의 편광판','가운데 판의 흰 투과축을 돌리고, 마지막 판 뒤 빛의 굵기를 비교하세요.'],
  14:['편광판의 두 배열','같은 각도의 판을 교차한 두 판 사이에 놓은 줄과 맨 뒤에 놓은 줄을 비교하세요.'],
  16:['두 측정축의 방향','왼쪽 축을 고정하고 오른쪽 축을 기울이세요. 화살표는 각 장치의 측정 방향입니다.'],
  18:['반가산기의 깃발','두 입력을 골라 합과 올림 가운데 어느 깃발이 올라가는지 보세요.'],
  19:['직렬과 병렬 회로판','두 스위치가 닫힐 때 금속 접점이 맞닿습니다. 배터리에서 전구까지 이어진 경로를 따라가 보세요.'],
  21:['상대 위상의 방향판','금빛 바늘의 방향이 바뀔 때 오른쪽 두 판독 확률의 높이를 비교하세요.'],
  22:['원운동의 두 화살표','원 위의 점에서 청록색 속도는 접선 쪽, 금빛 가속도는 중심 쪽을 향합니다.'],
  23:['펄스로 회전한 상태 방향','화살표의 기울기를 바꾸고 처음의 측정축으로 읽을 때 위·아래 확률을 비교하세요.'],
  25:['조건부 회전의 두 상태판','제어가 0인 상태판과 1인 상태판에서 표적의 방향을 비교하세요.'],
  30:['네 화살표의 연결','같은 길이의 화살표를 꼬리부터 이어 보세요. 금빛 점이 처음 점에 돌아오는지 살펴보세요.'],
  32:['네 장소를 잇는 길','A부터 세 구간을 순서대로 따라가세요. 장소는 고정하고 방문 순서만 바꿉니다.'],
  33:['탈착식 가운데 편광판','가운데 45도 판을 끼우거나 빼고 마지막 판 뒤에 빛이 남는지 보세요.']
};
const keyFor = (n,type='experiment') => 'inline-1-c'+n+'-'+type;
export const quantumNotes=Object.fromEntries(Object.entries(descriptions).map(([n,note])=>[keyFor(n),note]));
quantumNotes[keyFor(6,'interactive')]=['검출기가 덮은 구간','왼쪽 벽부터 검출기를 펼치세요. 곡선의 높이는 위치 확률밀도이고 덮인 구간 아래의 넓이가 검출 확률입니다.'];
quantumNotes[keyFor(30,'interactive')]=['16칸 푸리에 눈금판','뒤쪽에 켜진 입력 칸과 앞쪽 확률 기둥 사이의 간격을 비교하세요. 기둥 높이는 해당 칸의 측정 확률입니다.'];

export function readQuantum(key,element){
  const input=element.querySelector('input[type="range"]');
  if(!input)return null;
  const value=Number(input.value),t=(value-Number(input.min))/(Number(input.max)-Number(input.min));
  return {value,t,result:element.querySelector('.lab-result,figcaption')?.textContent || ''};
}

const teal=0x39ac9c, gold=0xf3ab46, ink=0x314449, ivory=0xf5e5c9, red=0xbc674d;
const tau=Math.PI*2, {sin,cos}=Math;
function rod(k,color,r=.045){
  const obj=k.cylinder(0,0,0,r,r,1,color);
  const along=new k.THREE.Vector3(),up=new k.THREE.Vector3(0,1,0);
  return (a,b)=>{
    along.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const length=along.length(); obj.visible=length>.00001;
    if(!obj.visible)return;
    obj.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
    obj.scale.y=length;obj.quaternion.setFromUnitVectors(up,along.normalize());
  };
}
function pointer(k,color){
  const shaft=rod(k,color,.056),tip=k.cylinder(0,0,0,0,.145,.32,color);
  const dir=new k.THREE.Vector3(),up=new k.THREE.Vector3(0,1,0);
  return (a,b)=>{
    dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
    const center=[b[0]-dir.x*.16,b[1]-dir.y*.16,b[2]-dir.z*.16];
    shaft(a,center);tip.position.set(...center);tip.quaternion.setFromUnitVectors(up,dir);
  };
}
function samples(k,n){
  const list=Array.from({length:n},(_,i)=>k.sphere(0,0,0,.052,i===n-1?gold:teal));
  return fn=>list.forEach((p,i)=>p.position.set(...fn(i/(n-1))));
}
function column(k,x,z,color){
  const post=k.box(x,0,z,.26,1,.28,color);
  return h=>{post.visible=h>.00001;post.scale.y=h;post.position.y=.14+h/2;};
}
function opticalRow(k,z){
  const filters=[-2,0,2].map(x=>{
    const plate=k.cylinder(x,1,z,.64,.64,.085,k.material(0x7bbabe,{transparent:true,opacity:.65}));
    plate.rotation.z=Math.PI/2;
    const axis=k.box(x+.055,1,z,.1,1.12,.075,ivory);
    k.box(x,.13,z,.45,.24,.8,ink);
    return {plate,axis};
  });
  const beams=[[-1,1.9],[1,1.9],[2.63,1.15]].map(([x,w])=>k.box(x,1,z,w,.11,.11,gold));
  return (angles,levels)=>filters.forEach(({plate,axis},i)=>{
    plate.visible=axis.visible=angles[i]!==null;axis.rotation.x=angles[i]||0;
    beams[i].visible=levels[i]>1e-8;
    beams[i].scale.y=beams[i].scale.z=.15*Math.sqrt(Math.max(0,levels[i]));
  });
}
export function buildQuantum(k,key){
  const n=Number(key.match(/-c(\d+)-/)[1]);
  if(key===keyFor(6,'interactive')){
    for(const x of [-3,3])k.box(x,.66,0,.12,1.3,.9,ink);
    const curve=samples(k,61), cover=k.box(0,.12,0,1,.2,1.05,teal);
    const area=Array.from({length:60},(_,i)=>{
      const u=(i+.5)/60,h=1.7*sin(Math.PI*u)**2;
      return k.box(-3+6*u,.25+h/2,0,.097,h,.12,gold);
    });
    curve(u=>[-3+6*u,.25+1.7*sin(Math.PI*u)**2,0]);
    return ({t})=>{cover.visible=t>0;cover.scale.x=6*t;cover.position.x=-3+3*t;area.forEach((slice,i)=>{slice.visible=(i+.5)/60<=t;});};
  }
  if(key===keyFor(30,'interactive')){
    const tiles=[],heights=[];
    for(let i=0;i<16;i++){
      const x=(i-7.5)*.4;k.box(x,.055,-.68,.35,.1,.4,ink);
      tiles.push(k.box(x,.16,-.68,.32,.1,.36,teal));heights.push(column(k,x,.6,gold));
      k.box(x,.06,.6,.37,.12,.38,ink);
    }
    k.label('입력',-3.6,.4,-.68,.8);k.label('확률',-3.6,.4,.6,.8);
    return ({value})=>{const period=2**value;tiles.forEach((tile,i)=>{
      tile.visible=i%period===0;heights[i](i%(16/period)===0?2.1/period:0);
    });};
  }
  if(n===1){
    k.box(0,.18,0,6.6,.24,.84,ink);
    for(let i=0;i<=8;i++){const x=-3+.75*i;k.box(x,.31,.31,.035,.015,.18,ivory);if(i%2===0)k.label(i+' m',x,.35,.7,.64);}
    const cart=k.box(0,.57,0,.49,.35,.53,teal),marker=k.sphere(0,.79,0,.085,gold);
    return ({t})=>{cart.position.x=marker.position.x=-3+.75*(2+6*t);};
  }
  if(n===2||n===3){
    const rows=[-1.15,0,1.15].map(()=>samples(k,65));
    for(const [i,z] of [-1.15,0,1.15].entries())k.label(['첫 물결','둘째 물결','높이의 합'][i],-3.4,1,z,.95);
    return ({t})=>rows.forEach((set,row)=>set(u=>{
      const a=n===2?.65*Math.exp(-((u-.14-.72*t)**2)/.004):.38*sin(tau*2*u);
      const b=n===2?.65*18/23*Math.exp(-((u-.86+.72*t)**2)/.004):.38*sin(tau*(2*u+t));
      return [-2.8+5.8*u,.88+[a,b,a+b][row],(row-1)*1.15];
    }));
  }
  if(n===7){
    const centers=[-2.4,-.8,.8,2.4];
    const waves=centers.map(x=>{k.sphere(x,.8,0,.07,gold);return samples(k,41);});
    return ({t})=>waves.forEach((draw,i)=>draw(u=>[
      centers[i]+(u-.5)*.5/Math.sqrt(1-.9375*t),.8+.4*sin(tau*u)*sin(Math.PI*u)**2,0
    ]));
  }
  if(n===9){
    const profile=samples(k,91);
    k.box(2,.65,0,.09,1.3,.09,gold);k.label('이음새',2,1.95,0,.85);
    return ({t})=>profile(u=>[2*cos(tau*u),1+.55*cos(tau*u*(1+2*t)),1.3*sin(tau*u)]);
  }
  if(n===12){
    k.box(0,1.3,0,4.6,2.45,.14,ivory);
    const sample=i=>{const z=sin((i+1)*127.1)*43758.5453;return z-Math.floor(z);};
    const dots=Array.from({length:60},(_,i)=>k.sphere((sample(i+80)-.5)*1.1,1.3+(sample(i)>.5?-.57:.57)-.36*(sample(i+160)-.5),.095,.048,ink));
    return ({value})=>dots.forEach((d,i)=>{d.visible=i<=value;});
  }
  if([13,14,33].includes(n)){
    const first=opticalRow(k,n===14?-.85:0),second=n===14?opticalRow(k,.95):null;
    if(second){k.label('사이에',-2.9,1.4,-.85,1);k.label('맨 뒤',-2.9,1.4,.95,1);}
    return ({t})=>{
      const a=n===33?Math.PI/4:t*Math.PI/2, mid=n!==33||t>=.5,i=mid?cos(a)**2:1;
      first([0,mid?a:null,Math.PI/2],[1,i,mid?i*sin(a)**2:0]);
      if(second)second([0,Math.PI/2,a],[1,0,0]);
    };
  }
  if(n===18){
    const flags=[-1.2,1.2].map((x,i)=>{k.cylinder(x,1,0,.06,.06,2,ink);k.label(i?'합':'올림',x,.3,.65,.85);return k.box(x+.32,1,0,.65,.37,.09,i?teal:gold);});
    return ({value})=>{const a=value>>1,b=value&1;[a&b,a^b].forEach((on,i)=>flags[i].position.y=on?1.77:.64);};
  }
  if(n===19){
    function circuit(center,parallel){
      const y=.22;
      const wire=(x,z,X,Z)=>rod(k,ink,.035)([x,y,center+z],[X,y,center+Z]);
      const switches=[];
      function contact(x,z){
        for(const dx of [0,.65])k.sphere(x+dx,y,center+z,.07,gold);
        const blade=rod(k,teal,.055);
        switches.push(closed=>blade([x,y,center+z],[x+.65,closed?y:y+.4,center+z]));
      }
      // Battery and lamp lie on the common part of both closed paths.
      k.box(-2.35,.24,center,.33,.32,.55,ink);
      k.label('＋',-2.35,.48,center-.36,.3);
      wire(-2.35,-.24,-2.35,-.49);wire(-2.35,-.49,-1.35,-.49);
      if(parallel){
        wire(-1.35,-.49,-1.35,.05);
        for(const z of [-.49,.05]){wire(-1.35,z,-.68,z);contact(-.68,z);wire(-.03,z,.85,z);}
        wire(.85,.05,.85,-.49);
      }else{
        contact(-1.35,-.49);wire(-.7,-.49,.2,-.49);contact(.2,-.49);
      }
      wire(.85,-.49,2,-.49);wire(2,-.49,2,-.14);wire(2,.14,2,.49);wire(2,.49,-2.35,.49);wire(-2.35,.49,-2.35,.24);
      const bulb=k.sphere(2,.46,center,.24,ivory);k.cylinder(2,.22,center,.15,.18,.21,ink);
      k.label(parallel?'병렬':'직렬',-3,.55,center,.8);
      return (a,b)=>{switches[0](a);switches[1](b);const on=parallel?a||b:a&&b;
        bulb.material.color.setHex(on?gold:ivory);bulb.material.emissive.setHex(on?0xffb52f:0);bulb.material.emissiveIntensity=on?.7:0;};
    }
    const series=circuit(-.95,false),parallel=circuit(.95,true);
    return ({value})=>{const a=Boolean(value&2),b=Boolean(value&1);series(a,b);parallel(a,b);};
  }
  if([16,21,23,25].includes(n)){
    const pair=n===16||n===25,flat=n===21;
    const origins=(pair?[-1.5,1.5]:[-1.5]).map(x=>[x,1.36,0]);
    const arrows=origins.map((o,i)=>{k.sphere(...o,.115,ivory);return pointer(k,i?gold:teal);});
    if(pair)origins.forEach(([x],i)=>k.label(n===16?['왼쪽 측정축','오른쪽 측정축'][i]:'제어 '+i,x,.3,.8,1.25));
    const pillars=pair?[]:[1.3,2.35].map((x,i)=>{k.label(n===21?String(i):['위','아래'][i],x,.25,.6,.5);return column(k,x,0,i?gold:teal);});
    return ({t})=>{
      origins.forEach(([x,y,z],i)=>{const a=pair&&i===0?0:t*(flat?tau:Math.PI);
        arrows[i]([x,y,z],flat?[x+1.2*cos(a),y,z-1.2*sin(a)]:[x+1.2*sin(a),y+1.2*cos(a),z]);});
      if(!pair){const p=flat?.5:cos(t*Math.PI/2)**2;pillars[0](1.8*p);pillars[1](1.8*(1-p));}
    };
  }
  if(n===22){
    k.cylinder(0,.13,0,1.65,1.65,.22,ivory);
    const point=k.sphere(0,.36,0,.12,red),velocity=pointer(k,teal),acceleration=pointer(k,gold);
    return ({t})=>{const a=t*tau,x=1.45*cos(a),z=-1.45*sin(a),p=[x,.36,z];point.position.set(...p);
      velocity(p,[x-sin(a),.36,z-cos(a)]);acceleration(p,[.42*x,.36,.42*z]);};
  }
  if(n===30){
    const arrows=Array.from({length:4},(_,i)=>pointer(k,i===3?gold:teal));
    const end=k.sphere(0,.33,0,.12,gold);k.sphere(-2,.29,.95,.13,ink);
    return ({t})=>{let x=-2,z=.95;arrows.forEach((arrow,i)=>{const a=i*t*Math.PI/2,xx=x+cos(a),zz=z-sin(a);arrow([x,.33,z],[xx,.33,zz]);x=xx;z=zz;});end.position.set(x,.33,z);};
  }
  if(n===32){
    const pts=[[50,96],[115,38],[232,49],[297,97]].map(([x,y])=>[(x-174)/46,.22,(y-67)/46]);
    pts.forEach(([x,y,z],i)=>{k.cylinder(x,.12,z,.18,.22,.19,ivory);k.label('ABCD'[i],x,y+.45,z,.5);});
    const routes=['0123','0132','0213','0231','0312','0321'],legs=[teal,teal,gold].map(c=>pointer(k,c));
    return ({value})=>legs.forEach((draw,i)=>draw(pts[routes[value][i]],pts[routes[value][i+1]]));
  }
  throw new Error('Unknown quantum model: '+key);
}

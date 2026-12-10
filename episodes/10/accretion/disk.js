const $ = id => document.getElementById(id);
const canvas = $('accretion'), ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const scenes = [
  ['먼지 알갱이','미세한 입자의 세계','먼지가 닿는 순간','밝은 조각 하나를 눈으로 좇아 보세요. 가운데의 성긴 덩어리에 닿으면 함께 움직이고, 아래 질량 눈금이 올라갑니다.'],
  ['자갈 덩어리','자갈의 세계로 배율 변경','작은 조각들이 붙어 덩어리로','배율이 바뀌었습니다. 이번에 다가오는 것은 낱알이 모인 자갈입니다. 서로 다른 쪽에서 들어와 같은 덩어리에 합쳐집니다.'],
  ['미행성','작은 천체의 세계로 배율 변경','바위가 더 큰 천체에 부딪히다','이제 가운데에는 훨씬 큰 암석 천체가 있습니다. 가까이 지난 조각이 중력에 끌려 충돌하는 경우를 따라갑니다.'],
  ['원시 행성','원시 행성의 세계로 배율 변경','충돌이 흔적과 열을 남기다','큰 천체가 부딪히면 운동 에너지 일부가 열이 됩니다. 표면에서 밝아지는 곳은 충돌 자리입니다. 반복된 강착으로 질량이 늘어납니다.']
];
let stage=0, time=0, play=!reduced.matches, visible=false, frame=0, previous=null;
let mass=0,hits=0,flash=0,impactAngle=0,objects=[],w=1,h=1,ratio=1;
const baseMass=[5,9,21,45], piece=[1,2,4,8];
window.readLabWorld = () => ({stage, mass, initialMass: baseMass[stage], objects, flash, impactAngle, playing: play});
function random(seed) {
  return () => ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
const rng=random(84);
const stars=Array.from({length:175},()=>[rng(),rng(),rng()]);
const dust=Array.from({length:450},()=>[rng()*Math.PI*2,.25+rng()*.68,rng()*2-1,rng()]);
// Cache textured sprites: lighting comes from the upper left at every scale.
function makeRock(seed,shape){
  const c=document.createElement('canvas'); c.width=c.height=256;
  const g=c.getContext('2d'),r=random(seed);g.translate(128,128);
  const hull=new Path2D();
  for(let i=0;i<80;i++){
    const a=i*Math.PI/40;
    const radius=101*(1+(shape<2?.11:shape===2?.044:.009)*(Math.sin(5*a+seed)+.57*Math.cos(9*a)+.36*Math.sin(13*a)));
    const x=Math.cos(a)*radius,y=Math.sin(a)*radius;
    if(i===0)hull.moveTo(x,y);else hull.lineTo(x,y);
  }
  hull.closePath();g.clip(hull);
  const light=g.createRadialGradient(-46,-53,1,0,3,123);
  light.addColorStop(0,['#f8d79a','#e1be94','#c4af9e','#e1a16e'][shape]);
  light.addColorStop(.52,['#b99065','#a27a60','#82756d','#a35c40'][shape]);
  light.addColorStop(.82,'#59483f');light.addColorStop(1,'#1f242e');g.fillStyle=light;g.fillRect(-128,-128,256,256);
  for(let i=0;i<4200;i++){const x=r()*243-121,y=r()*243-121,rad=.3+r()*2.4;g.fillStyle=r()>.48?'rgba(241,215,177,.16)':'rgba(33,24,28,.20)';g.fillRect(x,y,rad,rad*.7)}
  if(shape<2){
    // Early aggregates are visibly made of grains; craters belong to later bodies.
    const grains=[];
    for(let i=0;i<420;i++){
      const u=2*r()-1,v=2*r()-1,depth=1-u*u-v*v;
      if(depth>0)grains.push([u,v,Math.sqrt(depth),r()]);
    }
    grains.sort((a,b)=>a[2]-b[2]);
    for(const [u,v,z,noise] of grains){
      const x=u*102,y=v*102,rad=(shape===0?5:9)+noise*(shape===0?8:13);
      const value=Math.max(.16,Math.min(1,(-u*.55-v*.58+z*.7)*.75+.25));
      const glint=g.createRadialGradient(x-rad*.32,y-rad*.42,0,x,y,rad);
      glint.addColorStop(0,`rgb(${Math.round(246*value)} ${Math.round(211*value)} ${Math.round(159*value)})`);
      glint.addColorStop(.74,`rgb(${Math.round(173*value)} ${Math.round(137*value)} ${Math.round(91*value)})`);
      glint.addColorStop(1,`rgb(${Math.round(98*value)} ${Math.round(78*value)} ${Math.round(64*value)})`);
      g.fillStyle=glint;g.beginPath();g.ellipse(x,y,rad,rad*(.75+noise*.24),noise*3,0,Math.PI*2);g.fill();
    }
  }
  for(let i=0;shape>=2 && i<53;i++){
    const x=(r()-.5)*200,y=(r()-.5)*200,edge=Math.sqrt(Math.max(.1,1-x*x/12500)),z=2+r()*8;
    g.beginPath();g.ellipse(x,y,z*edge,z,0,0,2*Math.PI);g.fillStyle=shape<2?'#80674960':'#3f343470';g.fill();
    g.beginPath();g.ellipse(x,y+1,z*edge,z,.1,.3,2.5);g.strokeStyle='#e9d0a54f';g.lineWidth=1.5;g.stroke();
  }
  return c;
}
const textures=scenes.map((_,s)=>makeRock(187+s*13,s));
function size(){return Math.min(h*.17,w*.14)*Math.cbrt(mass/baseMass[stage])}
function resize(){const box=canvas.getBoundingClientRect();w=box.width;h=box.height;ratio=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);draw()}
function spawn(i){
  return {angle:(i*2.4+stage*.4),t:.08+(i%4)*.22, speed:.12+(i%3)*.018};
}
function collision(angle){
  mass+=piece[stage];hits++;flash=1;impactAngle=angle;readout();
}
function readout(){
  $('mass').textContent=mass+' 단위';$('hits').textContent=hits+'개';
  $('play').textContent=play?'시연 멈춤':'시연 재생';$('play').setAttribute('aria-pressed',String(play));
}
function select(i){
  stage=i;time=0;mass=baseMass[i];hits=0;flash=0;objects=Array.from({length:4},(_,k)=>spawn(k));
  $('scale').textContent=scenes[i][1];$('object').textContent=scenes[i][0];
  $('step').textContent=(i+1)+' / 4 · '+scenes[i][2];$('caption').textContent=scenes[i][3];
  readout();draw();
}
function update(dt){
  time+=dt;flash=Math.max(0,flash-dt*1.7);
  for(const b of objects){b.t+=dt*b.speed;if(b.t>=1){collision(b.angle+.42);b.t=0;b.angle+=2.12}}
  if(time>=9){
    if(stage<3)select(stage+1);else{play=false;readout()}
  }
}
function orb(x,y,r){
  ctx.drawImage(textures[stage],x-r*1.28,y-r*1.28,r*2.56,r*2.56);
}
function draw(){
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillStyle='#0c111b';ctx.fillRect(0,0,w,h);
 const cx=w*.5,cy=h*.52,R=size();
 const nebula=ctx.createRadialGradient(cx*.6,cy*.85,5,cx*.65,cy*.9,w*.65);
 nebula.addColorStop(0,'#4d3631');nebula.addColorStop(.53,'#252834');nebula.addColorStop(1,'#0b111b');
 ctx.fillStyle=nebula;ctx.fillRect(0,0,w,h);
 for(const [x,y,b] of stars){ctx.fillStyle='rgba(235,224,210,'+(.2+b*.56)+')';ctx.fillRect(x*w,y*h,1+b,1+b)}
 for(const [a,r,z,b] of dust){
  const phase=a+time*.10/(.35+r);
  const dx=Math.cos(phase)*r*w*.74,dy=Math.sin(phase)*r*h*.39+z*h*.027;
  const x=cx+dx,y=cy+dy-dx*.17;
  ctx.fillStyle=b>.64?'#c7a47f':'#887c76';ctx.globalAlpha=.24+b*.58;
  ctx.beginPath();ctx.ellipse(x,y,.7+b*2.1,.5+b*.83,-.25,0,Math.PI*2);ctx.fill();
 }
 ctx.globalAlpha=1;
 function approach(b,t){
  const a=b.angle+.42*t,d=R+(1-t)*(w*.51);
  return [cx+Math.cos(a)*d,cy+Math.sin(a)*d*.68-Math.cos(a)*(1-t)*h*.11];
 }
 for(const b of objects){
  const [x,y]=approach(b,b.t),spin=b.t*1.2;
  ctx.strokeStyle='#e4bf874f';ctx.lineWidth=1.7;ctx.beginPath();
  for(let k=0;k<12;k++){const p=approach(b,Math.max(0,b.t-.2+.2*k/11));k?ctx.lineTo(...p):ctx.moveTo(...p)}
  ctx.stroke();ctx.save();ctx.translate(x,y);ctx.rotate(spin);orb(0,0,R*(.16+.04*Math.cos(b.angle)));ctx.restore();
 }
 orb(cx,cy,R);
 if(flash>0){
  const x=cx+Math.cos(impactAngle)*R*.92,y=cy+Math.sin(impactAngle)*R*.62;
  const halo=ctx.createRadialGradient(x,y,0,x,y,R*.52);
  halo.addColorStop(0,'rgba(255,225,157,'+flash+')');halo.addColorStop(1,'rgba(223,133,66,0)');
  ctx.fillStyle=halo;ctx.fillRect(x-R*.52,y-R*.52,R*1.04,R*1.04);
 }
}
function loop(now){frame=0;if(!play||!visible||document.hidden)return;const dt=previous===null?0:Math.min((now-previous)/1000,.1);previous=now;update(dt);draw();if(play)frame=requestAnimationFrame(loop)}
function schedule(){cancelAnimationFrame(frame);previous=null;if(play&&visible&&!document.hidden)frame=requestAnimationFrame(loop);readout()}
$('play').onclick=()=>{if(!play&&stage===3&&time>=9)select(0);play=!play;schedule()};
$('next').onclick=()=>{play=false;select((stage+1)%4);schedule()};
$('again').onclick=()=>{play=!reduced.matches;select(0);schedule()};
$('one').onclick=()=>{play=false;const b=objects.reduce((a,b)=>a.t>b.t?a:b);collision(b.angle+.42);b.t=0;b.angle+=2.12;draw();schedule()};
new ResizeObserver(resize).observe(canvas);
window.observeLabView(canvas,value=>{visible=value;schedule()});
document.addEventListener('visibilitychange',schedule);reduced.addEventListener('change',()=>{if(reduced.matches){play=false;schedule()}});
select(0);resize();

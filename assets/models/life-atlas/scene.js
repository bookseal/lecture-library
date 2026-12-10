import * as T from './three.js';
import {softwareRenderer} from './software.js';
const vec=(x,y,z)=>new T.Vector3(x,y,z);
let sphere=new T.SphereGeometry(1,56,40);
let seed=8231;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const paper=document.createElement('canvas');paper.width=paper.height=192;
const ctx=paper.getContext('2d'), img=ctx.createImageData(192,192);
for(let i=0;i<img.data.length;i+=4){let n=100+rand()*90;img.data.set([n,n,n,255],i)}
ctx.putImageData(img,0,0);
const grain=new T.CanvasTexture(paper);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(2,2);
function tissue(color,rough=.42){return new T.MeshStandardMaterial({color,roughness:rough,metalness:.05,bumpMap:grain,bumpScale:.024,side:T.DoubleSide})}
// Mottling follows the specimen as it rotates. The pigmentation is illustrative.
const pigment=document.createElement('canvas');pigment.width=512;pigment.height=256;
const pc=pigment.getContext('2d');pc.fillStyle='#fff9f5';pc.fillRect(0,0,512,256);
for(let i=0;i<6200;i++){const x=rand()*512,y=rand()*256,r=.25+rand()**3*2.3;pc.fillStyle=i%3?'rgba(121,66,73,.23)':'rgba(255,255,255,.81)';pc.beginPath();pc.ellipse(x,y,r*1.25,r,0,0,Math.PI*2);pc.fill()}
for(let i=0;i<130;i++){const x=rand()*512,y=rand()*256;pc.strokeStyle='rgba(166,99,106,.13)';pc.lineWidth=.7;pc.beginPath();pc.moveTo(x,y);pc.bezierCurveTo(x+4,y-3,x+9,y+5,x+15,y+1);pc.stroke()}
const pigmentMap=new T.CanvasTexture(pigment);
const mats={egg:tissue(0xf3b8a1),pink:tissue(0xf49c90),core:tissue(0x823f65), lining:tissue(0x65bda9),inner:tissue(0xffbd76),red:tissue(0xac4a57),fiber:tissue(0xf08c79),pale:tissue(0xe0b49b),gold:tissue(0xffbd69),dark:tissue(0x682d48), aqua:tissue(0x91d9cf)};
for(const mat of [mats.egg,mats.pink,mats.lining,mats.inner]){mat.map=pigmentMap;mat.roughness=.55}
function blob(parent,mat,pos,scale,geom=sphere){const mesh=new T.Mesh(geom,mat);mesh.position.copy(pos);mesh.scale.copy(scale);parent.add(mesh);return mesh}
function line(parent,points,r,mat){const curve=new T.CatmullRomCurve3(points);const geo=new T.TubeGeometry(curve,Math.max(14,points.length*2),r,7,false);const mesh=new T.Mesh(geo,mat);parent.add(mesh);return mesh}
function dots(parent,mat,items){const mesh=new T.InstancedMesh(sphere,mat,items.length),matrix=new T.Matrix4(),q=new T.Quaternion();items.forEach(([p,s],i)=>mesh.setMatrixAt(i,matrix.compose(p,q,s)));parent.add(mesh)}
function shell(parent,r){const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tint:{value:new T.Color(0xa1f9df)}},vertexShader:'varying vec3 N; varying vec3 V; void main(){vec4 p=modelViewMatrix*vec4(position,1.);N=normalize(normalMatrix*normal);V=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 tint;varying vec3 N;varying vec3 V;void main(){float f=pow(1.-abs(dot(normalize(N),normalize(V))),2.2);gl_FragColor=vec4(tint,.032+.72*f);}'});
const mesh=blob(parent,mat,vec(0,0,0),vec(r,r,r));mesh.renderOrder=4}
function cleavage(g,stage){
 const p=stage===0?[vec(0,0,0)]:stage===1?[vec(-.61,0,0),vec(.61,0,0)]:stage===2?[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]].map(a=>vec(...a).multiplyScalar(.44)):Array.from({length:8},(_,i)=>vec(i&1?.53:-.53,i&2?.53:-.53,i&4?.53:-.53));
 p.forEach((c,i)=>{const geo=sphere.clone(),a=geo.attributes.position;for(let k=0;k<a.count;k++){const d=vec(a.getX(k),a.getY(k),a.getZ(k)).normalize();const b=c.dot(d);let dist=-b+Math.sqrt(b*b+1.43*1.43-c.lengthSq());for(const n of p){if(n===c)continue;const v=n.clone().sub(c),dot=v.dot(d);if(dot>0)dist=Math.min(dist,v.lengthSq()/(2*dot))}
 // Blend the packed partition toward a sphere to round each cleavage furrow.
 const s=1.43/Math.cbrt(p.length);dist=dist*.77+s*.23;const ripple=1+.012*Math.sin(6*d.x+i)*Math.cos(9*d.y+3*d.z);a.setXYZ(k,d.x*dist*.95*ripple,d.y*dist*.95*ripple,d.z*dist*.95*ripple)}
 geo.computeVertexNormals();
 const cell=blob(g,i%2?mats.pink:mats.egg,c,vec(1,1,1),geo);
 if(stage===0){
   const original=a.array.slice();
   // A furrow indents the cell at the division plane. The zona stays fixed.
   const groove=Array.from({length:a.count},(_,j)=>Math.exp(-((original[j*3]/.39)**2)));
   g.userData.furrow=depth=>{
     for(let j=0;j<a.count;j++){
       const neck=1-.89*depth*groove[j];
       a.setXYZ(j,original[j*3]*(1+.032*depth),original[j*3+1]*neck,original[j*3+2]*neck);
     }
     a.needsUpdate=true;cell.geometry.computeVertexNormals();
   };
 }
 });shell(g,1.52);
}
function blast(g,cut){
 const surface=[];const n=250;for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,phi=i*Math.PI*(3-Math.sqrt(5)),h=Math.sqrt(1-y*y),d=vec(h*Math.cos(phi),y,h*Math.sin(phi));const mesh=blob(g,mats.lining,d.clone().multiplyScalar(1.39),vec(.187,.175,.088));mesh.lookAt(d.clone().multiplyScalar(3));surface.push([mesh,d.z])}
 g.userData.cut=value=>{const plane=1.05-value*.015;for(const [mesh,z] of surface)mesh.visible=z<=plane};
 g.userData.cut(cut);
 const inner=[];for(let i=0;i<22;i++){let a=i*2.4,r=.42*Math.sqrt((i+.5)/22);inner.push([vec(-.8+r*Math.cos(a),.38+r*Math.sin(a),-.48+.2*Math.sin(i*2)),vec(.23,.23,.22)])}dots(g,mats.inner,inner);
}
function calf(g){
 const muscle=new T.Group(),tendon=new T.Group();
 g.add(muscle,tendon);g.rotation.z=-.12;
 g.userData.contract=strength=>{
   // Keep the proximal attachment in place as the distal end pulls the tendon up.
   muscle.scale.set(1+.13*strength,1-.21*strength,1+.1*strength);
   muscle.position.y=1.76*.21*strength;
   tendon.position.y=.61*strength;
 };
 for(const side of [-1,1]){const points=[];for(let j=0;j<=36;j++){let t=j/36;const radius=.024+.52*Math.pow(Math.sin(Math.PI*t),.72)*(.52+.75*t);points.push(new T.Vector2(radius,-1.55+3.08*t))}
 const belly=blob(muscle,mats.red,vec(side*.33,.23,0),vec(1,1,.8),new T.LatheGeometry(points,42));belly.rotation.z=-side*.09;for(let i=0;i<22;i++){const a=i*2.399;line(belly,points.filter((_,j)=>j%3===0).map(p=>vec((p.x+.004)*Math.cos(a+.14*p.y),p.y,(p.x+.004)*Math.sin(a+.14*p.y))),.008,i%4?mats.fiber:mats.pale)}}
 line(tendon,[vec(0,-1.96,0),vec(.025,-1.49,.02),vec(.11,-1.16,.05),vec(.21,-.85,.18)],.105,mats.pale);line(tendon,[vec(0,-1.54,0),vec(-.08,-1.2,.04),vec(-.22,-.9,.18)],.075,mats.pale)
}
function bundle(g,cell){
 const sleeve=new T.Group();g.add(sleeve);sleeve.rotation.set(.3,-.15,-.96);
 const n=cell?26:24;const radius=cell?.115:.145;
 for(let i=0;i<n;i++){const a=i*2.4,r=.64*Math.sqrt((i+.35)/n),x=r*Math.cos(a),z=r*Math.sin(a),offset=.1*Math.sin(i*2);line(sleeve,[vec(x*.86,-1.54+offset,z*.87),vec(x,-.45,z),vec(x,.5,z),vec(x*.91,1.3+offset+(i===n-1?.32:0),z*.91)],radius,cell?mats.fiber:(i%5?mats.red:mats.fiber))}
 if(cell){for(let j=0;j<19;j++){let y=-1.45+j*.15;const pts=Array.from({length:37},(_,i)=>{let a=i*Math.PI/18;return vec(.7*Math.cos(a),y+.016*Math.sin(a*4),.7*Math.sin(a))});line(sleeve,pts,.013,j%2?mats.dark:mats.pale)}
 for(let i=0;i<8;i++){let a=i*2.4;blob(sleeve,mats.gold,vec(.72*Math.cos(a),-.95+.29*i,.72*Math.sin(a)),vec(.11,.23,.10))}
 }else{for(let i=0;i<34;i++){let a=i*2.4;line(sleeve,[-1.48,-.8,0,.6,1.12].map(y=>vec(.71*Math.cos(a+.18*y),y,.71*Math.sin(a+.18*y))),.009,mats.pale)}}
}
function mitochondrion(g){
 const geo=new T.SphereGeometry(1,88,60,0,Math.PI*2,Math.PI*.35,Math.PI*.65);
 const body=blob(g,mats.red,vec(0,0,0),vec(1.7,.78,.78),geo);body.rotation.x=1.2;
 const rim=[];for(let i=0;i<=100;i++){let a=i*Math.PI/50;const p=vec(-Math.cos(a)*Math.sin(Math.PI*.35),Math.cos(Math.PI*.35),Math.sin(a)*Math.sin(Math.PI*.35));p.applyAxisAngle(vec(1,0,0),1.2);rim.push(p.multiply(vec(1.7,.78,.78)))}// Align the cut rim with the elongated outer membrane.
 body.rotation.x=0;geo.rotateX(1.2);line(g,rim,.043,mats.gold);
 blob(g,mats.dark,vec(0,0,0),vec(1.54,.65,.64),geo.clone());

 for(let i=-5;i<=5;i++){const x=i*.247,h=.59*Math.sqrt(1-(x/1.6)**2);const pts=[];for(let j=0;j<=24;j++){let t=j/24;pts.push(vec(x+.085*Math.sin(t*Math.PI*2+i*.4),-h+2*h*t,-.37+.62*Math.sin(t*Math.PI)))}// A crista is a folded sheet continuous with the inner membrane.
 const strip=[];
 for(let j=0;j<pts.length-1;j++){const a=pts[j],b=pts[j+1],floor=p=>vec(p.x+.025,p.y,-.61*Math.sqrt(Math.max(.02,1-(p.x/1.54)**2-(p.y/.68)**2)));for(const p of [floor(a),a,b,floor(a),b,floor(b)])strip.push(p.x,p.y,p.z)}
 const fold=new T.BufferGeometry();fold.setAttribute('position',new T.Float32BufferAttribute(strip,3));fold.setIndex(Array.from({length:strip.length/3},(_,j)=>j));fold.computeVertexNormals();g.add(new T.Mesh(fold,mats.fiber));line(g,pts,.044,mats.inner)}
 g.rotation.z=.18;
 // A schematic pair marks substrates approaching one site on the folded membrane.
 const adp=blob(g,mats.gold,vec(0,0,0),vec(.12,.12,.12));
 const phosphate=blob(g,mats.aqua,vec(0,0,0),vec(.082,.082,.082));
 g.userData.assembly=phase=>{
   const approach=Math.min(1,phase/.55),release=Math.max(0,(phase-.55)/.45);
   adp.position.set(-.64*(1-approach)+.24*release,.26+.50*(1-approach)+.50*release,.38);
   phosphate.position.set(.52*(1-approach)+.24*release,.26+.60*(1-approach)+.50*release,.39);
   phosphate.visible=phase<.58;
   adp.scale.setScalar(phase<.55?.12:.16);
 };
 g.userData.assembly(0);
}
export function createView(canvas,birth,software=false){
 if(software)sphere=new T.SphereGeometry(1,20,14);
 const renderer=software?softwareRenderer(canvas):new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.1,50),pivot=new T.Group();scene.add(pivot);
 scene.add(new T.HemisphereLight(0xfff4e4,0x48354f,1.8));for(const [color,p,intensity] of [[0xffe6ce,[2,4,4],2.6],[0x6cd8e0,[-3,1,-2],3],[0xf39b9b,[1,-3,1],.9]]){const l=new T.DirectionalLight(color,intensity);l.position.set(...p);scene.add(l)}
 const dust=[];for(let i=0;i<210;i++)dust.push((rand()-.5)*15,(rand()-.5)*9,-3-rand()*4);const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(dust,3));scene.add(new T.Points(bg,new T.PointsMaterial({color:0xbfdcd2,size:.013,transparent:true,opacity:.47})));
 let content,stage=-1,dist=7,yaw=0,pitch=0,guideYaw=0,guidePitch=0;
 function render(){
   const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h||!content)return;
   const ratio=renderer.getPixelRatio();
   if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setSize(w,h,false);
   camera.aspect=w/h;camera.position.set(0,0,dist*Math.max(1,.87/camera.aspect));camera.updateProjectionMatrix();
   pivot.rotation.set(pitch+guidePitch,yaw+guideYaw,0,'YXZ');renderer.render(scene,camera);
 }
 function set(i,cut){
   if(stage===i){content.userData.cut?.(cut);content.userData.furrow?.(0);content.userData.assembly?.(0);render();return}
   stage=i;
   if(content){pivot.remove(content);content.traverse(o=>{if(o.geometry&&o.geometry!==sphere)o.geometry.dispose();if(o.material?.isShaderMaterial)o.material.dispose();if(o.isInstancedMesh)o.dispose()})}
   content=new T.Group();pivot.add(content);
   if(birth){if(i<4)cleavage(content,i);else blast(content,cut)}
   else [calf,()=>bundle(content,false),()=>bundle(content,true),mitochondrion][i](content);
   render();
 }
 function reset(){
   guideYaw=guidePitch=0;
   yaw=birth&&stage<4?-.44:-.1;pitch=birth&&stage<4?.18:-.06;
   dist=!birth&&stage===0?7.65:6.15;render();
 }
 function musclePose(s){
   if(stage===0){content.userData.contract(s);return}
   if(stage===1||stage===2){content.children[0].scale.set(1+s*.12,1-s*.20,1+s*.1)}
 }
 function animate(phase,action){
   const cycle=.5-.5*Math.cos(phase*4*Math.PI);
   const sweep=Math.sin(phase*Math.PI);
   if(birth){
     guideYaw=stage===4?.16*sweep:.63*sweep;
     guidePitch=.12*sweep;
     if(stage===0)content.userData.furrow(phase*phase*(3-2*phase));
     if(action==='open')content.userData.cut(78*phase*phase*(3-2*phase));
   }else{
     guideYaw=stage===1?1.02*sweep:.23*sweep;
     guidePitch=stage===1?-.36*sweep:.07*sweep;
     if(stage<3)musclePose(cycle);
     if(stage===3)content.userData.assembly(action==='fill'?phase:0);
   }
   render();
 }
 return {set,reset,animate,software,resize:render,rotate(x,y){yaw+=x;pitch=Math.max(-1.5,Math.min(1.5,pitch+y));render()},zoom(x){dist=Math.max(4.8,Math.min(10,dist+x));render()},contract(x){if(!birth)musclePose(x);render()}};
}

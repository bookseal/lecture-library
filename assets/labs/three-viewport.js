import {OrthographicCamera,Vector3} from './three-math.js';

// Project a z-up unit sphere with an orbiting orthographic camera.
// Separate the rear and front halves of each circle by depth for a readable wireframe.
export function mountOrbit(host, getScene) {
  const camera = new OrthographicCamera(-1.22,1.22,1.22,-1.22,.1,20);
  camera.up.set(0,0,1);
  const svg = host.querySelector('svg'), hint = host.querySelector('output');
  let yaw = .82, pitch = .34, drag = null;
  const origin = [129,98], scale = 102;
  const circles = [];
  for(const latitude of [-60,-30,0,30,60]){
    const a=latitude*Math.PI/180;
    circles.push(Array.from({length:65},(_,i)=>{const t=i*Math.PI/32;return [Math.cos(a)*Math.cos(t),Math.cos(a)*Math.sin(t),Math.sin(a)]}));
  }
  for(let i=0;i<6;i++){
    const a=i*Math.PI/6;
    circles.push(Array.from({length:65},(_,j)=>{const t=j*Math.PI/32;return [Math.cos(a)*Math.cos(t),Math.sin(a)*Math.cos(t),Math.sin(t)]}));
  }
  function paint(){
    pitch=Math.max(-1.46,Math.min(1.46,pitch));
    const normal=new Vector3(Math.cos(yaw)*Math.cos(pitch),Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch));
    camera.position.copy(normal).multiplyScalar(4);camera.lookAt(0,0,0);camera.updateMatrixWorld();
    const project=xyz=>{const v=new Vector3(...xyz),front=v.dot(normal)>=0;v.project(camera);return [origin[0]+scale*v.x,origin[1]-scale*v.y,front]};
    const paths=['',''];
    for(const circle of circles){
      let previous=project(circle[0]);
      for(const point of circle.slice(1)){const next=project(point);paths[+next[2]]+='M'+previous[0].toFixed(1)+' '+previous[1].toFixed(1)+'L'+next[0].toFixed(1)+' '+next[1].toFixed(1);previous=next}
    }
    let art='<circle cx="129" cy="98" r="84" fill="#e9f3ec"/><path d="'+paths[0]+'" stroke="#cddbd1" fill="none"/><path d="'+paths[1]+'" stroke="#99b9ac" fill="none"/>';
    for(const [index,label] of ['x','y','z'].entries()){
      const xyz=[0,0,0];xyz[index]=1.04;const [x,y]=project(xyz);
      art+='<text x="'+x+'" y="'+y+'" font-size="13" font-weight="700">'+label+'</text>';
    }
    for(const [i,v] of getScene().vectors.entries()){
      const [x,y]=project(v.end),color='#'+v.color.toString(16).padStart(6,'0');
      const dx=x-origin[0],dy=y-origin[1],ang=Math.atan2(dy,dx),r=Math.min(10,Math.hypot(dx,dy)*.7);
      art+='<path d="M129 98L'+x+' '+y+' m'+(-r*Math.cos(ang-.43))+' '+(-r*Math.sin(ang-.43))+'L'+x+' '+y+' l'+(-r*Math.cos(ang+.43))+' '+(-r*Math.sin(ang+.43))+'" stroke="'+color+'" stroke-width="'+(i?3:5)+'" fill="none"/><circle cx="'+x+'" cy="'+y+'" r="3.2" fill="'+color+'"/>';
      art+='<circle cx="252" cy="'+(72+i*37)+'" r="6" fill="'+color+'"/><text x="267" y="'+(77+i*37)+'">'+v.label+'</text>';
    }
    svg.innerHTML=art;hint.textContent='시점 '+Math.round(yaw*180/Math.PI%360)+'° · 높이 '+Math.round(pitch*180/Math.PI)+'°';
  }
  function move(dx,dy){yaw+=dx;pitch+=dy;paint()}
  svg.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};svg.setPointerCapture(e.pointerId)});
  svg.addEventListener('pointermove',e=>{if(!drag)return;move((drag.x-e.clientX)*.012,(e.clientY-drag.y)*.012);drag={x:e.clientX,y:e.clientY}});
  for(const event of ['pointerup','lostpointercapture','pointercancel'])svg.addEventListener(event,()=>drag=null);
  svg.addEventListener('keydown',e=>{const directions={ArrowLeft:[-.16,0],ArrowRight:[.16,0],ArrowUp:[0,.16],ArrowDown:[0,-.16]};if(directions[e.key]){e.preventDefault();move(...directions[e.key])}});
  host.querySelector('[data-view=left]').onclick=()=>move(-Math.PI/9,0);
  host.querySelector('[data-view=right]').onclick=()=>move(Math.PI/9,0);
  host.querySelector('[data-view=reset]').onclick=()=>{yaw=.82;pitch=.34;paint()};
  paint();return paint;
}

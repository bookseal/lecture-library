// The tabletop uses metres as drawing units. Individual models use their own stated scales.
import * as THREE from '../life-atlas/three.js';

export function toolkit(group) {
  const cube = new THREE.RoundedBoxGeometry(1,1,1,2,.025);
  const ball = new THREE.SphereGeometry(1,24,16);
  const tubes = new Map();
  function material(color, options={}) {
    return new THREE.MeshStandardMaterial({color,roughness:.53,metalness:.08,...options});
  }
  function mesh(geometry,color,x,y,z) {
    const object = new THREE.Mesh(geometry,color?.isMaterial ? color : material(color));
    object.position.set(x,y,z);
    object.castShadow = object.receiveShadow = true;
    group.add(object);
    return object;
  }
  function box(x,y,z,w,h,d,color) {
    const object=mesh(cube,color,x,y,z);
    object.scale.set(w,h,d);
    return object;
  }
  function cylinder(x,y,z,top,bottom,height,color) {
    const key=[top,bottom,height].join(',');
    if (!tubes.has(key)) tubes.set(key,new THREE.CylinderGeometry(top,bottom,height,32));
    return mesh(tubes.get(key),color,x,y,z);
  }
  function sphere(x,y,z,r,color) {
    const object=mesh(ball,color,x,y,z);
    object.scale.setScalar(r);
    return object;
  }
  function label(text,x,y,z,width=1) {
    const surface=document.createElement('canvas');
    const ctx=surface.getContext('2d');
    const font='600 44px system-ui, sans-serif';
    ctx.font=font;
    surface.width=Math.ceil(ctx.measureText(text).width)+32;
    surface.height=66;
    ctx.fillStyle='#162429';
    ctx.beginPath();ctx.roundRect(0,0,surface.width,66,9);ctx.fill();
    ctx.font=font;ctx.fillStyle='#fff6e5';ctx.textBaseline='middle';ctx.fillText(text,16,33);
    const map=new THREE.CanvasTexture(surface);map.colorSpace=THREE.SRGBColorSpace;
    const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,depthTest:false,toneMapped:false}));
    const height=Math.min(.32, width*surface.height/surface.width);
    sprite.renderOrder=4;
    sprite.position.set(x,y,z);sprite.scale.set(height*surface.width/surface.height,height,1);
    group.add(sprite);return sprite;
  }
  return {THREE,group,material,box,cylinder,sphere,label};
}

function wood() {
  const c=document.createElement('canvas');c.width=1024;c.height=512;
  const g=c.getContext('2d');
  g.fillStyle='#967154';g.fillRect(0,0,c.width,c.height);
  let seed=6537;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for (let j=0;j<1700;j++) {
    const y=random()*512,amp=1+random()*6,offset=random()*6;
    g.lineWidth=.35+random()*1.5;
    g.strokeStyle=random()>.42?'rgba(62,38,22,.075)':'rgba(246,212,157,.07)';
    g.beginPath();
    for(let x=0;x<=1024;x+=8) {
      const at=y+Math.sin(x/175+offset)*amp+Math.sin(x/54+offset)*.8;
      if(x)g.lineTo(x,at);else g.moveTo(x,at);
    }
    g.stroke();
  }
  const tex=new THREE.CanvasTexture(c);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}

export function buildBench(scene, room) {
  const {box,material}=toolkit(scene);
  const top=material(0xffffff,{map:wood(),roughness:.61});
  box(0,-.16,0,8.55,.29,4.8,top);
  const trim=material(0x685247,{metalness:.32});
  box(0,-.34,0,8.24,.11,4.6,trim);
  const frame=material(0x29353a,{metalness:.62,roughness:.38});
  for(const x of [-3.64,3.64])for(const z of [-1.92,1.92])box(x,-1.76,z,.19,2.88,.19,frame);
  for(const z of [-1.92,1.92])box(0,-1.86,z,7.26,.12,.10,frame);
  const sky=new THREE.HemisphereLight(0xffebcc,0x999f9d,1.35);
  scene.add(sky);
  const light=new THREE.DirectionalLight(0xffe4bb,2.15);
  light.position.set(-3.2,7,3.8);light.castShadow=true;
  Object.assign(light.shadow.camera,{left:-5.5,right:5.5,top:4.8,bottom:-4.8,near:.2,far:19});
  light.shadow.mapSize.set(1024,1024);light.shadow.normalBias=.012;light.shadow.bias=-.00035;scene.add(light);
  const fill=new THREE.DirectionalLight(0xc2e6ff,.75);fill.position.set(4,3,-5);scene.add(fill);
  scene.background=new THREE.Color(0x53656a);
  new THREE.TextureLoader().load(new URL('./rooms/'+room+'.webp',import.meta.url).href,texture=>{
    texture.mapping=THREE.EquirectangularReflectionMapping;texture.colorSpace=THREE.SRGBColorSpace;
    scene.background=scene.environment=texture;
    scene.backgroundIntensity=.62;scene.backgroundBlurriness=0;scene.environmentIntensity=.65;
    scene.backgroundRotation.y=scene.environmentRotation.y=room==='reading_room'?2.35:.8;
  });
}

import * as THREE from 'three';

export function mountStage(canvas) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:false, powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  renderer.setClearColor(0x10191c);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x10191c, 0.034);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.08, 100);
  const metal = (color, metalness=.42, roughness=.36) =>
    new THREE.MeshStandardMaterial({color, metalness, roughness});
  const graphite = metal(0x242d31), silver = metal(0xa5b4b5), brass = metal(0xc19958);
  const black = metal(0x11191c), enamel = metal(0x52666a);
  const glow = new THREE.MeshBasicMaterial({color:0x76ffd1});
  const darkHole = new THREE.MeshBasicMaterial({color:0x111a1c});
  function mesh(geometry, material, x,y,z) {
    const obj = new THREE.Mesh(geometry,material);
    obj.castShadow=true;obj.receiveShadow=true;
    obj.position.set(x,y,z);
    scene.add(obj);
    return obj;
  }
  function box(x,y,z,w,h,d,m) {
    return mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function barrel(x,y,z,r,length,m,axis='y') {
    const obj = mesh(new THREE.CylinderGeometry(r,r,length,64),m,x,y,z);
    if(axis==='x') obj.rotation.z=Math.PI/2;
    if(axis==='z') obj.rotation.x=Math.PI/2;
    return obj;
  }
  scene.add(new THREE.HemisphereLight(0xe1f8ff,0x464b37,1.40));
  for (const [x,y,z,color,intensity] of [[-3,7,4,0xffe3b4,3.6],[4,5,-6,0x84d9e4,4.2]]) {
    const light=new THREE.DirectionalLight(color,intensity);
    light.position.set(x,y,z);
    if(x<0){
      light.castShadow=true;
      Object.assign(light.shadow.camera,{left:-8,right:8,top:6,bottom:-6,near:.1,far:25});
      light.shadow.camera.updateProjectionMatrix();
      light.shadow.mapSize.set(2048,2048);light.shadow.normalBias=.018;
    }
    scene.add(light);
  }
  box(0,-1.02,0,100,.25,100,metal(0x161f22,.12,.88));
  // Recessed wall panels, diffused task lights and workshop floor.
  const wall=metal(0x1e2e33,.13,.78),recess=metal(0x101b20,.16,.7);
  const lamp=new THREE.MeshBasicMaterial({color:0x517373});
  for(let i=-4;i<=4;i++){
    const x=i*3.2;
    box(x,1.9,-6.2,3.13,5.6,.16,wall);
    box(x,1.36,-6.09,2.88,1.48,.08,recess);
    box(x,2.23,-6.03,2.72,.035,.05,lamp);
    for(let j=0;j<4;j++)box(x-.93+j*.62,1.36,-6.02,.018,1.26,.022,graphite);
  }
  box(0,-.66,0,11.95,.44,4.3,graphite);
  box(0,-.41,0,12,.08,4.34,metal(0x708184,.48,.46));
  const holes = new THREE.InstancedMesh(new THREE.CircleGeometry(.036,10),darkHole,39*13);
  const marker=new THREE.Object3D();
  marker.rotation.x=-Math.PI/2;
  for(let i=0;i<39;i++) for(let j=0;j<13;j++){
    marker.position.set((i-19)*.298,-.368,(j-6)*.307);
    marker.updateMatrix();
    holes.setMatrixAt(i*13+j,marker.matrix);
  }
  scene.add(holes);
  for(const z of [-.43,.43]){
    box(0,-.26,z,10.9,.17,.14,graphite);
    box(0,-.165,z,10.9,.024,.072,silver);
  }
  const scaleMarks=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),silver,91);
  for(let i=0;i<91;i++){
    marker.rotation.set(0,0,0);marker.position.set((i-45)*.12,-.364,1.91);
    marker.scale.set(.013,.012,i%5===0?.21:.085);
    marker.updateMatrix();scaleMarks.setMatrixAt(i,marker.matrix);
  }
  scene.add(scaleMarks);
  const opticalY=1.0;
  for(const x of [-4.36,0,4.51]){
    box(x,-.10,0,.86,.16,1.32,black);
    box(x,.015,0,.62,.10,.82,enamel);
    barrel(x,.29,0,.10,.50,silver);
    barrel(x,.15,0,.16,.17,graphite);
    barrel(x,.18,.16,.083,.17,brass,'z');
  }
  box(-4.48,.71,0,.94,.34,.64,graphite);
  barrel(-4.55,opticalY,0,.40,1.27,enamel,'x');
  for(let i=0;i<7;i++) barrel(-4.96+i*.115,opticalY,0,.425,.043,graphite,'x');
  barrel(-3.85,opticalY,0,.31,.20,brass,'x');
  barrel(-3.71,opticalY,0,.23,.13,black,'x');
  barrel(-3.635,opticalY,0,.15,.025,glow,'x');
  // Separate metal leaves keep the two apertures open through the plate.
  const leaves=[0,1,2].map(()=>box(0,opticalY,0,.105,1.13,1,graphite));
  for(const y of [.377,1.625]) box(0,y,0,.15,.12,1.75,enamel);
  for(const z of [-.84,.84]) box(0,opticalY,z,.16,1.2,.075,silver);
  const shutters=[-1,1].map(()=>box(-.006,opticalY,0,.115,1.14,.071,brass));
  const slitLight=[-1,1].map(()=>box(-.002,opticalY,0,.008,.99,.027,glow));
  // Ideal path tags are represented by two independent readout heads beside the apertures.
  const readers=[-1,1].map((side,i)=>{
    const head=box(.19,1.43,side*.58,.14,.19,.22,brass);
    const led=box(.11,1.43,side*.58,.02,.075,.12,new THREE.MeshBasicMaterial({color:i?0xffbb6b:0x65deee}));
    return [head,led];
  });
  const screenW=2.94,screenH=1.74;
  box(4.23,.46,0,.40,.13,.52,graphite);
  for(const y of [opticalY-screenH/2-.055,opticalY+screenH/2+.055])
    box(4,y,0,.13,.11,screenW+.20,graphite);
  for(const z of [-1,1].map(k=>k*(screenW/2+.05)))
    box(4,opticalY,z,.13,screenH,.10,graphite);
  const sheet=document.createElement('canvas');
  const gridWidth=768,gridHeight=448;
  sheet.width=gridWidth*2; sheet.height=gridHeight*2;
  const ctx=sheet.getContext('2d');
  ctx.scale(2,2);
  const texture=new THREE.CanvasTexture(sheet);
  texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  texture.colorSpace=THREE.SRGBColorSpace;
  const panel=mesh(new THREE.PlaneGeometry(screenW,screenH),
    new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide,toneMapped:false}),4,opticalY,0);
  panel.rotation.y=-Math.PI/2;
  const field=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    uniforms:{t:{value:0},gap:{value:.22},lambda:{value:.32},tint:{value:new THREE.Color()},gates:{value:new THREE.Vector2(1,1)},interferenceMix:{value:1}},
    vertexShader:'varying vec3 p; void main(){ vec4 wp=modelMatrix*vec4(position,1.);p=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}',
    fragmentShader:`varying vec3 p; uniform float t,gap,lambda,interferenceMix;uniform vec3 tint;uniform vec2 gates;
    void main(){
      float x=p.x,z=p.z;
      float k=6.283185/lambda;
      float v=0.;
      if(x<0.){
        float width=.09+.13*(x+3.64);
        v=exp(-pow(abs(z)/width,2.))*(.13+.85*pow(.5+.5*cos(k*x-t),9.));
      } else {
        vec2 d=vec2(length(vec2(x,z+gap)),length(vec2(x,z-gap)));
        vec2 a=exp(-pow(abs(vec2(z+gap,z-gap))/(.09+.48*x),vec2(2.)))*gates;
        vec2 phase=k*d-t;
        vec2 crest=pow(.5+.5*cos(phase),vec2(9.));
        float fringe=.5+.5*cos(k*(d.x-d.y));
        v=1.65*dot(a,crest+.10)*mix(1.,.20+.80*fringe,interferenceMix*gates.x*gates.y)/sqrt(1.+x);
      }
      gl_FragColor=vec4(tint,min(.94,v)*(1.-smoothstep(1.42,1.58,abs(z))));
    }`});
  const waves=mesh(new THREE.PlaneGeometry(7.63,3.16),field,.175,opticalY,0);
  waves.rotation.x=-Math.PI/2;waves.castShadow=false;waves.receiveShadow=false;
  let lastCount=-1,lastFirst,lastColor='',width=0,height=0;
  return {
    draw(state){
      const w=canvas.clientWidth || 1,h=canvas.clientHeight || 1;
      if(w!==width||h!==height||renderer.getPixelRatio()!==state.pixelRatio){
        width=w;height=h;renderer.setDrawingBufferSize(w,h,state.pixelRatio);camera.aspect=w/h;camera.updateProjectionMatrix();
      }
      const [tx,ty,tz]=state.target;
      const ce=Math.cos(state.elevation),r=state.distance;
      camera.position.set(tx+r*Math.sin(state.azimuth)*ce,ty+r*Math.sin(state.elevation),tz+r*Math.cos(state.azimuth)*ce);
      camera.lookAt(tx,ty,tz);
      const gap=THREE.MathUtils.clamp(.13+.24*state.separation,.15,.55);
      const halfSlot=.035;
      const boundaries=[[-.815,-gap-halfSlot],[-gap+halfSlot,gap-halfSlot],[gap+halfSlot,.815]];
      boundaries.forEach(([a,b],i)=>{leaves[i].position.z=(a+b)/2;leaves[i].scale.z=b-a;});
      shutters.forEach((obj,i)=>{obj.position.z=(i?1:-1)*gap; obj.visible=state.mode===(i?'left':'right');});
      slitLight.forEach((obj,i)=>{obj.position.z=(i?1:-1)*gap;obj.visible=!shutters[i].visible;});
      const hue=THREE.MathUtils.clamp((650-state.wavelength)/250*265,0,268);
      const color='hsl('+hue+', 96%, 65%)';
      glow.color.setStyle(color);
      field.uniforms.tint.value.copy(glow.color);
      field.uniforms.lambda.value=.34*state.wavelength/550;
      field.uniforms.gap.value=gap;
      field.uniforms.t.value=state.time*3;
      field.uniforms.interferenceMix.value=state.mode==='which'?0:1;
      field.uniforms.gates.value.set(state.mode==='right'?0:1,state.mode==='left'?0:1);
      waves.visible=state.wave && !(state.target[0]>3 && Math.abs(Math.sin(state.azimuth))>.95 && state.distance<6);
      readers.flat().forEach(obj=>obj.visible=state.mode==='which');
      const hits=state.hits;
      if(lastCount!==hits.length||lastFirst!==hits[0]||lastColor!==color){
        let start=lastCount;
        if(start<0||start>hits.length||lastFirst!==hits[0]||lastColor!==color){
          ctx.fillStyle='#17252a';ctx.fillRect(0,0,gridWidth,gridHeight);
          ctx.strokeStyle='#223137';ctx.lineWidth=1;ctx.beginPath();
          for(let x=0;x<gridWidth;x+=48){ctx.moveTo(x,0);ctx.lineTo(x,gridHeight);}
          for(let y=0;y<gridHeight;y+=48){ctx.moveTo(0,y);ctx.lineTo(gridWidth,y);}
          ctx.stroke();start=0;
        }
        ctx.fillStyle='hsl('+hue+',100%,82%)';
        for(let i=start;i<hits.length;i++){
          const [u,v]=hits[i];
          ctx.beginPath();ctx.arc(2.5+(u+1)*.5*(gridWidth-5),2.5+(1-v)*.5*(gridHeight-5),2.5,0,Math.PI*2);ctx.fill();
        }
        texture.needsUpdate=true;lastCount=hits.length;lastFirst=hits[0];lastColor=color;
      }
      renderer.render(scene,camera);
    },
    dispose(){
      const materials=new Set();
      scene.traverse(o=>{
        if(o.geometry)o.geometry.dispose();
        if(o.material)materials.add(o.material);
        if(o.isInstancedMesh)o.dispose();
        if(o.shadow)o.shadow.dispose();
      });
      materials.forEach(m=>m.dispose());texture.dispose();renderer.dispose();
    }
  };
}

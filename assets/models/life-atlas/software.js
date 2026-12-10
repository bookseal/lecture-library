// Perspective projection and a depth buffer preserve the same specimen and controls
// on browsers that disable WebGL. Lighting uses interpolated vertex normals.
export function softwareRenderer(canvas){
 const ctx=canvas.getContext('2d');let buffer,depth;
 const ratio=()=>Math.min(1.25,850/Math.max(1,canvas.clientWidth));
 function setSize(w,h){canvas.width=Math.max(1,Math.floor(w*ratio()));canvas.height=Math.max(1,Math.floor(h*ratio()));buffer=ctx.createImageData(canvas.width,canvas.height);depth=new Float32Array(canvas.width*canvas.height)}
 function render(scene,camera){
 if(!buffer)setSize(canvas.clientWidth,canvas.clientHeight);
 const w=canvas.width,h=canvas.height,pixels=buffer.data,f=h*.5/Math.tan(camera.fov*Math.PI/360),distance=camera.position.z;
 pixels.fill(0);depth.fill(Infinity);scene.updateMatrixWorld(true);const shells=[];
 function project(mesh,m){
 const g=mesh.geometry,p=g.attributes.position,n=g.attributes.normal,idx=g.index?.array;if(!idx||!n)return;
 const t=m.elements,coords=new Float32Array(p.count*4);
 const nx=t[0]**2+t[1]**2+t[2]**2,ny=t[4]**2+t[5]**2+t[6]**2,nz=t[8]**2+t[9]**2+t[10]**2;
 const color=mesh.material.color.clone().convertLinearToSRGB();const cr=255*color.r,cg=255*color.g,cb=255*color.b;
 for(let j=0;j<p.count;j++){let x=p.getX(j),y=p.getY(j),z=p.getZ(j),k=j*4;
 let d=distance-(t[2]*x+t[6]*y+t[10]*z+t[14]);coords[k]=w*.5+(t[0]*x+t[4]*y+t[8]*z+t[12])*f/d;coords[k+1]=h*.5-(t[1]*x+t[5]*y+t[9]*z+t[13])*f/d;coords[k+2]=d;
 x=n.getX(j)/nx;y=n.getY(j)/ny;z=n.getZ(j)/nz;let a=t[0]*x+t[4]*y+t[8]*z,b=t[1]*x+t[5]*y+t[9]*z,c=t[2]*x+t[6]*y+t[10]*z,l=Math.hypot(a,b,c)||1;
 let light=Math.max(0,(a*.28+b*.58+c*.76)/l),rim=Math.max(0,(-a*.74+b*.45-c*.48)/l);coords[k+3]=.47+.52*light+.3*rim+.19*Math.pow(light,14)}
 for(let j=0;j<idx.length;j+=3){const a=idx[j]*4,b=idx[j+1]*4,c=idx[j+2]*4;let ax=coords[a],ay=coords[a+1],bx=coords[b],by=coords[b+1],cx=coords[c],cy=coords[c+1],dx=bx-ax,dy=by-ay,ex=cx-ax,ey=cy-ay,det=dx*ey-dy*ex;if(Math.abs(det)<.003)continue;
 const minX=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),maxX=Math.min(w-1,Math.floor(Math.max(ax,bx,cx))),minY=Math.max(0,Math.ceil(Math.min(ay,by,cy))),maxY=Math.min(h-1,Math.floor(Math.max(ay,by,cy)));let dzb=coords[b+2]-coords[a+2],dzc=coords[c+2]-coords[a+2],db=coords[b+3]-coords[a+3],dc=coords[c+3]-coords[a+3];
 for(let y=minY;y<=maxY;y++){let u=((minX-ax)*ey-(y-ay)*ex)/det,v=(dx*(y-ay)-dy*(minX-ax))/det;
 for(let x=minX;x<=maxX;x++,u+=ey/det,v-=dy/det){if(u<0||v<0||u+v>1)continue;const k=y*w+x,z=coords[a+2]+u*dzb+v*dzc;if(z>=depth[k])continue;depth[k]=z;const grain=((x*17+y*47+x*y*3)%19-9)*.003,light=coords[a+3]+u*db+v*dc+grain,o=k*4;pixels[o]=cr*light;pixels[o+1]=cg*light;pixels[o+2]=cb*light;pixels[o+3]=255}}}
 }
 scene.traverseVisible(mesh=>{if(!mesh.isMesh)return;if(mesh.material.isShaderMaterial){shells.push(mesh);return}if(mesh.isInstancedMesh){const m=mesh.matrixWorld.clone(),world=m.clone();for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,m);world.multiplyMatrices(mesh.matrixWorld,m);project(mesh,world)}}else project(mesh,mesh.matrixWorld)});
 ctx.putImageData(buffer,0,0);
 for(const mesh of shells){const r=mesh.scale.x*f/Math.sqrt(distance*distance-mesh.scale.x**2);const grad=ctx.createRadialGradient(w/2,h/2,r*.81,w/2,h/2,r);grad.addColorStop(0,'#a1f9df00');grad.addColorStop(.83,'#a1f9df12');grad.addColorStop(1,'#b6f9e9bb');ctx.fillStyle=grad;ctx.beginPath();ctx.arc(w/2,h/2,r,0,Math.PI*2);ctx.fill()}
 }
 return {setSize,render,getPixelRatio:ratio,setPixelRatio(){}}
}

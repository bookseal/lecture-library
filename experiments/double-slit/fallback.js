// Project world-space geometry into a depth-sorted Canvas 2D scene.
export function mountFallback(canvas) {
  const ctx = canvas.getContext('2d');
  function draw(state) {
    const {azimuth: a, elevation: e, distance, target, hits, mode, time} = state;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * ratio)) canvas.width = Math.round(w * ratio);
    if (canvas.height !== Math.round(h * ratio)) canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const fog = ctx.createRadialGradient(w*.52,h*.56,0,w*.5,h*.5,Math.max(w,h)*.72);
    fog.addColorStop(0,'#15303c'); fog.addColorStop(.6,'#0a1925'); fog.addColorStop(1,'#060d16');
    ctx.fillStyle = fog; ctx.fillRect(0,0,w,h);
    const sa = Math.sin(a), ca = Math.cos(a), se = Math.sin(e), ce = Math.cos(e);
    const focal = Math.min(h*1.3,w*1.12);
    function project([x,y,z]) {
      x -= target[0]; y -= target[1]; z -= target[2];
      const horizontal = x*sa + z*ca;
      const depth = distance-horizontal*ce-y*se;
      const k = focal / Math.max(.03,depth);
      return [w*.5+(x*ca-z*sa)*k,h*.5-(y*ce-horizontal*se)*k,depth];
    }
    const queue = [];
    function shape(vertices,fill,stroke,width=1,bias=0) {
      const p = vertices.map(project);
      if (p.some(v=>v[2]<.03)) return;
      queue.push({p,fill,stroke,width,depth:p.reduce((s,v)=>s+v[2],0)/p.length+bias});
    }
    function box(x,y,z,dx,dy,dz,colors) {
      const p = Array.from({length:8},(_,i)=>[x+(i&1?1:-1)*dx/2,y+(i&2?1:-1)*dy/2,z+(i&4?1:-1)*dz/2]);
      [[0,1,3,2],[4,5,7,6],[0,4,6,2],[1,5,7,3],[0,1,5,4],[2,3,7,6]].forEach((face,i)=>
        shape(face.map(n=>p[n]), colors[i>>1], '#627f8b66',.65));
    }
    const steel=['#283d48','#334954','#52707a'], dark=['#1b2c38','#213541','#344b59'];
    for(let i=-8;i<=8;i++) {
      shape([[-8,-.43,i],[8,-.43,i]],null,'#6b9eb420',.7,30);
      shape([[i,-.43,-8],[i,-.43,8]],null,'#6b9eb420',.7,30);
    }
    box(0,-.22,0,9.8,.28,3.6,dark);
    for(const z of [-.44,.44]) box(0,.01,z,9.4,.11,.12,steel);
    for(const x of [-4,0,4.56]) {
      box(x,.15,0,.83,.21,1.04,steel);
      box(x,.54,0,.18,.75,.22,steel);
    }
    const hue = Math.min(275,Math.max(0,(650-state.wavelength)*1.15));
    const light = alpha=>'hsla('+hue+',96%,67%,'+alpha+')';
    function disk(x,r,color) {
      shape(Array.from({length:32},(_,i)=>[x,1+r*Math.cos(i*Math.PI/16),r*Math.sin(i*Math.PI/16)]),color,'#748995',.65);
    }
    box(-4.18,1,0,.94,.68,.71,dark);
    for(let x=-4.54;x<-3.88;x+=.14) box(x,1.35,0,.045,.06,.68,steel);
    for(const [x,r,c] of [[-3.69,.28,'#546876'],[-3.62,.24,'#1a2b39'],[-3.58,.17,light(.9)]]) disk(x,r,c);
    const gap = Math.max(.13,Math.min(.47,state.separation*.7));
    const slit = .052;
    for(const [lo,hi] of [[-.76,-gap-slit],[-gap+slit,gap-slit],[gap+slit,.76]])
      box(0,1,(hi+lo)/2,.075,1.35,hi-lo,steel);
    for(const [z,blocked] of [[-gap,mode==='right'],[gap,mode==='left']]) {
      if(blocked) box(0,1,z,.09,1.35,slit*2,dark);
    }
    for(const y of [.3,1.7]) box(0,y,0,.12,.095,1.62,dark);
    const panelDepth=project([4,1,0])[2];
    shape([[4,-.04,-1.42],[4,2.04,-1.42],[4,2.04,1.42],[4,-.04,1.42]],'#102533','#8aa4ad',1.4);
    // Batch all sensor pixels on the same plane to keep high-count draws cheap.
    queue.push({depth:panelDepth-.002,paint() {
      ctx.fillStyle=light(.84);
      for(const [u,v] of hits) {
        const [x,y,d]=project([4,1+v*.95,u*1.34]);
        if(d>.03){const size=Math.min(5,Math.max(1.7,focal/d*.014));ctx.fillRect(x-size/2,y-size/2,size,size);}
      }
    }});
    if(state.wave && !(target[0]>3 && Math.abs(sa)>.95 && distance<6)) {
      const step=.42, phase=((time*.62)%step+step)%step;
      for(let x=-3.48+phase;x<-.08;x+=step)
        shape([[x,1,-.59],[x,1,.59]],null,light(.38),1.35);
      for(const z of [-gap,gap]) {
        if ((mode==='right' && z<0)||(mode==='left' && z>0)) continue;
        for(let r=.06+phase;r<4;r+=step) {
          const angle=Math.min(1.32,Math.asin(Math.min(1,1.25/r)));
          shape(Array.from({length:23},(_,i)=>{
            const t=angle*(i/11-1);
            return [r*Math.cos(t),1,z+r*Math.sin(t)];
          }),null,light(.32),1.25);
        }
      }
    }
    queue.sort((l,r)=>r.depth-l.depth);
    for(const item of queue) {
      if(item.paint) {item.paint(); continue;}
      ctx.beginPath();
      item.p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      if(item.fill) {ctx.closePath();ctx.fillStyle=item.fill;ctx.fill();}
      if(item.stroke) {ctx.strokeStyle=item.stroke;ctx.lineWidth=item.width;ctx.stroke();}
    }
  }
  return {draw,dispose() {}};
}

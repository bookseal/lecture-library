(() => {
  const data=window.readingExperiments||[];
  for(const lab of document.querySelectorAll('.reader-lab')){
    const spec=data.find(item=>item.ch===Number(lab.dataset.chapter));
    if(!spec)continue;
    const controls=[...lab.querySelectorAll('.lab-controls input,.lab-controls select')];
    const reading=lab.querySelector('.lab-result'),stage=lab.querySelector('.lab-stage');
    const saved=lab.querySelector('.lab-comparison'),save=lab.querySelector('[data-keep]');
    let orbit=null;
    function values(){return controls.map(el=>Number(el.value))}
    function draw(){
      const v=values();
      controls.forEach((el,i)=>{
        if(el.type==='range'){const text=v[i]+(spec.controls[i].unit||'');el.closest('label').querySelector('output').textContent=text;el.setAttribute('aria-valuetext',text)}
      });
      stage.innerHTML=spec.render(v,{});reading.textContent=spec.result(v);if(orbit)orbit();
    }
    for(const el of controls)el.addEventListener('input',draw);
    save.onclick=()=>{
      const v=values();saved.hidden=false;
      saved.querySelector('strong').textContent='비교 기준 · '+spec.controls.map((c,i)=>c.label+' '+(c.options?c.options[v[i]]:v[i]+(c.unit||''))).join(' / ');
      saved.querySelector('p').textContent=spec.result(v);save.textContent='현재 값으로 기준 바꾸기';
    };
    lab.querySelector('[data-clear]').onclick=()=>{saved.hidden=true;save.textContent='현재 결과와 비교하기';save.focus()};
    lab.querySelector('[data-reset]').onclick=()=>{controls.forEach((el,i)=>el.value=spec.controls[i].value);draw()};
    if(spec.three){
      const button=lab.querySelector('[data-orbit]'),host=lab.querySelector('.lab-orbit');
      button.onclick=async()=>{
        if(!host.hidden){host.hidden=true;stage.removeAttribute('hidden');button.setAttribute('aria-expanded','false');button.textContent='3D로 돌려보기';return}
        button.disabled=true;
        try{
          if(!orbit){const {mountOrbit}=await import(document.getElementById('reader-orbit-module').textContent);orbit=mountOrbit(host,()=>spec.three(values()))}
          stage.setAttribute('hidden','');host.hidden=false;orbit();button.setAttribute('aria-expanded','true');button.textContent='평면 그림 보기';
        }catch{lab.querySelector('.lab-error').textContent='3D 보기를 불러오지 못했습니다. 아래 조절기로 측정축을 바꿀 수 있습니다.'}
        finally{button.disabled=false}
      };
      const immersive=document.createElement('button');
      immersive.type='button';immersive.textContent='전체화면 스핀 실험';button.after(immersive);
      const room=document.createElement('dialog');room.className='spin-room';room.setAttribute('aria-label','전체화면 스핀 실험');
      room.innerHTML='<div class="spin-room-bar"><b>양자역학 · 스핀 실험실</b><button type="button">강의로 돌아가기</button></div>';
      document.body.append(room);const exit=room.querySelector('button');const place=document.createComment('스핀 실험 위치');let requested=false;
      const tour=document.createElement('div');
      tour.className='spin-tour';
      const caption=document.createElement('p'), play=document.createElement('button');
      play.type='button';tour.append(caption,play);room.append(tour);
      const angles=[0,90,180], notes=[
        '같은 방향 · 준비한 스핀과 측정축이 겹칩니다. + 출구에서 검출될 확률은 100%입니다.',
        '직각 · 준비는 그대로 두고 측정축만 옆으로 돌렸습니다. 두 출구가 각각 50%입니다.',
        '반대 방향 · 측정축이 준비 방향과 반대입니다. 이제 − 출구에서만 검출됩니다.'
      ];
      let shot=0,playing=false,timer;
      const reduced=matchMedia('(prefers-reduced-motion: reduce)');
      function setShot(i){
        shot=i;elapsed=0;controls[0].value=90;controls[1].value=angles[i];draw();
        caption.textContent=(i+1)+' / 3 · '+notes[i];
      }
      let elapsed=0,previous=0;
      function tick(time){
        if(!playing||!room.open||document.hidden)return;
        if(previous)elapsed+=Math.min(time-previous,100);
        previous=time;
        const fraction=Math.min(1,elapsed/4600);
        const amount=fraction*fraction*(3-2*fraction);
        const next=angles[Math.min(2,shot+1)];
        const degrees=Math.round((angles[shot]+(next-angles[shot])*amount)/5)*5;
        if(Number(controls[1].value)!==degrees){
          controls[1].value=degrees;draw();
          caption.textContent=(shot+1)+' / 3 · 준비한 스핀을 고정하고 측정축을 '+next+'° 쪽으로 돌립니다. 현재 각도 '+degrees+'°. 두 출구의 확률을 비교하세요.';
        }
        if(elapsed>=5400){
          elapsed=0;setShot(shot+1);
          if(shot===2){playing=false;schedule();return}
        }
        timer=requestAnimationFrame(tick);
      }
      function schedule(){
        cancelAnimationFrame(timer);previous=0;
        play.textContent=playing?'해설 멈추기':shot===2?'처음부터 보기':'해설 재생';
        if(playing&&room.open&&!document.hidden)timer=requestAnimationFrame(tick);
      }
      play.onclick=()=>{if(!playing&&(shot===2||!caption.textContent))setShot(0);playing=!playing;schedule()};
      for(const event of ['input','pointerdown','keydown'])lab.addEventListener(event,()=>{
        if(room.open){playing=false;caption.textContent='';schedule()}
      });
      document.addEventListener('visibilitychange',schedule);
      reduced.addEventListener('change',()=>{if(reduced.matches){playing=false;schedule()}});
      immersive.onclick=()=>{
        lab.before(place);room.append(lab);immersive.hidden=true;room.showModal();exit.focus();
        if(host.hidden)button.click();
        setShot(0);playing=!reduced.matches;schedule();
        requested=!document.fullscreenElement&&!!document.documentElement.requestFullscreen;
        if(requested)document.documentElement.requestFullscreen().catch(()=>{requested=false});
      };
      if(new URLSearchParams(location.search).get('model')==='spin')immersive.click();
      exit.onclick=()=>room.close();
      document.addEventListener('fullscreenchange',()=>{if(requested&&room.open&&!document.fullscreenElement)room.close()});
      room.addEventListener('close',()=>{
        playing=false;schedule();place.replaceWith(lab);immersive.hidden=false;immersive.focus({preventScroll:true});
        if(requested&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});requested=false;
      });
    }
    draw();
  }

  // Pin both sides at one instant while the live pair remains independently seekable.
  for(const pair of document.querySelectorAll('.atlas-pair')){
    const controls=pair.querySelector('.atlas-controls'),range=controls.querySelector('input');
    const pin=document.createElement('button');pin.type='button';pin.textContent='장면 비교';pin.setAttribute('aria-pressed','false');controls.append(pin);
    const saved=document.createElement('details');saved.className='atlas-frame';saved.hidden=true;pair.append(saved);
    pin.onclick=()=>{
      if(!saved.hidden){saved.hidden=true;saved.replaceChildren();pin.textContent='장면 비교';pin.setAttribute('aria-pressed','false');return}
      saved.replaceChildren();const caption=document.createElement('summary');caption.textContent=range.value+'%에서 고정한 장면';saved.append(caption);
      const grid=document.createElement('div');grid.className='atlas-frame-grid';saved.append(grid);
      for(const figure of pair.querySelectorAll('.atlas-view')){
        const box=document.createElement('div'),title=document.createElement('b');
        title.textContent=figure.querySelector('h4').textContent;box.append(title);
        const picture=figure.querySelector('svg').cloneNode(true);picture.removeAttribute('data-kind');box.append(picture);grid.append(box);
      }
      saved.open=true;saved.hidden=false;pin.textContent='장면 비교 끝내기';pin.setAttribute('aria-pressed','true');
    };
  }
  const menu=document.querySelector('.lab-menu');
  if(menu){const select=menu.querySelector('select'),link=menu.querySelector('a');select.addEventListener('change',()=>link.href=select.value)}
})();

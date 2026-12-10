// Each scene takes a discrete experimental condition and the fraction drawn so far.
const mint = '#7be0c9', gold = '#ffcd81', blue = '#87b9ff', quiet = '#35495e';
const t = (x,y,value,cls='',anchor='start') =>
  `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${value}</text>`;
const box = (x,y,w,h,fill,rx=6) =>
  `<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${h}" rx="${rx}" fill="${fill}"/>`;
const line = (x,y,X,Y,color=quiet,dash='') =>
  `<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${color}" stroke-width="2" stroke-dasharray="${dash}"/>`;
const dot = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const labels = (a,b) => t(25,34,a,'head') + t(25,58,b,'small');
const pct = x => (x * 100).toFixed(1) + '%';
const softmax = scores => {
  const top = Math.max(...scores);
  const e = scores.map(s => Math.exp(s - top));
  const sum = e.reduce((a,b) => a+b,0);
  return e.map(x => x/sum);
};

const weights = {
  label: '경험의 가중치', options: ['0배','0.5배','1배','1.5배','2배'],
  assumption: '연습용 선형 분류기입니다. 기본 점수에 경험 점수 × 가중치를 더해 5점 이상이면 통과합니다.',
  scene(i,p) {
    const w=i/2;
    const people=[['가',4,1],['나',2,3],['다',1,2]];
    let shapes=labels('가중치가 점수에 들어가는 자리','남색은 기본 점수, 초록은 경험이 보탠 점수입니다.');
    let passed=0;
    people.forEach(([name,base,exp],j) => {
      const y=90+j*56, total=base+exp*w;
      if(total>=5) passed++;
      shapes+=t(26,y+19,name+' · 경험 '+exp)+box(144,y,base*40*Math.min(1,p*2),24,blue,2)
        +box(144+base*40,y,exp*w*40*Math.max(0,p*2-1),24,mint,2)+t(506,y+19,total+'점 · '+(total>=5?'통과':'대기'));
    });
    shapes+=line(344,74,344,244,gold,'5 4')+t(344,267,'통과선 5점','','middle');
    return [shapes, `지원자 ${passed}명이 통과합니다`, `경험이 3점인 나는 가중치가 0.5만 커져도 총점이 1.5점 오릅니다. 현재 가중치는 ${w}이고 나의 총점은 ${2+3*w}점입니다.`, {people,w}];
  }
};

const bpe = {
  label:'병합 단계',options:['시작 · 글자 단위','1회 병합','2회 병합','3회 병합'],
  assumption:'작은 말뭉치의 단어 빈도는 low 3회, lower 2회, lowest 1회입니다. 단어 경계를 넘는 쌍은 세지 않습니다. 실제 토크나이저는 훨씬 큰 자료로 병합 순서를 학습합니다.',
  scene(i,p) {
    const corpus=[['low',3],['lower',2],['lowest',1]];
    const merges=[['l','o'],['lo','w'],['low','e']];
    let shapes=labels('빈도가 높은 이웃 쌍부터 병합','동률일 때는 표의 단어와 글자를 앞에서부터 읽어 먼저 나온 쌍을 고릅니다.');
    corpus.forEach(([word,count],j)=>{
      let pieces=[...word];
      for (const [a,b] of merges.slice(0,Math.max(0,i-1))) {
        const at=pieces.findIndex((v,k)=>v===a && pieces[k+1]===b);
        if(at>=0) pieces.splice(at,2,a+b);
      }
      const pair=merges[Math.max(0,i-1)];
      const at=pieces.findIndex((v,k)=>v===pair[0] && pieces[k+1]===pair[1]);
      const y=83+j*54;
      shapes+=t(26,y+23,word+' × '+count,'mono');
      let x=162;
      pieces.forEach((piece,k)=>{
        const width=34+piece.length*12;
        const highlighted=k===at || k===at+1;
        if (i && at>=0 && k===at && p>=.8) {
          const merged=pair.join('');
          shapes+=box(x,y,34+merged.length*12,34,'#22635f')+t(x+(34+merged.length*12)/2,y+23,merged,'mono','middle');
        } else if (!(i && at>=0 && highlighted && p>=.8)) {
          const dx=(i && at>=0 && k===at+1)?-Math.min(1,p/.8)*20:0;
          shapes+=box(x+dx,y,width,34,at>=0 && highlighted?'#325d60':'#334964')+t(x+dx+width/2,y+23,piece,'mono','middle');
        }
        if(at>=0 && highlighted) shapes+=line(x,y+39,x+width*p,y+39,mint);
        x+=width+6;
        if(i && at>=0 && k===at+1) x-=40*p;
      });
    });
    const summary=['먼저 l과 o가 6번 이웃합니다','l과 o가 한 조각 lo가 되었습니다','lo와 w가 한 조각 low가 되었습니다','low와 e가 한 조각 lowe가 되었습니다'];
    const notes=['lo와 ow는 각각 6번입니다. 이 모형에서는 먼저 등장한 l과 o를 병합합니다.','이제 lo와 w가 6번 붙어 있습니다. 단어가 세 종류여도 사용 횟수를 합쳐 빈도를 셉니다.','low는 세 단어 모두에서 하나로 읽힙니다. low 뒤에 e가 오는 횟수는 2+1, 총 3번입니다.','low는 그대로 남고, lower와 lowest만 lowe로 시작합니다. 철자가 겹치는 단어는 일부 조각을 공유합니다.'];
    return [shapes+t(26,267,'말뭉치의 글자와 단어 빈도는 모든 단계에서 고정됩니다.','small'),summary[i],notes[i],{corpus,merges}];
  }
};

const positions = {
  label:'관찰할 자리',options:['첫 번째 · 비','두 번째 · 뒤','세 번째 · 비','네 번째 · 끝'],
  assumption:'두 성분으로 줄인 학습용 벡터입니다. 각 자리의 벡터를 따로 배운다고 가정했습니다. 숫자의 크기가 단어 뜻이나 시간 간격을 직접 나타내지는 않습니다.',
  scene(i,p) {
    const words=['비','뒤','비','끝'], tokens=[[2,1],[0,2],[2,1],[1,0]], pos=[[0,0],[1,0],[0,2],[-1,1]];
    const tok=tokens[i], at=pos[i], out=tok.map((v,j)=>v+at[j]);
    let shapes=labels('토큰 표와 위치 표의 덧셈','같은 성분끼리 위아래로 비교하세요.');
    words.forEach((w,j)=>{ const x=32+j*148; shapes+=box(x,76,134,38,j===i?'#22635f':'#26394c')+t(x+67,101,(j+1)+' · '+w,'','middle'); });
    const groups=[['토큰',tok,blue],['자리',at,gold],['입력',out,mint]];
    groups.forEach(([name,values,color],j)=>{
      const x=43+210*j;
      shapes+=t(x,158,name,'head');
      values.forEach((v,k)=>{
        const y=187+k*42;
        shapes+=line(x+50,y,x+145,y)+line(x+75,y-12,x+75,y+13,quiet)
          +box(x+75+Math.min(v*20*p,0),y-6,Math.abs(v*20*p),12,color,2)+t(x+8,y+6,v,'mono');
      });
    });
    shapes+=t(217,207,'+','head')+t(426,207,'=','head');
    return [shapes, `‘${words[i]}’의 ${i+1}번째 자리 입력은 [${out.join(', ')}]입니다`, `토큰 [${tok.join(', ')}]에 위치 [${at.join(', ')}]를 성분별로 더했습니다. 첫 번째와 세 번째 자리를 번갈아 고르면 같은 ‘비’가 위치에 따라 어떻게 달라지는지 보입니다.`,{words,tok,at,out}];
  }
};

const attention = {
  label:'질의 벡터',options:['[2, 0]','[1, 1]','[0, 2]','[−1, 1]'],
  assumption:'두 성분의 키와 질의, 한 성분의 값으로 만든 단일 헤드입니다. 점수는 내적 ÷ √2, 가중치는 그 점수의 소프트맥스입니다.',
  scene(i,p) {
    const q=[[2,0],[1,1],[0,2],[-1,1]][i], keys=[[1,0],[0,1],[-1,1]], values=[2,5,9];
    const scores=keys.map(k=>(q[0]*k[0]+q[1]*k[1])/Math.sqrt(2)), probs=softmax(scores);
    let shapes=labels('점수에서 가중합까지','키와 값은 고정되어 있습니다. 청록색 막대 길이가 각 값의 가중치입니다.');
    shapes+=t(27,94,'키')+t(151,94,'점수')+t(244,94,'가중치')+t(486,94,'값 × 가중치');
    probs.forEach((a,j)=>{
      const y=118+46*j;
      shapes+=t(27,y+18,'['+keys[j].join(', ')+']','mono')+t(150,y+18,scores[j].toFixed(2),'mono')
        +box(242,y,135,23,quiet)+box(242,y,135*a*p,23,mint)+t(386,y+17,pct(a),'mono')
        +t(484,y+18,values[j]+' × '+a.toFixed(3),'mono');
    });
    const result=values.reduce((r,v,j)=>r+v*probs[j],0);
    shapes+=line(484,243,610,243,gold)+t(484,272,'합계 '+result.toFixed(2),'head');
    return [shapes, `값을 가중치만큼 섞은 출력은 ${result.toFixed(2)}입니다`, '점수가 큰 키일수록 그 자리에 대응하는 값이 출력에 많이 들어갑니다. 질의를 바꾸면 입력에 있던 값 2, 5, 9를 그대로 두고도 다른 출력을 만듭니다.',{probs,values,result}];
  }
};

const causal = {
  label:'관찰할 토큰',options:['1 · 오늘','2 · 나는','3 · 책을','4 · 읽는다'],
  assumption:'마스크 효과만 보려고 허용된 칸의 원점수를 모두 0으로 고정했습니다. 가린 칸의 점수는 음의 무한대로 취급하므로 소프트맥스 확률은 0입니다.',
  scene(i,p) {
    const words=['오늘','나는','책을','읽는다'];
    let shapes=labels('지금 자리에서 볼 수 있는 앞 문맥','행은 읽는 토큰, 열은 바라보는 토큰입니다. ×는 접근할 수 없는 미래입니다.');
    words.forEach((w,j)=>shapes+=t(152+88*j,90,w,'','middle'));
    words.forEach((word,row)=>{
      const y=100+39*row;
      shapes+=t(28,y+23,word);
      words.forEach((_,col)=>{
        const x=111+88*col, locked=col>row;
        shapes+=box(x,y,82,34,locked?'#202835':row===i?'#21534f':'#32495b',3)
          +t(x+41,y+23,locked?'×':row===i?pct(1/(row+1)):'•','','middle');
        if(row===i&&!locked) shapes+=box(x,y+30,82*p/(row+1),4,mint,0);
      });
    });
    return [shapes+t(26,280,'허용된 확률만 합치면 각 행의 합은 1입니다.','small'),
      `‘${words[i]}’는 자신을 포함한 ${i+1}자리까지 봅니다`,
      `허용된 ${i+1}곳의 점수가 같아 각각 ${pct(1/(i+1))}를 받습니다. ${i===3?'마지막 자리에서는 네 자리가 모두 허용됩니다.':'오른쪽의 미래 토큰은 확률 분배에서 빠집니다.'}`,{words}];
  }
};

const layerNorm = {
  label:'옆 토큰의 변화',options:['기본값','전체 +4','전체 ×2','첫 성분만 +6'],
  assumption:'각 토큰 안의 세 성분에 대해 모집단 분산을 씁니다. 설명을 위해 학습 가능한 배율은 1, 이동량은 0이고 분산이 0이 아니어서 작은 안정화 상수는 생략했습니다.',
  scene(i,p) {
    const a=[1,2,3], b=[[3,6,9],[7,10,13],[6,12,18],[9,6,9]][i];
    let shapes=labels('각 행 안에서 평균과 퍼짐을 계산','원래 값과 표준화한 값을 같은 행에서 읽어 보세요. 밝은 점은 표준화 뒤의 위치입니다.');
    [a,b].forEach((v,j)=>{
      const y=95+j*92, avg=v.reduce((x,z)=>x+z,0)/3, sd=Math.sqrt(v.reduce((x,z)=>x+(z-avg)**2,0)/3);
      const z=v.map(n=>(n-avg)/sd);
      shapes+=t(25,y+8,j?'옆 토큰 B':'내 토큰 A','head')+t(25,y+36,'['+v.join(', ')+']','mono');
      shapes+=t(177,y+8,'평균 '+avg.toFixed(1))+t(177,y+36,'표준편차 '+sd.toFixed(2),'small');
      z.forEach((n,k)=>{
        const left=320+k*98, mid=left+40;
        shapes+=line(left,y+10,left+80,y+10)+line(mid,y+3,mid,y+18,quiet)
          +dot(mid+n*25*p,y+10,7,[mint,gold,blue][k])+t(mid,y+40,n.toFixed(2),'mono','middle');
      });
    });
    return [shapes+t(25,267,'점 아래 숫자는 (원래 값 − 자기 행의 평균) ÷ 자기 행의 표준편차입니다.','small'),
      '내 토큰 A의 결과는 언제나 [−1.22, 0, 1.22]입니다',
      ['B의 세 값은 같은 간격으로 놓여 있어 표준화하면 A와 같은 배치가 됩니다.','B 전체를 4만큼 옮기면 평균도 4만큼 커져 뺄셈에서 사라집니다.','B 전체를 2배 하면 표준편차도 2배가 되어 나눗셈에서 상쇄됩니다.','B의 첫 성분만 바꿔 성분 사이의 모양이 바뀌었습니다. B의 결과는 달라져도 A의 계산에는 B가 들어가지 않습니다.'][i],{a,b}];
  }
};

const loss = {
  label:'정답에 준 확률',options:['95%','70%','40%','10%','1%'],
  assumption:'한 자리에서 실제 다음 토큰 하나만 정답인 경우입니다. 자연로그를 써서 손실의 단위는 nat입니다.',
  scene(i,p) {
    const prob=[.95,.70,.40,.10,.01][i], value=-Math.log(prob);
    const graphX=a=>85+495*a, graphY=a=>235-34*(-Math.log(a));
    let shapes=labels('확신이 빗나갈 때 커지는 비용','가로축은 실제 정답에 배정한 확률, 세로축은 그 확률의 음의 로그입니다.');
    for (let n=0;n<=4;n++) shapes+=line(85,235-34*n,580,235-34*n)+t(73,240-34*n,n,'small','end');
    for(const a of [0,.25,.5,.75,1]) shapes+=t(graphX(a),258,(100*a)+'%','small','middle');
    const pts=Array.from({length:100},(_,k)=>graphX((k+1)/100)+','+graphY((k+1)/100)).join(' ');
    shapes+=`<polyline points="${pts}" fill="none" stroke="${blue}" stroke-width="3"/>`;
    const x=graphX(prob), y=graphY(prob);
    shapes+=line(x,235,x,235+(y-235)*p,gold,'4 3')+dot(x,235+(y-235)*p,7,gold)
      +t(585,284,'정답 확률','small','end');
    return [shapes, `정답 확률 ${pct(prob)}의 손실은 ${value.toFixed(3)}입니다`,
      `−ln(${prob}) = ${value.toFixed(3)}입니다. 정답 확률이 10%에서 1%로 낮아지면 손실은 약 2.30에서 4.61까지 오릅니다. 왼쪽의 가파른 곡선이 그 차이를 보여 줍니다.`,{prob,value}];
  }
};

const sampling = {
  label:'후보 제한',options:['top-k · 1개','top-k · 3개','top-p · 0.60','top-p · 0.85','top-p · 0.95'],
  assumption:'앞 문장 ‘밖에는’에 붙일 가상의 다음 토큰 다섯 개입니다. 후보를 자른 뒤 남은 확률의 합이 1이 되도록 다시 나눕니다.',
  scene(i,p) {
    const words=['눈이','비가','바람이','사람이','새가'], probs=[.46,.26,.14,.09,.05];
    let keep;
    if (i<2) keep=[1,3][i]; else {
      const threshold=[.60,.85,.95][i-2]; let mass=0; keep=0;
      while(keep<probs.length && mass+1e-9<threshold) mass+=probs[keep++];
    }
    let shapes=labels('순위로 자를 때와 누적 확률로 자를 때','원래 확률과 후보 안에서 다시 배분한 확률을 비교하세요.');
    shapes+=t(115,87,'원래 확률','small')+t(400,87,'다시 배분한 확률','small');
    const sum=probs.slice(0,keep).reduce((x,y)=>x+y,0);
    words.forEach((w,j)=>{
      const y=103+j*33, next=j<keep?probs[j]/sum:0;
      shapes+=t(26,y+15,w)+box(115,y,probs[j]*270,18,j<keep?blue:quiet,2)+t(260,y+15,pct(probs[j]),'mono')
        +box(397,y,next*133*p,18,mint,2)+t(543,y+15,pct(next),'mono');
    });
    shapes+=t(26,288,i<2 ? '순위 기준 · 상위 '+keep+'개에서 자릅니다.' : '누적 확률 기준 · '+[60,85,95][i-2]+'%에 처음 도달할 때 자릅니다.','small');
    return [shapes, `${keep}개 후보가 원래 확률의 ${pct(sum)}를 차지합니다`,
      `${i<2?'top-k는 정해진 개수만큼 위에서 고릅니다.':'top-p는 확률이 큰 순으로 더해 임곗값에 처음 닿거나 넘어선 후보까지 포함합니다.'} ‘눈이’가 뽑힐 확률은 후보 제한 뒤 ${pct(probs[0]/sum)}입니다.`,{probs,keep,sum,words}];
  }
};

const instruction = {
  label:'훈련 예시',options:['이어 쓰기','요약 요청','날짜 추출 요청','말투 바꾸기 요청'],
  assumption:'같은 공지를 바탕으로 만든 가상 훈련 예입니다. 실제로 모델을 학습시키지는 않습니다. 모범 답을 다음 토큰으로 예측하는 예시 형식을 살펴봅니다.',
  scene(i,p) {
    const prompts=['도서관은 5월 3일','공지의 핵심을 한 문장으로 줄이세요.','공지에 나온 날짜만 적으세요.','공지를 친구에게 보내는 말로 바꾸세요.'];
    const examples=['에 문을 쉽니다.','5월 3일 도서관 휴관.','5월 3일','도서관이 5월 3일에 쉰대.'];
    const source='도서관은 5월 3일에 문을 쉽니다.';
    let shapes=labels('응답의 모양을 정하는 훈련 예','같은 사실을 유지하면서 요청에 맞춰 모범 답이 어떻게 바뀌는지 관찰하세요.');
    const rows=[[i?'요청':'앞 문장',prompts[i]],['자료',i?source:'별도 자료 없음'],[i?'모범 답':'다음 부분',examples[i]]];
    rows.forEach(([name,v],j)=>{
      const y=80+61*j;
      shapes+=box(27,y,585,50,j===2?'#214843':'#25374a')+t(42,y+31,name,'head')+t(152,y+31,j===2 ? v.slice(0,Math.max(1,Math.ceil(v.length*p))) : v);
      if(j===2) shapes+=box(150,y+38,Math.min(v.length*11,440)*p,3,mint,1);
    });
    return [shapes, ['문장 뒤를 자연스럽게 잇습니다','요청을 읽고 핵심을 줄입니다','요청을 읽고 날짜만 남깁니다','요청을 읽고 말투를 바꿉니다'][i],
      ['이어 쓰기 예는 앞 문장에 바로 붙는 다음 부분을 학습합니다. 요청을 보고 답 형식을 고르는 사례는 여기 들어 있지 않습니다.','모범 답에는 날짜와 휴관 사실이 함께 남습니다. 날짜만 적으면 요약 요청에 필요한 정보 하나가 빠집니다.','원문이 같아도 모범 답에는 날짜만 남습니다. 모델이 따를 출력의 범위를 요청 문장이 정합니다.','원문의 날짜와 휴관 사실은 보존하고 종결 표현을 대화체로 바꿉니다. 이런 요청과 답의 조합을 여러 사례로 훈련합니다.'][i],{rows}];
  }
};

export const models = {weights,bpe,positions,attention,causal,'layer-norm':layerNorm,loss,sampling,instruction};

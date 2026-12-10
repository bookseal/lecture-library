// SVG coordinates share a 560 × 270 stage. Values are from the small examples below.
const mint = '#155b50', blue = '#274968', gold = '#694e26', dim = '#283644';
const escape = value => String(value).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const text = (x,y,value,cls='',anchor='start') =>
  '<text x="'+x+'" y="'+y+'" class="'+cls+'" text-anchor="'+anchor+'">'+escape(value)+'</text>';
const rect = (x,y,w,h,fill,rx=6) =>
  '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'"/>';
const chip = (x,y,w,label,color) => rect(x,y,w,36,color) + text(x+w/2,y+24,label,'','middle');
const line = (x1,y1,x2,y2) =>
  '<line class="line" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"/>';
const choice = (label, options) => ({label,options});
const range = (label,min,max,step=1) => ({label,min,max,step});
const percent = n => (100*n).toFixed(1)+'%';
const cards = (values,y,color,selected=-1) => values.map((v,i)=>{
  const w = Math.min(110,500/values.length);
  return chip(25+i*w,y,w-4,v,i===selected ? gold : color);
}).join('');
const sentenceTokens = ['비가','오면','우리는','창가에','앉아','책을','편다','다시','읽자'];
const probabilityScores = [2.4,1.7,.6,-.3];
const candidates = ['free','here','quiet','late'];
const alphabet = ['A','B','C','D','E','F','G','H'];
const sampleAnswers = [
  ['좋아하는 과일은?', '질문을 반복함', '오렌지, 바나나', '오렌지, 바나나'],
  ['즐겨 먹는 과일은?', '배', '오렌지, 바나나', '오렌지, 바나나'],
  ['강사의 직업은?', '가수', '작가', '자료 없음'],
];
const docCards = [
  {title:'독서실 운영 안내', tags:['독서실','운영','시간'], fact:'평일에는 밤 9시에 문을 닫는다.'},
  {title:'독서실 휴관 기록', tags:['독서실','휴관','요일'], fact:'매주 월요일에는 문을 닫는다.'},
  {title:'수영장 운영 안내', tags:['수영장','운영','시간'], fact:'평일에는 밤 8시에 문을 닫는다.'},
];
export const models = {
  tokenizer: {
    chapter:4,title:'토큰 사전으로 문장 조립하기',question:'같은 문장을 두 사전으로 자르면 토큰 수와 복원 결과가 어떻게 달라질까?',
    note:'이 실습의 사전과 ID는 원리를 보여 주려고 정했다. ␣는 원문에 실제로 들어 있는 빈칸 한 칸이다.',
    controls:[choice('사전',['잘게 나눈 사전','자주 붙는 조각을 합친 사전']),choice('원문',['red fox.','red fox!'])],
    tour:[[0,0],[1,0],[1,1],[0,1]],
    draw([dictionary,end]) {
      const chunks=dictionary ? ['red',' fox',end?'!':'.'] : ['r','ed',' ','f','ox',end?'!':'.'];
      const ids=dictionary ? [21,22,end?24:23] : [1,2,3,4,5,end?7:6];
      const original=chunks.join('');
      return {world:{chunks,ids},caption:'문자 → 사전 속 조각 → 번호 → 복원',svg:text(25,30,'원문   '+original,'big')+
        text(25,72,'사전에서 고른 조각','sub')+cards(chunks.map(v=>v.replace(' ','␣')),84,blue)+
        text(25,156,'토큰 ID','sub')+cards(ids,168,mint)+text(25,250,'복원   '+original,'big'),
        result:'“'+original+'”을 '+chunks.length+'개 토큰으로 표현했다. 번호를 같은 사전으로 읽어 조각을 붙이면 문장부호와 빈칸까지 복원된다.'};
    }
  },
  shift:{
    chapter:5,title:'정답 창을 한 칸 밀기',question:'책 위에서 창을 옮기며 입력 옆에 놓인 다음 토큰을 찾아보자.',
    note:'실습에서는 띄어 쓴 어절 하나를 토큰 하나로 삼는다. 굵은 색 칸 두 개가 현재 비교하는 입력·정답 한 쌍이다.',
    controls:[range('원문에서 창의 시작 위치',1,5),range('창 안에서 볼 자리',1,4)],
    tour:[[1,1],[1,2],[2,2],[4,3],[5,4]],
    draw([start,position]) {
      const i=start-1, j=position-1, tokens=sentenceTokens;
      return {world:{tokens,start,position},caption:'원문의 순서를 유지한 두 줄',svg:text(20,33,tokens.slice(i,i+5).join('  '),'big')+
        text(25,77,'입력 창','sub')+cards(tokens.slice(i,i+4),89,blue,j)+
        line(78+j*110,126,78+j*110,173)+text(25,166,'정답 창','sub')+
        cards(tokens.slice(i+1,i+5),179,mint,j)+text(25,249,'현재 자리의 다음 토큰   '+tokens[i+j+1],'big'),
        result:'입력의 '+position+'번째 자리까지 읽은 내용은 “'+tokens.slice(i,i+j+1).join(' ')+'”이다. 그다음에 실제로 나오는 “'+tokens[i+j+1]+'”이 이 자리의 정답이다.'};
    }
  },
  mask:{
    chapter:7,title:'미래를 가리는 어텐션 표',question:'한 자리에서 볼 수 있는 단어를 표에서 찾아보고 가림막을 열어 보자.',
    note:'표의 각 칸은 그 위치를 참고할 수 있는지 나타낸다. 실제 어텐션의 세기를 표시한 표와는 구별된다.',
    controls:[range('살펴볼 입력 자리',1,4),choice('가림막',['미래 자리 가리기','모든 자리 열기'])],
    tour:[[1,0],[2,0],[2,1],[3,0],[4,0]],
    draw([pos,open]) {
      const words=['비가','오면','책을','편다'];
      let grid=text(20,30,'가로  참고할 토큰','sub');
      words.forEach((w,k)=>grid+=text(192+k*82,48,w,'','middle'));
      words.forEach((w,r)=>{
        grid+=text(135,83+r*43,w,r===pos-1?'big':'sub','end');
        words.forEach((_,c)=>{
          const allowed=open||c<=r;
          grid+=rect(155+c*82,59+r*43,74,35,r===pos-1 ? (allowed?mint:dim) : (allowed?blue:'#1b2530'));
          grid+=text(192+c*82,83+r*43,allowed?'열림':'×',r===pos-1?'':'sub','middle');
        });
      });
      const exposed=words.length-pos;
      return {world:{words,pos,open},caption:'세로축의 각 자리에서 가로축을 바라본다',svg:grid+text(25,252,'선택한 행   '+words[pos-1]+'   →   '+words.slice(0,open?4:pos).join(' · '),'big'),
        result:open&&exposed ? '“'+words[pos-1]+'” 자리가 뒤에 있는 '+exposed+'개 토큰까지 본다. 이대로 다음 토큰을 맞히게 하면 원문의 정답을 미리 볼 수 있다.' : '“'+words[pos-1]+'” 자리에는 앞에서부터 '+pos+'개 토큰이 보인다. '+(pos===4?'마지막 행은 뒤에 토큰이 없어 가림막을 열어도 같다.':'오른쪽의 미래 토큰을 보지 않고 다음 토큰을 추측한다.')};
    }
  },
  temperature:{
    chapter:10,title:'온도로 다음 말 고르기',question:'같은 후보 점수에서 온도만 바꾸면 뽑힐 확률은 얼마나 달라질까?',
    note:'가상의 네 후보가 전부인 예다. 점수를 온도로 나누고 지수함수를 취한 뒤, 합이 1이 되게 나눈 값이 추첨 확률이다.',
    controls:[range('온도',.25,2,.25),range('추첨 눈금 (%)',0,99)],
    tour:[[.5,55],[1,55],[2,55],[2,95],[.25,95]],
    draw([temp,draw]) {
      const exps=probabilityScores.map(v=>Math.exp(v/temp)), total=exps.reduce((a,b)=>a+b,0);
      const probs=exps.map(v=>v/total);
      let sum=0,selected=0;
      for(let i=0;i<probs.length;i++){sum+=probs[i];if(draw/100<sum){selected=i;break;}}
      let chart='';
      candidates.forEach((w,i)=>{const y=46+i*38;chart+=text(22,y,w)+rect(103,y-19,300,22,dim)+rect(103,y-19,300*probs[i],22,i===selected?gold:mint)+text(420,y,percent(probs[i]));});
      let x=24;const colors=[blue,mint,gold,'#71486c'];
      probs.forEach((p,i)=>{chart+=rect(x,211,p*500,23,colors[i],0);x+=p*500;});
      const marker=24+draw*5;
      return {world:{probs,draw,selected,candidates},caption:'같은 점수 네 개로 확률 막대와 추첨 띠 만들기',svg:chart+text(24,200,'왼쪽부터 같은 순서로 이어 붙인 확률 띠','sub')+line(marker,204,marker,243)+text(24,261,'추첨 눈금 '+draw+'%    →    '+candidates[selected],'big'),
        result:'온도 '+temp+'에서 가장 높은 점수를 가진 free의 확률은 '+percent(probs[0])+'다. '+draw+'% 지점은 '+candidates[selected]+'의 구간에 들어간다. 같은 눈금에서 온도만 바꿔 선택이 달라지는지 보자.'};
    }
  },
  split:{
    chapter:12,title:'처음 보는 문장으로 시험하기',question:'훈련 문장을 시험지에 섞었을 때 정답률이 왜 올라가는지 세어 보자.',
    note:'A~H는 서로 다른 문장이다. 이미 본 문장의 다음 말을 외우고 새 문장은 모두 틀리는 가상의 모형으로 자료 중복의 효과만 살핀다.',
    controls:[range('시험지에 섞을 훈련 문장 수',0,4),choice('훈련 묶음',['문장 A~D','문장 E~H'])],
    tour:[[0,0],[1,0],[3,0],[4,0],[2,1]],
    draw([overlap,set]) {
      const train=alphabet.slice(set?4:0,set?8:4),newItems=alphabet.filter(v=>!train.includes(v));
      const test=[...train.slice(0,overlap),...newItems.slice(overlap)];
      const labels=test.map(v=>v+' '+(train.includes(v)?'✓':'×'));
      return {world:{train,test},caption:'훈련 카드 네 장과 시험 카드 네 장',svg:text(25,34,'훈련에서 본 문장','sub')+cards(train,47,blue)+
        text(25,124,'시험지에서의 채점','sub')+cards(labels,139,mint)+
        rect(25,207,420,16,dim)+rect(25,207,105*overlap,16,gold)+text(25,253,'맞힌 문장   '+overlap+' / 4','big'),
        result:'시험지에 훈련 문장이 '+overlap+'개 들어가 점수는 '+(overlap*25)+'%다. '+(overlap===4?'네 문장 모두 이미 보았다. 이 시험에서는 새 문장을 이어 쓸 능력을 관찰할 수 없다.':'처음 보는 '+(4-overlap)+'개 문장에서는 하나도 맞히지 못했다.')};
    }
  },
  roles:{
    chapter:15,title:'질문과 답을 짝짓는 편집실',question:'질문과 답의 경계를 옮기면 무엇을 배워야 하는 예제가 될까?',
    note:'세로줄로 질문과 답을 나누는 연습용 데이터다. 파란 조각은 모델에 건네는 질문이고, 초록 조각은 가르칠 답이다.',
    controls:[choice('원본 행',['취향을 묻는 문장','운영 시간을 묻는 문장']),range('질문에 남길 조각 수',1,3)],
    tour:[[0,1],[0,2],[0,3],[1,2]],
    draw([sample,boundary]){
      const words=sample ? ['언제','열어요?','아침','9시예요.'] : ['무슨','과일을 좋아해요?','저는','귤을 좋아해요.'];
      const x=[17,107,305,365], widths=[86,193,56,178];
      let row='';
      words.forEach((s,i)=>row+=chip(x[i],58,widths[i],s,i<boundary?blue:mint));
      const divider=x[boundary]-3;
      return {world:{words,boundary},caption:'한 줄의 자료를 질문과 답으로 나누기',svg:text(20,32,'원본 조각','sub')+row+line(divider,47,divider,106)+
        text(22,145,'질문','sub')+text(89,145,words.slice(0,boundary).join(' '),'big')+
        text(22,196,'기대 답','sub')+text(89,196,words.slice(boundary).join(' '),'big')+
        text(22,248,'예제 형식   질문  |  답','sub'),
        result:boundary===2?'질문이 물음표에서 끝나고 답도 독립된 문장이 된다. 이 한 쌍이 훈련 예제 한 개다.':boundary===1?'질문 뒷부분이 기대 답으로 넘어갔다. 이대로라면 모델이 답하면서 질문부터 마저 쓰는 예제가 된다.':'답의 첫 조각까지 질문에 들어갔다. 실제 사용자가 질문만 건네는 상황과 훈련 예제의 입력이 달라진다.'};
    }
  },
  baseline:{
    chapter:16,title:'훈련 전후의 답안 나란히 읽기',question:'같은 질문을 훈련 전후에 채점해서 새로 배운 답과 남은 오류를 찾아보자.',
    note:'실제 모델 출력을 재현한 화면이 아니라 비교 방법을 익히기 위한 가상 기록이다. 채점 기준은 과일 두 이름을 모두 말하거나 근거가 없으면 모른다고 답하는 것이다.',
    controls:[choice('평가 질문',['훈련에 나온 질문','표현을 바꾼 질문','자료에 없는 질문']),choice('펼쳐 볼 기록',['훈련 전만','훈련 전과 후'])],
    tour:[[0,0],[0,1],[1,1],[2,1]],
    draw([question,after]){
      const [prompt,before,trained,expected]=sampleAnswers[question];
      let chart=text(24,35,prompt,'big')+rect(24,61,513,49,blue)+text(38,93,'훈련 전     '+before)+
        rect(24,122,513,49,after?mint:dim)+text(38,154,'훈련 후     '+(after?trained:'기록 접힘'))+
        line(28,195,530,195)+text(24,235,'자료에서 확인할 수 있는 답   '+expected,'big');
      return {world:{prompt,before,trained,expected,after},caption:'가중치를 바꾸기 전과 후, 같은 질문 비교하기',svg:chart,
        result:!after?'훈련 전 답은 기준을 충족하지 못했다. 같은 질문의 훈련 후 기록을 펼쳐 보자.':question===2?'두 답 모두 자료에 없는 직업을 지어냈다. 학습 전후에 답이 달라졌어도 근거 없는 추측이라는 문제는 남았다.':question===1?'질문의 표현을 바꿔도 과일 두 이름이 나왔다. 여기서 확인한 범위는 이 표현 한 가지까지다.':'훈련 전에는 질문을 되풀이했지만, 훈련 후에는 자료에 있던 두 과일을 모두 답했다.'};
    }
  },
  loss:{
    chapter:20,title:'대답에만 점수를 주는 채점판',question:'입력은 그대로 두고 채점할 토큰을 바꿔 평균 손실을 비교해 보자.',
    note:'각 칸에는 정답 조각에 준 확률로 계산한 손실 −ln(p)를 표시했다. 시작 표지를 읽고 첫 조각을 예측한다고 가정한다. 답만 채점해도 질문은 여전히 입력에 들어 있다.',
    controls:[choice('채점 범위',['대답 두 자리만','질문과 대답 전체']),choice('대답의 정답 확률',['낮게 예측','높게 예측'])],
    tour:[[0,0],[1,0],[1,1],[0,1]],
    draw([all,good]){
      const probs=[.9,.8,good?.85:.2,good?.9:.3], losses=probs.map(p=>-Math.log(p));
      const included=losses.slice(all?0:2), mean=included.reduce((a,b)=>a+b,0)/included.length;
      let chart=text(25,32,'입력 문맥   질문과 대답을 모두 읽는다','sub')+cards(['무슨','과일?','저는','귤이요'],45,blue);
      const words=['무슨','과일?','저는','귤이요'];
      const width=110;
      words.forEach((_,i)=>{const count=all||i>=2;const x=25+i*width;chart+=text(x+50,119,count?'채점':'제외','sub','middle')+rect(x,131,101,70,dim)+rect(x,201-40*losses[i],101,40*losses[i],count?mint:'#43505b')+text(x+50,225,losses[i].toFixed(2),'','middle');});
      return {world:{words,all,losses,mean},caption:'같은 대화에서 어떤 자리의 오차를 평균에 넣을까?',svg:chart+text(25,259,'채점한 자리 '+included.length+'개     평균 손실 '+mean.toFixed(2),'big'),
        result:'평균에 들어간 손실은 '+included.map(n=>n.toFixed(2)).join(', ')+'이다. '+(all?'질문 쪽의 쉬운 예측도 평균에 포함된다.':'질문의 두 자리를 빼고 답에 해당하는 두 자리의 예측만 평가했다.')};
    }
  },
  retrieve:{
    chapter:22,title:'문서 서랍에서 답의 근거 찾기',question:'질문 단어로 카드를 찾고 몇 장을 문맥에 붙일지 결정해 보자.',
    note:'뜻을 학습한 검색 모델 대신 겹치는 검색어 개수로 점수를 매긴다. 동점이면 원래 서랍 순서를 따른다. 찾은 카드를 문맥에 추가해도 모델 가중치는 바뀌지 않는다.',
    controls:[choice('질문에서 뽑은 검색어',['독서실 · 운영 · 시간','독서실 · 휴관 · 요일','수영장 · 운영 · 시간','운영 · 시간']),range('문맥에 붙일 카드 수',1,3)],
    tour:[[0,1],[1,1],[2,1],[3,1],[3,2]],
    draw([q,k]){
      const query=[docCards[0].tags,docCards[1].tags,docCards[2].tags,['운영','시간']][q];
      const ranked=docCards.map((doc,index)=>({doc,index,score:doc.tags.filter(t=>query.includes(t)).length}))
        .sort((a,b)=>b.score-a.score||a.index-b.index);
      let chart=text(24,34,'검색어    '+query.join(' · '),'big');
      ranked.forEach(({doc,score},i)=>{
        const y=54+56*i;
        chart+=rect(24,y,510,47,i<k?mint:dim)+text(38,y+30,doc.title)+
          text(279,y+30,'일치 '+score+'개')+text(423,y+30,i<k?'문맥에 붙임':'보관');
      });
      return {world:{ranked,k},caption:'겹치는 단어를 세어 근거 카드 정렬하기',svg:chart+text(24,252,'질문과 함께 전달하는 카드   '+k+'장','big'),
        result:'첫 카드의 내용은 “'+ranked[0].doc.fact+'”이다. '+(q===3?'장소 이름이 빠져 독서실과 수영장이 동점이다. 어느 장소를 물었는지 확인해야 답할 수 있다.':k===1?'가장 많이 일치한 문서 한 장만 질문 옆에 놓였다.':'뒤에 붙인 카드에는 질문과 관련이 낮은 정보도 들어간다.')};
    }
  }
};

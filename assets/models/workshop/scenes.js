// The top panel depicts the rehearsal; the lower panel reports its observations.
const paint = {
  ink:'#17292e', mint:'#7dc7b5', blue:'#86aecd', gold:'#e9b675',
  clay:'#b97665', paper:'#e9ddd0', skin:'#dfad88', shadow:'#24383e'
};
function path(d, fill='none', stroke='none', width=2) {
  return '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"/>';
}
function group(children, transform='', attrs='') {
  return '<g transform="'+transform+'" '+attrs+'>'+children+'</g>';
}
function act(name, contents) {
  return '<g class="act-'+name+'">'+contents+'</g>';
}
function head(x,y,hair,flip=false) {
  return group(ell(0,0,10,12,paint.skin)+path('M-10 0Q-14 -16 0 -15Q11 -14 10 -4L4 -8Q-1 -4 -7 -5L-7 2Z',hair)+ell(5,-1,1.25,1.25,paint.ink)+path('M8 0L11 3 8 4',paint.skin), 'translate('+x+' '+y+') scale('+(flip?-1:1)+' 1)');
}
function body(x,y,color,flip=false) {
  return group(path('M-8 0Q0 -5 9 0L17 33 15 43 -17 43 -15 16Z',color)+path('M-9 43L-10 67 M9 43L13 67','none','#62747b',8)+path('M-16 69H-7 M10 69H20','none','#c4c1ae',5),'translate('+x+' '+y+') scale('+(flip?-1:1)+' 1)');
}
function arm(d) {return path(d,'none',paint.skin,5)}
function framedRoom(){
 return rect(0,0,400,150,'#293d44')+path('M0 113H400V150H0Z','#354144')+rect(13,12,93,64,'#192d35')+rect(18,17,83,54,'#557682')+path('M59 17V71 M18 44H101','none','#293d44',4)+path('M20 60L41 46 57 54 82 35 99 44V69H20Z','#648b86');
}
function farm(a,b) {
 const sky=rect(0,0,400,150,b?'#486470':'#597478');
 const hills=path('M0 76Q60 36 124 73T258 61T400 62V110H0Z','#526f61')+path('M0 90Q100 52 173 88T313 75T400 77V111H0Z','#688166');
 const soil=path('M0 98Q60 91 126 99T245 99T400 94V150H0Z','#745342')+path('M0 117Q73 103 147 116T297 112T400 109V150H0Z','#503e35')+[21,65,124,165,230,275,345,378].map((x,i)=>ell(x,123+(i%3)*6,3,1.6,'#98725b')).join('');
 const farmer=body(110,43,'#587b86')+act('look',head(111,30,'#403631')+path('M96 23L101 13 114 13 121 21 130 24 92 26Z','#d3aa68'));
 const can=group(path('M0 6H22L19 22H1Z','#91adb3')+path('M21 14L33 8 35 11 20 20Z','#91adb3')+path('M2 7Q-8 -4 7 0L13 6','none','#91adb3',3),'translate(147 59) rotate(17)');
 const hand=a?act('pour',arm('M117 49Q126 67 150 60')+can):act('sow',arm('M117 49Q134 69 164 59')+ell(165,60,3,2,paint.skin));
 const person=farmer+hand;
 const drops=a?act('water',path('M177 80q7 2 11 13','none','#b9e5ec',2)+[0,1,2].map(i=>ell(182+i*4,86+i*4,1.5,2,'#b9e5ec')).join('')):
   act('seed',ell(192,112,4,3,'#f2cc8d'));
 const weather=b?group([250,266,282].map((x,i)=>ell(x,21-i%2*5,15,8,'#aec4c5')).join('')+act('rain',[238,263,282,308].map(x=>line(x,37,x-5,49,'#b0d4dd')).join(''))):ell(273,27,14,14,'#edc98b');
 const shoot=b===1?group(path('M192 112Q189 96 198 83','none','#a5ce81',3)+ell(190,89,8,3,'#a5ce81')+ell(203,83,7,3,'#a5ce81'),'','data-motion="grow"'):'';
 return sky+hills+weather+soil+person+drops+(b===2?ell(201,99,60,4,'#7eb8c7'):'')+(a?ell(192,114,7,3.7,'#e2b674'):'')+shoot+path('M199 119L211 128H244','none','#d2b49a',1)+label(266,134,'씨앗');
}
function office(a,b) {
 const board=rect(160,13,103,57,'#a7b6af')+rect(165,17,93,49,'#d8ddd1')+path('M174 56L191 45 202 50 219 31 242 37','none','#537a77',3)+path('M210 70V84M194 85H224','none','#8f9e98',3);
 const desk=path('M103 90H273L289 101H90Z','#ac8464')+rect(102,101,6,36,'#776856')+rect(263,101,6,36,'#776856');
 const speaker=body(71,61,'#698f9a')+act('speak',head(73,47,'#473733'));
 const pages=group(path('M0 0L22 3 20 19 -2 15Z','#e6dbbf')+path('M3 5L16 7M3 9L12 10','none','#778682',1.5),'translate('+(a?'115 58':'87 77')+')','');
 const colleague=body(319,59,'#998976',!b)+head(319,45,'#52423a',!b)+arm(b?'M328 67L339 77 348 73':'M306 65L292 77 278 77');
 const object=b?rect(343,61,11,19,'#182d33')+rect(345,63,7,13,'#b2c8be')+rect(331,99,32,22,'#9d765d')+path('M341 98V94H352V98','none','#bda083',2):path('M275 85L285 76 295 80 286 90Z','#e0d7bb');
 const gesture=act(a?'offer':'hold',arm(a?'M79 68L96 76 119 66':'M79 68L85 82 91 87')+pages);
 const listener=act(b?'depart':'listen',colleague+object);
 return framedRoom()+board+desk+speaker+gesture+listener;
}
function repair(a,b) {
 const wall=framedRoom()+rect(146,9,108,37,'#715f4c');
 const tools=path('M162 17L170 31M190 18V34M209 17L220 31M234 16V34','none','#d6cdb6',4)+path('M186 16H194 M231 14H239','none','#92b9af',4);
 const fixingX=b?252:149;
 const people=body(112,55,'#729ba4')+head(112,42,'#544238')+body(290,53,'#ba8874',true)+head(290,40,'#51443e',true)+arm(b?'M118 62L133 70 150 62':'M283 62L277 79 267 80');
 const table=rect(90,90,221,10,'#b58f6c')+rect(101,99,8,36,'#7c6b58')+rect(288,99,8,36,'#7c6b58');
 const toaster=rect(166,62,66,28,'#afc5c0')+rect(178,60,39,5,'#33484e')+ell(220,77,4,4,'#526969')+path('M232 83Q254 96 262 83L271 83','none','#c7bbaa',2)+line(190,69,199,81,'#786960');
 const screwdriver=group(path('M0 0L12 3','none','#e5b367',6)+path('M11 3L27 7','none','#c7d4d0',2),'translate('+fixingX+' 72) scale('+(b?-1:1)+' 1)');
 const turning=act(b?'turn-left':'turn-right',arm(b?'M283 62L270 80 250 73':'M119 62L135 79 150 73')+screwdriver);
 const screw=act('screw',path('M-3 0h6 M0 -3v6','none','#253e43',1.6));
 const screwHead=group(ell(0,0,4,4,'#e1d7bc')+screw,'translate('+(b?226:175)+' 78)');
 return wall+tools+people+table+toaster+turning+screwHead+label(110,144,'수리 도우미')+label(289,144,'물건 주인');
}
function comics(a,b) {
 const desk=path('M76 59H381L398 141H46Z','#846a57')+path('M52 135H394','none','#b49172',2);
 const pad=path('M118 66L268 66 279 128 109 128Z','#e5dbc4');
 const panel=(x,smile)=>rect(x,76,48,37,'#526b71')+ell(x+25,91,11,12,'#e2cbb0')+ell(x+21,89,1.3,1.3,'#35434a')+ell(x+29,89,1.3,1.3,'#35434a')+path('M'+(x+21)+' 97q4 '+(smile?5:-4)+' 8 0','none','#51463b',1.6);
 const art=a===0?group(path('M123 82L167 75 175 108 133 114Z','#88a0a2')+path('M147 86L193 81 198 111 152 118Z','#aab7a0')+ell(167,95,5,6,'#60746e')):a===1?group(panel(132,false)+panel(194,true),'','data-motion="reveal"'):group([0,1,2,3].map(i=>rect(128+i*5,70+i*4,85,39,'#b7af9d')+rect(130+i*5,72+i*4,82,36,'#e3dac5')).join('')+path('M148 91H222 M173 90V117 M199 90V117','none','#a09d8f'));
 const pen=act(a?'sketch':'browse',arm('M71 71L92 99 128 102')+(a?path('M125 102L141 88','none','#e8b26f',3)+path('M141 88L144 85','none','#253c40',2):ell(130,102,4,3,paint.skin)));
 const clock=ell(328,35,19,19,'#c8c5af')+ell(328,35,15,15,'#344a4e')+path('M328 25V35L337 39','none','#e0d8bf',2);
 return framedRoom()+clock+desk+body(62,58,'#83988a')+head(63,45,'#59453e')+pad+(a?art:act('sort',art))+pen+rect(303,78,54,41,'#dfbc83')+(b?path('M311 98L316 103 325 89M331 94H348','none','#735b46',2):path('M312 91H346M312 98H340','none','#735b46',2))+label(329,138,b?'회고 메모':'시간 기록');
}
function fieldwork(a,b) {
 const fair=rect(0,0,400,150,'#536f72')+path('M0 68L47 46 85 66 135 40 196 65 255 47 317 71 367 47 400 64V100H0Z','#708c79')+rect(0,94,400,56,'#62695b');
 const tent=path('M122 53L166 24 210 53Z','#dda483')+path('M152 53L165 25 178 53Z','#f1cf99')+path('M129 52V94M203 52V94','none','#d5c6ad',3)+rect(133,74,67,17,'#b3a080');
 const stairs=path('M263 91H279V85H295V79H311V73H331V99H263Z','#a4afa5')+path('M261 87L326 61','none','#ddd7c2',2);
 const people=body(68,62,'#749c9e')+head(69,49,'#4a3c35')+body(338,61,'#a98478',true)+head(338,48,'#493f3c',true);
 const maps=group(path('M97 71L117 66 134 71 152 65V91L134 97 117 92 97 98Z','#d9d2b8')+path('M101 89L117 78 129 84 144 73','none','#799a89',2)+ell(a?107:137,a?85:76,3,3,'#ac6558'),'','data-motion="reveal"');
 const signs=path('M228 66V109','none','#b49978',4)+path('M214 64H241L248 70 241 76H214Z','#e5c685')+(a?path('M275 88L254 87 241 79','none','#ecce94',1.5):'');
 const visitor=group(act('walk',body(0,0,'#d9b780')+head(0,-14,'#4f413a')+arm('M6 6L16 12 24 9')),'translate(193 79) scale(.42)');
 const mapReader=act('check-map',arm('M76 69L89 84 99 80')+maps);
 return fair+tent+stairs+signs+visitor+people+mapReader+act('indicate',arm('M327 70L312 82 300 80'))+label(69,146,b?'현장 확인 · 지수':'준비팀')+label(336,146,b?'지도 수정 · 민호':'준비팀');
}
const illustrations={buddhism:farm,vulnerability:office,leadership:repair,dreams:comics,work:fieldwork};

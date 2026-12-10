import {models} from './models.js';

const $ = id => document.getElementById(id);
const slug = new URLSearchParams(location.search).get('lab');
const model = Object.hasOwn(models,slug) ? models[slug] : models.tokenizer;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let values = [...model.tour[0]];
let step = 0;
let playing = !reduced.matches;
let timer;
let visible = true;

document.title = model.title+' · 유튜브 읽기 모드';
$('chapter').textContent = '12편 · '+model.chapter+'장 실습';
$('back').textContent = '← '+model.chapter+'장으로 돌아가기';
$('back').href = '../#c'+model.chapter+'-station';
$('title').textContent = model.title;
$('question').textContent = model.question;
$('note').textContent = model.note;

const fields = model.controls.map((definition,index)=>{
  const label = document.createElement('label');
  const legend = document.createElement('span');
  legend.textContent = definition.label;
  const field = document.createElement(definition.options ? 'select' : 'input');
  if (definition.options) {
    definition.options.forEach((name,i)=>field.add(new Option(name,i)));
  } else {
    Object.assign(field,{type:'range',min:definition.min,max:definition.max,step:definition.step});
  }
  const value = document.createElement('output');
  label.append(legend,field,value);
  $('settings').append(label);
  field.addEventListener('input',()=>{
    playing = false;
    values[index] = Number(field.value);
    render();
    schedule();
  });
  return {field,value};
});

function transitionScene(markup, animate){
  const scene=$('scene');
  const previous=Array.from(scene.children);
  scene.innerHTML=markup;
  if(!animate || reduced.matches) return;
  Array.from(scene.children).forEach((node,i)=>{
    const old=previous[i];
    if(!old || node.tagName!==old.tagName) return;
    if(node.tagName==='rect'){
      const from={}, to={};
      for(const key of ['x','y','width','height','fill']){
        const a=old.getAttribute(key), b=node.getAttribute(key);
        if(a===b || a===null || b===null) continue;
        // Keep separate rows in place when the number of tokens changes.
        if(Math.abs(old.y.baseVal.value-node.y.baseVal.value)>60) continue;
        from[key]=key==='fill' ? a : a+'px';
        to[key]=key==='fill' ? b : b+'px';
      }
      if(Object.keys(from).length) node.animate([from,to],{duration:780,easing:'ease-in-out'});
    } else if(node.tagName==='line') {
      const dx=Number(old.getAttribute('x1'))-Number(node.getAttribute('x1'));
      if(dx) node.animate([{transform:'translateX('+dx+'px)'},{transform:'translateX(0)'}],{duration:780,easing:'ease-in-out'});
    } else if(node.tagName==='text' && old.textContent!==node.textContent){
      node.animate([{opacity:.25},{opacity:1}],{duration:600});
    }
  });
}
function render(animate=false){
  const state = model.draw(values);
  document.body.worldModelState = {...state.world, playing};
  $('caption').textContent = state.caption;
  transitionScene(state.svg,animate);
  $('result').textContent = state.result;
  fields.forEach(({field,value},i)=>{
    field.value = values[i];
    value.textContent = model.controls[i].options ? '' : values[i];
  });
  $('play').textContent = playing ? '시연 멈춤' : '시연 재생';
}
function advance(){
  step = (step+1)%model.tour.length;
  values = [...model.tour[step]];
  render(playing);
}
function schedule(){
  clearInterval(timer);
  if (playing && visible && !document.hidden) timer=setInterval(advance,3200);
}
$('play').addEventListener('click',()=>{playing=!playing;render();schedule();});
$('next').addEventListener('click',()=>{playing=false;advance();schedule();});
$('reset').addEventListener('click',()=>{
  playing=false;step=0;values=[...model.tour[0]];$('saved').textContent='';render();schedule();
});
$('pin').addEventListener('click',()=>{
  const conditions=model.controls.map((c,i)=>c.label+' '+(c.options ? c.options[values[i]] : values[i]));
  $('saved').textContent='보관한 조건 · '+conditions.join(' / ')+' — '+$('result').textContent;
});
document.addEventListener('visibilitychange',schedule);
reduced.addEventListener('change',event=>{if(event.matches){playing=false;render();schedule();}});
window.observeLabView($('scene'),value=>{visible=value;schedule()});
render();
schedule();

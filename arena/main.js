import { COOLDOWN, MAX, SKINS, STEP, cleanName, command, createWorld, level, snapshot, tick } from './world.js?v=2';
import { createScene, drawMap } from './scene.js?v=2';
import { controls } from './controls.js?v=2';

const $=id=>document.getElementById(id);
const text=(id,value)=>{
  if($(id).textContent!==String(value)) $(id).textContent=value;
};
const habitats={
  reef:'墾丁珊瑚礁', grotto:'綠島岩礁', moon:'澎湖礁岸', liuqiu:'小琉球裙礁',
  northeast:'東北角岩礁', taijiang:'台江潟湖', shitiping:'花蓮石梯坪', matsu:'馬祖礁灣',
};
const storage='tidelight-swim-v1';
const options={name:'小橘',skin:0,habitat:'reef',sound:false,fx:!matchMedia('(prefers-reduced-motion: reduce)').matches,warning:true,best:0};
try { Object.assign(options,JSON.parse(localStorage.getItem(storage))); } catch {}
if(!Object.hasOwn(habitats,options.habitat)) options.habitat='reef';
if(!SKINS[options.skin]) options.skin=0;
function save() {
  try { localStorage.setItem(storage,JSON.stringify(options)); } catch {}
}

const scene=createScene($('sea'),$('effects'),$('marker'),$('radar').firstElementChild);
const panel=$('panel');
const world=createWorld(Math.random,options);
const {player}=world;
let me,frame,selectedSkin,toastTimer,audioContext;
const input=controls({
  move:data=>command(player,data), position:scene.position, player:()=>me,
  blocked:()=>panel.open || !me,unlock,
});

function toast(message) {
  text('toast',message);
  $('toast').classList.add('on');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('toast').classList.remove('on'),2400);
}

// Short bubble pops and splashes, synthesised on demand after a user gesture.
function unlock() {
  if(!options.sound || !window.AudioContext) return;
  audioContext??=new AudioContext();
  if(audioContext.state==='suspended') audioContext.resume().catch(()=>{});
}
function pop(from,to,seconds=.16) {
  if(!options.sound || !audioContext) return;
  const osc=audioContext.createOscillator(),vol=audioContext.createGain();
  const t=audioContext.currentTime;
  osc.frequency.setValueAtTime(from,t);
  osc.frequency.exponentialRampToValueAtTime(to,t+seconds);
  vol.gain.setValueAtTime(.001,t);
  vol.gain.exponentialRampToValueAtTime(.1,t+.015);
  vol.gain.exponentialRampToValueAtTime(.001,t+seconds);
  osc.connect(vol).connect(audioContext.destination);
  osc.start(t);osc.stop(t+seconds+.01);
}
function syncOptions() {
  for(const key of ['sound','fx','warning']) $(key).checked=options[key];
  $('audio').setAttribute('aria-pressed',options.sound);
  $('audio').title=options.sound?'關閉音效':'開啟音效';
  $('audio').querySelector('use').setAttribute('href',options.sound?'#volume':'#mute');
  text('place',habitats[options.habitat]);
}
for(const key of ['sound','fx','warning']) $(key).onchange=()=>{
  options[key]=$(key).checked;
  save();syncOptions();
  if(key==='sound') { unlock();pop(320,830); }
};
$('audio').onclick=()=>$('sound').click();
$('fullscreen').hidden=!document.fullscreenEnabled;
$('fullscreen').onclick=async()=>{
  try {
    if(document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
    panel.close();
  } catch { $('fullscreen').textContent='目前無法切換全螢幕'; }
};
function updateHUD(p) {
  text('nickname',p.name);
  const marker=$('marker').firstElementChild;
  if(marker.textContent!==p.name) marker.textContent=p.name;
  if(me?.kind!==p.kind) $('avatar').src='./assets/arena/'+p.kind+'.webp?v=2';
  const lv=level(p.length);
  text('level','Lv.'+lv);
  text('length',(p.length/10).toFixed(1)+' cm');
  $('growth').style.width=(p.length/Math.min(MAX,120+lv*40)*100)+'%';
  text('score',p.score);
  text('eaten',p.eaten);
  $('hints').classList.toggle('gone',p.active);
  $('dash').style.setProperty('--charge',100*(1-p.cooldown/COOLDOWN)+'%');
  $('dash').classList.toggle('cooling',p.cooldown>0);
  $('dash').querySelector('b').textContent=p.cooldown?p.cooldown.toFixed(1):'';
}

function update() {
  frame=snapshot(world);
  const p=frame.me;
  scene.update(frame,world.age);
  if(p.score>options.best) {options.best=p.score;save();}
  if(me && p.alive) {
    if(p.dash && !me.dash) pop(530,75,.24);
    if(p.eaten>me.eaten) pop(350,810+p.combo*90);
    if(level(p.length)>level(me.length)) toast('長大了！  Lv.'+level(p.length));
  }
  if(!p.alive && me?.alive) {
    input.reset();pop(360,65,.56);
    text('reason','你被「'+p.killer+'」吃掉了。');
    $('over').querySelector('.result').innerHTML=
      '<span>分數<b>'+p.score+'</b></span><span>吃掉小魚<b>'+p.eaten+'</b></span><span>體長<b>'+(p.length/10).toFixed(1)+' cm</b></span>';
    open('over');
  }
  updateHUD(p);
  me=p;
}

function chooseSkin(value) {
  selectedSkin=value;
  Array.from($('skins').children).forEach((button,i)=>{
    button.classList.toggle('selected',i===value);
    button.setAttribute('aria-pressed',i===value);
  });
}
SKINS.forEach((name,i)=>{
  const button=document.createElement('button'),img=new Image();
  button.type='button';img.src='./assets/arena/'+i+'.webp?v=2';img.alt='';
  button.append(img,name);
  button.onclick=()=>chooseSkin(i);
  $('skins').append(button);
});
$('identity').onsubmit=e=>{
  e.preventDefault();
  options.name=cleanName($('name').value)||'小橘';
  options.skin=selectedSkin;save();
  command(player,{type:'profile',skin:selectedSkin,name:options.name});
  panel.close();
};
for(const [id,name] of Object.entries(habitats)) {
  const button=document.createElement('button');
  button.textContent=name;
  button.style.backgroundImage='linear-gradient(#0825411a,#0614397d),url(./assets/'+(id==='reef'?'arena/lagoon':id)+'.webp?v=2)';
  button.onclick=()=>{
    options.habitat=id;
    syncOptions();save();panel.close();
  };
  button.dataset.id=id;
  $('locations').append(button);
}

const titles={settings:'遊戲設定',profile:'我的小魚',help:'怎麼玩',paused:'遊戲暫停',records:'個人紀錄',map:'海域地圖',habitats:'切換海域',over:'本局結束'};
function open(tab) {
  input.reset();
  for(const section of panel.querySelectorAll('section')) section.hidden=section.id!==tab;
  text('heading',titles[tab]);
  $('close-panel').hidden=tab==='over';
  if(tab==='profile') {
    $('name').value=options.name;
    chooseSkin(options.skin);
  }
  if(tab==='habitats') {
    for(const button of $('locations').children) button.classList.toggle('selected',button.dataset.id===options.habitat);
  }
  if(tab==='records') {
    text('current-score',me.score);
    text('current-eaten',me.eaten);
    text('best',options.best);
  }
  if(tab==='map' && me) drawMap($('chart'),frame,me,true);
  if(!panel.open) panel.showModal();
  panel.scrollTop=0;
}
document.querySelectorAll('[data-open]').forEach(button=>button.onclick=()=>open(button.dataset.open));
function close() {
  if(!me || me.alive) panel.close();
  else open('over');
}
panel.oncancel=e=>{ e.preventDefault();close(); };
panel.onclick=e=>{
  if(e.target!==panel) return;
  const {left,right,top,bottom}=panel.getBoundingClientRect();
  if(e.clientX<left || e.clientX>right || e.clientY<top || e.clientY>bottom) close();
};
panel.onclose=()=>document.activeElement?.blur();
$('close-panel').onclick=close;
$('resume').onclick=close;
$('understood').onclick=close;
$('respawn').onclick=()=>{
  command(player,{type:'respawn'});
  update();
  panel.close();
};
window.addEventListener('keydown',e=>{
  if(e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if(e.code==='KeyP' && !$('paused').hidden && panel.open) panel.close();
  else if(!panel.open && (e.key==='Escape' || e.code==='KeyP')) {
    e.preventDefault();
    open('paused');
  }
});
window.addEventListener('pointerdown',unlock);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden && me.active && me.alive && !panel.open) open('paused');
});

syncOptions();
update();
// Advance only the simulation time spent playing. Menu and background time
// never consume the spawn shield or bring predators closer to the player.
let last=0,remaining=0;
function animate(ms) {
  const dt=Math.min(.1,(ms-last)/1000);
  last=ms;
  if(!panel.open && !document.hidden) {
    input.update();
    remaining+=dt;
    while(remaining>=STEP && !panel.open) {
      tick(world);
      update();
      remaining-=STEP;
    }
    scene.render(world.age+remaining,dt,options);
  }
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

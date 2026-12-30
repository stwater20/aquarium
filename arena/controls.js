import { clamp, WIDTH, HEIGHT } from './world.js?v=2';

const directions = {ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],
  ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};
export function controls({move,position,player,blocked,unlock}) {
  const area=document.getElementById('steer');
  const stick=document.getElementById('stick');
  const pressed=new Set();
  let pointer,target,x=0,y=0,last=0;
  function transmit(dx,dy,dash=false) {
    const now=performance.now();
    if(!dash && x===dx && y===dy && ((!dx&&!dy) || now-last<180)) return;
    if(!dash && (dx||dy) && now-last<32 && (x||y)) return;
    last=now;x=dx;y=dy;
    move({type:'move',x,y,dash});
  }
  function reset() {
    pressed.clear();
    target=pointer=null;
    stick.hidden=true;
    transmit(0,0);
  }
  function update(dash=false) {
    const me=player();
    if(blocked() || !me?.alive) return;
    let dx=0,dy=0;
    if(pressed.size) {
      for(const key of pressed) {
        dx+=directions[key][0];dy+=directions[key][1];
      }
    } else if(pointer?.touch) {
      dx=(pointer.x-pointer.x0)/37;
      dy=(pointer.y-pointer.y0)/37;
      const len=Math.max(1,Math.hypot(dx,dy));
      stick.firstElementChild.style.transform='translate('+dx*32/len+'px,'+dy*32/len+'px)';
    } else if(target || pointer) {
      const [tx,ty]=pointer ? position(pointer.x,pointer.y) : target;
      dx=(tx-me.x)/78;
      dy=(ty-me.y)/78;
      if(!pointer && Math.hypot(dx,dy)<.18) { target=null;dx=dy=0; }
    }
    const length=Math.max(1,Math.hypot(dx,dy));
    if(length===1 && Math.hypot(dx,dy)<.11) dx=dy=0;
    transmit(dx/length,dy/length,dash);
  }
  window.addEventListener('keydown',e=>{
    if(blocked() || e.altKey || e.ctrlKey || e.metaKey) return;
    if(e.code==='Space' && document.activeElement?.matches('button:focus-visible')) return;
    if(directions[e.code]) {
      pressed.add(e.code);
      target=null;
      e.preventDefault();
      unlock();
      update();
    } else if(e.code==='Space' || e.code.startsWith('Shift')) {
      e.preventDefault();
      if(!e.repeat) { unlock();update(true); }
    }
  });
  window.addEventListener('keyup',e=>{ if(pressed.delete(e.code)) update(); });
  window.addEventListener('blur',reset);
  area.addEventListener('pointerdown',e=>{
    if(pointer || e.button!==0 || blocked()) return;
    unlock(); target=null;
    document.activeElement?.blur();
    area.setPointerCapture(e.pointerId);
    pointer={id:e.pointerId,touch:e.pointerType!=='mouse',start:performance.now(),
      x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY};
    if(pointer.touch) {
      stick.hidden=false;
      stick.style.left=clamp(e.clientX-51,-23,innerWidth-79)+'px';
      stick.style.top=clamp(e.clientY-51,-23,innerHeight-79)+'px';
    }
    update();
  });
  area.addEventListener('pointermove',e=>{
    if(pointer?.id!==e.pointerId) return;
    pointer.x=e.clientX;pointer.y=e.clientY;
  });
  area.addEventListener('pointerup',e=>{
    if(pointer?.id!==e.pointerId) return;
    if(performance.now()-pointer.start<210 && Math.hypot(pointer.x0-e.clientX,pointer.y0-e.clientY)<9) {
      const [px,py]=position(e.clientX,e.clientY);
      const r=player().length/2;
      target=[clamp(px,r,WIDTH-r),clamp(py,r*.62,HEIGHT-r*.62)];
    }
    pointer=null;
    stick.hidden=true;
    update();
  });
  area.addEventListener('lostpointercapture',e=>{ if(pointer?.id===e.pointerId) reset(); });
  const dash=document.getElementById('dash');
  dash.addEventListener('pointerdown',e=>{e.preventDefault();unlock();update(true);});
  dash.addEventListener('click',e=>{if(!e.detail) update(true);});
  return {reset,update};
}

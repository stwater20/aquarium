import { createModels } from './models.js?v=2';
import { canEat, clamp, WIDTH, HEIGHT, level } from './world.js?v=2';

const { PI, sin, cos, max, min } = Math;
const TAU = PI*2;
const lerp = (a,b,t) => a+(b-a)*t;
const images = new Map();
function image(path) {
  if (!images.has(path)) {
    const img = new Image();
    img.src = './assets/'+path+'.webp?v=2';
    images.set(path,img);
  }
  return images.get(path);
}

function dot(ctx,x,y,r,color) {
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.arc(x,y,r,0,TAU);
  ctx.fill();
}

function glow(ctx,x,y,r,color) {
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);
  g.addColorStop(1,color.slice(0,7)+'00');
  dot(ctx,x,y,r,g);
}

function ring(ctx,x,y,r,color,width=1) {
  ctx.beginPath();
  ctx.arc(x,y,r,0,TAU);
  ctx.strokeStyle=color;
  ctx.lineWidth=width;
  ctx.stroke();
}

function caption(ctx,x,y,text,size,color='white') {
  ctx.font='800 '+size+'px system-ui, "PingFang TC", sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillStyle=color;
  ctx.strokeStyle='#082453ba';
  ctx.lineJoin='round';
  ctx.lineWidth=4;
  ctx.strokeText(text,x,y);
  ctx.fillText(text,x,y);
}

function fallback(canvas) {
  // Use a separate canvas when GL initialisation failed after acquiring a context.
  const copy=canvas.cloneNode();
  canvas.replaceWith(copy);
  const ctx=copy.getContext('2d');
  return (w,h,swimmers,time,view) => {
    if (copy.width!==canvas.width || copy.height!==canvas.height) {
      copy.width=canvas.width; copy.height=canvas.height;
    }
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    ctx.clearRect(0,0,w,h);
    const {image:bg,x,y}=view;
    if(bg.complete && bg.naturalWidth) {
      const fit=max(w/bg.width,h/bg.height)*1.08;
      const bw=bg.width*fit,bh=bg.height*fit;
      ctx.drawImage(bg,(w-bw)*(.5+.3*x),(h-bh)*(.5+.3*y),bw,bh);
      ctx.fillStyle='#0721503d';
      ctx.fillRect(0,0,w,h);
    }
    for(const a of swimmers) {
      const sprite=image('arena/'+a.kind);
      if(!sprite.complete || !sprite.naturalWidth) continue;
      ctx.save();
      ctx.translate(a.x,a.y);
      ctx.rotate(-a.tilt);
      ctx.scale(cos(a.yaw)>0 ? 1 : -1,1);
      ctx.drawImage(sprite,-a.size*.59,-a.size*.44,a.size*1.1,a.size*.855);
      ctx.restore();
    }
  };
}

function bubble(ctx,x,y,r,alpha) {
  ctx.globalAlpha=alpha;
  const g=ctx.createRadialGradient(x-r*.15,y-r*.14,0,x,y,r);
  g.addColorStop(.53,'#8bebff04');
  g.addColorStop(.85,'#81e8ff38');
  g.addColorStop(1,'#e0fbff97');
  dot(ctx,x,y,r,g);
  dot(ctx,x-r*.32,y-r*.54,r*.207,'white');
  dot(ctx,x+r*.42,y+r*.41,r*.11,'#c9ffff');
  ctx.globalAlpha=1;
}

// Faraway shoals are smaller silhouettes, below the actionable fish in contrast.
function shoal(ctx,x,y,count,scale) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(scale,Math.abs(scale));
  ctx.fillStyle='#06396d3d';
  for(let i=0;i<count;i++) {
    const px=i*8+23*sin(i*2.72), py=21*sin(i*8.12)+4*i;
    const r=5+3.5*(i%5)/4;
    ctx.beginPath();
    ctx.ellipse(px,py,r,r*.31,-.09,0,TAU);
    ctx.moveTo(px-r*.77,py);
    ctx.lineTo(px-r*1.45,py-r*.37);
    ctx.lineTo(px-r*1.39,py+r*.48);
    ctx.fill();
  }
  ctx.restore();
}

function atmosphere(ctx,w,h,view,t) {
  const x=view.x*w, y=view.y*h;
  const scale=clamp(w/1300,.74,1.6);
  for(const [left,top,dir] of [[.22,.23,1],[.69,.56,-1],[.77,.17,-1],[.25,.67,1]]) {
    shoal(ctx, w*left - .083*x + sin(t*.15+left*8)*42, h*top - .075*y + 10*sin(t*.3+top*35),11,dir*scale*(.7+top));
  }
  // Plankton at several distances and small rising streams around the reef.
  ctx.globalCompositeOperation='lighter';
  const count=clamp(Math.round(w*h/5300),85,390);
  for(let i=1;i<=count;i++) {
    const r=(.55+((i*17)%9)*.18)*scale;
    const px=(i*653.617+t*r*4.1-x*.16*r+w*10) % w;
    const py=(i*347.82-t*r*6.4-y*.19*r+h*1000)%h;
    const alpha=.26+.225*cos(i+t*1.67);
    ctx.globalAlpha=alpha;
    const color=i%7 ? '#86faff':'#ffe998';
    dot(ctx,px,py,r*.7,color);
    if(i%5===0) glow(ctx,px,py,r*4.5,color+'7a');
  }
  ctx.globalAlpha=1;
  ctx.globalCompositeOperation='source-over';
  // A warm cloud of plankton refracts the anemone light around each reef.
  if(view.twilight===0) {
    for(let i=0;i<43;i++) {
      const side=i%2 ? .83 : .15;
      const px=(side+.101*sin(i*4.169))*w+cos(t*.57+i*31)*14-x*.063;
      const py=((view.portrait?.85:.746)+sin(i*12.739)*.098)*h+9*sin(t*.73+i)-y*.07;
      const intensity=.51+.41*sin(1.3*t+i*3.265);
      ctx.globalAlpha=intensity;
      glow(ctx,px,py,12*scale,'#ffc25e8a');
      dot(ctx,px,py,1.6*scale,'#fff9b2');
    }
    ctx.globalAlpha=1;
  }
  for(let i=0;i<43;i++) {
    const frac=(i*7.192+t*(.032+(i%7)*.0065))%1;
    const px=([.105,.873,.294,.738,.043,.957][i%6])*w+24*sin(i*73+t*.38)+8*cos(t+i)-x*.064;
    const py=h*(.95-frac)-y*.06;
    const r=(1.7+(i*3.34%5.6))*scale;
    bubble(ctx,px,py,r,.2+.52*sin(frac*PI));
  }
}

function shadows(ctx,list,w,h,view) {
  for(const a of list) {
    const {x,y,size:s}=a;
    // Project along the sun direction. Higher fish cast fainter, wider
    // shadows. The reef ledges at the edges catch them before the sand.
    const shelf=(.838-.225*(2*x/w-1)**2-view.y*.043)*h;
    const distance=max(shelf-y,s*.35);
    const opacity=clamp(1-distance/(h*.53),0,1)*.46;
    if(opacity>.025) {
      ctx.save();
      ctx.translate(x+distance*(x/w-.346)*.44,y+distance);
      ctx.scale(1,.164+distance/h*.25);
      ctx.globalAlpha=opacity;
      glow(ctx,0,0,s*.63+distance*.12,'#010e37');
      ctx.restore();
    }
  }
}

function danger(ctx,x,y) {
  ctx.save();
  ctx.translate(x,y);
  ctx.beginPath();
  ctx.moveTo(0,-9);ctx.lineTo(9,7);ctx.lineTo(-9,7);ctx.closePath();
  ctx.lineJoin='round';
  ctx.strokeStyle='#fff2d6';
  ctx.lineWidth=3.8;
  ctx.stroke();
  ctx.fillStyle=ctx.strokeStyle='#ff5953';
  ctx.lineWidth=2;
  ctx.stroke();
  ctx.fill();
  ctx.fillStyle='white';ctx.font='1000 13px system-ui';
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText('!',0,1);
  ctx.restore();
}

export function drawMap(canvas, frame, me, full=false) {
  const ctx=canvas.getContext('2d'), w=canvas.width, h=canvas.height;
  ctx.clearRect(0,0,w,h);
  const scale=full ? w/WIDTH : w/2080;
  const cx=full ? WIDTH/2 : me.x, cy=full ? HEIGHT/2 : me.y;
  const pos=(x,y)=>[(x-cx)*scale+w/2,(y-cy)*scale+h/2];
  ctx.lineWidth=1.7;
  ctx.strokeStyle='#9adcf937';
  if (full) {
    for (let x=0;x<WIDTH;x+=400) ctx.strokeRect(x*scale,0,400*scale,h);
    for (let y=0;y<HEIGHT;y+=400) ctx.strokeRect(0,y*scale,w,400*scale);
  } else {
    const r=w/2;
    for (const n of [r*.35,r*.67,r-10]) ring(ctx,r,r,n,'#adf7ff54',1.7);
    ctx.beginPath();
    for(let i=0;i<48;i++) {
      const a=i/48*TAU, inner=r-(i%12===0?26:i%3===0?20:14);
      ctx.moveTo(r+cos(a)*inner,r+sin(a)*inner);
      ctx.lineTo(r+cos(a)*(r-9),r+sin(a)*(r-9));
    }
    ctx.strokeStyle='#d9ffffb5';
    ctx.lineWidth=2.5;
    ctx.stroke();
    ctx.strokeStyle='#b4e7ff38';
    ctx.beginPath();
    ctx.moveTo(r,12);ctx.lineTo(r,h-12);
    ctx.moveTo(12,r);ctx.lineTo(w-12,r);ctx.stroke();
    ctx.strokeStyle='#abffff73';ctx.strokeRect(...pos(0,0),WIDTH*scale,HEIGHT*scale);
  }
  for(const [x,y,,,len] of frame.fish) {
    const [px,py]=pos(x,y);
    if(!full && Math.hypot(px-w/2,py-h/2)>w*.44) continue;
    const red=canEat(len,me.length);
    dot(ctx,px,py,red?6:4.4,red?'#ff736c':canEat(me.length,len)?'#73ffdc':'#6fb8e6');
  }
  if(me.alive) {
    const [x,y]=pos(me.x,me.y);
    glow(ctx,x,y,25,'#ffcf4985');
    ring(ctx,x,y,11,'#fff9',2);
    dot(ctx,x,y,8,'#ffda65');
    if(full) caption(ctx,x,y-22,me.name,24,'#ffda65');
  }
}

export function createScene(canvas, overlay, marker, radar) {
  const ctx=overlay.getContext('2d');
  let models;
  try { models=createModels(canvas); } catch (e) { console.warn('WebGL',e); }
  if (!models) models=fallback(canvas);
  else {
    canvas.addEventListener('webglcontextlost', e=>e.preventDefault());
    canvas.addEventListener('webglcontextrestored',()=>{ models=createModels(canvas) || fallback(canvas); });
  }
  let w=1,h=1,ratio=1,scale=1,camX,camY,lastRadar=-1;
  const state=new Map(), particles=[];
  let current,previous,arrived,lag=.066;
  const screen=(x,y)=>[w/2+(x-camX)*scale, h/2+(y-camY)*scale];
  const position=(x,y)=>[camX+(x-w/2)/scale,camY+(y-h/2)/scale];
  function update(frame,time) {
    const {me}=frame;
    const last=current?.me;
    if(last && last.eaten<me.eaten) {
      const levelUp=level(me.length)>level(last.length);
      for(const a of particles) if(a.text) a.y-=35;
      particles.push({x:me.x+me.face*me.length*.44,y:me.y,age:0,
        text:'+'+(me.score-last.score)+(me.combo>1?'  連吃 ×'+me.combo:''), ttl:1});
      if(levelUp) particles.push({x:me.x,y:me.y,age:0,ring:true,ttl:.78});
      for(let i=0;i<14;i++) particles.push({x:me.x+me.face*me.length*.29,y:me.y,age:0,
        vx:sin(i*5.6)*120,vy:cos(i*5.6)*90-24,ttl:.47+i*.017,star:i%2===1});
    }
    previous=current;
    current=frame;
    if(arrived) lag=clamp(time-arrived,.03,.1);
    arrived=time;
    if(!last || (!last.alive && me.alive)) {
      camX=me.x;camY=me.y;previous=null;particles.length=0;
    }
  }
  function render(time,dt,settings) {
    if(!current) return;
    if (w!==innerWidth || h!==innerHeight || ratio!==devicePixelRatio) {
      w=innerWidth;h=innerHeight;ratio=devicePixelRatio;
      const dpr=min(max(ratio,1.25),2,Math.sqrt(3300000/(w*h)));
      overlay.width=canvas.width=Math.round(w*dpr);
      overlay.height=canvas.height=Math.round(h*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    const me=current.me, fx=settings.fx, t=fx?time:0;
    const alpha=clamp((time-arrived)/lag,0,1);
    const zoom=1/(1+(me.length/120-1)*.31);
    const baseScale=max(min(w/1250,h/670),w/2200,min(h/1200,w/569));
    const target=baseScale*zoom;
    scale=previous?lerp(scale,target,1-Math.exp(-dt*6)):target;
    const follow=1-Math.exp(-dt*9);
    const aimX=clamp(me.x+me.vx*.1,w/scale*.24,WIDTH-w/scale*.24);
    const framing=!me.active && w/h<.88 ? 96 : 0;
    const aimY=clamp(me.y+me.vy*.1-framing,h/scale*.24,HEIGHT-h/scale*.24);
    camX=lerp(camX,aimX,follow);camY=lerp(camY,aimY,follow);
    const portrait=w/h<.88;
    const habitat=settings.habitat;
    const bg=image(habitat==='reef'?'arena/lagoon'+(portrait?'-portrait':''):habitat);
    const view={image:bg,aspect:w/h,portrait,x:2*camX/WIDTH-1,y:2*camY/HEIGHT-1,
      twilight:['grotto','moon','matsu'].includes(habitat)?1:habitat==='reef'?0:.28,
      zoom:(1-zoom)*.051,focus:.28+me.dash*.7};
    const list=[];
    function swimmer(key,kind,len,px,py,vx,vy,oldX,oldY,person) {
      const hero=Boolean(person);
      if(oldX!==undefined && Math.abs(oldX-px)<120 && Math.abs(oldY-py)<120) {
        px=lerp(oldX,px,alpha);py=lerp(oldY,py,alpha);
      }
      const [x,y]=screen(px,py),size=len*scale;
      if(!hero && (x< -size || x>w+size || y< -size || y>h+size)) return;
      const dir=person?.face || Math.sign(vx) || 1;
      const speed=Math.hypot(vx,vy);
      let a=state.get(key);
      if(!a) {
        a={yaw:dir===1?.29:PI-.29,tilt:0,dir,phase:key*7.13};
        state.set(key,a);
      }
      if(person || Math.abs(vx)>8) a.dir=dir;
      a.phase+=dt*(4.3+min(speed*.042,16));
      const angle=(hero?.32:.2)+.08*sin(a.phase*.65);
      a.yaw=lerp(a.yaw,a.dir===1?angle:PI-angle,1-Math.exp(-dt*(hero?18:9)));
      a.tilt=lerp(a.tilt,clamp(-a.dir*vy/(speed+15),-.7,.7)*.96+.043*sin(a.phase*.6),1-Math.exp(-dt*10));
      const blink=clamp((Math.abs(((time+key*3.3)%6)-3)-.024)*16,.045,1);
      list.push({x,y:y+sin(t*2.25+key)*min(3.2,size*.032),size,kind,yaw:a.yaw,phase:a.phase,
        strength:.118+min(speed*.00066,.18),tilt:a.tilt,blink,hero,person,
        danger:canEat(len,me.length),dir:a.dir});
    }
    current.fish.forEach(([x,y,vx,vy,len,kind],i)=>{
      const prev=previous?.fish[i];
      swimmer(i,kind,len,x,y,vx,vy,prev?.[0],prev?.[1]);
    });
    if(me.alive) {
      const prev=previous?.me;
      swimmer(201,me.kind,me.length,me.x,me.y,me.vx,me.vy,prev?.x,prev?.y,me);
    }
    list.sort((a,b)=>Number(a.hero)-Number(b.hero) || a.size-b.size);
    const focal=list.at(-1);
    view.heroX=focal?.hero?focal.x/w:-1;
    view.heroY=focal?.hero?focal.y/h:-1;
    view.radius=me.length*scale/h*.83;
    models(w,h,list,t,view);
    ctx.clearRect(0,0,w,h);
    atmosphere(ctx,w,h,view,t);
    shadows(ctx,list,w,h,view);
    // Keep foreground glints and distant silhouettes off the fish faces.
    ctx.globalCompositeOperation='destination-out';
    ctx.fillStyle='black';
    for(const a of list) {
      ctx.beginPath();
      ctx.ellipse(a.x,a.y,a.size*.428,a.size*(a.kind===7?.32:a.kind===9?.174:.233),-a.tilt,0,TAU);
      ctx.fill();
    }
    ctx.globalCompositeOperation='source-over';
    if(me.active) {
      const [left,top]=screen(0,0),[right,bottom]=screen(WIDTH,HEIGHT);
      ctx.beginPath();
      ctx.rect(0,0,w,h);
      ctx.rect(left,top,right-left,bottom-top);
      ctx.fillStyle='#04183966'; ctx.fill('evenodd');
      ctx.strokeStyle='#71e7ff66';ctx.lineWidth=2;
      ctx.strokeRect(left,top,right-left,bottom-top);
    }
    marker.hidden=!me.alive;
    for(const a of list) {
      const {x,y,person:p,size:s,kind}=a;
      const highest=y-s*(kind===7?.36:.31)-13;
      if(a.danger && settings.warning && !a.hero && highest>12) danger(ctx,x,highest+sin(t*3)*2);
      if(!p) continue;
      marker.style.left=x+'px'; marker.style.top=highest+'px';
      if(fx && Math.random()<dt*(p.dash?84:p.active?14:3)) {
        particles.push({x:p.x-a.dir*p.length*.43,y:p.y+Math.random()*24-12,vx:-a.dir*24,vy:-24-Math.random()*47,
          age:0,ttl:.47+Math.random()*1.1,r:2+Math.random()*4});
      }
      if(p.active && p.guard>0) {
        ring(ctx,x,y,s*.536,'rgba(177,255,249,'+min(.53,p.guard)+')',1.6);
        if(a.hero) caption(ctx,x,y+s*.55,'保護 '+Math.ceil(p.guard)+' 秒',13,'#affff6');
      }
      if(p.dash>0) {
        ctx.save();
        ctx.translate(x,y);ctx.rotate(Math.atan2(-p.vy,-p.vx));
        const g=ctx.createLinearGradient(0,0,s*1.3,0);
        g.addColorStop(0,'#a5ffffcf');g.addColorStop(1,'transparent');
        ctx.fillStyle=g;
        for(let i=-2;i<=2;i++)ctx.fillRect(s*.28,s*.097*i,s*(1-i*i*.1),2.3);
        ctx.restore();
      }
    }
    for(let i=particles.length-1;i>=0;i--) {
      const a=particles[i];a.age+=dt;
      if(a.age>a.ttl) { particles.splice(i,1); continue; }
      const fade=1-a.age/a.ttl;
      const [x,y]=screen(a.x+(a.vx||0)*a.age,a.y+(a.vy||0)*a.age);
      ctx.globalAlpha=min(1,fade*2);
      if(a.text) caption(ctx,x,y-35-a.age*78,a.text,w<600?17:21,'#ffea7e');
      else if(a.ring && fx) ring(ctx,x,y,(a.age*175+73)*scale,'#ffe8a9',fade*6);
      else if(a.r) bubble(ctx,x,y,a.r,fade*.74);
      else if(fx) {
        glow(ctx,x,y,10*fade,a.star?'#ffaf3adb':'#aaffffea');
        dot(ctx,x,y,3*fade,a.star?'#fffbaa':'white');
      }
      ctx.globalAlpha=1;
    }
    if(time-lastRadar>.083) {
      drawMap(radar,current,me);
      lastRadar=time;
    }
  }
  return { update,render,position };
}

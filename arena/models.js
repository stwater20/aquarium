import { sunlight, link, waterProgram } from './light.js?v=2';

// Fish are built in local space, nose +X and dorsal fin +Y. Only the centre of
// each swimmer is constrained to the game plane. Fins, tail and turns move in 3D.
const { sin, cos, sqrt, PI } = Math;
const TAU = 2 * PI;
const colors = [
  ['ff7016','ff9f15'], ['0987f8','ffcd16'], ['ffd11a','ff910a'], ['ff4585','ffad4a'],
  ['1bdfbf','04a4b8'], ['8851ff','ffd039'], ['faf7dd','ffbe20'], ['ffb535','ff8e27'],
  ['ee5146','f3722d'], ['558ec2','4276a6'],
];
const rgb = s => [0,2,4].map(i => parseInt(s.slice(i,i+2),16)/255);
const diff = (a,b) => a.map((v,i) => v-b[i]);
const cross = ([a,b,c],[d,e,f]) => [b*f-c*e, c*d-a*f, a*e-b*d];

function mesh(kind) {
  const data = [], indices = [];
  const shark = kind === 9, puffer = kind === 7;
  const h = [.46,.5,.52,.408,.38,.42,.51,.64,.435,.31][kind];
  const w = puffer ? .525 : h * .71;
  const nose = puffer ? .91 : shark ? .94 : .84;
  const tail = puffer ? -.52 : -.66;
  // A rectangular parametric patch with smooth local normals.
  function patch(part, m, n, point) {
    const base = data.length / 9;
    for (let i = 0; i <= m; i++) {
      for (let j = 0; j <= n; j++) {
        const u = i/m, v = j/n;
        const du = diff(point(u+.0001,v),point(u-.0001,v));
        const dv = diff(point(u,v+.0001),point(u,v-.0001));
        const normal = cross(du,dv);
        const mag = Math.hypot(...normal) || 1;
        data.push(...point(u,v), ...normal.map(x => x/mag), u,v,part);
        if (i && j) {
          const k = base + i*(n+1) + j;
          indices.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
        }
      }
    }
  }
  function oval(part, cx,cy,cz, rx,ry,rz, angle=0, tilt=0, steps=12) {
    patch(part, steps, steps, (u,v) => {
      const a = (u-.5)*PI*.999, b = v*TAU;
      const x = rx*sin(a), y = ry*cos(a)*cos(b), z = rz*cos(a)*sin(b);
      const tx = x*cos(angle) - y*sin(angle);
      return [cx + tx*cos(tilt)-z*sin(tilt), cy + y*cos(angle)+x*sin(angle), cz + tx*sin(tilt)+z*cos(tilt)];
    });
  }
  function radius(x) {
    const t = Math.max(0,Math.min(1,(x-tail)/(nose-tail)));
    return sqrt(Math.max(0,1-(2*t-1)**2)) * (.58 + .79*t) + .17*(1-t)**5;
  }
  patch(0, 38, 28, (u,v) => {
    const x = tail + (nose-tail) * (.5 - .4999999*cos(u*PI));
    const r = radius(x), a = v*TAU;
    return [x, r*h*cos(a), r*w*sin(a)];
  });
  // Caudal fin. A crescent fork is deepest on the shark and the blue tang.
  patch(1, 16, 22, (u,v) => {
    const side = cos(v*TAU), lobe = side*side;
    const notch = shark ? .134 : [1,3,4,5,8].includes(kind) ? .12 : -.056;
    const length = (puffer ? .42 : .41) + notch*lobe;
    const flare = .065 + (shark ? .31 : .23)*u**1.55 - .026*sin(u*PI);
    return [tail+.09 - length*u + .06*u*lobe**4, side*flare + (shark ? .07*u : 0),
      .051*sin(v*TAU)*(1.06-u**3)];
  });
  if (shark) {
    patch(2,12,16,(u,v) => [-.09 - .21*u + .235*cos(v*TAU)*(1.01-u)**1.3,
      .207+.387*u, .071*(1.01-u)*sin(v*TAU)]);
    oval(2, -.46,.151,0, .093,.057,.025,-.65);
  } else if (puffer) {
    for (let i = 0; i < 12; i++) {
      const a = 1.04 + i*.397;
      oval(2,.244+.698*cos(a),.615*sin(a),0,.087,.038,.038,a);
    }
  } else {
    oval(2,-.058,h*.829,0,.375,h*.47,.067,.16);
    oval(2,-.298,-h*.681,0,.221,h*.3,.044,-.14);
    oval(2,.064,-h*.88,0,.198,h*.31,.052,.45);
  }
  for (const side of [1,-1]) {
    if (shark) {
      patch(3, 10, 14, (u,v) => [.146 - u*.38 + .172*cos(v*TAU)*(1.01-u),
        -.117-.248*u+.044*(1-u)*sin(v*TAU), side*(.14+.435*u)]);
      for (let i=0; i<3; i++) {
        oval(8,.178+i*.06,-.025, side*(w*radius(.178+i*.06)-.005),.009,.073-i*.009,.012,-.155);
      }
    } else {
      oval(3, -.055,-.086,side*w*.967, .239,.119,.048, .34, -side*.45, 16);
    }
    const x = nose * (shark ? .546 : .584);
    const y = h * .164, z = side * w * radius(x)*.938;
    const r = shark ? .091 : puffer ? .181 : .149;
    // Raised eye rims, sclera, iris and two specular catchlights.
    oval(4,x,y,z, r,r*1.087,r*.617,0,0,20);
    oval(5,x,y,z+side*r*.114,r*.93,r*1.02,r*.588,0,0,18);
    oval(6,x+.021,y+.001,z+side*r*.315,r*.776,r*.881,r*.545,0,0,18);
    oval(7,x+.029,y+.01,z+side*r*.478,r*.632,r*.721,r*.456,0,0,16);
    oval(10,x-.009,y+r*.373,z+side*r*.864,r*.233,r*.243,r*.089);
    oval(10,x+.067,y-r*.196,z+side*r*.902,r*.097,r*.098,r*.07);
    if (shark) oval(7,x+.005,y+.082,z+side*.026,.114,.024,.043,-.35);
    // Follow the actual snout so the smile survives a turn towards the camera.
    patch(8,16,8,(u,v) => {
      const my = h * (shark ? -.25 - .16*u + .22*u*u : -.183 + .099*u*u - .1*sin(u*PI));
      const mx = nose - (shark ? .0125 : .0068) - (shark ? .274 : .151)*u;
      const mz = sqrt(Math.max(0,radius(mx)**2-(my/h)**2))*w;
      return [mx, my+.013*sin(v*TAU), side*(mz+.013*cos(v*TAU))];
    });
  }
  return { data, indices, base: rgb(colors[kind][0]), fin: rgb(colors[kind][1]) };
}

const vertex = `
attribute vec3 position, normal, tag;
uniform vec4 pose, motion;
uniform vec2 pixel;
uniform float depth;
varying vec3 local, N, info;
varying vec2 screenUV;
void main() {
  local=position;
  info=tag;
  vec3 p=position;
  float t=motion.x;
  float bend=max(0.,.19-p.x);
  float wave=sin(t-2.9*bend)*motion.y;
  p.z+=bend*bend*wave;
  p.x+=.46*wave*wave*bend*bend;
  if(tag.z==3.) {
    p.z+=sign(position.z)*(.23-position.x)*(.12+.19*sin(t+.4));
    p.y+=.155*(.23-position.x)*cos(t+.4);
  }
  if(tag.z>=4. && tag.z!=8.) p.y=mix(.065,p.y,motion.z);
  mat3 yaw=mat3(pose.z,0.,pose.w,0.,1.,0.,-pose.w,0.,pose.z);
  float c=cos(motion.w),s=sin(motion.w);
  mat3 turn=mat3(c,s,0.,-s,c,0.,0.,0.,1.)*yaw;
  p=turn*p;
  N=turn*normal;
  gl_Position=vec4(pose.xy+p.xy*pixel*(1.+.047*p.z),depth-.0009*p.z,1.);
  screenUV=vec2(gl_Position.x,-gl_Position.y)*.5+.5;
}`;

const fragment = `
precision highp float;
varying vec3 local,N,info;
uniform vec3 base,fin;
uniform int kind;
varying vec2 screenUV;
uniform float hero;
`+sunlight+`
const vec3 ink=vec3(.065,.085,.184);
const vec3 milk=vec3(1.,.997,.92);
float band(float x, float at, float w) {
  return 1.-smoothstep(w-.009,w+.009,abs(at-x));
}
void main() {
  vec3 n=normalize(N);
  if(n.z<0.)n=-n;
  vec3 col=base;
  float x=local.x,y=local.y;
  int part=int(info.z+.5);
  if(part==0) {
    float arc=x+.32*y*y;
    if(kind==0) {
      float b=min(abs(arc-.299)-.081,min(abs(arc+.089-.055*cos(y*9.))-.094,abs(x+.497)-.047));
      col=mix(ink,base,smoothstep(.023,.044,b));
      col=mix(col,milk,1.-smoothstep(-.01,.009,b));
    } else if(kind==1) {
      float stripe=.118+.156*cos((x-.133)*3.3);
      col=mix(col,ink,max(band(y,stripe,.096),band(y,.4*x+.15,.067)*(1.-smoothstep(.01,.12,x))));
      col=mix(col,ink,(1.-smoothstep(.124,.14,length(vec2(x-.065,(y-.184)*1.18)))));
    } else if(kind==2) {
      col=mix(col,ink,band(x,.53+y*.36,.094));
      col=mix(col,milk,band(x,.39+y*.36,.031));
      float r=length(vec2(x+.297,y-.105));
      col=mix(col,milk,1.-smoothstep(.113,.126,r));
      col=mix(col,ink,1.-smoothstep(.081,.092,r));
    } else if(kind==3) {
      col=mix(col,vec3(.69,.07,.5),smoothstep(0.,.34,y));
      col=mix(col,vec3(1.,.75,.32),band(y,.166-.43*x,.022)*(1.-smoothstep(.28,.35,x)));
    } else if(kind==4 || kind==8) {
      float stripe=cos((x-.22*y)*18.);
      col=mix(col,kind==4?vec3(.01,.37,.54):vec3(.72,.04,.18),smoothstep(.46,.55,stripe)*smoothstep(-.28,.04,y));
    } else if(kind==5) {
      col=mix(col,fin,1.-smoothstep(-.21,-.12,x+y*.46));
    } else if(kind==6) {
      col=mix(col,ink,max(band(arc,.475,.108),max(band(arc,.006,.103),band(x,-.403,.091))));
    } else if(kind==7) {
      vec2 uv=vec2(x,y)*5.6;
      uv.x+=floor(uv.y)*.5;
      col=mix(col,vec3(.48,.202,.12),(1.-smoothstep(.19,.23,length(fract(uv)-.5)))*smoothstep(-.11,.07,y));
    } else if(kind==9) {
      col=mix(col,vec3(.19,.314,.55),smoothstep(.0,.32,y));
    }
    float edge=(kind==9?-.093:kind==7?-.13:-.38)+.235*x*x-.017*cos(5.*x);
    col=mix(col,milk,(kind==9||kind==7?1.:.6)*(1.-smoothstep(edge-.064,edge+.024,y)));
    // A subtle wash of reflected water along the spine.
    col+=vec3(.08,.105,.122)*smoothstep(.12,.46,y)*pow(.5+.5*cos(12.*x-7.*y+light),3.);
  } else if(part<=3) {
    col=fin;
    float edge=part==1? info.x : part==2 ? abs(y)*1.71 : .32-x*2.;
    if(kind==0) {
      col=mix(col,ink,smoothstep(.815,.862,edge));
      col=mix(col,milk,smoothstep(.957,1.,edge));
    }
    if(kind==9 && part==2) col=mix(col,ink,smoothstep(.49,.518,y));
    if(kind!=9) col*=.96+.045*sin((part==1?info.y:info.x)*49.);
  } else if(part==4 || part==8) col=ink;
  else if(part==5) col=milk;
  else if(part==6) col=mix(vec3(.03,.115,.192),vec3(.15,.654,.91),smoothstep(-.1,.53,-n.y));
  else if(part==7) col=vec3(.018,.029,.082);
  else col=vec3(1.);
  float sun=dot(n,normalize(vec3(-.45,.83,.34)));
  vec2 p=screenUV;
  float beams=shafts(p);
  float spot=caustic((p+drift*.19)*vec2(47.,26.)+n.xy*1.5);
  float key=(.82+.39*beams+.28*hero)*(1.-twilight*.22)*(.61+.39*depthFade());
  float gold=smoothstep(.688,.92,p.y)*smoothstep(.19,.42,abs(p.x-.5));
  float rim=pow(1.-clamp(n.z,0.,1.),2.);
  vec3 shade=mix(vec3(.46,.438,.67),vec3(1.15,1.08,1.01),smoothstep(-.85,.85,sun));
  col*=shade*key;
  if(part==0) {
    // Contact shadows cast by the near pectoral fin and eye socket.
    vec2 d=vec2(x+.02,y+.138-.29*x)*vec2(3.8,6.);
    col*=1.-.32*exp(-dot(d,d)*1.52);
    col*=1.-.18*exp(-30.*dot(vec2(x-.47,y),vec2(x-.47,y)));
  }
  if(part<4) {
    col+=vec3(.79,1.,1.)*spot*.29*smoothstep(.01,.85,sun);
    col+=vec3(.108,.205,.29)*pow(max(0.,-n.y),3.);
    col+=vec3(1.,.45,.14)*gold*.65*max(0.,-n.y);
    col+=vec3(1.,.73,.36)*hero*rim*.66;
    col+=vec3(.43,.82,1.)*rim*max(n.y,.0)*(.6+.4*beams);
    col+=vec3(.2,.6,.84)*twilight*rim;
    if (part!=0) col+=vec3(1.,.54,.24)*.18*max(n.y,0.);
  }
  col+=vec3(.03,.17,.28)*rim+vec3(.04,.068,.118)*max(0.,-n.y);
  if(part<4) {
    col+=vec3(.92,1.,1.)*(.5*rim*smoothstep(.14,.87,n.y)+.32*pow(max(0.,dot(n,vec3(-.224,.76,.609))),29.));
  }
  if(part==10) col=vec3(1.);
  float mist=(1.-hero)*(.09+.075*twilight);
  gl_FragColor=vec4(mix(col,vec3(.0,.41,.65),mist),1.);
}`;

export function createModels(canvas) {
  const gl = canvas.getContext('webgl', { alpha:true, antialias:true, premultipliedAlpha:true });
  if (!gl) return null;
  const program = link(gl,vertex,fragment);
  const water = waterProgram(gl);
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const loc = {};
  for (const name of ['pose','motion','pixel','kind','depth','base','fin','light','drift','twilight','hero']) loc[name] = gl.getUniformLocation(program,name);
  const attribs = ['position','normal','tag'].map(name => gl.getAttribLocation(program,name));
  const parts = colors.map((_,kind) => {
    const {data,indices,base,fin} = mesh(kind);
    const vb = gl.createBuffer(), ib = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,vb);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
    return {vb,ib,base,fin,count:indices.length};
  });
  return (width,height,swimmers,time,view) => {
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    if(view) water(view,time);
    gl.useProgram(program);
    gl.uniform1f(loc.light,time);
    gl.uniform2f(loc.drift,view?.x||0,view?.y||0);
    gl.uniform1f(loc.twilight,view?.twilight||0);
    let z = .5;
    for (const {x,y,size,kind,yaw,tilt,phase,strength,blink,hero} of swimmers) {
      const model = parts[kind];
      gl.bindBuffer(gl.ARRAY_BUFFER,model.vb);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,model.ib);
      attribs.forEach((a,i) => {
        gl.enableVertexAttribArray(a);
        gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,i*12);
      });
      gl.uniform4f(loc.pose, x/width*2-1, 1-y/height*2, cos(yaw),sin(yaw));
      gl.uniform4f(loc.motion,phase,strength,blink,tilt);
      gl.uniform2f(loc.pixel,size/width,size/height);
      gl.uniform1f(loc.depth,z-=.004);
      gl.uniform1f(loc.hero,hero || !view ? 1 : 0);
      gl.uniform1i(loc.kind,kind);
      gl.uniform3fv(loc.base,model.base);
      gl.uniform3fv(loc.fin,model.fin);
      gl.drawElements(gl.TRIANGLES,model.count,gl.UNSIGNED_SHORT,0);
    }
  };
}

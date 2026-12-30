// Screen space is in fractions of the viewport, with +Y pointing down. The two
// fragment shaders share the surface waves so shafts travel across fish and sand.
export const sunlight = `
uniform float light, twilight;
uniform vec2 drift;
float depthFade() {
  return 1.-.57*smoothstep(.0,.94,drift.y)+.15*smoothstep(.0,.81,-drift.y);
}
float shafts(vec2 p) {
  float a = (p.x-.34+.044*drift.x) / (.46+p.y);
  float t = light*.39;
  float w = a+.024*sin(a*8.+t)+.007*sin(a*36.-t);
  float beam = .44+.21*sin(25.*w+t)+.19*sin(w*46.-t)+.10*cos(89.*a+t)+.06*sin(168.*a-t);
  float cone = 1.-smoothstep(.015,.54,abs(a-.12));
  return cone*beam*beam*(1.-smoothstep(.0,.9,p.y));
}
float caustic(vec2 p) {
  float t = light*.65;
  vec2 q=p+.21*vec2(sin(1.27*p.y-t),cos(p.x+t));
  float a=sin(q.x*1.3+.63*t+1.2*cos(q.y*1.12-t)) + sin(q.y*1.45-.54*t+1.41*sin(q.x*.96+t));
  float b=abs(a+.36*sin(2.6*q.x+q.y-t));
  return .82*(1.-smoothstep(.01,.22,b))+.18*(1.-smoothstep(.0,.6,b));
}
`;

const vertex = `
attribute vec2 corner;
varying vec2 uv;
void main() {
  uv=vec2(corner.x,-corner.y)*.5+.5;
  gl_Position=vec4(corner,0.,1.);
}`;

const fragment = `
precision highp float;
varying vec2 uv;
uniform sampler2D reef;
uniform float aspect, portrait, zoom, focus;
uniform vec2 crop;
uniform vec3 fishLight;
` + sunlight + `
float pool(vec2 p,vec2 center,float radius){
  vec2 d=(p-center)*vec2(aspect,1.)/radius;
  return 1./(1.+dot(d,d)*4.);
}
void main(){
  vec2 p=uv;
  // The distant water, reef shelf and nearest foliage slide at different rates.
  float edge=abs(uv.x-.5)*2.;
  float near=smoothstep(.58,1.02,uv.y+edge*edge*(.44-.21*portrait));
  vec2 pan = drift * (.012+near*vec2(.039,.032));
  vec2 st= .5+(p-.5)*crop*(.964-.062*near+zoom)+pan;
  st=clamp(st,vec2(.002),vec2(.998));
  float t=light*.49;
  float surface=1.-smoothstep(.018,.19,p.y);
  st.x+=.0038*surface*sin(st.y*148.+t*2.7+4.*sin(12.*st.x+t));
  st.y+=.006*surface*sin(72.*st.x+t*2.)+.002*surface*sin(140.*st.x-2.6*t);
  vec3 image=texture2D(reef,st).rgb;
  // Indirect blue sky fill and cool shadows. Attenuate the corners, keeping
  // the mid-water silhouettes legible even in the night habitats.
  float value = dot(image,vec3(.2126,.7152,.0722));
  vec3 col = image * mix(vec3(.41,.45,.66),vec3(1.03,1.,1.02),smoothstep(.18,.925,value))
    + vec3(.005,.014,.052) * (1.-value);
  float vig = smoothstep(.25,.78,length((p-.5)*vec2(1.04,1.26)));
  col *= 1.-vig*vec3(.73,.825,.63);
  col *= 1.-.44*smoothstep(.81,1.,p.y);
  float rays=shafts(p);
  float glow = pool(p,vec2(.357-.045*drift.x,.015),.32);
  vec3 sun = mix(vec3(1.,.974,.758),vec3(.43,.59,1.),twilight);
  col+= sun*(glow*.36+rays*.535)*(1.-twilight*.54);
  col+= vec3(.015,.153,.175)*pool(p,vec2(.375,.186),.56);
  // Converging caustics move more slowly in the distance.
  vec2 floorUV=vec2(st.x*32.*aspect,21./max(.35,st.y+.06));
  float floorLight=caustic(floorUV)*smoothstep(.66,.92,st.y)*(.19+.81*image.g);
  col+=sun*floorLight*.23*(1.-twilight*.6);
  col*=mix(vec3(.26,.27,.63),vec3(1.),depthFade());
  float hot=max(image.r-.69,0.) * (1.-image.b);
  float wave=.94+.05*sin(2.42*t)+.025*sin(7.86*t);
  float lamps=pool(st,mix(vec2(.129,.758),vec2(.141,.84),portrait),.138)
    + pool(st,mix(vec2(.814,.781),vec2(.84,.849),portrait),.144);
  col += vec3(1.,.43,.083)*(lamps*.78+hot*1.36)*wave*(1.-twilight);
  col += vec3(.21,.6,1.)*twilight*lamps*.38;
  col += vec3(.04,.80,1.)*.13*pool(p,fishLight.xy,focus);
  col += vec3(1.,.73,.22)*.42*pool(p,fishLight.xy,fishLight.z);
  gl_FragColor=vec4(col,1.);
}`;

// The water is drawn first, in the same WebGL context as the fish.
export function link(gl, vs, fs) {
  const program=gl.createProgram();
  for(const [type, src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  return program;
}

export function waterProgram(gl) {
  const prog=link(gl,vertex,fragment);
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,-1,3,3,-1]),gl.STATIC_DRAW);
  const corner=gl.getAttribLocation(prog,'corner');
  const loc={};
  for(const key of ['light','drift','aspect','portrait','twilight','zoom','focus','crop','fishLight']) loc[key]=gl.getUniformLocation(prog,key);
  const texture=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  let loaded;
  return (view,time) => {
    const {image, x,y, aspect, portrait, twilight, zoom, focus} = view;
    // Width is known from the WebP header before all image data has arrived.
    // Keep the previous texture until the new one is ready for upload.
    if (loaded !== image && image.complete && image.naturalWidth) {
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
      loaded=image;
    }
    if (!loaded) return;
    gl.useProgram(prog);
    gl.disable(gl.DEPTH_TEST);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner,2,gl.FLOAT,false,0,0);
    gl.uniform1f(loc.light,time);
    gl.uniform1f(loc.portrait,portrait?1:0);
    gl.uniform1f(loc.twilight,twilight);
    gl.uniform2f(loc.drift,x,y);
    gl.uniform1f(loc.aspect,aspect);
    const ratio=aspect*loaded.naturalHeight/loaded.naturalWidth;
    gl.uniform2f(loc.crop,Math.min(1,Math.pow(ratio,.62)), Math.min(1,Math.pow(1/ratio,.54)));
    gl.uniform1f(loc.zoom,zoom);
    gl.uniform1f(loc.focus,focus);
    gl.uniform3f(loc.fishLight,view.heroX,view.heroY,view.radius);
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.disableVertexAttribArray(corner);
    gl.enable(gl.DEPTH_TEST);
  };
}

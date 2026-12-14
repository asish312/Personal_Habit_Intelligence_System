import { el } from '../../shared/ui/index.mjs';

/** The pilot's artistic day/night clock, not an astronomical ephemeris. @param {Date} now */
export function horizonClock(now) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(now);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value || 0);
  const minute = Number(parts.find((p) => p.type === 'minute')?.value || 0);
  const hours = hour + minute / 60;
  const phase =
    hours < 5 || hours >= 19 ? 'night' : hours < 7 ? 'dawn' : hours < 17 ? 'day' : 'dusk';
  return {
    hours,
    phase,
    label: String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0') + ' IST'
  };
}

const vertex = 'attribute vec2 a_position; void main(){gl_Position=vec4(a_position,0.,1.);}';
const fragment = `
precision mediump float;
uniform vec2 u_size;
uniform float u_hour;
uniform float u_time;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*4375.8545);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
    mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
float fbm(vec2 p){
  float n=0.,a=.5;
  for(int i=0;i<4;i++){n+=a*noise(p);p=p*2.03+7.2;a*=.5;}
  return n;
}
float sq(float x){return x*x;}
float disk(vec2 p,vec2 c,float r){return 1.-smoothstep(r-.004,r+.004,length(p-c));}
vec3 sphere(vec2 q,float r,vec3 base,vec3 light,float bands){
  vec2 uv=q/r;
  float z=sqrt(max(0.,1.-dot(uv,uv)));
  float diffuse=max(0.,dot(vec3(uv,z),light));
  float texture=fbm(vec2(uv.x*3.,uv.y*17.));
  float stripes=.84+.16*sin(uv.y*48.+texture*2.);
  float edge=pow(max(0.,1.-z),4.);
  return base*(.19+.81*diffuse)*mix(.93+texture*.14,stripes+.1*texture,bands)
    +vec3(.31,.24,.14)*edge*.38;
}
float ridge(float x,float scale,float offset){
  return offset+.11*(fbm(vec2(x*scale,offset*20.))-.5)
    +.035*sin(x*scale*2.4+offset*8.);
}
void main(){
  vec2 p=(2.*gl_FragCoord.xy-u_size)/u_size.y;
  float aspect=u_size.x/u_size.y;
  float day=smoothstep(-.18,.40,sin((u_hour-6.)*3.14159/12.));
  float twilight=exp(-sq((u_hour-6.)/1.55))+exp(-sq((u_hour-18.)/1.55));
  float height=smoothstep(-.55,1.,p.y);
  vec3 sky=mix(vec3(.025,.046,.087),vec3(.23,.46,.57),day);
  vec3 col=mix(sky,vec3(.006,.010,.025)+day*vec3(.03,.08,.13),height);
  col+=twilight*vec3(.42,.21,.075)*exp(-sq((p.y+.24)*2.4));
  vec2 dust=p*5.+vec2(p.y*4.,0.);
  float milky=pow(fbm(dust),3.)*exp(-sq((p.y-.3-p.x*.19)*2.5));
  col+=vec3(.22,.35,.60)*milky*(1.-.7*day);
  float nebula=pow(fbm(p*3.4+vec2(3.2,8.)),2.)*
    exp(-sq((p.y-.67+p.x*.20)*2.2));
  col+=nebula*vec3(.17,.08,.28)*(1.-day*.80);
  vec2 grid=p*96.;
  float star=step(.984,hash(floor(grid)))*(1.-smoothstep(.045,.24,length(fract(grid)-.5)));
  col+=star*vec3(.74,.84,1.)*(1.-day*.83);
  float solar=clamp((u_hour-6.)/12.,0.,1.);
  vec2 sun=vec2(mix(-aspect*.79,aspect*.79,solar),-.27+.99*sin(solar*3.14159));
  float sunVisible=smoothstep(5.,6.,u_hour)*(1.-smoothstep(18.,19.,u_hour));
  col+=sunVisible*(vec3(.80,.46,.18)*exp(-length(p-sun)*7.)
    +vec3(1.,.82,.50)*disk(p,sun,.037));
  vec2 moon=vec2(-aspect*.61,.65);
  col=mix(col,sphere(p-moon,.052,vec3(.58,.65,.70),normalize(vec3(-.6,.3,.8)),0.),
    disk(p,moon,.052)*(1.-day));
  vec2 ur=vec2(aspect*.68,.58);
  col=mix(col,sphere(p-ur,.087,vec3(.44,.76,.78),normalize(vec3(-.6,.4,.7)),0.),
    disk(p,ur,.087));
  vec2 earth=vec2(aspect*.81,.20);
  float continents=smoothstep(.53,.61,fbm((p-earth)*115.));
  col=mix(col,sphere(p-earth,.026,mix(vec3(.13,.43,.70),vec3(.37,.58,.39),continents),
    normalize(vec3(-.5,.4,.7)),0.),disk(p,earth,.026));
  vec2 center=vec2(-aspect*.04,.27);
  vec2 q=p-center;
  float radius=.40;
  vec2 rq=mat2(.966,.259,-.259,.966)*q;
  float rr=length(vec2(rq.x,rq.y/.31));
  float ring=smoothstep(.49,.51,rr)*(1.-smoothstep(.96,.99,rr));
  float gap=1.-.90*exp(-sq((rr-.78)*100.));
  float ringBands=.55+.24*sin(rr*156.)+.12*sin(rr*403.);
  vec3 rings=vec3(.93,.76,.51)*(.68+.32*day)*ringBands;
  float ringAlpha=ring*gap*.80;
  col=mix(col,rings,ringAlpha);
  vec3 light=normalize(vec3(-.78+solar*1.2,.36,.45));
  vec3 planet=sphere(q,radius,vec3(.80,.66,.47),light,1.);
  col=mix(col,planet,disk(p,center,radius));
  col=mix(col,rings,ringAlpha*smoothstep(-.012,.012,-rq.y));
  float cloud=fbm(vec2(p.x*4.+u_time*.007,p.y*15.));
  float haze=smoothstep(.48,.75,cloud)*exp(-sq((p.y+.14)*3.1));
  col=mix(col,vec3(.47,.53,.56)+twilight*vec3(.19,.03,-.12),haze*(.18+.18*day));
  // Atmospheric islands, mineral faces and flowing water are independent of personal records.
  float farR=ridge(p.x,3.4,-.27);
  float mountainTexture=fbm(vec2(p.x*18.,p.y*30.));
  col=mix(col,vec3(.06,.12,.21)+mountainTexture*vec3(.08,.10,.13)+day*vec3(.13,.16,.15),
    1.-smoothstep(farR-.008,farR+.008,p.y));
  float midR=ridge(p.x+1.8,5.4,-.43);
  col=mix(col,vec3(.025,.072,.09)+mountainTexture*vec3(.05,.10,.10)+day*vec3(.09,.12,.09),
    1.-smoothstep(midR-.006,midR+.006,p.y));
  for(int i=0;i<3;i++){
    float k=float(i);
    float islandX=aspect*(-.72+k*.73);
    vec2 island=p-vec2(islandX,-.35+.065*sin(k*2.));
    float width=.23+.025*k;
    float crown=.04+.018*sin(island.x*40.)+.015*fbm(island*50.);
    float rock=step(abs(island.x),width*(1.+min(island.y,0.)*2.5))*
      step(-.18,island.y)*step(island.y,crown);
    float rockTexture=fbm(island*vec2(28.,13.));
    col=mix(col,vec3(.035,.065,.075)+rockTexture*vec3(.10,.12,.13)+day*vec3(.09,.10,.07),rock);
    float top=rock*smoothstep(crown-.026,crown-.009,island.y);
    col=mix(col,vec3(.13,.31,.24)+day*vec3(.15,.13,.03),top);
    float falls=exp(-sq((island.x-.035)*89.))*
      step(-.27,island.y)*step(island.y,crown-.015);
    float stream=.58+.42*noise(vec2(island.x*200.,island.y*28.+u_time*.6));
    col+=falls*stream*vec3(.21,.45,.54)*(.9+.2*day);
    col+=exp(-dot(island-vec2(.035,-.24),island-vec2(.035,-.24))*190.)*vec3(.04,.10,.13);
  }
  if(p.y<-.54){
    float wave=sin(p.y*145.+noise(vec2(p.x*4.,p.y*26.))*6.+u_time*.18);
    float reflection=exp(-abs(p.x-center.x)*3.)*(.5+.5*wave);
    col=mix(vec3(.012,.037,.057),sky,.34)+reflection*vec3(.32,.22,.10)*(.48+day+twilight);
    col*=.68+.32*smoothstep(-1.,-.54,p.y);
  }
  float shore=ridge(p.x+4.,7.,-.84)+.26*smoothstep(.38,max(.39,aspect),abs(p.x));
  col=mix(col,vec3(.015,.034,.039)+mountainTexture*vec3(.05,.09,.08),1.-smoothstep(shore-.009,shore+.009,p.y));
  for(int i=0;i<5;i++){
    float k=float(i);
    vec2 c=vec2((hash(vec2(k,5.))-.5)*aspect*1.65+.04*sin(u_time*.15+k*2.),
      -.42+.12*hash(vec2(k,8.))+.015*cos(u_time*.21+k));
    vec2 d=p-c;
    float body=exp(-length(d*vec2(1.,2.5))*125.);
    float trail=exp(-length(d*vec2(.8,2.))*30.);
    float wingY=d.y-.28*abs(d.x)-.012*sin(u_time*.8+k);
    float wings=exp(-sq(wingY*130.))*exp(-sq(d.x*37.));
    col+=vec3(.35,.79,.69)*(trail*.20+body*.85+wings*.43)*(1.-day*.38);
  }
  // Independent shoreline flora: layered silhouettes, branches and translucent crowns.
  for(int i=0;i<5;i++){
    float k=float(i);
    float side=mod(k,2.)<1.?-1.:1.;
    float root=side*aspect*(.66+.065*k);
    float tall=.28+.22*hash(vec2(k,13.));
    float yy=clamp((p.y+.88)/tall,0.,1.);
    float bend=.025*sin(yy*3.+k+u_time*.035);
    float trunk=(1.-smoothstep(.008,.019,abs(p.x-root-bend)))
      *step(-.88,p.y)*step(p.y,-.88+tall);
    vec2 crown=p-vec2(root+bend,-.88+tall);
    float leaves=smoothstep(.46,.68,fbm(crown*49.+k))*exp(-dot(crown,crown)*115.);
    col=mix(col,vec3(.023,.049,.045)+day*vec3(.035,.059,.035),trunk);
    col=mix(col,vec3(.09,.24,.18)+day*vec3(.13,.13,.045),leaves*.83);
    col+=vec3(.33,.72,.52)*pow(leaves,2.)*(1.-day*.42);
  }
  col*=1.-.12*dot(p/vec2(aspect,1.),p/vec2(aspect,1.));
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
}
`;

/** @param {WebGLRenderingContext} gl @param {number} kind @param {string} code */
function compile(gl, kind, code) {
  const shader = gl.createShader(kind);
  if (!shader) return null;
  gl.shaderSource(shader, code);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

export function livingHorizon() {
  const section = el('section', '', 'living-horizon');
  section.setAttribute('aria-label', 'Living Horizon, an imagined Saturnian habitat');
  section.dataset.renderer = 'static';
  section.dataset.phase = 'night';
  const scene = el('div', '', 'horizon-scene');
  const fallback = el('div', '', 'horizon-fallback');
  fallback.setAttribute('aria-hidden', 'true');
  fallback.append(el('span', '', 'horizon-planet'), el('span', '', 'horizon-shore'));
  const canvas = el('canvas');
  canvas.hidden = true;
  canvas.setAttribute('aria-hidden', 'true');
  scene.append(fallback, canvas);
  const caption = el('div', '', 'horizon-caption');
  const identity = el('div');
  identity.append(
    el('span', 'THE LIVING HORIZON', 'eyebrow'),
    el('p', 'A universe that grows with you.')
  );
  const clock = el('span', '', 'horizon-clock');
  const sky = el('select', '', 'sky-preview');
  sky.setAttribute('aria-label', 'Sky preview');
  for (const [value, label] of [
    ['live', 'Live sky'],
    ['6', 'Dawn'],
    ['12', 'Daylight'],
    ['18', 'Dusk'],
    ['0', 'Night']
  ]) {
    const option = el('option', label);
    option.value = value;
    sky.append(option);
  }
  const tools = el('div', '', 'horizon-tools');
  tools.append(clock, sky);
  caption.append(identity, tools);
  section.append(scene, caption);
  return section;
}

/** Own the renderer lifecycle; no continuous rendering when paused or hidden. @param {HTMLElement} view */
export function startHorizon(view) {
  const root = view.querySelector('.living-horizon');
  if (!(root instanceof HTMLElement)) return () => {};
  const surface = root.querySelector('canvas');
  const clock = root.querySelector('.horizon-clock');
  const sky = root.querySelector('.sky-preview');
  if (!(surface instanceof HTMLCanvasElement) || !clock || !(sky instanceof HTMLSelectElement))
    return () => {};
  const preview = sky;
  const section = root;
  const canvas = surface;
  let state = horizonClock(new Date());
  function updateClock() {
    state = horizonClock(new Date());
    if (preview.value !== 'live') {
      const hours = Number(preview.value);
      state = {
        hours,
        phase: hours === 0 ? 'night' : hours === 6 ? 'dawn' : hours === 12 ? 'day' : 'dusk',
        label: 'Preview'
      };
    }
    section.dataset.phase = state.phase;
    if (clock) clock.textContent = state.label + ' · ' + state.phase;
  }
  updateClock();
  const context = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    powerPreference: 'low-power'
  });
  if (!context) {
    preview.addEventListener('change', updateClock);
    const timer = window.setInterval(updateClock, 60000);
    return () => {
      window.clearInterval(timer);
      preview.removeEventListener('change', updateClock);
    };
  }
  const gl = context;
  const vs = compile(gl, gl.VERTEX_SHADER, vertex);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragment);
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  if (!vs || !fs || !program || !buffer) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    if (program) gl.deleteProgram(program);
    if (buffer) gl.deleteBuffer(buffer);
    preview.addEventListener('change', updateClock);
    const timer = window.setInterval(updateClock, 60000);
    return () => {
      window.clearInterval(timer);
      preview.removeEventListener('change', updateClock);
    };
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    gl.deleteBuffer(buffer);
    preview.addEventListener('change', updateClock);
    const timer = window.setInterval(updateClock, 60000);
    return () => {
      window.clearInterval(timer);
      preview.removeEventListener('change', updateClock);
    };
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const size = gl.getUniformLocation(program, 'u_size');
  const hour = gl.getUniformLocation(program, 'u_hour');
  const time = gl.getUniformLocation(program, 'u_time');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let last = 0;
  let visible = true;
  let lost = false;
  let stopped = false;
  function active() {
    return (
      !stopped &&
      !lost &&
      visible &&
      !document.hidden &&
      !reduced.matches &&
      document.documentElement.dataset.motion !== 'false'
    );
  }
  /** @param {number} timestamp */
  function draw(timestamp) {
    if (lost || stopped || document.hidden || !visible) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5, 1100 / rect.width);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(size, w, h);
    gl.uniform1f(hour, state.hours);
    gl.uniform1f(time, active() ? (timestamp / 1000) % 600 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  /** @param {number} timestamp */
  function tick(timestamp) {
    frame = 0;
    if (!active()) return;
    if (timestamp - last >= 50) {
      draw(timestamp);
      last = timestamp;
    }
    frame = window.requestAnimationFrame(tick);
  }
  function sync() {
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    updateClock();
    draw(performance.now());
    if (active()) frame = window.requestAnimationFrame(tick);
  }
  function contextLost() {
    lost = true;
    canvas.hidden = true;
    section.dataset.renderer = 'static';
    sync();
  }
  canvas.addEventListener('webglcontextlost', contextLost);
  const observer =
    typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver((entries) => {
          visible = entries.some((entry) => entry.isIntersecting);
          sync();
        });
  observer?.observe(section);
  const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(sync);
  resize?.observe(section);
  window.addEventListener('resize', sync);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  preview.addEventListener('change', sync);
  const timer = window.setInterval(sync, 60000);
  section.dataset.renderer = 'webgl';
  canvas.hidden = false;
  sync();
  return () => {
    stopped = true;
    if (frame) window.cancelAnimationFrame(frame);
    window.clearInterval(timer);
    observer?.disconnect();
    resize?.disconnect();
    window.removeEventListener('resize', sync);
    document.removeEventListener('visibilitychange', sync);
    reduced.removeEventListener('change', sync);
    preview.removeEventListener('change', sync);
    canvas.removeEventListener('webglcontextlost', contextLost);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}

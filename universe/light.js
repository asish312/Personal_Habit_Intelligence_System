// A transparent WebGL layer for emissive material and moving ice. Everything
// essential (including picking) also works with the 2D renderer alone.
function lightPass(canvas, art) {
  const gl = canvas.getContext('webgl2', {
    failIfMajorPerformanceCaveat: true,
    alpha: true,
    depth: false,
    antialias: false,
    premultipliedAlpha: true
  });
  if (!gl || !art.sun) return null;
  function program(vertex, fragment) {
    const p = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment]
    ]) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, '#version 300 es\nprecision highp float;\n' + source);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
      gl.deleteShader(sh);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const values = {};
    for (let j = 0; j < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); j++) {
      const { name } = gl.getActiveUniform(p, j);
      values[name] = gl.getUniformLocation(p, name);
    }
    return { p, ...values };
  }
  const shared = `
    uniform vec3 sun, earth, saturn;
    uniform vec2 view;
    uniform float t;
    vec2 ndc(vec2 p){return (p/view-.5)*vec2(2.,-2.);}
    float hash(float v){
      vec3 p=fract(vec3(v)*vec3(.1031,.11369,.13787));
      p+=dot(p,p.yzx+19.19);
      return fract((p.x+p.y)*p.z);
    }
  `;
  const particles = program(
    shared +
      `
    uniform vec2 pan, phases, lightDir;
    uniform vec3 activity, focus;
    uniform vec4 tracks;
    uniform float tilt, pixel, ringTilt, reveal;
    uniform int layer;
    out vec4 color;
    const float tau=6.2831853;
    mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    void main(){
      float id=float(gl_InstanceID*64+gl_VertexID)+float(layer)*3571.;
      vec4 h=vec4(hash(id+.2),hash(id+147.1),hash(id+67.3),hash(id+533.2));
      vec2 p;
      float size=.55+h.z,alpha=0.;
      vec3 tint=vec3(1.,.76,.43);
      if(layer==0){
        float r=1.18+1.08*h.x;
        float a=h.y*tau-t*.56/pow(r,1.5);
        vec2 local=vec2(cos(a),sin(a)*.285)*r;
        vec3 pos=vec3(local,sin(a)*r*.95853);
        float ray=min(0.,dot(pos,vec3(lightDir,.42)));
        float shadow=(1.-smoothstep(.8,1.2,r*r-ray*ray))*smoothstep(0.,.2,-dot(local,lightDir));
        float bands=.68+.17*sin(r*120.)+.15*sin(r*230.);
        if((r>1.9&&r<1.96)||(r>1.38&&r<1.395)||(r>2.08&&r<2.1))bands*=.055;
        if(r<1.31||r>1.96)bands*=.54;
        float sparkle=pow(max(0.,sin(t*2.+h.w*tau)),24.)*h.z;
        float grazing=1.-abs(dot(normalize(local),lightDir));
        alpha=bands*(.47+sparkle*grazing*.55);
        tint=mix(vec3(1.,.71,.40),vec3(1.,.95,.80),h.w*.59+sparkle*.41);
        tint*=1.-shadow;
        tint*=1.-.32*smoothstep(0.,.6,-dot(local,lightDir));
        size=clamp(saturn.z/37.,1.23,2.3)*(.8+.60*h.w+sparkle*.45);
        if(pos.z<0.&&length(local)<1.)alpha=0.;
        p=saturn.xy+rot(ringTilt)*local*saturn.z;
      }else if(layer==1){
        // The wind splits around a bow facing the Sun.
        float life=fract(h.x+t*(.037+.013*h.w));
        float a=h.y*tau+.08*sin(h.y*36.+t*.09)+life*.13;
        vec2 axis=normalize(earth.xy-sun.xy), side=vec2(-axis.y,axis.x);
        vec2 d=vec2(cos(a),sin(a))*sun.z*(1.+life*5.);
        vec2 delta=d+sun.xy-earth.xy;
        float along=dot(delta,axis)/earth.z,across=dot(delta,side)/earth.z;
        float bow=exp(-.55*along*along-.45*across*across);
        p=sun.xy+d+side*sign(across)*bow*earth.z*1.53;
        alpha=(.055+.14*h.z)*(1.-life)*(1.-life)*(.7+activity.x*.4)+.15*bow;
      }else if(layer==2){
        bool family=h.z<.5;
        float amount=family?activity.y:activity.z;
        float age=fract(h.x+t*(.056+.065*amount));
        vec2 axes=family?tracks.xy:tracks.zw;
        float a=(family?phases.x:phases.y)+age*.47;
        p=sun.xy+rot(tilt)*(axes*vec2(cos(a),sin(a))*(1.+(h.w-.5)*(.025+.05*age)));
        tint=family?vec3(.48,.8,1.):tint;
        alpha=(.07+.25*amount)*(1.-age)*(1.-age);
      }else{
        float z=layer==4?1.:floor(h.w*3.)*.28;
        p=fract(h.xy+vec2(.0012,.0006)*t*(.18+z))* (view+120.)-60.+pan*(12.+z*z*90.);
        vec3 target=focus.x>max(focus.y,focus.z)?sun:(focus.y>focus.z?earth:saturn);
        float power=max(focus.x,max(focus.y,focus.z));
        vec2 d=(p-target.xy)/target.z;
        float pull=power*(1.-smoothstep(1.,2.8,length(d)));
        if(layer==4){
          size=18.+h.z*64.;
          alpha=.009+.021*h.w;
        }else{
          p=mix(p,target.xy+rot(t*.45)*normalize(d)*target.z*(1.23+.16*h.x),pull*.92);
          size=.42+z+h.z*h.z;
          alpha=.035+.24*h.z*h.z+.4*pull;
        }
        tint=mix(vec3(.58,.75,1.),tint,h.z);
      }
      if(layer!=0 && (distance(p,earth.xy)<earth.z || distance(p,saturn.xy)<saturn.z || distance(p,sun.xy)<sun.z))alpha=0.;
      color=vec4(tint,alpha*reveal);
      gl_Position=vec4(ndc(p),0.,1.);
      gl_PointSize=max(1.,size*pixel);
    }`,
    `
    in vec4 color;out vec4 result;
    void main(){
      vec2 q=gl_PointCoord*2.-1.;
      float a=color.a*pow(max(0.,1.-dot(q,q)),2.);
      result=vec4(color.rgb*a,a);
    }`
  );
  const plasma = program(
    shared +
      `
    out vec2 uv;
    void main(){
      uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
      gl_Position=vec4(ndc(sun.xy+sun.z*uv),0.,1.);
    }`,
    `
    uniform sampler2D surface;
    uniform float heat,t;
    in vec2 uv;
    out vec4 result;
    // AgX inset, log exposure, fitted contrast curve and outset to display RGB.
    vec3 agx(vec3 v){
      v=mat3(.842479,.042328,.042375,.078433,.878469,.078434,.079223,.079166,.879142)*v;
      vec3 x=clamp((log2(max(v,vec3(.0001)))+12.47393)/16.5,0.,1.);
      vec3 x2=x*x,x4=x2*x2;
      v=15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232;
      v=mat3(1.19688,-.052896,-.052972,-.09802,1.1519,-.098043,-.09903,-.09896,1.15107)*v;
      return mix(vec3(dot(v,vec3(.2126,.7152,.0722))),v,1.42);
    }
    void main(){
      float r=length(uv);if(r>1.) discard;
      float z=sqrt(max(0.,1.-r*r));
      vec2 p=vec2(atan(uv.x,z)/6.2831853,asin(uv.y)/3.141593)+.5;
      p.x+=.009*t;
      vec2 flow=texture(surface,p*2.+vec2(.005,-.008)*t).rg-.5;
      p+=.009*flow+.002*sin(uv.yx*19.+t*.45);
      float f=texture(surface,p).g*.75+texture(surface,p*3.+.013*t).g*.25;
      float hot=smoothstep(.34,.95,f);
      vec3 hdr=vec3(.68+3.45*hot,.044+1.13*hot*hot,.003+.078*pow(hot,4.))*(.76+.24*z);
      float bloom=0.;
      for(int j=0;j<8;j++){
        float a=float(j)*.785398;
        float g=texture(surface,p+.007*vec2(cos(a),sin(a))).g;
        bloom+=max(0.,g*1.45-.85)*.32;
      }
      hdr+=vec3(1.,.58,.15)*(bloom+pow(1.-z,3.)*(1.4+heat));
      result=vec4(agx(hdr),1.);
    }`
  );
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art.sun);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let failed = false;
  canvas.addEventListener('webglcontextlost', () => {
    failed = true;
    canvas.hidden = true;
  });
  return function draw(model, t, pan, history, low, focus, reveal, q, w, h) {
    if (failed || gl.isContextLost()) return false;
    const width = Math.ceil(q * w),
      height = Math.ceil(q * h);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    const [s, e, f] = model.bodies;
    const angle = -0.36 + 0.045 * sin(t * 0.12);
    const a = Math.atan2(s.y - f.y, s.x - f.x) - angle;
    const radial = sqrt(1 - finoraLight ** 2);
    gl.clear(gl.COLOR_BUFFER_BIT);
    for (const pass of [plasma, particles]) {
      gl.useProgram(pass.p);
      gl.uniform2f(pass.view, w, h);
      gl.uniform1f(pass.t, t);
      gl.uniform3f(pass.sun, s.x, s.y, s.r);
      if (pass === plasma) {
        gl.uniform1f(pass.heat, focus[0]);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        continue;
      }
      gl.uniform3f(pass.earth, e.x, e.y, e.r);
      gl.uniform3f(pass.saturn, f.x, f.y, f.r);
      gl.uniform2f(pass.lightDir, cos(a) * radial, sin(a) * radial);
      gl.uniform1f(pass.ringTilt, angle);
      gl.uniform1f(pass.tilt, model.tilt);
      gl.uniform1f(pass.pixel, q);
      gl.uniform1f(pass.reveal, reveal);
      gl.uniform2f(pass.pan, pan.x, pan.y);
      gl.uniform3fv(pass.focus, focus);
      gl.uniform3fv(pass.activity, history.activity);
      gl.uniform2f(pass.phases, model.phases[0], model.phases[1]);
      gl.uniform4f(pass.tracks, model.ax, model.ay, model.outerX, model.outerY);
      const counts =
        low || Math.min(w, h) < 600
          ? [15500, 2800, 1250, 2700, 80]
          : [58000, 9500, 4200, 15500, 110];
      for (let i = 0; i < counts.length; i++) {
        gl.uniform1i(pass.layer, i);
        const batch = i === 4 ? 1 : 64;
        gl.drawArraysInstanced(gl.POINTS, 0, batch, Math.ceil(counts[i] / batch));
      }
    }
    return true;
  };
}

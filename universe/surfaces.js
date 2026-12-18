const TAU=Math.PI*2, {sin,cos,pow,sqrt}=Math;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function random(seed) { return ()=> (seed=seed*16807%2147483647)/2147483647; }
function buffer(w,h=w){
  const c=document.createElement('canvas'); c.width=w;c.height=h;return c;
}
function disc(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
}
function halo(c,x,y,r,color,amount=1) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  for(const [p,v] of [[0,1],[.18,.54],[.45,.17],[.72,.04],[1,0]])
    g.addColorStop(p,'rgba('+color+','+amount*v+')');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
function skyArt(canvas,w,h,q) {
  const c=canvas.getContext('2d'),rand=random(6721);
  canvas.width=w*q;canvas.height=h*q;
  c.setTransform(q,0,0,q,0,0);
  c.fillStyle='#000106';c.fillRect(0,0,w,h);
  c.globalCompositeOperation='lighter';
  const u=Math.min(w,h);
  c.save();c.translate(w*.5,h*.49);c.rotate(-.32);
  // Star clouds and breaks in the dust lane, baked once per viewport.
  for(let j=0;j<360;j++){
    const x=(rand()-.5)*(w+h*.45),y=u*((rand()+rand()-1)*.23+.09*sin(x/u*5));
    halo(c,x,y,u*(.05+rand()*.22),j%4?'68,108,192':'250,143,95',.015+rand()*.07);
  }
  c.restore();
  for(let i=0;i<Math.min(14000,w*h*.012);i++){
    const x=w*rand(),y=h*rand(),v=rand()**7;
    c.globalAlpha=.18+rand()*.62;
    c.fillStyle=i%5?'#b4ccf9':'#ffe7c7';
    c.fillRect(x,y,.38+v,.38+v);
    if(i%127===0){
      halo(c,x,y,4+10*v,'130,189,255',.64);
      c.fillRect(x-4,y,9,.55);c.fillRect(x,y-4,.55,9);
    }
  }
  c.globalAlpha=1;
}
function spiral() {
  const buf=buffer(620),c=buf.getContext('2d'),rand=random(528);
  c.translate(310,310);c.globalCompositeOperation='lighter';
  halo(c,0,0,292,'65,110,247',.42);
  for(let i=0;i<15500;i++){
    const f=rand()**.92,r=f*265;
    const a=i%3*TAU/3+4.8*sqrt(f)+(rand()+rand()-1)*(.41+1.18*rand()**4);
    const x=r*cos(a),y=r*sin(a);
    c.globalAlpha=(1-f*f)*rand();
    if(i%20===0)halo(c,x,y,15+24*rand(),i%7?'85,129,217':'236,117,89',.24);
    c.fillStyle=i%4?'#cee1ff':'#ffc691';c.fillRect(x,y,.5+rand()*2,.7+rand()*2);
  }
  c.globalAlpha=1;halo(c,0,0,122,'255,153,72');halo(c,0,0,60,'255,241,185');
  return buf;
}
function surfaceMaps(image){
  const rand=random(717),grid=Float32Array.from({length:65536},rand);
  function noise(x,y){
    const ix=Math.floor(x),iy=Math.floor(y),a=ease(x-ix),b=ease(y-iy);
    const p=(ix&255)+((iy&255)<<8),r=((ix+1)&255)+((iy&255)<<8);
    return (grid[p]*(1-a)+grid[r]*a)*(1-b)+(grid[(p+256)&65535]*(1-a)+grid[(r+256)&65535]*a)*b;
  }
  const width=768,height=384,buf=buffer(width,height),ctx=buf.getContext('2d',{willReadFrequently:true});
  if(image)ctx.drawImage(image,0,0,width,height);
  const earth=ctx.getImageData(0,0,width,height).data;
  const hot=new Uint8Array(width*height),dust=hot.slice(),cloud=hot.slice(),city=hot.slice();
  for(let i=0;i<hot.length;i++){
    const x=i%width,y=Math.floor(i/width),aa=noise(x*.017,y*.017),bb=noise(x*.047,y*.047);
    const u=x+aa*39+bb*7,v=y+noise(y*.019,x*.014)*34+bb*7;
    const f=noise(u*.09,v*.09),g=noise(u*.26,v*.26),k=rand();
    hot[i]=255*clamp(.16*aa+.16*bb+.34*f+.26*g+.18*k);
    cloud[i]=255*ease((aa*.4+f*.28+bb*.22+g*.1-.48)*3.9);
    dust[i]=clamp(aa*.42+bb*.18+f*.24+g*.06+k*.17)*255;
    if(!image){const land=aa*.6+bb*.4>.58;earth[i*4]=land?64:12;earth[i*4+1]=land?110:64;earth[i*4+2]=land?55:130}
    if(earth[i*4+1]>earth[i*4+2]&&bb>.47&&k>.78)city[i]=k*230;
  }
  // Shaded crater rims in a cylindrical relief map.
  for(let i=0;i<940;i++){
    const x=rand()*width|0,y=rand()*height|0,r=1+rand()**5*15;
    for(let j=-Math.ceil(r);j<=r;j++)for(let k=-Math.ceil(r);k<=r;k++){
      const d=Math.hypot(j,k)/r,p=(y+j)*width+(x+k+width)%width;
      if(d<1&&p>=0&&p<dust.length)dust[p]=clamp(dust[p]+(d>.84?28:-20)+(j+k)/r*(d>.84?30:-26),0,255);
    }
  }
  return {earth,hot,dust,cloud,city,width,height};
}
// Project the rotating spherical maps through cached surface normals.
// The canvas compositor moves the bodies independently of texture refreshes.
function sphere(size,kind,maps) {
  const buf=buffer(size),ctx=buf.getContext('2d'),pixels=ctx.createImageData(size,size);
  const out=pixels.data, {width:W,height:H,earth,hot,dust,cloud,city}=maps;
  const data=new Float32Array(size*size*7);
  let count=0,stamp=-100,lastAngle=-100;
  for(let i=0;i<size*size;i++){
    const x=(i%size+.5)*2/size-1,y=(Math.floor(i/size)+.5)*2/size-1;
    const z=sqrt(1-x*x-y*y);
    if(!Number.isFinite(z))continue;
    const row=Math.min(H-1,Math.floor((.5+Math.asin(y)/Math.PI)*H));
    data.set([i*4,x,y,z,Math.floor((.5+Math.atan2(x,z)/TAU)*W),row*W,(1-z)**3],count);
    count+=7;out[4*i+3]=Math.min(255,z*z*size*70);
  }
  return function paint(t,angle,hour,low){
    if(t-stamp<(low?.092:.049)&&Math.abs(angle-lastAngle)<.05)return buf;
    stamp=t;lastAngle=angle;
    const daylight=kind===1?-.81*cos(hour*TAU/24):.42;
    const radial=sqrt(1-daylight*daylight),lx=cos(angle)*radial,ly=sin(angle)*radial;
    const offset=Math.floor((t*[.013,.021,.016][kind]+[0,.76,.3][kind])*W);
    const clouds=Math.floor(t*2),plasma=Math.floor(t*7);
    for(let j=0;j<count;j+=7){
      const p=data[j],x=data[j+1],y=data[j+2],z=data[j+3],u=(data[j+4]+offset)%W,v=data[j+5],rim=data[j+6];
      const at=v+u;
      if(kind===0){
        const f=hot[at]*.7+hot[(v*3%(W*H))+(u*3+plasma)%W]*.3;
        const s=clamp((f-70)/144),flame=s*s;
        out[p]=215+80*s+rim*90;out[p+1]=45+208*s+rim*155;
        out[p+2]=5+195*flame+rim*108;continue;
      }
      const d=x*lx+y*ly+z*daylight;
      const lit=.068+1.13*sqrt(Math.max(d,0));
      if(kind===1){
        const k=at*4,c=cloud[v+(u+clouds)%W]/255,f=lit*(1-c*.77);
        const a=city[at]*(1-ease(4*d+.72))*(1-c*.74);
        const edge=rim*(.32+1.5*clamp(d+.15)),ocean=earth[k+2]>earth[k+1];
        out[p]=earth[k]*f+c*lit*242+edge*153+a;
        out[p+1]=(earth[k+1]+(ocean?26:5))*f+c*lit*244+edge*212+a*.69;
        out[p+2]=(earth[k+2]+(ocean?52:5))*f+c*lit*249+edge*298+a*.27;
      }else{
        const amber=(dust[at]+53)*(.17+lit)+rim*99;
        out[p]=amber*1.42;out[p+1]=amber*1.04;out[p+2]=amber*.56;
      }
    }
    ctx.putImageData(pixels,0,0);return buf;
  }
}
function ice(front){
  const buf=buffer(800,260),c=buf.getContext('2d'),rand=random(2409);
  c.translate(400,130);c.scale(165,165);const begin=front?0:Math.PI;
  for(let j=0;j<290;j++){
    const r=1.18+j*.00375;
    const gap=j>192&&j<207||j>240&&j<245||j>52&&j<57;
    const bright=(gap?.04:.31+.4*rand()+.11*sin(j*.31))*(j<36?.38:j>207?.55:1);
    c.globalAlpha=bright;c.strokeStyle=j%4?'#ffdaa0':'#bd844a';
    c.lineWidth=.006;c.beginPath();c.ellipse(0,0,r,.285*r,0,begin,begin+Math.PI);c.stroke();
  }
  for(let j=0;j<3300;j++){
    const a=begin+rand()*Math.PI,r=1.24+rand()*1.04;
    c.globalAlpha=rand()*.8;c.fillStyle='#fff5d6';c.fillRect(r*cos(a),r*.285*sin(a),.007,.007);
  }
  return buf;
}

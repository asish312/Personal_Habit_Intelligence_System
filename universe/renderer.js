function universeRenderer(art,scene,sky) {
  const c=scene.getContext('2d'),rand=random(5405),galaxy=spiral(),maps=surfaceMaps(art);
  const rings=[ice(false),ice(true)], dust=Array.from({length:2600},()=>[rand(),rand(),rand(),rand()]);
  const motes=buffer(32);halo(motes.getContext('2d'),16,16,16,'247,223,181');
  let w,h,q,spheres;
  function size(width,height,low){
    w=width;h=height;
    q=Math.min(devicePixelRatio||1,low?1:1.7,sqrt((low?930000:2100000)/(w*h)));
    scene.width=Math.ceil(w*q);scene.height=Math.ceil(h*q);c.setTransform(q,0,0,q,0,0);
    skyArt(sky,w,h,q);
    const cap=low?176:352;
    spheres=[.23,.19,.098].map((n,i)=>sphere(Math.ceil(clamp(Math.min(w,h)*q*n,80,cap)),i,maps));
  }
  function track(x,y,rx,ry,tilt,t,small,low,bright){
    c.save();c.translate(x,y);c.rotate(tilt);c.globalCompositeOperation='lighter';
    for(const factor of small?[1]:[.72,1,1.32]){
      c.beginPath();c.ellipse(0,0,rx*factor,ry*factor,0,0,TAU);
      c.strokeStyle='#ffcc7a';c.lineWidth=factor===1?.9:.64;
      c.globalAlpha=factor===1?.28+bright*.15:.13;c.stroke();
    }
    for(let i=0;i<(small?320:low?680:1650);i++){
      const [p,v,k,m]=dust[i],ang=TAU*p+t*(small?.057:.017)*(.8+.2*m);
      const spread=1+(v-.5)*(.012+k**4*.1);
      const px=rx*cos(ang)*spread,py=ry*sin(ang)*spread;
      c.globalAlpha=(.2+.7*m)*(.6+.35*sin(t+ang*4));
      c.fillStyle=i%4?'#ffcc7e':'#fff3be';c.fillRect(px,py,.43+k,.43+k);
    }
    const a=-t*(small?.4:.135)+1;
    for(let j=0;j<60;j++){
      const u=j/60;
      c.globalAlpha=(1-u)**2;
      const d=1+u*4;c.drawImage(motes,rx*cos(a+u*.35)-d,ry*sin(a+u*.35)-d,d*2,d*2);
    }
    c.globalAlpha=1;halo(c,rx*cos(a),ry*sin(a),small?8:16,'255,207,138');
    c.restore();
  }
  function sun(p,t,r,low,heat){
    const {x,y}=p;
    c.save();c.translate(x,y);c.globalCompositeOperation='lighter';
    halo(c,0,0,r*4.7,'255,82,7',.59+heat*.16);
    halo(c,0,0,r*2.2,'255,143,20',.98);
    for(let j=0;j<6;j++){
      c.rotate(TAU/6);
      for(let k=0;k<38;k++){
        const f=(dust[j*38+k][0]+t*.061)%1;
        const a=-f*1.65+t*.06+.1*dust[j*38+k][1],rr=r*(1+f*2.9);
        c.globalAlpha=.47*(1-f)**2;
        c.drawImage(motes,rr*cos(a)-3,rr*sin(a)-3,7,7);
      }
    }
    for(let i=0;i<62;i++){
      const [a,k,v]=dust[i];
      c.save();c.rotate(a*TAU+t*.04);
      const d=r*(.026+.115*k)*(.82+.18*sin(t+a*10));
      c.beginPath();c.moveTo(r*.96,-d);
      c.bezierCurveTo(r+2*d,-d*1.6,r+d,d*1.4,r*.97,d);
      c.strokeStyle='#ff9e33';c.globalAlpha=.15+.52*v;
      c.lineWidth=.7+v;c.stroke();c.restore();
    }
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
    c.drawImage(spheres[0](t,0,0,low),-r,-r,r*2,r*2);
    c.strokeStyle='#ffcf80';c.lineWidth=1.45;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();c.restore();
  }
  function body(i,p,bodies,t,hour,low,shine){
    const {x,y,r}=p,tilt=i===2?-.36+.045*sin(t*.12):.39;
    const angle=Math.atan2(bodies[0].y-y,bodies[0].x-x)-tilt;
    c.save();c.translate(x,y);c.rotate(tilt);c.globalCompositeOperation='lighter';
    halo(c,0,0,2.07*r,i===1?'41,145,255':'255,158,50',.64+shine*.36);
    c.globalCompositeOperation='source-over';
    function band(front){
      c.drawImage(rings[front],-r*400/165,-r*130/165,r*800/165,r*260/165);
      c.globalCompositeOperation='lighter';
      for(let j=0;j<130;j++){
        const [a,v,k]=dust[j],d=1.27+v;
        const phase=a*TAU-t*.56/(d**1.5);
        if((sin(phase)>0)!==Boolean(front))continue;
        c.globalAlpha=.28+.6*k;
        if(j<4)halo(c,r*d*cos(phase),r*.285*d*sin(phase),4+shine*5,'255,222,146');
        else {c.fillStyle='#ffedc9';c.fillRect(r*d*cos(phase),r*.285*d*sin(phase),1,1);}
      }
      c.globalAlpha=1;c.globalCompositeOperation='source-over';
    }
    if(i===2)band(0);
    c.drawImage(spheres[i](t,angle,hour,low),-r,-r,r*2,r*2);
    c.beginPath();c.arc(0,0,r,0,TAU);
    c.strokeStyle=i===1?'#75c5ffc4':'#ffe4a4b0';c.lineWidth=1;c.stroke();
    c.beginPath();c.arc(0,0,r,angle-1.12,angle+1.12);
    c.strokeStyle=i===1?'#def6ff':'#ffe4ae';c.lineWidth=1.55;c.stroke();
    if(i===2)band(1);
    c.restore();
  }
  function paint(model,t,intro,low,hour,hover,pan,history,portal){
    const {bodies,ax,ay,tilt,u,boost}=model;
    const [s,e,m]=bodies;
    c.clearRect(0,0,w,h);
    c.save();c.globalCompositeOperation='lighter';
    c.translate(w*.12,h*.16);c.rotate(-.51);c.scale(1,.59);c.rotate(t*.012);
    const d=u*(portal?.49:.355);c.drawImage(galaxy,-d/2,-d/2,d,d);c.restore();
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<(low?195:500);i++){
      const [a,b,f,k]=dust[i],x=((a+t*.0012*f)%1)*(w+80)-40+f*pan.x*30;
      const y=((b+t*.0006*f)%1)*(h+80)-40+f*pan.y*24;
      c.globalAlpha=.24+.6*sin(a*11+t*k)**2;
      if(i%14===0)c.drawImage(motes,x,y,7+f*12,7+f*12);
      else {c.fillStyle=i%2?'#c7dcfa':'#ffeacb';c.fillRect(x,y,.6+k,.6+k);}
    }
    const ray=(t+2)%11;
    if(ray<.65){
      const x=w*(.84-ray*.62),y=h*(.075+ray*.44);
      const g=c.createLinearGradient(x,y,x+w*.14,y-h*.096);
      g.addColorStop(0,'white');g.addColorStop(1,'#80aeff00');
      c.globalAlpha=sin(ray*Math.PI/.65);c.beginPath();c.moveTo(x,y);c.lineTo(x+w*.14,y-h*.096);
      c.strokeStyle=g;c.lineWidth=.85;c.stroke();
    }
    c.restore();
    const shown=ease((intro-.33)/.49);
    c.save();c.translate(s.x,s.y);c.scale(1+.53*(1-shown),1+.53*(1-shown));c.translate(-s.x,-s.y);
    if(shown){
      track(s.x,s.y,ax,ay,tilt,t,false,low,history.habit);
      track(e.x,e.y,u*.193*boost,u*.169*boost,-Math.asin(.28),t,true,low,0);
      // A single warm path travels from the star into the satellite orbit.
      c.save();c.globalCompositeOperation='lighter';
      for(let j=0;j<125;j++){
        const f=(j/125+t*.087)%1;
        const x=s.x+(e.x-s.x)*f+(e.y-s.y)*sin(f*Math.PI)*.16;
        const y=s.y+(e.y-s.y)*f-(e.x-s.x)*sin(f*Math.PI)*.16;
        c.globalAlpha=.25+.65*cos(f*5-t*.8)**8;c.drawImage(motes,x-3,y-3,6,6);
      }
      c.restore();
      body(1,e,bodies,t,hour,low,hover===1?1:0);
      body(2,m,bodies,t,hour,low,hover===2?1:history.win);
    }
    const r=s.r*(.012+.988*ease((intro-.08)/.34));
    sun(s,t,r,low,hover===0?1:history.habit);
    c.restore();
    c.save();
    let last;
    for(const id of history.points){
      const [x,y]=dust[1700+id%800],px=w*(.06+.37*x),py=h*(.62+.27*y);
      if(last){c.beginPath();c.moveTo(...last);c.lineTo(px,py);c.strokeStyle='#b8dfff43';c.lineWidth=.7;c.stroke()}
      halo(c,px,py,10,'124,184,255');disc(c,px,py,1.5,'#eafaff');last=[px,py];
    }
    c.restore();
  }
  return {size,paint};
}

// A tilted ellipse for the pair's barycentre. The satellite's position
// relative to Earth traces a second, tighter ellipse, even during a drag.
function layout(w,h,a,b) {
  const u=Math.min(w,h),portrait=h>w*1.08;
  const cx=w/2,cy=h/2;
  const tilt=(portrait?.145:-.16)*u/Math.max(w,h);
  const ax=w*.304,ay=h*.303;
  const dx=ax*Math.cos(a),dy=ay*Math.sin(a);
  const x=cx+dx*Math.cos(tilt)-dy*Math.sin(tilt);
  const y=cy+dx*Math.sin(tilt)+dy*Math.cos(tilt);
  const boost=Math.min(1.21,1+Math.max(0,Math.hypot(x-cx,y-cy)/u-.32)*1.35);
  const mx=Math.cos(b)*u*.193*boost,my=Math.sin(b)*u*.169*boost;
  const sx=mx*.96+my*.28,sy=-mx*.28+my*.96;
  const ex=x-sx*.46,ey=y-sy*.46;
  const fx=ex+sx,fy=ey+sy;
  const earth=u*.072*boost;
  const radius=Math.min(u*.048*boost,(Math.min(fx,w-fx,fy,h-fy,Math.hypot(sx,sy)-earth)-.007*u)/2.28);
  const sun=Math.min(.145*u,Math.hypot(fx-cx,fy-cy)-radius*2.28-.012*u,Math.hypot(ex-cx,ey-cy)-earth-.015*u);
  const bodies=[
    {x:cx,y:cy,r:sun},
    {x:ex,y:ey,r:earth},
    {x:fx,y:fy,r:radius}
  ];
  return {bodies,ax,ay,tilt,u,boost};
}

function captions(w,h,bodies,widths) {
  const placed=[];
  const gap=(x,y,r)=>Math.hypot(Math.max(0,Math.abs(x-r.x)-r.w/2),Math.max(0,Math.abs(y-r.y)-r.h/2));
  const overlap=(a,b)=>Math.max(0,(a.w+b.w)/2-Math.abs(a.x-b.x))*Math.max(0,(a.h+b.h)/2-Math.abs(a.y-b.y));
  const controls=[{x:w-54,y:29,w:130,h:56},{x:h<500?w*.07:w/2,y:h-26,w:108,h:52},{x:w*.12,y:h*.16,w:44,h:44}];
  for(const index of [1,2,0]){
    const p=bodies[index],width=widths[index];
    let best,score=Infinity;
    for(let pass=0;pass<3;pass++){
      if(score<300)break;
      for(const k of [0,1,-1,2,-2,3,-3,4]){
      const a=k*Math.PI/4,dx=sin(a),dy=cos(a),r=Math.max(22,p.r*(index===2?1.8:1));
      const px=p.x+dx*(r+width/2+5+pass*38),py=p.y+dy*(r+24+pass*45);
      const box={x:clamp(px,width/2+3,w-width/2-3),y:clamp(py,23,h-23),w:width,h:44};
      let cost=pass*48+Math.abs(k)*4+Math.hypot(px-box.x,py-box.y);
      for(const b of bodies)cost+=Math.max(0,Math.max(23,b.r)+2-gap(b.x,b.y,box))*1000;
      for(const b of [...controls,...placed.filter(Boolean)])cost+=overlap(box,b)*30;
      if(cost<score){score=cost;best=box}
    }
    }
    placed[index]=best;
  }
  return placed;
}

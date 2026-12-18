import { readFileSync } from 'node:fs';
const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');
const sample = new Function(
  read('surfaces.js') +
    read('orbits.js') +
    `
let poses=0;
for(const [w,h] of [[1440,810],[390,844],[1024,1024],[320,568],[820,390],[720,800],[2560,900],[360,740],[768,1024],[1920,1080],[480,320]]){
 let edge=1e5,gap=1e5,over=0,collision=0,buttons=0;
 const widths=w>1100?[107,198,102]:[82,139,82];
 for(let i=0;i<52;i++)for(let j=0;j<44;j++){
   poses++;
   const {bodies:p,moon}=layout(w,h,i*TAU/52,j*TAU/44);
   const labels=captions(w,h,p,widths,moon);
   if(Math.min(moon.x,w-moon.x,moon.y,h-moon.y)<=moon.r)throw Error('Moon clipped');
   for(const b of p)if(Math.hypot(moon.x-b.x,moon.y-b.y)<moon.r+b.r)throw Error('Moon overlap');
   for(let k=0;k<3;k++){
     const {x,y,r}=p[k];
     const radius=r*(k===2?2.28:1);
     edge=Math.min(edge,Math.min(x,y,w-x,h-y)-radius);
     for(const other of p.slice(0,k))gap=Math.min(gap,Math.hypot(x-other.x,y-other.y)-radius-other.r);
     if((y>h-50&&Math.abs(x-(h<500?w*.07:w/2))<50)||(y<54&&x>w-102))buttons++;
     const l=labels[k];
     for(let n=0;n<k;n++)if(Math.abs(l.y-labels[n].y)<25&&Math.abs(l.x-labels[n].x)<(l.w+labels[n].w)/2-10)over++;
     for(const body of p)if(Math.hypot(Math.max(0,Math.abs(body.x-l.x)-l.w/2+6),Math.max(0,Math.abs(body.y-l.y)-11))<body.r)collision++;
   }
 }
 if(edge<=0||gap<=0||over||collision||buttons){
   throw Error(JSON.stringify({w,h,edge,gap,over,collision,buttons}));
 }
}
return poses;
`
);
console.log('Orbit layout checks passed for ' + sample() + ' positions.');

import { el,field,button } from '../../shared/ui/index.mjs';
/** @typedef {import('../../../contracts/api.mjs').Output<'observatory.get'>} Series */
/** @param {Series} data @param {(day:string)=>void} openDay */
function chart(data,openDay){
 const wrap=el('div','','chart'),values=data.points.flatMap(p=>p.value===null?[]:[p.value]);
 if(!values.length){wrap.append(el('p','No recorded values in this range.'));return wrap;}
 const low=Math.min(...values),high=Math.max(...values),span=high-low||1;
 const ns='http://www.w3.org/2000/svg';const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 600 200');svg.setAttribute('role','img');svg.setAttribute('aria-label','Observed values by date; gaps are missing observations.');
 /** @type {string[]} */let path=[];/** @type {string[][]} */const segments=[];
 data.points.forEach((point,i)=>{
  if(point.value===null){if(path.length)segments.push(path);path=[];return;}
  const x=16+i*568/Math.max(1,data.points.length-1),y=178-(point.value-low)/span*150;
  path.push((path.length?'L':'M')+x+' '+y);
  const dot=document.createElementNS(ns,'circle');dot.setAttribute('cx',String(x));dot.setAttribute('cy',String(y));dot.setAttribute('r','3.5');dot.setAttribute('fill','currentColor');const title=document.createElementNS(ns,'title');title.textContent=point.date+': '+point.value+' '+data.unit;dot.append(title);svg.append(dot);
 });if(path.length)segments.push(path);
 for(const segment of segments){const line=document.createElementNS(ns,'path');line.setAttribute('d',segment.join(' '));line.setAttribute('stroke','currentColor');line.setAttribute('stroke-width','2');line.setAttribute('fill','none');svg.prepend(line);}
 wrap.append(svg,el('p',data.points[0].date+' — '+data.points.at(-1)?.date,'sub'));
 const stats=el('div','','signal-strip');
 for(const [label,value] of [['Coverage',data.observedDays+' / '+data.points.length],['Observed mean',data.mean===null?'—':data.mean.toLocaleString(undefined,{maximumFractionDigits:2})+' '+data.unit],['Range',data.minimum===null?'—':data.minimum+' – '+data.maximum]]){const item=el('div');item.append(el('strong',value),el('small',label));stats.append(item);}
 wrap.append(stats);
 const map=el('div','','evidence-map');map.setAttribute('aria-label','Recorded date coverage');for(const point of data.points){const day=button(point.date.slice(-2),()=>openDay(point.date),'evidence-day');day.dataset.observed=String(point.value!==null);day.title=point.date+' · '+(point.value===null?'Not recorded':String(point.value)+' '+data.unit);day.setAttribute('aria-label',day.title);map.append(day);}wrap.append(el('h2','Evidence calendar'),el('p','Filled dates contain recorded values. Select a date to inspect its records.','sub'),map);
 const week=data.points.slice(-7),previous=data.points.slice(-14,-7);
 const recorded=week.flatMap(p=>p.value===null?[]:[p.value]),prior=previous.flatMap(p=>p.value===null?[]:[p.value]);
 const review=el('section','','panel');review.append(el('span','WEEKLY REVIEW · SELECTED ACTIVITY','eyebrow'),el('h2','Evidence from your last seven days'),el('p',recorded.length+' of '+week.length+' days recorded. Missing dates are not treated as zero.','sub'));
 if(recorded.length>=4&&previous.length===7&&prior.length>=4){
  const currentMean=recorded.reduce((a,b)=>a+b,0)/recorded.length,priorMean=prior.reduce((a,b)=>a+b,0)/prior.length,delta=currentMean-priorMean;
  review.append(el('p','Observed daily mean: '+currentMean.toLocaleString(undefined,{maximumFractionDigits:2})+' '+data.unit+' vs '+priorMean.toLocaleString(undefined,{maximumFractionDigits:2})+' '+data.unit+' in the preceding week ('+prior.length+'/7 days).'));
  review.append(el('p','Difference: '+(delta>0?'+':'')+delta.toLocaleString(undefined,{maximumFractionDigits:2})+' '+data.unit+'. This is descriptive evidence, not a judgment or a causal explanation.','sub'));
 }else review.append(el('p',previous.length!==7?'Select a 30- or 90-day window to compare the previous week.':'Not enough observed days in both weeks for a useful comparison.','sub'));
 wrap.append(review);
 const detail=el('details'),summary=el('summary','View daily evidence');detail.append(summary);
 for(const point of data.points)detail.append(el('p',point.date+' · '+(point.value===null?'Not recorded':point.value+' '+data.unit)+' · '+point.count+' records','record'));wrap.append(detail);return wrap;
}
/** @param {import('../../../contracts/api.mjs').Snapshot} snapshot @param {import('../../shared/api/index.mjs').Client} client @param {boolean} enabled @param {(day:string)=>void} openDay */
export function rhythmPage(snapshot,client,enabled,openDay){
 const page=el('section','','panel');page.append(el('span','PERSONAL OBSERVATORY','eyebrow'),el('h1','See the pattern, not a score.'),el('p','Only comparable observed values are summarized. Missing days stay missing.','sub'));
 const activities=snapshot.activities.filter(a=>a.type==='NUMBER'),metric=el('select'),range=el('select'),result=el('div');
 if(!activities.length){page.append(el('p','Enable a numeric activity to explore its history.'));return page;}
 for(const activity of activities){const option=el('option',activity.name);option.value=activity.id;metric.append(option);}
 for(const days of [7,30,90]){const option=el('option',days+' days');option.value=String(days);range.append(option);}range.value='30';
 const controls=el('div','','controls');controls.append(field('Activity',metric),field('Window',range));page.append(controls,result);let generation=0;
 async function load(){const current=++generation;result.replaceChildren(el('p','Reading evidence…','sub'));try{const data=await client.call('observatory.get',{activityId:metric.value,end:snapshot.day>snapshot.today?snapshot.today:snapshot.day,days:Number(range.value)});if(current===generation)result.replaceChildren(chart(data,openDay));}catch(_){if(current===generation)result.replaceChildren(el('p','Evidence unavailable. Try again or check the configured activity.','sub'));}}
 metric.addEventListener('change',load);range.addEventListener('change',load);if(enabled)void load();else result.append(el('p','Refresh the selected snapshot to explore history.','sub'));return page;
}


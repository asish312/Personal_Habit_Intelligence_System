import { dayBrief } from '../../widgets/day-brief/index.mjs';
import { el,button } from '../../shared/ui/index.mjs';
/** @param {import('../../../contracts/api.mjs').Snapshot} snapshot @param {(id:string)=>void} capture @param {()=>void} desk @param {import('../../shared/preferences/index.mjs').Preferences['priority']} priority */
export function todayPage(snapshot,capture,desk,priority){
 const page=el('div','','page');page.append(dayBrief(snapshot,desk,capture,priority));
 const section=el('section','','panel');section.append(el('span','YOUR RHYTHM','eyebrow'),el('h2','Daily observations'));
 const grid=el('div','','metrics');
 for(const a of snapshot.activities.filter(a=>a.quick)){
  const item=button(a.name,()=>capture(a.id),'metric');item.append(el('strong',a.value===null||a.value===''?'Not recorded':String(a.value)+(a.unit&&typeof a.value==='number'?' '+a.unit:'')));item.append(el('small',a.count?a.count+' accepted observation'+(a.count===1?'':'s'):'No evidence yet'));
  item.disabled=!snapshot.writesEnabled||snapshot.day>snapshot.today;grid.append(item);
 }
 if(!grid.childElementCount)grid.append(el('p','No configured quick activities.'));
 section.append(grid);page.append(section);
 const history=el('section','','panel');history.append(el('h2','Recent observations'),el('p','Recorded values only. Daily totals are not a time-of-day timeline.','sub'));
 for(const event of snapshot.events){const name=snapshot.activities.find(a=>a.id===event.activity)?.name||event.activity;history.append(el('p',name+' · '+String(event.value)+' · '+event.source,'record'));}
 if(!snapshot.events.length)history.append(el('p','No accepted observations on this date.'));
 page.append(history);return page;
}


import { dayBrief } from '../../widgets/day-brief/index.mjs';
import { el,button } from '../../shared/ui/index.mjs';
/** @param {import('../../../contracts/api.mjs').Snapshot} snapshot @param {(id:string)=>void} capture */
export function todayPage(snapshot,capture){
  const page=el('div','','page');page.append(dayBrief(snapshot));
  const section=el('section','','panel');section.append(el('h2','Daily rhythm'));
  const grid=el('div','','metrics');
  for(const a of snapshot.activities.filter(a=>a.quick)){
    const item=button(a.name,()=>capture(a.id),'metric');
    item.append(el('strong',a.value===null||a.value===''?'Not recorded':String(a.value)+(a.unit&&typeof a.value==='number'?' '+a.unit:'')));
    item.disabled=!snapshot.writesEnabled||snapshot.day>snapshot.today;grid.append(item);
  }
  if(!grid.childElementCount)grid.append(el('p','No configured quick activities.'));
  section.append(grid);page.append(section);
  const history=el('section','','panel');history.append(el('h2','Recent observations'));
  for(const event of snapshot.events)history.append(el('p',event.activity+' · '+String(event.value)+' · '+event.source,'record'));
  if(!snapshot.events.length)history.append(el('p','No accepted observations on this date.'));
  page.append(history);return page;
}


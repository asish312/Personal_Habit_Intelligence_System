import { dayBrief } from '../../widgets/day-brief/index.mjs';
import { el,button } from '../../shared/ui/index.mjs';
/** @param {import('../../../contracts/api.mjs').Snapshot} snapshot @param {(id:string)=>void} capture @param {()=>void} desk @param {import('../../shared/preferences/index.mjs').Preferences['priority']} priority @param {(id:string)=>void} correct */
export function todayPage(snapshot,capture,desk,priority,correct){
 const page=el('div','','page');page.append(dayBrief(snapshot,desk,capture,priority));
 const section=el('section','','panel');section.append(el('span','YOUR RHYTHM','eyebrow'),el('h2','Daily observations'));
 const grid=el('div','','metrics');
 for(const a of snapshot.activities.filter(a=>a.quick)){
  const item=button(a.name,()=>capture(a.id),'metric');item.append(el('strong',a.value===null||a.value===''?'Not recorded':String(a.value)+(a.unit&&typeof a.value==='number'?' '+a.unit:'')));item.append(el('small',a.count?a.count+' accepted observation'+(a.count===1?'':'s'):'No evidence yet'));
  item.disabled=!snapshot.writesEnabled||snapshot.day>snapshot.today;grid.append(item);
 }
 if(!grid.childElementCount)grid.append(el('p','No configured quick activities.'));
 section.append(grid);const all=button('Log another activity',()=>capture(''),'primary');all.disabled=!snapshot.writesEnabled||snapshot.day>snapshot.today;section.append(all);page.append(section);
 const history=el('section','','panel');history.append(el('h2','Recent observations'),el('p','Recorded values only. Daily totals are not a time-of-day timeline.','sub'));
 const filter=el('select'),list=el('div');filter.setAttribute('aria-label','Filter observations');
 const allEvents=el('option','All activities');allEvents.value='';filter.append(allEvents);
 for(const id of new Set(snapshot.events.map(e=>e.activity))){const option=el('option',snapshot.activities.find(a=>a.id===id)?.name||id);option.value=id;filter.append(option);}
 function renderEvents(){list.replaceChildren();const events=snapshot.events.filter(e=>!filter.value||e.activity===filter.value);
  for(const event of events){const name=snapshot.activities.find(a=>a.id===event.activity)?.name||event.activity,row=el('div','','record task'),details=el('div');details.append(el('strong',name),el('p',String(event.value)+(event.unit?' '+event.unit:''),'record-value'),el('small',event.source));const action=button('Correct',()=>correct(event.id));action.disabled=!snapshot.writesEnabled;row.append(details,action);list.append(row);}
  if(!events.length)list.append(el('p','No accepted observations on this date.','sub'));
 }
 filter.addEventListener('change',renderEvents);history.append(filter,list);renderEvents();
 if(snapshot.events.length===80)history.append(el('p','Showing the latest 80 accepted observations for this date.','sub'));
 page.append(history);return page;
}


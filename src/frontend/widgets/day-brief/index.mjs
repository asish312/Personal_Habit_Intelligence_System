import { evidence } from '../../entities/day/index.mjs';
import { el,button } from '../../shared/ui/index.mjs';
/** @param {import('../../../contracts/api.mjs').Snapshot} snapshot @param {()=>void} openDesk @param {(id:string)=>void} capture @param {import('../../shared/preferences/index.mjs').Preferences['priority']} priority */
export function dayBrief(snapshot,openDesk,capture,priority){
 const facts=evidence(snapshot),panel=el('section','','panel brief');
 panel.append(el('span','LIVING DAY · EVIDENCE, NOT A SCORE','eyebrow'),el('h1',snapshot.intention||'Make room for life.'));
 const signals=el('div','','signal-strip');
 for(const [number,label] of [[String(facts.observed),'Observed'],[String(facts.due),'Open commitments']]){const signal=el('div');signal.append(el('strong',number),el('small',label));signals.append(signal);}
 panel.append(signals,el('p',facts.observed+' of '+facts.configured+' configured observations recorded.','sub'));
 if(priority==='off'||snapshot.day!==snapshot.today||!snapshot.writesEnabled)return panel;
 const action=el('div','','next-action');action.append(el('span','NEXT USEFUL ACTION','eyebrow'));
 const unrecorded=snapshot.activities.find(a=>a.quick&&a.value===null&&(!a.days||a.days.split(',').map(x=>x.trim()).includes(String(new Date(snapshot.day+'T12:00:00Z').getUTCDay()||7))));
 if(priority==='rhythm'&&unrecorded){action.append(el('h2',unrecorded.name),el('p','Not recorded today. Only log what actually happened.','sub'),button('Log observation',()=>capture(unrecorded.id)));}
 else if(facts.next&&snapshot.tasksEnabled){action.append(el('h2',facts.next.title),button('Open Life Desk',openDesk));}
 else if(priority!=='commitments'&&unrecorded){action.append(el('h2',unrecorded.name),el('p','Not recorded today. Only log what actually happened.','sub'),button('Log observation',()=>capture(unrecorded.id)));}
 else action.append(el('h2','Make room for the ordinary'),el('p','Nothing needs another prompt right now.','sub'));
 panel.append(action);return panel;
}


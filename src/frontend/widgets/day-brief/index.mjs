import { evidence } from '../../entities/day/index.mjs';
import { el } from '../../shared/ui/index.mjs';
/** @param {import('../../../contracts/api.mjs').Snapshot} snapshot */
export function dayBrief(snapshot){
  const facts=evidence(snapshot),panel=el('section','','panel brief');
  panel.append(el('span','TODAY · EVIDENCE, NOT A SCORE','eyebrow'),el('h1',snapshot.intention||'Make room for life.'),el('p',facts.observed+' of '+facts.configured+' configured observations recorded.'));
  panel.append(el('h2',facts.next?facts.next.title:'Make room for the ordinary'),el('p',facts.due?facts.due+' open commitments':'No open commitments due on this date.'));
  return panel;
}


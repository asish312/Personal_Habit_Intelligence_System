import { el } from '../../shared/ui/index.mjs';
/** @param {import('../../../contracts/api.mjs').Snapshot} snapshot */
export function rhythmPage(snapshot){
  const page=el('section','','panel');page.append(el('h1','Personal Observatory'),el('p','Selected-day evidence · historical comparisons are not yet available.'));
  for(const a of snapshot.activities.filter(a=>a.type==='NUMBER'&&typeof a.value==='number')){
    const row=el('div','','record');row.append(el('strong',a.name),el('p',String(a.value)+' '+a.unit));
    if(a.target!==null&&a.target>0&&a.unit!=='KG'&&typeof a.value==='number'){const bar=el('progress');bar.max=a.target;bar.value=Math.min(a.target,Math.max(0,a.value));bar.setAttribute('aria-label',a.name+' configured target');row.append(bar,el('small','Target: '+a.target+' '+a.unit));}
    page.append(row);
  }
  return page;
}


import { el,button } from '../../shared/ui/index.mjs';
/** @param {import('../../../contracts/api.mjs').Snapshot} snapshot @param {(id:string)=>void} capture */
export function journalPage(snapshot,capture){
  const page=el('section','','panel');page.append(el('h1','Journal'));
  for(const a of snapshot.activities.filter(a=>a.type==='TEXT')){
    page.append(el('h2',a.name),el('p',a.value===null||a.value===''?'Nothing recorded yet.':String(a.value),'reflection'));
    const action=button('Write reflection',()=>capture(a.id));action.disabled=!snapshot.writesEnabled||snapshot.day>snapshot.today;page.append(action);
  }
  return page;
}


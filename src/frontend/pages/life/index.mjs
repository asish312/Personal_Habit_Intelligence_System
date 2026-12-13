import { el,button } from '../../shared/ui/index.mjs';
/** @param {import('../../../contracts/api.mjs').Snapshot} snapshot @param {()=>void} add @param {(id:string,status:'OPEN'|'COMPLETED',revision:string)=>void} toggle */
export function lifePage(snapshot,add,toggle){
  const page=el('section','','panel');page.append(el('h1','Life Desk'));
  const create=button('New commitment',add,'primary');create.disabled=!snapshot.writesEnabled||!snapshot.tasksEnabled;page.append(create);
  for(const t of snapshot.tasks){
    const row=el('div','','record task');row.append(el('span',t.title+' · '+(t.date||'Backlog')));
    const next=t.status==='OPEN'?'COMPLETED':'OPEN';
    if(t.status==='OPEN'||t.status==='COMPLETED'){const action=button(next==='OPEN'?'Reopen':'Complete',()=>toggle(t.id,next,t.revision));action.disabled=!snapshot.writesEnabled||!snapshot.tasksEnabled;row.append(action);}else row.append(el('small',t.status));
    page.append(row);
  }
  if(!snapshot.tasks.length)page.append(el('p','No commitments in this scope.'));
  return page;
}


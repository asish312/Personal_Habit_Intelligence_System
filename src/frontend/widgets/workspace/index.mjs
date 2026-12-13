import { el,button,field } from '../../shared/ui/index.mjs';
/** @param {import('../../../contracts/api.mjs').Snapshot} snapshot @param {Array<{id:string,label:string}>} routes @param {(id:string)=>void} navigate @param {(id:string)=>void} capture @param {()=>void} ask */
export function workspace(snapshot,routes,navigate,capture,ask){
 const root=el('div'),search=el('input'),results=el('div','','results');search.type='search';search.placeholder='Activities, commitments, pages';search.autocomplete='off';
 const update=()=>{const term=search.value.trim().toLowerCase(),matches=(/** @type {string} */v)=>v.toLowerCase().includes(term);results.replaceChildren();
  const items=[...routes.filter(r=>matches(r.label)).map(r=>({label:r.label,kind:'Page',action:()=>navigate(r.id)})),...snapshot.activities.filter(a=>matches(a.name+' '+a.aliases)).map(a=>({label:a.name,kind:'Activity',action:()=>capture(a.id)})),...snapshot.tasks.filter(t=>t.status==='OPEN'&&matches(t.title)).map(t=>({label:t.title,kind:'Commitment',action:()=>navigate('life')}))].slice(0,18);
  for(const item of items){const b=button(item.label,item.action,'result');b.append(el('small',item.kind));results.append(b);}if(!items.length)results.append(el('p','No local results.','sub'));
 };
 search.addEventListener('input',update);search.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();results.querySelector('button')?.focus();}else if(e.key==='Enter'){e.preventDefault();results.querySelector('button')?.click();}});
 results.addEventListener('keydown',e=>{if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;const buttons=Array.from(results.querySelectorAll('button')),index=buttons.findIndex(b=>b===document.activeElement);if(index<0)return;e.preventDefault();if(e.key==='ArrowUp'&&index===0)search.focus();else buttons[Math.max(0,Math.min(buttons.length-1,index+(e.key==='ArrowDown'?1:-1)))]?.focus();});
 root.append(button('Ask YUTORI',ask,'primary'),field('Find locally',search),results);update();return root;
}


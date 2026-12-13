import { el,button,field } from '../../shared/ui/index.mjs';
/** @param {import('../../../contracts/api.mjs').Snapshot} snapshot @param {import('../../shared/preferences/index.mjs').Preferences} prefs @param {(patch:Partial<import('../../shared/preferences/index.mjs').Preferences>)=>void} change @param {()=>void} reconcile @param {()=>void} gemini */
export function settingsPage(snapshot,prefs,change,reconcile,gemini){
 const page=el('section','','panel');page.append(el('h1','App Settings'),el('h2','Companion & life priorities'),el('p','Device preferences never enable server-side AI or writes.','sub'));
 const motion=button('Motion: '+(prefs.motion?'On':'Off'),()=>change({motion:!prefs.motion}));motion.setAttribute('aria-pressed',String(prefs.motion));
 const companion=button('Floating companion: '+(prefs.companion?'Shown when available':'Hidden'),()=>change({companion:!prefs.companion}));companion.setAttribute('aria-pressed',String(prefs.companion));
 const theme=button('Theme: '+prefs.theme,()=>change({theme:prefs.theme==='obsidian'?'moonstone':'obsidian'})),priority=el('select');
 for(const [key,label] of [['balanced','Balanced'],['commitments','Commitments only'],['rhythm','Rhythm first'],['off','No prompt']]){const option=el('option',label);option.value=key;priority.append(option);}priority.value=prefs.priority;
 priority.addEventListener('change',()=>{if(priority.value==='balanced'||priority.value==='commitments'||priority.value==='rhythm'||priority.value==='off')change({priority:priority.value});});
 page.append(motion,companion,theme,field('Next-action preference',priority),el('h2','Data & intelligence'),el('p','Mode: '+snapshot.mode+' · writes '+(snapshot.writesEnabled?'enabled':'disabled')+' · AI '+(snapshot.ai?'enabled':'disabled')));
 const review=button('Gemini draft inbox',gemini,'primary');page.append(review,el('p','Review observations prepared in the separate Gemini staging workbook. Nothing is accepted automatically.','sub'));
 if(snapshot.mode==='live'){const inbox=button('Process READY manual inbox',reconcile);inbox.disabled=!snapshot.writesEnabled;page.append(inbox);}
 return page;
}


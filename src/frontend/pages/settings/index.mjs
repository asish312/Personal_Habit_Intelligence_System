import { el,button } from '../../shared/ui/index.mjs';
/** @param {import('../../../contracts/api.mjs').Snapshot} snapshot @param {import('../../shared/preferences/index.mjs').Preferences} prefs @param {(patch:Partial<import('../../shared/preferences/index.mjs').Preferences>)=>void} change @param {()=>void} reconcile */
export function settingsPage(snapshot,prefs,change,reconcile){
  const page=el('section','','panel');page.append(el('h1','App Settings'),el('h2','Companion & life priorities'),el('p','Device preferences never enable server-side AI or writes.'));
  const motion=button('Motion: '+(prefs.motion?'On':'Off'),()=>change({motion:!prefs.motion}));
  const companion=button('Floating companion: '+(prefs.companion?'Shown when available':'Hidden'),()=>change({companion:!prefs.companion}));
  const theme=button('Theme: '+prefs.theme,()=>change({theme:prefs.theme==='obsidian'?'moonstone':'obsidian'}));
  page.append(motion,companion,theme,el('h2','Data & intelligence'),el('p','Mode: '+snapshot.mode+' · writes '+(snapshot.writesEnabled?'enabled':'disabled')+' · AI '+(snapshot.ai?'enabled':'disabled')));
  if(snapshot.mode==='live'){const inbox=button('Process READY inbox',reconcile);inbox.disabled=!snapshot.writesEnabled;page.append(inbox);}
  return page;
}


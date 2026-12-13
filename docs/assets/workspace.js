/* Calm workspace: local search, explicit Ask, quick capture and local preferences. */
const workspaceKey='yutori-workspace-v1';
let workspacePref=YutoriRules.workspacePrefs(null);
try{workspacePref=YutoriRules.workspacePrefs(JSON.parse(localStorage.getItem(workspaceKey)||'null'));}catch(_){}
function saveWorkspacePrefs(p){workspacePref=YutoriRules.workspacePrefs({...workspacePref,...p});try{localStorage.setItem(workspaceKey,JSON.stringify(workspacePref));}catch(_){}syncFloating();}
function syncFloating(){
 const available=!!state&&state.writesEnabled!==false;
 const add=available&&(state.tasksEnabled!==false||(state.day<=state.today&&state.activities.length>0));
 const companion=YutoriRules.canFloat(workspacePref,state);
 $('quickAdd').hidden=!add;$('floatingCompanion').hidden=!companion;$('floatingActions').hidden=!add&&!companion;
 document.documentElement.classList.toggle('assistant-motion-off',!workspacePref.assistantMotion);
}
function workspaceBrief(){
 const n=YutoriRules.workspaceNext(state,workspacePref.priority);if(!n)return '';
 const action=n.kind==='activity'?'<button data-activity="'+esc(n.id)+'">Log observation</button>':n.kind==='task'?'<button data-route="desk">Open Life Desk</button>':'';
 return '<section class="glass panel workspace-brief"><div class="eyebrow">Next useful action</div><h2>'+esc(n.title)+'</h2><p class="sub">'+esc(n.detail)+'</p>'+action+'</section>';
}
function workspaceFind(q=''){
 const term=q.trim().toLowerCase(),matches=s=>!term||s.toLowerCase().includes(term);
 const items=[
 ...routes.filter(([,name])=>matches(name)).map(([id,name])=>({title:name,type:'Page',attr:'data-workspace-route',id})),
 ...state.activities.filter(a=>matches(a.name+' '+(a.aliases||'')+' '+a.id)).map(a=>({title:a.name,type:'Activity',attr:'data-workspace-activity',id:a.id})),
 ...state.tasks.filter(t=>t.status==='OPEN'&&matches(t.title)).map(t=>({title:t.title,type:'Open commitment',attr:'data-workspace-route',id:'desk'}))
 ].slice(0,15);
 $('workspaceResults').innerHTML=items.map(x=>'<button type="button" class="workspace-result" '+x.attr+'="'+esc(x.id)+'"><span>'+esc(x.title)+'</span><small>'+esc(x.type)+'</small></button>').join('')||'<p class="sub">No local matches. Try another phrase or explicitly switch to Ask YUTORI.</p>';
 $('workspaceCount').textContent=items.length+' local matches';
}
function openWorkspace(mode='find'){
 if(!state||busy)return;
 const allowed=state.ai&&state.writesEnabled!==false;
 openDialog('Find / Ask YUTORI','<div class="workspace-tabs"><button type="button" id="workspaceFindTab" aria-pressed="'+(mode==='find')+'">Find</button><button type="button" id="workspaceAskTab" aria-pressed="'+(mode==='ask')+'">'+icon('spark')+' Ask YUTORI</button></div>'+(mode==='ask'?(allowed?'<form id="aiForm"><label for="aiText">Capture something in your own words</label><textarea id="aiText" maxlength="2000" rows="3" required placeholder="I read for 20 minutes"></textarea><p class="sub">'+(isLive?'Explicit text and approved activity definitions go to Gemini; no history is sent.':'Local rules only; no external AI.')+'</p><button class="primary wide" type="submit">'+icon('spark')+' Prepare updates</button></form>':'<p class="sub">Intelligence capture is off or writes are disabled. Find and manual capture still work where enabled.</p><button data-workspace-route="settings">Open App Settings</button>'):'<label for="workspaceQuery">Find an activity, commitment or page</label><input type="search" id="workspaceQuery" autocomplete="off" placeholder="Search locally…" aria-controls="workspaceResults"><p id="workspaceCount" class="sr-only" role="status"></p><div id="workspaceResults" class="workspace-results" aria-label="Search results"></div>'),'workspace');
 if(mode==='find')workspaceFind();
 const target=matchMedia('(max-width:700px)').matches?$(mode==='find'?'workspaceFindTab':'workspaceAskTab'):$(mode==='find'?'workspaceQuery':'aiText')||$('workspaceAskTab');target?.focus({preventScroll:true});
}
function openQuickAdd(){
 if(!state||busy||state.writesEnabled===false)return;
 const options=[];
 if(state.day<=state.today&&state.activities.some(a=>a.type!=='TEXT'))options.push('<button class="workspace-result" data-quick-kind="activity">'+icon('plus')+' <span>Log activity</span><small>Observation</small></button>');
 if(state.tasksEnabled!==false)options.push('<button class="workspace-result" data-quick-kind="task">'+icon('desk')+' <span>New commitment</span><small>Life Desk</small></button>');
 if(state.day<=state.today&&state.activities.some(a=>a.type==='TEXT'))options.push('<button class="workspace-result" data-quick-kind="reflection">'+icon('journal')+' <span>Write reflection</span><small>Journal</small></button>');
 if(state.ai)options.push('<button class="workspace-result" data-quick-kind="ask">'+icon('spark')+' <span>Ask YUTORI</span><small>Natural capture</small></button>');
 openDialog('Quick Add','<p class="sub">Capture once. Get back to life.</p><div class="workspace-results">'+options.join('')+'</div>','quickadd');
}
function workspaceSettings(){
 const choices=[['balanced','Balanced · commitments first'],['commitments','Commitments only'],['rhythm','Rhythm first'],['off','No daily prompt']];
 return '<section class="glass panel" id="companionSettings"><div class="eyebrow">Your space, your rules</div><h2>Companion &amp; life priorities</h2><p class="sub">These preferences stay on this device. They do not enable AI, change activity targets or modify your workbook.</p><label class="living-toggle"><span>Floating companion shortcut</span><input type="checkbox" id="workspaceFloating" '+(workspacePref.floating?'checked':'')+'></label><p class="sub">'+(state.ai&&state.writesEnabled!==false?'Optional Ask shortcut. Find / Ask remains available when hidden.':'Shortcut stays hidden until capture and writes are enabled.')+'</p><label class="living-toggle"><span>Assistant processing motion</span><input type="checkbox" id="workspaceMotion" '+(workspacePref.assistantMotion?'checked':'')+'></label><label for="workspacePriority">Next-action preference</label><select id="workspacePriority">'+choices.map(([id,label])=>'<option value="'+id+'" '+(workspacePref.priority===id?'selected':'')+'>'+label+'</option>').join('')+'</select><p class="sub">The prompt uses recorded evidence, never a life score. Actual priorities and activities remain configured in your workbook.</p></section>';
}
document.addEventListener('input',e=>{if(e.target.id==='workspaceQuery')workspaceFind(e.target.value);});
document.addEventListener('change',e=>{const id=e.target.id;if(id==='workspaceFloating')saveWorkspacePrefs({floating:e.target.checked});else if(id==='workspaceMotion')saveWorkspacePrefs({assistantMotion:e.target.checked});else if(id==='workspacePriority')saveWorkspacePrefs({priority:e.target.value});});
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!e.repeat&&state&&!busy){if($('dialog').open&&$('dialog').dataset.kind!=='workspace')return;e.preventDefault();if($('dialog').open)$('dialog').close();else openWorkspace();return;}
 if(!$('dialog').open||$('dialog').dataset.kind!=='workspace'||busy)return;
 const q=$('workspaceQuery'),items=Array.from(document.querySelectorAll('#workspaceResults button'));if(!q||!items.length)return;
 const at=items.indexOf(document.activeElement);
 if(document.activeElement===q){if(e.key==='ArrowDown'){e.preventDefault();items[0].focus();}else if(e.key==='ArrowUp'){e.preventDefault();items.at(-1).focus();}else if(e.key==='Enter'){e.preventDefault();items[0].click();}}
 else if(at>=0){let next=null;if(e.key==='ArrowDown')next=items[Math.min(at+1,items.length-1)];else if(e.key==='ArrowUp')next=at?items[at-1]:q;else if(e.key==='Home')next=items[0];else if(e.key==='End')next=items.at(-1);if(next){e.preventDefault();next.focus();}}
});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||busy)return;if(b.id==='workspaceLauncher'||b.id==='workspaceFindTab')openWorkspace();else if(b.id==='workspaceAskTab'||b.id==='floatingCompanion'||b.dataset.askYutori!==undefined)openWorkspace('ask');else if(b.id==='quickAdd')openQuickAdd();else if(b.dataset.quickKind==='activity')capture(state.activities.find(a=>a.type!=='TEXT')?.id);else if(b.dataset.quickKind==='task')taskDialog();else if(b.dataset.quickKind==='reflection')capture(state.activities.find(a=>a.type==='TEXT')?.id);else if(b.dataset.quickKind==='ask')openWorkspace('ask');else if(b.dataset.workspaceRoute){$('dialog').close();page=b.dataset.workspaceRoute;render();window.scrollTo(0,0);}else if(b.dataset.workspaceActivity){if(state.writesEnabled===false||state.day>state.today){status('Choose an editable date and enable writes.',true,'dialogStatus');return;}capture(b.dataset.workspaceActivity);}});
function syncViewport(){const v=window.visualViewport,root=document.documentElement;if(v){root.style.setProperty('--visual-height',v.height+'px');root.style.setProperty('--keyboard-inset',Math.max(0,window.innerHeight-v.height-v.offsetTop)+'px');}}
window.visualViewport?.addEventListener('resize',syncViewport);window.visualViewport?.addEventListener('scroll',syncViewport);window.addEventListener('resize',syncViewport);syncViewport();
const renderBeforeWorkspace=render;
render=function(){renderBeforeWorkspace();if(!state)return;syncFloating();if(page==='today')document.querySelector('.hero')?.insertAdjacentHTML('afterend',workspaceBrief());else if(page==='settings')document.querySelector('.page>div:first-child')?.insertAdjacentHTML('afterend',workspaceSettings());};

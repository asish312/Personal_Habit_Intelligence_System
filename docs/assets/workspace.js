/* Local Find, explicit Ask, and a single evidence-led prompt. */
function workspaceBrief(){
 const n=YutoriRules.nextAction(state);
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
 $('workspaceResults').innerHTML=items.map(x=>'<button class="workspace-result" '+x.attr+'="'+esc(x.id)+'"><span>'+esc(x.title)+'</span><small>'+esc(x.type)+'</small></button>').join('')||'<p class="sub">No local matches. Try another phrase or explicitly switch to Ask YUTORI.</p>';
}
function openWorkspace(mode='find'){
 if(!state||busy)return;
 const allowed=state.ai&&state.writesEnabled!==false;
 openDialog('YUTORI workspace','<div class="workspace-tabs"><button id="workspaceFindTab" aria-pressed="'+(mode==='find')+'">Find</button><button id="workspaceAskTab" aria-pressed="'+(mode==='ask')+'">Ask YUTORI</button></div>'+(mode==='ask'?(allowed?'<form id="aiForm"><label for="aiText">Capture something in your own words</label><textarea id="aiText" maxlength="2000" rows="3" required placeholder="I read for 20 minutes"></textarea><p class="sub">'+(isLive?'Explicit text and approved activity definitions go to Gemini; no history is sent.':'Local rules only; no external AI.')+'</p><button class="primary wide" type="submit">Prepare updates</button></form>':'<p class="sub">Intelligence capture is off or writes are disabled. Find and manual capture still work where enabled.</p><button data-workspace-route="settings">Open settings</button>'):'<label for="workspaceQuery">Find an activity, commitment or page</label><input id="workspaceQuery" autocomplete="off" placeholder="Search locally…"><div id="workspaceResults" class="workspace-results"></div>'));
 if(mode==='find'){workspaceFind();$('workspaceQuery').focus();}else $('aiText')?.focus();
}
document.addEventListener('input',e=>{if(e.target.id==='workspaceQuery')workspaceFind(e.target.value);});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!e.repeat&&state&&!busy&&!$('dialog').open){e.preventDefault();openWorkspace();}});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||busy)return;if(b.id==='workspaceLauncher'||b.id==='workspaceFindTab')openWorkspace();else if(b.id==='workspaceAskTab'||b.dataset.askYutori!==undefined)openWorkspace('ask');else if(b.dataset.workspaceRoute){$('dialog').close();page=b.dataset.workspaceRoute;render();window.scrollTo(0,0);}else if(b.dataset.workspaceActivity){if(state.writesEnabled===false||state.day>state.today){status('Choose an editable date and enable writes.',true,'dialogStatus');return;}capture(b.dataset.workspaceActivity);}});
const renderBeforeWorkspace=render;
render=function(){renderBeforeWorkspace();if(state&&page==='today'){const hero=document.querySelector('.hero');if(hero)hero.insertAdjacentHTML('afterend',workspaceBrief());}};

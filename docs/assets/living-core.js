/* Pure rules; no browser, provider or workbook dependency. */
(function(root){
const dim=[
 {id:'vitality',name:'Vitality',desc:'Health & recovery',color:'#60f0bb',ids:['SLEEP_LOG','WATER_INTAKE','STEPS_DAILY','WEIGHT_CHECK']},
 {id:'purpose',name:'Purpose',desc:'Work & growth',color:'#69bfff',ids:['DEEP_WORK']},
 {id:'presence',name:'Presence',desc:'Focus & mindfulness',color:'#bd8bff',ids:['MEDITATION','MORNING_RESET','DIGITAL_DETOX']},
 {id:'connection',name:'Connection',desc:'Relationships',color:'#ff88b2',ids:['FAMILY_TIME']},
 {id:'harmony',name:'Harmony',desc:'Daily responsibilities',color:'#ffbc68',ids:['NEWSPAPER_DELIVERY']},
 {id:'joy',name:'Joy',desc:'Rest & interests',color:'#d6f38b',ids:['READING']}
];
const has=v=>v!==null&&v!==undefined&&v!=='';
function balance(activities){return dim.map(d=>{const entries=activities.filter(a=>a.dimension===d.id||(!a.dimension&&d.ids.includes(a.id)));const seen=entries.filter(a=>has(a.value));const comparable=seen.filter(a=>a.type==='NUMBER'&&Number(a.target)>0&&a.unit!=='KG');const ratios=comparable.map(a=>Math.min(1,Math.max(0,Number(a.value)/Number(a.target))));return {...d,total:entries.length,observed:seen.length,coverage:entries.length?seen.length/entries.length:null,progress:ratios.length?ratios.reduce((s,x)=>s+x,0)/ratios.length:null};});}
function scene(activities,hour,theme,adaptive){const known=activities.filter(a=>has(a.value)).length;const coverage=activities.length?known/activities.length:0;const palette={moonstone:['#e9c998','#bdadf5','#91e4c7'],jade:['#92e5c4','#6a9db3','#cde6aa'],amethyst:['#d4b4ff','#a08aef','#82d5e9'],dawn:['#f7ce95','#f29ba9','#a7d8d4']};const name=theme==='auto'?(hour>=5&&hour<10?'dawn':hour>=10&&hour<18?'jade':hour>=18&&hour<21?'amethyst':'moonstone'):theme;return {name,colors:palette[name]||palette.moonstone,coverage,light:adaptive?.35+.55*coverage:.62};}
function propose(text,activities,date,today,makeId,shiftDate){const list=String(text).trim().split(/\s*(?:;|\n|,\s*(?:and\s+)?|\band\s+(?=(?:log|add|read|studied|meditated|remind|create|record|i\b|received|missed|mark)))/i).filter(Boolean);const operations=[],unmatched=[];const lookup=id=>activities.find(a=>a.id===id&&a.ai!==false);
for(let part of list){const original=part;part=part.trim().replace(/^(?:please\s+)?(?:i\s+|log\s+|add\s+|record\s+|mark\s+)?/i,'');let day=date;if(/\byesterday\b/i.test(part))day=shiftDate(today,-1);else if(/\btoday\b/i.test(part))day=today;
let m=part.match(/^(?:remind me to|create (?:a )?task(?: to)?|task:)\s+(.+?)(?:\s+(today|tomorrow|yesterday))?$/i);
if(m){operations.push({action:'task',id:makeId(),title:m[1].trim(),date:m[2]?.toLowerCase()==='tomorrow'?shiftDate(today,1):m[2]?.toLowerCase()==='yesterday'?shiftDate(today,-1):day});continue;}
if(/\btomorrow\b/i.test(part)){unmatched.push(original);continue;}
let id='',value;
if(/\bnewspaper\b/i.test(part)&&/\b(received|delivered|missed|not received)\b/i.test(part)){id='NEWSPAPER_DELIVERY';value=/missed|not received/i.test(part)?'Missed':'Received';}
else if(/\bmorning reset\b/i.test(part)&&/\b(finished|completed|done)\b/i.test(part)){id='MORNING_RESET';value='COMPLETED';}
else {m=part.match(/(\d+(?:\.\d+)?)\s*(minutes?|mins?|hours?|hrs?|h|litres?|liters?|l|ml|steps?|kg)\b/i);if(m){let v=Number(m[1]),u=m[2].toLowerCase();if(/read/i.test(part)&&/^(m|h)/.test(u)&&u!=='ml'){id='READING';value=u[0]==='h'?v*60:v;}else if(/meditat/i.test(part)&&/^(m|h)/.test(u)&&u!=='ml'){id='MEDITATION';value=u[0]==='h'?v*60:v;}else if(/study|studied|focus|deep work|certification/i.test(part)&&/^(m|h)/.test(u)&&u!=='ml'){id='DEEP_WORK';value=u[0]==='h'?v*60:v;}else if(/sleep|slept/i.test(part)&&/^(m|h)/.test(u)&&u!=='ml'){id='SLEEP_LOG';value=u[0]==='h'?v:v/60;}else if(/water/i.test(part)&&/^(l|ml)/.test(u)){id='WATER_INTAKE';value=u==='ml'?v/1000:v;}else if(/steps?/i.test(part)&&/^steps?/.test(u)){id='STEPS_DAILY';value=v;}else if(/weight|weigh/i.test(part)&&u==='kg'){id='WEIGHT_CHECK';value=v;}}}
const a=lookup(id);if(!a||day>today||typeof value==='number'&&(!Number.isFinite(value)||value<(a.minimum??0)||value>(a.maximum??1e6))||a.type==='SELECT'&&!a.options.includes(value)){unmatched.push(original);continue;}operations.push({action:'log',id:makeId(),activity:id,value,date:day});}
return {operations,unmatched,message:unmatched.length?'Some phrases were not understood: '+unmatched.join(' • ')+'. Review the recognized updates only.':'Local rules recognized these updates. Review before saving.'};}
/** Evidence-only next step. Unrecorded is not missed. */
function nextAction(state){
 if(state.day!==state.today)return {kind:'otherday',title:'Explore this date',detail:'Review observations or commitments without a daily prompt.'};
 if(state.writesEnabled===false)return {kind:'readonly',title:'Your space is read-only',detail:'Enable writes only after the private workbook preflight.'};
 const due=state.tasks.filter(t=>t.status==='OPEN'&&(!t.date||t.date<=state.day)).sort((a,b)=>String(a.priority||'P9').localeCompare(String(b.priority||'P9'))||String(a.date||'9999').localeCompare(String(b.date||'9999')));
 if(state.tasksEnabled!==false&&due.length)return {kind:'task',title:due[0].title,detail:due.length+' open commitment'+(due.length===1?'':'s')+' · choose what matters',id:due[0].id};
 const activity=state.activities.find(a=>a.quick&&!has(a.value)&&(!a.days||String(a.days).split(',').map(x=>x.trim()).includes(String(new Date(state.day+'T12:00:00Z').getUTCDay()||7))));
 if(activity)return {kind:'activity',title:activity.name,detail:'Not recorded on this date. Log only what actually happened.',id:activity.id};
 return {kind:'clear',title:'Make room for life',detail:'Nothing else needs a prompt right now. You can still record an observation.'};
}
function workspacePrefs(raw){
 const p=raw&&typeof raw==='object'?raw:{};
 return {floating:p.floating===true,assistantMotion:p.assistantMotion!==false,priority:['balanced','commitments','rhythm','off'].includes(p.priority)?p.priority:'balanced'};
}
function workspaceNext(state,priority='balanced'){
 if(priority==='off')return null;
 if(state.day!==state.today||state.writesEnabled===false)return nextAction(state);
 if(priority==='rhythm'){
   const n=nextAction({...state,tasks:[]});
   return n.kind==='activity'?n:nextAction(state);
 }
 if(priority==='commitments')return nextAction({...state,activities:[]});
 return nextAction(state);
}
function canFloat(p,state){return p.floating===true&&!!state?.ai&&state.writesEnabled!==false;}
const api={balance,scene,propose,nextAction,workspacePrefs,workspaceNext,canFloat};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.YutoriRules=api;
})(globalThis);

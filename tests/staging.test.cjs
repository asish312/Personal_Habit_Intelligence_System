// Synthetic Apps Script adapter checks. No Google services or personal workbook.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=['Core','Repository','Service','AI','Setup'].map(n=>fs.readFileSync(path.join(__dirname,'../apps-script',n+'.gs'),'utf8')).join('\n');
const H={Control_Center:"config_key config_value data_type category description updated_at updated_by",Activity_Config:"activity_id domain activity_name enabled schedule_start_minute schedule_end_minute applicable_days target_value target_unit grace_period_minutes rest_day_policy feature_flag max_runs_per_day config_version notes",Raw_Events:"event_id idempotency_key occurred_at local_date event_type domain activity_id metric_code value_number value_text unit source source_record_id captured_at quality_status schema_version payload_json",Commitments:"task_id local_date title domain priority estimated_minutes actual_minutes status carried_forward_from source created_at updated_at notes",Manual_Entry:"entry_id local_date occurred_at event_type domain activity_id metric_code value_number value_text unit source notes validation_status validation_message submission_status linked_event_id updated_at"};
const sheets={};
for(const [name,header] of Object.entries(H)){
 const data=[header.split(" ")];
 sheets[name]={data,getLastColumn(){return Math.max(...data.map(x=>x.length))},getLastRow(){return data.length},getRange(row,col,nr=1,nc=1){return {getValues(){return Array.from({length:nr},(_,i)=>Array.from({length:nc},(_,j)=>data[row+i-1]?.[col+j-1]??""))},setValue(v){return this.setValues([[v]])},setValues(v){for(let i=0;i<v.length;i++){data[row+i-1]??=[];for(let j=0;j<v[i].length;j++)data[row+i-1][col+j-1]=v[i][j]}return this},setNumberFormat(){return this}}}};
}
const config=sheets.Control_Center.data;
for(const [k,v] of Object.entries({SYSTEM_ENABLED:true,DRY_RUN_MODE:false,GEMINI_ENABLED:true,FEATURE_TASKS_FOCUS_ENABLED:true,TIME_ZONE:"Asia/Kolkata",SCHEMA_VERSION:"1.0.0",FEATURE_HEALTH_METRICS_ENABLED:true}))config.push([k,v]);
sheets.Activity_Config.data.push(["WEIGHT_CHECK","HEALTH","Weight",true,0,1440,"1,2,3,4,5,6,7",1,"KG",0,"NORMAL","FEATURE_HEALTH_METRICS_ENABLED",1,"v1"]);
const props={OWNER_EMAIL:"owner@example.test",WORKBOOK_ID:"synthetic",STAGING_ONLY:"TRUE"};let id=0,active="owner@example.test";const cache=new Map();
const api={CacheService:{getUserCache:()=>({get:k=>cache.get(k)??null})},PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]??null,setProperty:(k,v)=>{props[k]=v}})},Session:{getActiveUser:()=>({getEmail:()=>active}),getScriptTimeZone:()=>"Asia/Kolkata"},SpreadsheetApp:{openById:()=>({getSheetByName:n=>sheets[n],getSpreadsheetTimeZone:()=>"Asia/Kolkata"}),flush(){}},Utilities:{formatDate:()=>"2026-12-13",getUuid:()=>`test-uuid-${++id}`},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},console:{log(){}}};
const app=new Function(...Object.keys(api),src+"\nreturn {prepareStagingWorkbook,validateStagingWorkbook,saveActivity,saveTask,setTaskStatus,getState,reconcileInbox,proposeCapture,confirmOperations};")(...Object.values(api));
const set=(k,v)=>{config.find(r=>r[0]===k)[1]=v};
app.prepareStagingWorkbook();let report=app.validateStagingWorkbook();
assert.equal(report.ok,true);assert.equal(report.writesEnabled,false);assert.equal(report.aiEnabled,false);assert.equal(report.configuredActivities,5);
assert.throws(()=>app.saveActivity({id:"test-req-01",activity:"READING",value:20,date:"2026-12-13"}));
app.prepareStagingWorkbook();assert.equal(app.validateStagingWorkbook().configuredActivities,5);
set("SYSTEM_ENABLED",true);set("DRY_RUN_MODE",false);
const req={id:"test-req-01",activity:"READING",value:20,date:"2026-12-13"};
assert.equal(app.saveActivity(req).duplicate,false);assert.equal(app.saveActivity(req).duplicate,true);assert.throws(()=>app.saveActivity({...req,value:25}));
assert.equal(app.getState().activities.find(a=>a.id==="READING").value,20);
const task=app.saveTask({id:"test-task-01",title:"Synthetic task",date:"2026-12-13"});
app.setTaskStatus(task.id,"COMPLETED");assert.equal(app.getState().tasks.find(t=>t.id===task.id).status,"COMPLETED");
app.setTaskStatus(task.id,"OPEN");assert.equal(app.getState().tasks.find(t=>t.id===task.id).status,"OPEN");
assert.throws(()=>app.proposeCapture("test"));
assert.equal(app.getState().writesEnabled,true);
set("GEMINI_ENABLED",true);set("AI_CAPTURE_ENABLED",true);props.GEMINI_API_KEY="synthetic-not-a-real-key";
cache.set('proposal:task-proposal-1',JSON.stringify({id:'task-proposal-1',action:'task',title:'Batch commitment',date:'2026-12-13'}));
const receipt=app.confirmOperations(['task-proposal-1','missing-proposal']);assert.equal(receipt.results[0].ok,true);assert.equal(receipt.results[1].ok,false);
assert.equal(app.confirmOperations(['task-proposal-1']).results[0].receipt.duplicate,true);
assert.throws(()=>app.confirmOperations(['task-proposal-1','task-proposal-1']));
assert.throws(()=>app.confirmOperations([]));set("AI_CAPTURE_ENABLED",false);assert.throws(()=>app.confirmOperations(['task-proposal-1']));
active="other@example.test";assert.throws(()=>app.getState());
active="owner@example.test";props.STAGING_ONLY="FALSE";assert.throws(()=>app.getState());
console.log("Simulated staging and batch receipt assertions passed");

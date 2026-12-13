/** Separate draft workbook, never a second canonical ledger.
 * Gemini may prepare drafts; the owner must approve each actual observation.
 * No external writes, provider calls, scheduled commits or automatic permissions. */
function geminiInboxTable_(c) {
  const props=owner_(),id=props.getProperty('GEMINI_INBOX_WORKBOOK_ID');
  if(props.getProperty('GEMINI_INBOX_ENABLED')!=='TRUE'||!id)return null;
  if(id===props.getProperty('WORKBOOK_ID'))throw Error('Invalid Gemini inbox: use a separate workbook.');
  return table_(SpreadsheetApp.openById(id),'Gemini_Drafts',['draft_id','activity_id','local_date','value_number','value_text','notes','evidence','status']);
}
function geminiDraft_(c,row) {
  const id=String(row.draft_id||'');
  if(!/^[A-Za-z0-9_.:-]{8,100}$/.test(id))throw Error('Invalid draft ID.');
  const activity=c.activities.find(a=>a.id===row.activity_id&&a.ai);
  if(!activity)throw Error('Unknown or AI-disabled activity.');
  if(!row.local_date)throw Error('Invalid draft date.');
  const evidence=yText_(row.evidence,500);
  const req=yValidate_({activity:activity.id,date:date_(row.local_date,c.tz),value:activity.type==='NUMBER'?row.value_number:row.value_text,notes:String(row.notes||'')},c.activities,c.today);
  return {id,activity:activity.id,date:req.date,value:req.value,notes:req.notes,evidence,revision:JSON.stringify({id,request:req,evidence})};
}
function listGeminiDrafts_() {
  const c=context_(),table=geminiInboxTable_(c);
  if(!table)return {enabled:false,drafts:[],invalid:0,accepted:0};
  const rows=table.rows.filter(r=>r.status==='DRAFT'),counts=new Map(),drafts=[];
  for(const r of rows)counts.set(String(r.draft_id||''),(counts.get(String(r.draft_id||''))||0)+1);
  const receipts=new Set(eventTable_(c).rows.filter(r=>String(r.idempotency_key||'').startsWith('GEMINI:')).map(r=>String(r.idempotency_key)));
  let invalid=0,accepted=0;
  for(const row of rows){
    try{if(counts.get(String(row.draft_id||''))!==1)throw Error('Duplicate draft ID.');const draft=geminiDraft_(c,row);
      if(receipts.has('GEMINI:'+draft.id)){accepted++;continue;}if(drafts.length<50)drafts.push(draft);
    }catch(_){invalid++;}
  }
  return {enabled:true,drafts,invalid,accepted};
}
function approveGeminiDraft_(id,revision) {
  return mutation_('gemini.draft.approve',c=>{
    const table=geminiInboxTable_(c);if(!table)throw Error('AI capture disabled.');
    const rows=table.rows.filter(r=>String(r.draft_id)===id);
    if(rows.length!==1||rows[0].status!=='DRAFT')throw Error('Invalid or duplicate draft.');
    const draft=geminiDraft_(c,rows[0]);
    if(draft.revision!==revision)throw Error('Draft already used or changed. Refresh and review.');
    return insertEvent_(c,{activity:draft.activity,date:draft.date,value:draft.value,notes:draft.notes},'GEMINI_REVIEWED','GEMINI:'+draft.id);
  });
}

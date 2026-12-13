import { el,button } from '../../shared/ui/index.mjs';
/** @typedef {import('../../../contracts/api.mjs').Output<'inbox.gemini.list'>} DraftList */
/** @param {DraftList} data @param {boolean} writable @param {(draft:DraftList['drafts'][number])=>void} approve @param {()=>void} refresh */
export function geminiInbox(data,writable,approve,refresh){
 const root=el('div','','results');
 root.append(el('p','Gemini prepares drafts; you confirm actual observations. Review the value, date and source evidence.','sub'));
 if(!data.enabled){root.append(el('p','The external draft workbook is not configured. Set GEMINI_INBOX_WORKBOOK_ID and GEMINI_INBOX_ENABLED in Apps Script.'));return root;}
 root.append(el('p',data.drafts.length+' awaiting review · '+data.accepted+' already processed · '+data.invalid+' invalid or duplicate drafts','notice'),button('Refresh drafts',refresh));
 for(const draft of data.drafts){const row=el('section','','panel draft-card');row.append(el('span',draft.activity+' · '+draft.date,'eyebrow'),el('h2',String(draft.value)),el('p','Evidence: '+draft.evidence,'reflection'));if(draft.notes)row.append(el('p',draft.notes,'sub'));const action=button('Review & approve',()=>approve(draft),'primary');action.disabled=!writable;row.append(action);root.append(row);}
 if(!data.drafts.length)root.append(el('p','No eligible drafts to approve.','sub'));
 return root;
}

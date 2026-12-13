import { el,button } from '../ui/index.mjs';
export function createDialog(){
 const dialog=el('dialog');dialog.setAttribute('aria-labelledby','sheet-title');
 const header=el('header','','dialog-head'),title=el('h2');title.id='sheet-title';
 const body=el('div','','dialog-body'),status=el('p','','feedback');status.setAttribute('role','status');
 let busy=false;/** @type {HTMLElement|null} */let origin=null;
 const close=button('Close',()=>{if(!busy)dialog.close();});
 header.append(title,close);dialog.append(header,body,status);document.body.append(dialog);
 dialog.addEventListener('cancel',event=>{if(busy)event.preventDefault();});
 dialog.addEventListener('close',()=>{if(origin?.isConnected)origin.focus({preventScroll:true});origin=null;});
 return {
  dialog,body,status,
  /** @param {string} name @param {HTMLElement} content */
  open(name,content){if(busy)return;if(!dialog.open)origin=document.activeElement instanceof HTMLElement?document.activeElement:null;title.textContent=name;body.replaceChildren(content);status.textContent='';if(!dialog.open)dialog.showModal();close.focus({preventScroll:true});},
  close(){if(!busy&&dialog.open)dialog.close();},
  /** @param {boolean} value */
  busy(value){busy=value;close.disabled=value;dialog.setAttribute('aria-busy',String(value));},
  /** @param {string} message */
  message(message){status.textContent=message;},
  isBusy:()=>busy
 };
}


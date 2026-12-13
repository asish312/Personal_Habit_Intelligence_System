/** @template {keyof HTMLElementTagNameMap} K
 * @param {K} tag @param {string} [text] @param {string} [className] @returns {HTMLElementTagNameMap[K]} */
export function el(tag,text='',className=''){
  const node=document.createElement(tag);if(text)node.textContent=text;if(className)node.className=className;return node;
}
/** @param {string} label @param {()=>void} action @param {string} [className] */
export function button(label,action,className=''){
  const node=el('button',label,className);node.type='button';node.addEventListener('click',action);return node;
}


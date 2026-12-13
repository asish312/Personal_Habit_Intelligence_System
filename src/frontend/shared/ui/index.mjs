/** @template {keyof HTMLElementTagNameMap} K
 * @param {K} tag @param {string} [text] @param {string} [className] @returns {HTMLElementTagNameMap[K]} */
export function el(tag, text = '', className = '') {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}
/** @param {string} label @param {()=>void} action @param {string} [className] */
export function button(label, action, className = '') {
  const node = el('button', label, className);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}
/** @param {string} title @param {HTMLElement} input */
export function field(title, input) {
  const label = el('label', title, 'field');
  label.append(input);
  return label;
}
/** @param {string} label */
export function submitButton(label) {
  const node = el('button', label, 'primary');
  node.type = 'submit';
  return node;
}
/** @param {unknown} error */
export function friendlyError(error) {
  const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : '';
  return (
    {
      INVALID: 'Check the values and try again.',
      UNAUTHORIZED: 'Open the private deployment with the owner account.',
      FORBIDDEN: 'This action is disabled in server settings.',
      CONFLICT: 'The record changed. Refresh before trying again.',
      RATE_LIMITED: 'Rate limit reached. Try again later.',
      UNAVAILABLE: 'Connection unavailable. Retry the same request.',
      INTERNAL: 'The server could not confirm this action. Retry the same request.'
    }[
      /** @type {'INVALID'|'UNAUTHORIZED'|'FORBIDDEN'|'CONFLICT'|'RATE_LIMITED'|'UNAVAILABLE'|'INTERNAL'} */ (
        code
      )
    ] || 'Unable to confirm. Check the connection and try again.'
  );
}

import { el, button } from '../ui/index.mjs';
export function createDialog() {
  const dialog = el('dialog');
  const viewport = window.visualViewport;
  function resize() {
    if (!viewport) return;
    document.documentElement.style.setProperty('--visual-height', viewport.height + 'px');
    document.documentElement.style.setProperty(
      '--keyboard-inset',
      Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) + 'px'
    );
  }
  viewport?.addEventListener('resize', resize);
  viewport?.addEventListener('scroll', resize);
  resize();
  dialog.setAttribute('aria-labelledby', 'sheet-title');
  const header = el('header', '', 'dialog-head'),
    title = el('h2');
  title.id = 'sheet-title';
  const body = el('div', '', 'dialog-body'),
    status = el('p', '', 'feedback');
  status.setAttribute('role', 'status');
  let busy = false;
  /** @type {HTMLElement|null} */
  let origin = null;
  const close = button('Close', () => {
    if (!busy) dialog.close();
  });
  const daylight = button('☀', () => {
    const bright = dialog.classList.toggle('daylight');
    daylight.setAttribute('aria-pressed', String(bright));
    daylight.textContent = bright ? '☾' : '☀';
  });
  daylight.className = 'daylight-toggle';
  daylight.title = 'Daylight contrast';
  daylight.setAttribute('aria-label', daylight.title);
  daylight.setAttribute('aria-pressed', 'false');
  header.append(title, daylight, close);
  dialog.append(header, body, status);
  document.body.append(dialog);
  dialog.addEventListener('cancel', (event) => {
    if (busy) event.preventDefault();
  });
  dialog.addEventListener('close', () => {
    if (origin?.isConnected && origin.getClientRects().length)
      origin.focus({ preventScroll: true });
    else {
      const fallback = document.querySelector('button[data-find]');
      if (fallback instanceof HTMLElement) fallback.focus({ preventScroll: true });
    }
    origin = null;
  });
  return {
    dialog,
    body,
    status,
    /** @param {string} name @param {HTMLElement} content */
    open(name, content) {
      if (busy) return;
      if (!dialog.open)
        origin = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      title.textContent = name;
      const compact = content.matches('.entry-form,.quick-list');
      dialog.classList.toggle('compact-sheet', compact);
      close.textContent = compact ? '×' : 'Close';
      close.setAttribute('aria-label', 'Close');
      body.replaceChildren(content);
      status.textContent = '';
      if (!dialog.open) dialog.showModal();
      const first = content.querySelector('input[type=search]');
      if (!compact && first instanceof HTMLInputElement) first.focus({ preventScroll: true });
      else close.focus({ preventScroll: true });
    },
    close() {
      if (!busy && dialog.open) dialog.close();
    },
    /** @param {boolean} value */
    busy(value) {
      busy = value;
      close.disabled = value;
      dialog.setAttribute('aria-busy', String(value));
    },
    /** @param {string} message */
    message(message) {
      status.textContent = message;
    },
    isBusy: () => busy
  };
}

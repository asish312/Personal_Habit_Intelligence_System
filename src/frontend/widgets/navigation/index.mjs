import { el, button } from '../../shared/ui/index.mjs';
import { shiftDay, formatDay } from '../../shared/presentation/index.mjs';
export const destinations = [
  { id: 'today', label: 'Today', icon: 'sun', hint: 'Your living day' },
  { id: 'life', label: 'Life Desk', icon: 'tasks', hint: 'Commitments' },
  { id: 'rhythm', label: 'Observatory', icon: 'chart', hint: 'Patterns and evidence' },
  { id: 'journal', label: 'Journal', icon: 'book', hint: 'Space to reflect' },
  { id: 'settings', label: 'Settings', icon: 'settings', hint: 'Your preferences' }
];
/** @param {string} name */
export function glyph(name) {
  const ns = 'http://www.w3.org/2000/svg',
    svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '22');
  svg.setAttribute('height', '22');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.65');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const paths = {
    sun: 'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10',
    tasks: 'M9 6h11M9 12h11M9 18h11M3 6l1.5 1.5L7 4M3 12l1.5 1.5L7 10M3 18l1.5 1.5L7 16',
    chart: 'M3 3v18h18M5 16l5-6 4 3 6-7',
    book: 'M3 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-3H3zM21 4h-6a3 3 0 0 0-3 3m0 14a4 4 0 0 1 4-3h5V4',
    settings:
      'M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12m0 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6'
  };
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', paths[/** @type {keyof typeof paths} */ (name)] || paths.sun);
  svg.append(path);
  return svg;
}
/** @param {HTMLElement} nav @param {string} active @param {boolean} busy @param {(id:string)=>void} navigate */
export function renderNav(nav, active, busy, navigate) {
  const visible = destinations.filter((item) => item.id !== 'settings');
  nav.replaceChildren(
    ...visible.map((item) => {
      const b = button('', () => navigate(item.id), 'nav-link');
      b.append(glyph(item.icon), el('span', item.label));
      b.disabled = busy;
      b.setAttribute('aria-current', item.id === active ? 'page' : 'false');
      b.title = item.label;
      b.setAttribute('aria-label', item.label);
      return b;
    })
  );
}
/** @param {string} selected @param {string} today @param {boolean} ready @param {(date:string)=>void} select */
export function dateRibbon(selected, today, ready, select) {
  const root = el('div', '', 'date-ribbon');
  root.setAttribute('aria-label', 'Browse dates');
  for (let i = -3; i <= 3; i++) {
    const day = shiftDay(selected, i),
      b = button('', () => select(day), 'date-pill');
    b.append(el('small', formatDay(day, { weekday: 'short' })), el('strong', day.slice(-2)));
    b.setAttribute('aria-label', formatDay(day, { dateStyle: 'full' }));
    b.setAttribute('aria-pressed', String(i === 0));
    b.disabled = !ready;
    if (day === today) b.dataset.today = 'true';
    root.append(b);
  }
  return root;
}

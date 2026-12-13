import { el, button } from '../../shared/ui/index.mjs';
import { formatDay } from '../../shared/presentation/index.mjs';
/** @param {import('../../../contracts/api.mjs').Snapshot} snapshot @param {(id:string)=>void} capture */
export function journalPage(snapshot, capture) {
  const page = el('div', '', 'page'),
    header = el('section', '', 'panel page-intro journal-intro');
  header.append(
    el('span', formatDay(snapshot.day, { dateStyle: 'long' }), 'eyebrow'),
    el('h1', 'A quiet space for reflection.'),
    el(
      'p',
      'Write what you want to remember, not what you think you should have done.',
      'hero-copy'
    )
  );
  page.append(header);
  const activities = snapshot.activities.filter((a) => a.type === 'TEXT');
  for (const a of activities) {
    const panel = el('section', '', 'panel');
    panel.append(
      el('h2', a.name),
      el(
        'p',
        a.value === null || a.value === '' ? 'Nothing recorded yet.' : String(a.value),
        'reflection'
      )
    );
    const action = button(
      a.count ? 'Add another reflection' : 'Write reflection',
      () => capture(a.id),
      'primary'
    );
    action.disabled = !snapshot.writesEnabled || snapshot.day > snapshot.today;
    panel.append(
      action,
      el('p', 'Latest accepted entry for this date. Earlier observations remain in Today.', 'sub')
    );
    page.append(panel);
  }
  if (!activities.length)
    page.append(
      el(
        'section',
        'No text activity enabled. Configure one in Activity_Config when needed.',
        'panel'
      )
    );
  return page;
}

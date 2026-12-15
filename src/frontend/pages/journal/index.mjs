import { el, button } from '../../shared/ui/index.mjs';
import { formatDay, shiftDay } from '../../shared/presentation/index.mjs';
/** @param {import('../../../contracts/api.mjs').Snapshot} snapshot @param {(id:string)=>void} capture @param {import("../../shared/api/index.mjs").Client} client */
export function journalPage(snapshot, capture, client) {
  const page = el('div', '', 'page'),
    header = el('section', '', 'panel page-intro journal-intro');
  header.append(
    el('span', formatDay(snapshot.day, { dateStyle: 'long' }), 'eyebrow'),
    el('h1', 'A quiet space for reflection.'),
    el('p', 'What would you like to remember about this day?', 'hero-copy')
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
    const entries = snapshot.events.filter((e) => e.activity === a.id);
    if (entries.length > 1) {
      const memories = el('details', '', 'memories');
      memories.append(el('summary', 'Revisit ' + entries.length + ' entries from this day'));
      for (const entry of entries)
        memories.append(el('blockquote', String(entry.value), 'reflection'));
      panel.append(memories);
    }
    page.append(panel);
  }
  if (activities.length && snapshot.day <= snapshot.today) {
    const memory = el('section', '', 'panel memory');
    const excerpt = el('div');
    excerpt.setAttribute('aria-live', 'polite');
    let revision = 0;
    memory.append(el('h2', 'Look back'), el('p', 'What has changed since then?', 'sub'));
    for (const [label, offset] of /** @type {const} */ ([
      ['One day earlier', -1],
      ['One week earlier', -7],
      ['365 days earlier', -365]
    ])) {
      const read = button(label, async () => {
        const day = shiftDay(snapshot.day, offset);
        const id = ++revision;
        excerpt.replaceChildren(el('p', 'Opening memory…'));
        try {
          const past = await client.call('today.get', { day });
          if (!memory.isConnected || revision !== id) return;
          if (past.day !== day) throw Error('Date mismatch');
          excerpt.replaceChildren(el('p', formatDay(day, { dateStyle: 'long' }), 'eyebrow'));
          const text = past.activities.filter(
            (a) => a.type === 'TEXT' && a.value !== null && a.value !== ''
          );
          for (const a of text)
            excerpt.append(el('h3', a.name), el('blockquote', String(a.value), 'reflection'));
          if (!text.length) excerpt.append(el('p', 'No reflection recorded for this date.', 'sub'));
        } catch {
          if (revision === id)
            excerpt.replaceChildren(el('p', 'Could not open this memory. Try again.'));
        }
      });
      memory.append(read);
    }
    memory.append(excerpt);
    page.append(memory);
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

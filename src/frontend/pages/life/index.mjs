import { el, button } from '../../shared/ui/index.mjs';
import { formatDay } from '../../shared/presentation/index.mjs';
/** @param {import('../../../contracts/api.mjs').Snapshot} snapshot @param {()=>void} add @param {(id:string,status:'OPEN'|'COMPLETED',revision:string)=>void} toggle */
export function lifePage(snapshot, add, toggle) {
  const page = el('div', '', 'page'),
    header = el('section', '', 'panel page-intro');
  header.append(
    el('span', 'LIFE DESK', 'eyebrow'),
    el('h1', 'Make room for what matters.'),
    el('p', 'One responsibility at a time.', 'sub')
  );
  const create = button('New commitment', add, 'primary');
  create.disabled = !snapshot.writesEnabled || !snapshot.tasksEnabled;
  header.append(create);
  page.append(header);
  const due = snapshot.tasks.filter((t) => t.status === 'OPEN' && t.date && t.date <= snapshot.day),
    later = snapshot.tasks.filter((t) => t.status === 'OPEN' && (!t.date || t.date > snapshot.day)),
    completed = snapshot.tasks.filter((t) => t.status === 'COMPLETED'),
    other = snapshot.tasks.filter((t) => !['OPEN', 'COMPLETED'].includes(t.status));
  const groups = [
    { title: 'Due by selected date', rows: due },
    { title: 'Upcoming & backlog', rows: later },
    { title: 'Completed in scope', rows: completed },
    { title: 'Other statuses', rows: other }
  ];
  const grid = el('div', '', 'desk-grid');
  for (const group of groups) {
    if (group.title === 'Other statuses' && !group.rows.length) continue;
    const panel = el('section', '', 'panel');
    panel.append(el('h2', group.title + ' · ' + group.rows.length));
    for (const t of group.rows) {
      const row = el('div', '', 'record task'),
        info = el('div', '', 'task-info');
      info.append(
        el('strong', t.title),
        el(
          'small',
          (t.date
            ? formatDay(t.date, { month: 'short', day: 'numeric', year: 'numeric' })
            : 'Backlog') + (t.priority ? ' · ' + t.priority : '')
        )
      );
      row.append(info);
      if (t.status === 'OPEN' || t.status === 'COMPLETED') {
        const next = t.status === 'OPEN' ? 'COMPLETED' : 'OPEN';
        const action = button(next === 'OPEN' ? 'Reopen' : 'Complete', () =>
          toggle(t.id, next, t.revision)
        );
        action.disabled = !snapshot.writesEnabled || !snapshot.tasksEnabled;
        row.append(action);
      } else row.append(el('small', t.status));
      panel.append(row);
    }
    if (!group.rows.length) panel.append(el('p', 'Nothing here in this scope.', 'sub'));
    grid.append(panel);
  }
  page.append(grid);
  return page;
}

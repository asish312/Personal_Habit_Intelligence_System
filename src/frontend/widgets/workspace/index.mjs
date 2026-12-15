import { el, button, field } from '../../shared/ui/index.mjs';
import { searchRank, formatValue } from '../../shared/presentation/index.mjs';
/** @param {import('../../../contracts/api.mjs').Snapshot} snapshot @param {Array<{id:string,label:string}>} routes @param {(id:string)=>void} navigate @param {(id:string)=>void} capture @param {(initial?:string)=>void} ask @param {()=>void} task */
export function workspace(snapshot, routes, navigate, capture, ask, task) {
  const root = el('div', '', 'workspace'),
    search = el('input'),
    results = el('div', '', 'results'),
    draft = button('', () => ask(search.value.trim()), 'draft-link');
  draft.hidden = !snapshot.ai || !snapshot.writesEnabled;
  search.type = 'search';
  search.placeholder = 'Try an activity, commitment or page…';
  search.autocomplete = 'off';
  const eligible = snapshot.writesEnabled && snapshot.day <= snapshot.today;
  const update = () => {
    const term = search.value.trim();
    results.replaceChildren();
    const entries = [
      ...routes.map((r) => ({
        label: r.label,
        kind: 'Page',
        aliases: '',
        action: () => navigate(r.id)
      })),
      ...snapshot.activities
        .filter(() => eligible)
        .map((a) => ({
          label: a.name,
          kind: a.type === 'TEXT' ? 'Write entry' : 'Log · ' + formatValue(a.value, a.unit),
          aliases: a.aliases,
          action: () => capture(a.id)
        })),
      ...snapshot.tasks
        .filter((t) => t.status === 'OPEN')
        .map((t) => ({
          label: t.title,
          kind: 'Commitment',
          aliases: '',
          action: () => navigate('life')
        }))
    ];
    const items = entries
      .map((item) => ({ ...item, rank: searchRank(term, item.label, item.aliases) }))
      .filter((x) => x.rank > 0)
      .sort((a, b) => b.rank - a.rank)
      .slice(0, 18);
    if (snapshot.tasksEnabled && snapshot.writesEnabled && !term)
      results.append(button('New commitment', task, 'result'));
    for (const item of items) {
      const b = button(item.label, item.action, 'result');
      b.append(el('small', item.kind));
      results.append(b);
    }
    if (!items.length) results.append(el('p', 'No matches for this day. Try another name.', 'sub'));
    draft.replaceChildren(
      el('strong', term ? 'Use this text to draft a log' : 'Log with AI'),
      el(
        'small',
        term
          ? 'Review the text before sending it'
          : 'Describe an activity or commitment in your own words'
      )
    );
  };
  search.addEventListener('input', update);
  search.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter') {
      e.preventDefault();
      const first = results.querySelector('button');
      if (e.key === 'ArrowDown') first?.focus();
      else first?.click();
    }
  });
  results.addEventListener('keydown', (e) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const buttons = Array.from(results.querySelectorAll('button')),
      index = buttons.findIndex((b) => b === document.activeElement);
    if (index < 0) return;
    e.preventDefault();
    if (e.key === 'ArrowUp' && index === 0) search.focus();
    else
      buttons[
        e.key === 'Home'
          ? 0
          : e.key === 'End'
            ? buttons.length - 1
            : Math.max(0, Math.min(buttons.length - 1, index + (e.key === 'ArrowDown' ? 1 : -1)))
      ]?.focus();
  });
  root.append(field('Search on this device', search), draft, results);
  update();
  return root;
}

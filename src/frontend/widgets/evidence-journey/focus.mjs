import { el, button, glyph } from '../../shared/ui/index.mjs';
import { formatDay, formatValue, applicable } from '../../shared/presentation/index.mjs';

/** @typedef {import('../../../contracts/api.mjs').Snapshot} Snapshot */
/** @typedef {Snapshot['activities'][number]} Activity */

/** Keep targets and actual observations distinct, including a recorded zero.
 * @param {Activity} a */
export function measure(a) {
  const numeric = a.type === 'NUMBER';
  const progress =
    numeric && a.target !== null && a.target > 0 && typeof a.value === 'number'
      ? Math.max(0, Math.min(1, a.value / a.target))
      : null;
  return {
    value:
      a.value === null
        ? '—'
        : numeric
          ? formatValue(a.value, '')
          : a.type === 'TEXT'
            ? 'Logged'
            : formatValue(a.value, a.unit),
    target:
      numeric && a.target !== null
        ? '/ ' + formatValue(a.target, a.unit)
        : numeric && a.value !== null
          ? formatValue(a.value, a.unit).slice(formatValue(a.value, '').length)
          : '',
    progress
  };
}

/** @param {Snapshot} snapshot @param {(id:string)=>void} capture
 * @param {(id:string)=>void} week @param {HTMLButtonElement} explore */
export function dailyFocus(snapshot, capture, week, explore) {
  const today = snapshot.day === snapshot.today;
  const guide = snapshot.guide;
  const list = snapshot.activities.filter((a) => applicable(a, snapshot.day) || a.count > 0);
  const linked = list.find((a) => a.id === guide?.activity);
  const first = linked || list.find((a) => a.quick && a.count === 0) || list[0];
  const hero = el('div', '', 'day-story');
  const date = el('div', '', 'story-date');
  date.append(
    glyph('weave'),
    el('span', formatDay(snapshot.day, { weekday: 'long', month: 'long', day: 'numeric' }))
  );
  const heading = el('h2');
  const context = el('p');
  const actions = el('div', '', 'story-actions');
  const primary = button('', () => capture(first?.id || ''), 'story-log');
  primary.append(
    glyph('plus'),
    el('span', first ? 'Log ' + first.name.toLocaleLowerCase() : 'Log activity')
  );
  primary.hidden = !snapshot.writesEnabled || snapshot.day > snapshot.today || !first;
  const goal = guide?.goal || first?.name || snapshot.intention;
  const demo = today && snapshot.mode === 'demo' && linked?.id === 'READING';
  if (
    demo &&
    typeof linked.value === 'number' &&
    linked.target !== null &&
    linked.value < linked.target
  ) {
    const remaining = linked.target - linked.value;
    heading.append(
      'Read for ',
      el('em', remaining.toLocaleString() + ' more ' + (remaining === 1 ? 'minute.' : 'minutes.'))
    );
    context.textContent = 'Choose one idea from your reading and try it today.';
  } else {
    heading.textContent = goal;
    context.textContent =
      today && guide?.action
        ? (guide.ai ? 'Gemini · ' : '') + guide.action
        : first
          ? first.count
            ? first.name +
              ' · ' +
              (first.type === 'TEXT' ? 'Entry recorded' : formatValue(first.value, first.unit))
            : 'No entry for this day.'
          : 'No activities scheduled.';
  }
  context.title = context.textContent || '';
  heading.title = heading.textContent || '';
  actions.append(primary, explore);
  hero.append(date, heading, context, actions);
  const strip = el('div', '', 'day-measures');
  const numeric = list.filter((a) => a.type === 'NUMBER' && (a.quick || a.count > 0));
  const shown = [...new Set([...(linked ? [linked] : []), ...numeric, ...list])].slice(0, 3);
  strip.setAttribute('role', 'group');
  strip.setAttribute('aria-label', 'Activity totals and targets');
  for (const [index, a] of shown.entries()) {
    const history = a.type === 'NUMBER' && snapshot.day <= snapshot.today;
    const metric = button('', () => (history ? week(a.id) : capture(a.id)), 'day-measure');
    metric.disabled = !history && (!snapshot.writesEnabled || snapshot.day > snapshot.today);
    const { value, target, progress } = measure(a);
    const key =
      a.id === 'READING'
        ? 'book'
        : a.id === 'FOCUS'
          ? 'clock'
          : a.unit === 'STEPS'
            ? 'pulse'
            : ['sun', 'clock', 'lotus'][index];
    const label = el('span', '', 'measure-title');
    label.append(glyph(key), el('span', a.name));
    const detail = el('span', '', 'measure-value');
    detail.append(el('strong', value), el('small', target));
    const line = el('span', '', 'measure-line');
    line.style.setProperty('--ratio', String(progress ?? 0));
    line.dataset.goal = String(progress !== null);
    metric.setAttribute(
      'aria-label',
      a.name +
        ', ' +
        (a.value === null ? 'No entry' : value) +
        ' ' +
        target +
        (history ? ', view week' : ', log activity')
    );
    metric.title = history ? 'View ' + a.name + ' this week' : 'Log ' + a.name;
    metric.append(label, detail, line);
    strip.append(metric);
  }
  return [hero, strip];
}

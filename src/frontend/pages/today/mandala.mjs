import { worldEvidence } from '../../widgets/living-horizon/index.mjs';
import { el, button } from '../../shared/ui/index.mjs';
import { formatValue } from '../../shared/presentation/index.mjs';

/** @param {import('../../../contracts/api.mjs').Snapshot} snapshot @param {(id:string)=>void} capture */
export function mandala(snapshot, capture) {
  const groups = worldEvidence(snapshot);
  const root = el('section', '', 'mandala');
  if (!groups.length) return root;
  const goal = snapshot.guide?.goal || snapshot.intention || 'My goal';
  const focus = snapshot.activities.find((a) => a.id === snapshot.guide?.activity);
  const board = el('div', '', 'goal-board'),
    more = el('div', '', 'goal-more');
  const center = el('div', '', 'goal-block goal-center');
  const pick = el('select');
  pick.setAttribute('aria-label', 'Goal area');
  const caption = el('p', '', 'sub');
  const blocks = groups.map((group, i) => {
    const opt = el('option', group.name);
    opt.value = String(i);
    pick.append(opt);
    const block = el('section', '', 'goal-block');
    block.style.setProperty('--tone', group.color);
    const entries = snapshot.activities.filter(
      (a) => (a.dimension.trim() || 'Observations') === group.name
    );
    const cells = entries.map((a) => {
      const cell = button(a.name, () => capture(a.id));
      cell.title = a.name + ' · ' + formatValue(a.value, a.unit);
      cell.setAttribute('aria-label', cell.title);
      cell.dataset.recorded = String(a.count > 0 && a.value !== null);
      cell.disabled = !snapshot.writesEnabled || snapshot.day > snapshot.today;
      return cell;
    });

    for (let j = 0; j < 9; j++) {
      const cell = cells[j < 4 ? j : j - 1];
      if (j === 4) block.append(el('strong', group.name));
      else block.append(cell || el('span'));
    }
    return { block, extra: cells.slice(8) };
  });
  const names = groups.slice(0, 8).map((group, i) => {
    const b = button(group.name, () => choose(i));
    b.style.setProperty('--tone', group.color);
    return b;
  });
  for (let j = 0; j < 9; j++) {
    const i = j < 4 ? j : j - 1;
    center.append(j === 4 ? el('strong', goal) : names[i] || el('span'));
    board.append(j === 4 ? center : blocks[i]?.block || el('div', '', 'goal-block empty'));
  }
  for (const entry of blocks.slice(8)) board.append(entry.block);
  /** @param {number} index */
  function choose(index) {
    pick.selectedIndex = index;
    const group = groups[index];
    names.forEach((node, i) => node.setAttribute('aria-pressed', String(i === index)));
    blocks.forEach(({ block }, i) => {
      block.dataset.selected = String(i === index);
    });
    caption.textContent =
      group.name + ' · ' + group.observed + ' of ' + group.total + ' activities recorded';
    more.replaceChildren(...blocks[index].extra);
  }
  pick.onchange = () => choose(pick.selectedIndex);
  choose(
    Math.max(
      0,
      groups.findIndex((g) => g.name === focus?.dimension.trim())
    )
  );
  root.append(
    el('h2', goal),
    el(
      'p',
      'Start with one or two areas for 30 days. Choose a small action and look back each week.',
      'sub'
    ),
    pick,
    caption,
    board,
    more
  );
  return root;
}

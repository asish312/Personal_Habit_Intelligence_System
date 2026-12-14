import { dayBrief } from '../../widgets/day-brief/index.mjs';
import { worldEvidence } from '../../widgets/living-horizon/index.mjs';
import { el, button } from '../../shared/ui/index.mjs';
import { formatValue, applicable } from '../../shared/presentation/index.mjs';
/** @param {import('../../../contracts/api.mjs').Snapshot} snapshot @param {(id:string)=>void} capture @param {()=>void} desk @param {import('../../shared/preferences/index.mjs').Preferences['priority']} priority @param {(id:string)=>void} correct @param {()=>void} explore @param {(id:string,revision:string)=>void} complete */
export function todayPage(snapshot, capture, desk, priority, correct, explore, complete) {
  const page = el('div', '', 'page today-grid');
  const brief = dayBrief(snapshot, desk, capture, priority, explore, complete);
  const stage = el('div', '', 'universe-stage');
  stage.append(el('span', 'LIVING UNIVERSE', 'eyebrow'));
  const domains = el('details', '', 'realm-map panel');
  domains.append(el('summary', 'Explore life domains'));
  for (const realm of worldEvidence(snapshot)) {
    const row = el('div', '', 'realm-row');
    const light = el('span', '', 'realm-light');
    light.style.backgroundColor = realm.color;
    row.append(
      light,
      el('span', realm.name),
      el('small', realm.observed + ' / ' + realm.total + ' recorded')
    );
    domains.append(row);
  }
  domains.append(button('Open Observatory', explore));
  stage.append(domains);
  page.append(stage, brief);
  const section = el('details', '', 'panel daily-detail');
  section.append(
    el('summary', 'Daily observations'),
    el('p', 'Capture what actually happened.', 'sub')
  );
  const grid = el('div', '', 'metrics');
  for (const a of snapshot.activities.filter(
    (a) => a.quick && (applicable(a, snapshot.day) || a.count > 0)
  )) {
    const item = button('', () => capture(a.id), 'metric');
    item.append(
      el('span', a.name, 'metric-label'),
      el('strong', formatValue(a.value, a.unit)),
      el(
        'small',
        a.count
          ? a.count + ' accepted observation' + (a.count === 1 ? '' : 's')
          : 'No observation yet'
      )
    );
    item.dataset.recorded = String(a.count > 0);
    item.disabled = !snapshot.writesEnabled || snapshot.day > snapshot.today;
    grid.append(item);
  }
  if (!grid.childElementCount) grid.append(el('p', 'No configured quick activities.'));
  section.append(grid);
  const all = button('Log another activity', () => capture(''), 'primary');
  all.disabled = !snapshot.writesEnabled || snapshot.day > snapshot.today;
  section.append(all);
  page.append(section);
  const history = el('details', '', 'panel history-panel daily-detail');
  history.append(
    el('summary', 'Recent records', 'detail-title'),
    el('p', 'Recorded values only. Daily totals are not a time-of-day timeline.', 'sub')
  );
  const filter = el('select'),
    list = el('div');
  filter.setAttribute('aria-label', 'Filter observations');
  const allEvents = el('option', 'All activities');
  allEvents.value = '';
  filter.append(allEvents);
  for (const id of new Set(snapshot.events.map((e) => e.activity))) {
    const option = el('option', snapshot.activities.find((a) => a.id === id)?.name || id);
    option.value = id;
    filter.append(option);
  }
  function renderEvents() {
    list.replaceChildren();
    const events = snapshot.events.filter((e) => !filter.value || e.activity === filter.value);
    for (const event of events) {
      const name = snapshot.activities.find((a) => a.id === event.activity)?.name || event.activity,
        row = el('div', '', 'record task'),
        details = el('div');
      details.append(
        el('strong', name),
        el('p', formatValue(event.value, event.unit), 'record-value'),
        el('small', event.source)
      );
      const action = button('Correct', () => correct(event.id));
      action.disabled = !snapshot.writesEnabled;
      row.append(details, action);
      list.append(row);
    }
    if (!events.length) list.append(el('p', 'No accepted observations on this date.', 'sub'));
  }
  filter.addEventListener('change', renderEvents);
  history.append(filter, list);
  renderEvents();
  if (snapshot.events.length === 80)
    history.append(el('p', 'Showing the latest 80 accepted observations for this date.', 'sub'));
  page.append(history);
  return page;
}

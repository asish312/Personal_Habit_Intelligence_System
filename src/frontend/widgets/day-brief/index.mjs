import { evidence } from '../../entities/day/index.mjs';
import { el, button } from '../../shared/ui/index.mjs';
import { coverage, applicable, formatDay } from '../../shared/presentation/index.mjs';
/** @param {import('../../../contracts/api.mjs').Snapshot} snapshot @param {()=>void} openDesk @param {(id:string)=>void} capture @param {import('../../shared/preferences/index.mjs').Preferences['priority']} priority @param {()=>void} explore @param {(id:string,revision:string)=>void} complete */
export function dayBrief(snapshot, openDesk, capture, priority, explore, complete) {
  const facts = evidence(snapshot),
    progress = coverage(snapshot),
    panel = el('section', '', 'panel brief'),
    intro = el('div', '', 'brief-intro');
  intro.append(
    el(
      'span',
      formatDay(snapshot.day, { weekday: 'long', month: 'long', day: 'numeric' }),
      'eyebrow'
    ),
    el('h1', snapshot.intention || 'Make room for life.'),
    el('p', 'A little attention to what matters. Nothing to prove.', 'hero-copy')
  );
  const orbit = button('', explore, 'coverage-orbit');
  orbit.setAttribute(
    'aria-label',
    'Observation coverage: ' +
      progress.observed +
      ' of ' +
      progress.configured +
      ' applicable activities. Open Observatory.'
  );
  orbit.style.setProperty('--coverage', String(progress.ratio * 360) + 'deg');
  const center = el('span', '', 'orbit-center');
  center.append(
    el('strong', progress.observed + ' / ' + progress.configured),
    el('small', 'observed')
  );
  orbit.append(center);
  const overview = el('div', '', 'brief-overview');
  overview.append(intro);
  panel.append(overview);
  const signals = el('div', '', 'signal-strip');
  for (const [number, label] of [
    [String(facts.due), 'Open commitments due'],
    [
      String(snapshot.events.length) + (snapshot.events.length === 80 ? '+' : ''),
      'Recent accepted records'
    ]
  ]) {
    const signal = el('div');
    signal.append(el('strong', number), el('small', label));
    signals.append(signal);
  }
  const footer = el('div', '', 'brief-evidence');
  footer.append(orbit, signals);
  footer.append(el('p', 'Observation coverage is evidence availability, not a life score.', 'sub'));
  if (priority === 'off' || snapshot.day !== snapshot.today || !snapshot.writesEnabled) {
    panel.append(footer);
    return panel;
  }
  const action = el('div', '', 'next-action');
  action.append(el('span', 'ONE USEFUL NEXT STEP', 'eyebrow'));
  action.setAttribute('aria-label', 'Context lens');
  const unrecorded = snapshot.activities.find(
    (a) => a.quick && a.value === null && applicable(a, snapshot.day)
  );
  const next = snapshot.tasksEnabled ? facts.next : null;
  if (next && (priority !== 'rhythm' || !unrecorded)) {
    action.append(
      el('h2', next.title),
      el(
        'p',
        next.date
          ? 'Shown because this open commitment is due today or earlier.'
          : 'Shown because this is an open, unscheduled commitment.',
        'sub'
      ),
      el('p', 'Mark it complete only after the actual action.', 'sub'),
      button('Mark completed', () => complete(next.id, next.revision), 'primary'),
      button('Open Life Desk', openDesk)
    );
  } else if (priority !== 'commitments' && unrecorded) {
    action.append(
      el('h2', unrecorded.name),
      el('p', 'Shown because this applicable activity has no observation yet.', 'sub'),
      el('p', 'If it happened, capture it. Otherwise leave it unrecorded.', 'sub'),
      button('Log observation', () => capture(unrecorded.id))
    );
  } else
    action.append(
      el('h2', 'Make space for the ordinary'),
      el('p', 'Nothing needs another prompt right now.', 'sub')
    );
  panel.append(action, footer);
  return panel;
}

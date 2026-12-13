import { el, button, field } from '../../shared/ui/index.mjs';
/** @param {import('../../../contracts/api.mjs').Snapshot} snapshot @param {import('../../shared/preferences/index.mjs').Preferences} prefs @param {(patch:Partial<import('../../shared/preferences/index.mjs').Preferences>)=>void} change @param {()=>void} reconcile @param {()=>void} gemini */
export function settingsPage(snapshot, prefs, change, reconcile, gemini) {
  const page = el('div', '', 'page'),
    header = el('section', '', 'panel page-intro');
  header.append(
    el('span', 'YOUR SPACE', 'eyebrow'),
    el('h1', 'Settings'),
    el('p', 'Preferences on this device do not change the workbook or enable AI.', 'sub')
  );
  page.append(header);
  const grid = el('div', '', 'desk-grid'),
    appearance = el('section', '', 'panel'),
    life = el('section', '', 'panel'),
    data = el('section', '', 'panel');
  appearance.append(el('h2', 'Appearance'), el('p', 'Quiet by design.', 'sub'));
  const motion = button('Motion: ' + (prefs.motion ? 'On' : 'Off'), () =>
    change({ motion: !prefs.motion })
  );
  motion.setAttribute('aria-pressed', String(prefs.motion));
  const theme = button('Theme: ' + prefs.theme, () =>
    change({ theme: prefs.theme === 'obsidian' ? 'moonstone' : 'obsidian' })
  );
  appearance.append(theme, motion);
  life.append(
    el('h2', 'Life & companion'),
    el('p', 'Choose whether the next step should focus on commitments or observations.', 'sub')
  );
  const companion = button(
    'Floating companion: ' + (prefs.companion ? 'Shown when available' : 'Hidden'),
    () => change({ companion: !prefs.companion })
  );
  companion.setAttribute('aria-pressed', String(prefs.companion));
  const priority = el('select');
  for (const [key, label] of [
    ['balanced', 'Balanced'],
    ['commitments', 'Commitments only'],
    ['rhythm', 'Rhythm first'],
    ['off', 'No prompt']
  ]) {
    const option = el('option', label);
    option.value = key;
    priority.append(option);
  }
  priority.value = prefs.priority;
  priority.addEventListener('change', () => {
    if (
      priority.value === 'balanced' ||
      priority.value === 'commitments' ||
      priority.value === 'rhythm' ||
      priority.value === 'off'
    )
      change({ priority: priority.value });
  });
  life.append(field('Next-action preference', priority), companion);
  data.append(
    el('h2', 'Data & intelligence'),
    el(
      'p',
      'Mode: ' +
        snapshot.mode +
        ' · writes ' +
        (snapshot.writesEnabled ? 'enabled' : 'disabled') +
        ' · AI ' +
        (snapshot.ai ? 'enabled' : 'disabled'),
      'notice'
    )
  );
  const review = button('Gemini draft inbox', gemini);
  data.append(
    review,
    el(
      'p',
      'Optional. Review drafts from the existing Manual_Entry tab before they become records.',
      'sub'
    )
  );
  if (snapshot.mode === 'live') {
    const inbox = button('Process READY manual inbox', reconcile);
    inbox.disabled = !snapshot.writesEnabled;
    data.append(inbox);
  }
  grid.append(appearance, life, data);
  page.append(grid);
  return page;
}

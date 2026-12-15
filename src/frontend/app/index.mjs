import { space } from './space.mjs';
import { createClient } from '../shared/api/index.mjs';
import { normalizePreferences } from '../shared/preferences/index.mjs';
import { createDialog } from '../shared/dialog/index.mjs';
import { el, button, friendlyError } from '../shared/ui/index.mjs';
import { createDayStore } from '../entities/day/index.mjs';
import { logActivity, captureForm, correctionForm } from '../features/log-activity/index.mjs';
import { geminiInbox } from '../features/review-inbox/index.mjs';
import {
  createCommitment,
  changeCommitment,
  commitmentForm
} from '../features/manage-commitment/index.mjs';
import {
  prepareCapture,
  approveCapture,
  askForm,
  proposalReview
} from '../features/ask-yutori/index.mjs';
import { workspace } from '../widgets/workspace/index.mjs';
import { todayPage, week } from '../pages/today/index.mjs';
import { lifePage } from '../pages/life/index.mjs';
import { rhythmPage } from '../pages/rhythm/index.mjs';
import { journalPage } from '../pages/journal/index.mjs';
import { settingsPage } from '../pages/settings/index.mjs';
import { destinations, renderNav, dateRibbon, glyph } from '../widgets/navigation/index.mjs';
const routes = destinations;
/** @param {import('../shared/api/index.mjs').Transport} transport @param {()=>Promise<string>} [launchView] */
export function mount(transport, launchView = async () => '') {
  const client = createClient(transport),
    store = createDayStore(client),
    sheet = createDialog();
  let prefs = normalizePreferences(null),
    route = 'today',
    mutating = false;
  let settingsSection = '';
  let datesExpanded = false;
  try {
    prefs = normalizePreferences(JSON.parse(localStorage.getItem('yutori-v2-prefs') || 'null'));
  } catch (_) {}
  const root = document.getElementById('app');
  if (!root) throw Error('Missing app root');
  space();
  const top = el('header', '', 'top'),
    brand = el('div', '', 'brand'),
    mode = el('small', 'Connecting…'),
    main = el('main'),
    nav = el('nav'),
    feedback = el('p', '', 'feedback'),
    scope = el('input');
  feedback.setAttribute('role', 'status');
  nav.setAttribute('aria-label', 'Main navigation');
  scope.type = 'date';
  scope.setAttribute('aria-label', 'Selected date');
  const identity = el('div', '', 'brand-identity');
  identity.append(el('strong', 'YUTORI'), el('span', 'Make room for life.', 'tagline'));
  brand.append(el('span', '◒', 'brand-mark'), identity, mode);
  const find = button('Search', openWorkspace),
    refresh = button('↻', () => {
      if (!mutating) void store.load(store.get().requestedDay);
    });
  refresh.setAttribute('aria-label', 'Refresh');
  find.dataset.find = '';
  find.title = 'Search activities, commitments and pages';
  document.addEventListener('keydown', (event) => {
    if (
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === 'k' &&
      !find.disabled &&
      !sheet.dialog.open
    ) {
      event.preventDefault();
      openWorkspace();
    }
  });
  const actions = el('div', '', 'top-actions');
  const settings = button('', () => navigate('settings'), 'icon-action');
  settings.append(glyph('settings'));
  settings.setAttribute('aria-label', 'Settings');
  settings.title = 'Settings';
  const sidebar = button('☰', () => changePrefs({ compactNav: !prefs.compactNav }), 'nav-toggle');
  sidebar.setAttribute('aria-label', 'Toggle navigation');
  sidebar.setAttribute('aria-controls', 'primary-navigation');
  nav.id = 'primary-navigation';
  actions.append(find, refresh, settings, sidebar);
  top.append(brand, actions);
  const scopebar = el('div', '', 'scopebar'),
    dateCaption = el('div', '', 'scope-label'),
    ribbon = el('div', '', 'date-shell');
  const reset = button('Today', () => {
    if (!mutating) void store.load(null);
  });
  scopebar.append(dateCaption, scope, reset);
  const dates = button('Date', () => {
    datesExpanded = scopebar.hidden;
    scopebar.hidden = !datesExpanded;
    ribbon.hidden = scopebar.hidden;
    dates.setAttribute('aria-expanded', String(datesExpanded));
  });
  dates.setAttribute('aria-controls', 'date-controls');
  scopebar.id = 'date-controls';
  actions.insertBefore(dates, refresh);
  const fab = button('+', quickAdd, 'fab'),
    companion = button('✦', () => openAsk(), 'fab companion');
  fab.setAttribute('aria-label', 'Quick Add');
  companion.setAttribute('aria-label', 'Log with AI');
  fab.hidden = true;
  companion.hidden = true;
  const floating = el('div', '', 'floating');
  floating.append(companion, fab);
  root.append(top, nav, scopebar, ribbon, feedback, main, floating);
  scope.addEventListener('change', () => {
    if (!mutating && scope.value) void store.load(scope.value);
  });
  /** @param {string} id */
  function navigate(id) {
    if (mutating || !routes.some((r) => r.id === id)) return;
    sheet.close();
    const changed = route !== id;
    route = id;
    settingsSection = '';
    datesExpanded = false;
    render();
    window.scrollTo(0, 0);
    if (changed && prefs.motion && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      main.animate(
        [
          { opacity: 0.25, transform: 'translateY(8px)' },
          { opacity: 1, transform: 'none' }
        ],
        { duration: 320, easing: 'ease-out' }
      );
  }
  /** @param {Partial<typeof prefs>} patch */
  function changePrefs(patch) {
    prefs = normalizePreferences({ ...prefs, ...patch });
    try {
      localStorage.setItem('yutori-v2-prefs', JSON.stringify(prefs));
    } catch (_) {}
    render();
  }
  function snapshot() {
    const state = store.get();
    return state.phase === 'ready' ? state.snapshot : null;
  }
  /** @param {()=>Promise<unknown>} write @param {boolean} [closeOnSuccess] */
  async function mutate(write, closeOnSuccess = true) {
    if (mutating || !snapshot()) return;
    mutating = true;
    sheet.busy(true);
    feedback.textContent = 'Saving…';
    render();
    try {
      await write();
      sheet.busy(false);
      if (closeOnSuccess) sheet.close();
      const fresh = await store.load(store.get().requestedDay);
      feedback.textContent = fresh
        ? closeOnSuccess
          ? 'Saved.'
          : 'Review the individual approval receipts.'
        : 'Request acknowledged; refresh to see updated evidence.';
    } catch (error) {
      const text = friendlyError(error);
      sheet.message(text);
      feedback.textContent = text;
    } finally {
      mutating = false;
      sheet.busy(false);
      render();
    }
  }
  /** @param {string} id */
  function capture(id) {
    const s = snapshot(),
      a = s?.activities.find((x) => x.id === id);
    if (!s || !s.writesEnabled || s.day > s.today) return;
    if (!id) {
      quickAdd();
      return;
    }
    if (!a) return;
    sheet.open(
      a.name,
      captureForm(a, s.day, s.today, (draft) => mutate(() => logActivity(client, draft)))
    );
  }
  function task() {
    const s = snapshot();
    if (!s?.writesEnabled || !s.tasksEnabled) return;
    sheet.open(
      'New commitment',
      commitmentForm(s.day, (draft) => mutate(() => createCommitment(client, draft)))
    );
  }
  /** @param {string} [initial] */
  function openAsk(initial = '') {
    const s = snapshot();
    if (!s || mutating) return;
    if (!s.ai || !s.writesEnabled) {
      sheet.open(
        'Log with AI',
        el('p', 'Optional AI capture is off. Use Search or manual capture.')
      );
      return;
    }
    sheet.open(
      'Log with AI',
      askForm(
        async (text) => {
          if (mutating) return;
          mutating = true;
          sheet.busy(true);
          try {
            const p = await prepareCapture(client, { text, day: s.day });
            /** @type {Set<string>} */ const saved = new Set();
            /** @type {Map<string,string>} */ const failures = new Map();
            sheet.busy(false);
            /** @param {string[]} ids */ async function confirm(ids) {
              await mutate(async () => {
                const receipt = await approveCapture(client, ids);
                for (const r of receipt.results) {
                  if (r.ok) {
                    saved.add(r.id);
                    failures.delete(r.id);
                  } else
                    failures.set(
                      r.id,
                      r.code === 'EXPIRED'
                        ? 'Expired: prepare a new proposal for this unsaved item.'
                        : 'Not accepted. Review before retry.'
                    );
                }
                sheet.busy(false);
                sheet.open('Review proposed updates', proposalReview(p, saved, confirm, failures));
              }, false);
            }
            sheet.open('Review proposed updates', proposalReview(p, saved, confirm, failures));
          } catch (error) {
            sheet.message(friendlyError(error));
          } finally {
            mutating = false;
            sheet.busy(false);
          }
        },
        s.mode,
        initial
      )
    );
  }
  /** @param {string} id */
  function correct(id) {
    const s = snapshot(),
      event = s?.events.find((e) => e.id === id);
    if (!s?.writesEnabled || !event || mutating) return;
    const name = s.activities.find((a) => a.id === event.activity)?.name || event.activity;
    sheet.open(
      'Correct observation',
      correctionForm(event, name, (reason) =>
        mutate(() => client.call('capture.void', { id, reason }))
      )
    );
  }
  async function openGemini() {
    const s = snapshot();
    if (!s || mutating) return;
    sheet.open('Gemini draft inbox', el('p', 'Loading drafts…', 'sub'));
    sheet.busy(true);
    try {
      const data = await client.call('inbox.gemini.list', {});
      sheet.busy(false);
      sheet.open(
        'Gemini draft inbox',
        geminiInbox(
          data,
          s.writesEnabled,
          (draft) => {
            const confirm = el('div', '', 'results');
            confirm.append(
              el('h2', draft.activity + ' · ' + String(draft.value)),
              el('p', 'Date: ' + draft.date),
              el('p', 'Evidence: ' + draft.evidence, 'reflection'),
              el('p', 'Confirm only if this actually happened.', 'sub'),
              button(
                'Approve observation',
                () => {
                  void mutate(() =>
                    client.call('inbox.gemini.approve', { id: draft.id, revision: draft.revision })
                  );
                },
                'primary'
              ),
              button('Back to drafts', () => {
                void openGemini();
              })
            );
            sheet.open('Approve draft', confirm);
          },
          () => {
            void openGemini();
          }
        )
      );
    } catch (error) {
      sheet.message(friendlyError(error));
    } finally {
      sheet.busy(false);
    }
  }
  function openWorkspace() {
    const s = snapshot();
    if (s && !mutating)
      sheet.open('Search YUTORI', workspace(s, routes, navigate, capture, openAsk, task));
  }
  function quickAdd() {
    const s = snapshot();
    if (!s?.writesEnabled || mutating) return;
    const list = el('div', '', 'results');
    if (s.tasksEnabled) list.append(button('New commitment', task, 'result'));
    if (s.day <= s.today)
      for (const a of [...s.activities].sort(
        (a, b) => Number(b.quick) - Number(a.quick) || a.name.localeCompare(b.name)
      ))
        list.append(button(a.name, () => capture(a.id), 'result'));
    if (s.ai) list.append(button('Describe your day with AI', () => openAsk(), 'result'));
    if (!list.childElementCount)
      list.append(el('p', 'No eligible quick-capture options on this date.'));
    sheet.open('Quick Add', list);
  }
  function render() {
    const state = store.get(),
      s = state.snapshot,
      ready = state.phase === 'ready' && !mutating;
    document.documentElement.dataset.theme = prefs.theme;
    document.documentElement.dataset.motion = String(prefs.motion);
    document.documentElement.dataset.route = route;
    document.documentElement.dataset.compactNav = String(prefs.compactNav);
    sidebar.setAttribute('aria-expanded', String(!prefs.compactNav));
    settings.setAttribute('aria-current', route === 'settings' ? 'page' : 'false');
    settings.disabled = !ready;
    dates.hidden = route === 'settings';
    dates.disabled = !ready;
    scope.disabled = !ready;
    find.disabled = !ready;
    refresh.disabled = mutating;
    fab.hidden =
      !ready ||
      !s?.writesEnabled ||
      (!s.tasksEnabled && !(s.day <= s.today && s.activities.length));
    companion.hidden = !ready || !s?.ai || !s.writesEnabled || !prefs.companion;
    renderNav(nav, route, mutating, navigate);
    reset.disabled = !ready;
    if (!s) {
      main.inert = false;
      main.removeAttribute('aria-busy');
      mode.textContent = state.phase === 'error' ? 'Connection issue' : 'Waiting for data';
      const panel = el('section', '', 'panel');
      panel.append(el('p', state.error || 'Opening your space…'));
      if (state.phase === 'error') {
        panel.append(
          button('Retry connection', () => {
            void store.load(state.requestedDay);
          })
        );
      }
      main.replaceChildren(panel);
      return;
    }
    scope.value = s.day;
    mode.textContent =
      s.mode === 'demo'
        ? 'DEMO · SESSION ONLY'
        : 'PRIVATE · ' + (s.writesEnabled ? 'WRITES ON' : 'READ ONLY');
    dateCaption.replaceChildren(
      el('span', routes.find((r) => r.id === route)?.label || 'Today', 'eyebrow'),
      el('strong', s.day === s.today ? 'Current day' : 'Selected date')
    );
    scopebar.hidden =
      route === 'settings' || (route === 'today' && !datesExpanded && s.day === s.today);
    dates.setAttribute('aria-expanded', String(!scopebar.hidden));
    ribbon.hidden = scopebar.hidden;
    ribbon.replaceChildren(
      dateRibbon(s.day, s.today, ready, (day) => {
        void store.load(day);
      })
    );
    if (state.phase === 'loading' && route === 'today' && main.querySelector('.opening')) {
      main.inert = true;
      main.setAttribute('aria-busy', 'true');
      return;
    }
    main.inert = false;
    main.removeAttribute('aria-busy');
    const view =
      route === 'today'
        ? todayPage(
            s,
            capture,
            () => navigate('life'),
            prefs.priority,
            correct,
            () => navigate('rhythm'),
            (id, expectedRevision) => {
              void mutate(() =>
                changeCommitment(client, { id, status: 'COMPLETED', expectedRevision })
              );
            }
          )
        : route === 'life'
          ? lifePage(s, task, (id, status, expectedRevision) => {
              void mutate(() => changeCommitment(client, { id, status, expectedRevision }));
            })
          : route === 'rhythm'
            ? rhythmPage(
                s,
                client,
                ready,
                (day) => {
                  route = 'today';
                  void store.load(day);
                },
                task
              )
            : route === 'journal'
              ? journalPage(s, capture, client)
              : settingsPage(
                  s,
                  prefs,
                  changePrefs,
                  () => {
                    void mutate(() => client.call('inbox.reconcile', {}));
                  },
                  () => {
                    void openGemini();
                  },
                  settingsSection,
                  (id) => {
                    settingsSection = id;
                    render();
                  }
                );
    if (route === 'today' && ready)
      view.append(
        week(s, client, (day) => {
          window.scrollTo(0, 0);
          void store.load(day);
        })
      );
    if (!ready) {
      for (const b of Array.from(view.querySelectorAll('button,input,select,textarea')))
        if (
          b instanceof HTMLButtonElement ||
          b instanceof HTMLInputElement ||
          b instanceof HTMLSelectElement ||
          b instanceof HTMLTextAreaElement
        )
          b.disabled = true;
    }
    main.replaceChildren(
      ...(state.phase === 'stale' || state.phase === 'loading'
        ? [
            el(
              'p',
              state.phase === 'stale'
                ? state.error || 'Previous snapshot · refresh required'
                : 'Refreshing evidence…',
              'notice'
            )
          ]
        : []),
      view
    );
  }
  store.subscribe(render);
  render();
  void store.load(null).then(async (ready) => {
    if (!ready) return;
    let view = '';
    try {
      view = await launchView();
    } catch (_) {}
    if (sheet.dialog.open || mutating) return;
    if (view === 'quick-add') quickAdd();
    else if (view === 'observatory') navigate('rhythm');
  });
  document.addEventListener('keydown', (e) => {
    if (
      (e.ctrlKey || e.metaKey) &&
      e.key.toLowerCase() === 'k' &&
      !mutating &&
      !sheet.dialog.open
    ) {
      e.preventDefault();
      openWorkspace();
    }
  });
}

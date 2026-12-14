import { el } from '../../shared/ui/index.mjs';

/** The pilot's artistic day/night clock, not an astronomical ephemeris. @param {Date} now */
export function horizonClock(now) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(now);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value || 0);
  const minute = Number(parts.find((p) => p.type === 'minute')?.value || 0);
  const hours = hour + minute / 60;
  const phase =
    hours < 5 || hours >= 19 ? 'night' : hours < 7 ? 'dawn' : hours < 17 ? 'day' : 'dusk';
  return {
    hours,
    phase,
    label: String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0') + ' IST'
  };
}

export function livingHorizon() {
  const section = el('section', '', 'living-horizon');
  section.setAttribute('aria-label', 'Living Horizon · Cassini photographic study');
  section.dataset.renderer = 'photograph';
  section.dataset.phase = 'night';
  section.dataset.visible = 'true';
  const scene = el('div', '', 'horizon-scene');
  const art = el('div', '', 'horizon-photo');
  art.setAttribute('aria-hidden', 'true');
  scene.append(art);
  const caption = el('div', '', 'horizon-caption');
  const identity = el('div');
  identity.append(el('span', 'LIVING HORIZON', 'eyebrow'), el('p', 'Saturn · Cassini'));
  const clock = el('span', '', 'horizon-clock');
  const sky = el('select', '', 'sky-preview');
  sky.setAttribute('aria-label', 'Sky preview');
  for (const [value, label] of [
    ['live', 'Auto light'],
    ['6', 'Dawn'],
    ['12', 'Daylight'],
    ['18', 'Dusk'],
    ['0', 'Night']
  ]) {
    const option = el('option', label);
    option.value = value;
    sky.append(option);
  }
  const controls = el('div', '', 'horizon-tools');
  controls.append(clock, sky);
  caption.append(identity, controls);
  const credit = el('a', 'NASA/JPL/Space Science Institute · 2004', 'horizon-credit');
  credit.href = 'https://science.nasa.gov/svs/true-saturn/';
  credit.target = '_blank';
  credit.rel = 'noopener noreferrer';
  const foot = el('div', '', 'horizon-foot');
  foot.append(credit, el('span', 'Archival image · ambient local light', 'sub'));
  section.append(caption, scene, foot);
  return section;
}

/** @param {HTMLElement} view */
export function startHorizon(view) {
  const root = view.querySelector('.living-horizon');
  if (!(root instanceof HTMLElement)) return () => {};
  const section = root;
  const clock = section.querySelector('.horizon-clock');
  const sky = section.querySelector('.sky-preview');
  if (!clock || !(sky instanceof HTMLSelectElement)) return () => {};
  const preview = sky;
  function sync() {
    const state = horizonClock(new Date());
    const phase =
      preview.value === 'live'
        ? state.phase
        : preview.value === '6'
          ? 'dawn'
          : preview.value === '12'
            ? 'day'
            : preview.value === '18'
              ? 'dusk'
              : 'night';
    section.dataset.phase = phase;
    section.dataset.awake = String(!document.hidden);
    if (clock)
      clock.textContent =
        preview.value === 'live' ? state.label + ' · ' + phase : 'Preview · ' + phase;
  }
  const observer =
    typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver((entries) => {
          section.dataset.visible = String(entries.some((entry) => entry.isIntersecting));
        });
  observer?.observe(section);
  preview.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  const timer = window.setInterval(sync, 60000);
  sync();
  return () => {
    window.clearInterval(timer);
    observer?.disconnect();
    preview.removeEventListener('change', sync);
    document.removeEventListener('visibilitychange', sync);
  };
}

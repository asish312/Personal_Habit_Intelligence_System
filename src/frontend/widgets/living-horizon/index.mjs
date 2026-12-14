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

// Shared ambient layer, inspired by Growing Together's bounded Living Galaxy.
export function livingHorizon() {
  const sky = el('div', '', 'living-sky');
  sky.setAttribute('aria-hidden', 'true');
  sky.append(el('div', '', 'sky-photo'), el('canvas', '', 'sky-stars'));
  return sky;
}

/** @param {HTMLElement} sky */
export function startHorizon(sky) {
  const surface = sky.querySelector('canvas');
  const ctx = surface?.getContext('2d');
  if (!surface || !ctx) return () => {};
  const canvas = surface;
  const paint = ctx;
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const html = document.documentElement;
  let seed = 9173;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const stars = Array.from({ length: 144 }, () => ({
    x: random(),
    y: random(),
    depth: 0.2 + random() * 0.8,
    phase: random() * Math.PI * 2,
    tone: random()
  }));
  let w = 1;
  let h = 1;
  let scale = 1;
  let frame = 0;
  let last = 0;
  let time = 0;
  function resize() {
    w = Math.max(1, window.innerWidth);
    h = Math.max(1, window.innerHeight);
    scale = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2000000 / (w * h)));
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
  }
  function active() {
    return (
      !document.hidden &&
      !media.matches &&
      html.dataset.motion !== 'false' &&
      html.dataset.atmosphere === 'starlight'
    );
  }
  function draw() {
    paint.setTransform(scale, 0, 0, scale, 0, 0);
    paint.clearRect(0, 0, w, h);
    if (html.dataset.atmosphere !== 'starlight') return;
    const count = w < 768 ? 74 : stars.length;
    for (let i = 0; i < count; i++) {
      const star = stars[i];
      const x = ((star.x * w + time * star.depth * 0.45) % w + w) % w;
      paint.globalAlpha = (0.26 + 0.14 * Math.sin(star.phase + time * 0.18)) * star.depth;
      paint.fillStyle = '#ebedf4';
      if (star.tone > 0.85) paint.fillStyle = '#e9cba4';
      else if (star.tone < 0.2) paint.fillStyle = '#abc8ee';
      paint.beginPath();
      paint.arc(x, star.y * h, 0.45 + star.depth * 0.65, 0, Math.PI * 2);
      paint.fill();
    }
    paint.globalAlpha = 1;
  }
  /** @param {number} timestamp */
  function tick(timestamp) {
    frame = 0;
    if (!active()) return;
    if (!last || timestamp - last >= 42) {
      time += last ? Math.min((timestamp - last) / 1000, 0.1) : 0;
      last = timestamp;
      draw();
    }
    frame = window.requestAnimationFrame(tick);
  }
  function sync() {
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    html.dataset.skyPhase = horizonClock(new Date()).phase;
    html.dataset.skyAwake = String(!document.hidden);
    sky.dataset.running = String(active());
    if (!document.hidden) draw();
    if (active()) frame = window.requestAnimationFrame(tick);
  }
  window.addEventListener('resize', () => {
    resize();
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  media.addEventListener('change', sync);
  window.setInterval(sync, 60000);
  resize();
  sync();
  // One instance per application mount; route changes only synchronize preferences.
  return sync;
}

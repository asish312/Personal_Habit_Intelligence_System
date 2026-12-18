const host = document.getElementById('living-universe'),
  root = host.attachShadow({ mode: 'open' });
root.append(document.getElementById('living-ui').content.cloneNode(true));
const get = (s) => root.querySelector(s),
  dialog = get('dialog'),
  space = get('#space'),
  nav = get('#worlds');
const form = get('form'),
  quick = get('#quick'),
  routes = get('#routes'),
  album = get('#album'),
  rewind = get('#rewind');
const canvas = get('#scene'),
  sky = get('#sky'),
  date = get('#date'),
  poem = get('#poem');
const anchors = [...nav.children],
  standalone = document.documentElement.dataset.runtime === 'universe';
const keys = anchors.map((a) => a.dataset.id);
const defaults = {
  yutori: 'https://yutori.hello-ishavipanda.workers.dev/',
  family: 'https://growingtogether.hello-ishavipanda.workers.dev/',
  finora: 'https://finora-living-world.hello-ishavipanda.workers.dev/'
};
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const prefix = 'yutori.living.v1.';
const here = host.dataset.current;
const preview = document.documentElement.hasAttribute('data-world-preview');
const demo =
  preview ||
  document.documentElement.dataset.runtime === 'demo' ||
  !!window.GT_DEMO_STORAGE ||
  !!window.FINORA_DEMO_STORAGE;
const publicDemo = demo && location.origin === 'https://asish312.github.io';
const previewRoutes = publicDemo
  ? { yutori: '/YUTORI/?view=today', family: '/GrowingTogether/', finora: '/FINORA-Living-World/' }
  : { yutori: '/yutori/?view=today', family: '/family/', finora: '/finora/' };
const storage = () => (demo ? window.sessionStorage : window.localStorage);

const read = (key, fallback) => {
  try {
    return JSON.parse(storage().getItem(prefix + key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    storage().setItem(prefix + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};
const valid = (s) => {
  try {
    const u = new URL(s);
    return /^https:\/\/[^/]/i.test(s) &&
      !/[\s\\]/.test(s) &&
      !u.username &&
      !u.password &&
      u.protocol === 'https:'
      ? u.href
      : '';
  } catch {
    return '';
  }
};
let linked = {};
try {
  const links = JSON.parse(decodeURIComponent(host.dataset.links || '%7B%7D'));
  if (!demo && links.sky) linked = links.sky;
  for (const k of keys) defaults[k] = valid(links[k]) || defaults[k];
} catch {}
const saved = read('options', {});
let options = { ...defaults, sound: false, touch: false, still: false };
for (const k of keys) options[k] = valid(saved[k]) || defaults[k];
for (const k of ['sound', 'touch', 'still']) options[k] = saved[k] === true;
let t = 0,
  last = 0,
  w = 0,
  h = 0,
  frame = 0,
  scene = null,
  low = false,
  slow = 0,
  spin = 0,
  elapsed = 0,
  drag = null,
  hover = -1;
let opened = false,
  intro = 1,
  start = null,
  zen = false,
  panel = null,
  held = 0,
  flight = null,
  playing = 0,
  sound;
let revealUntil = 0;
let sizes = [],
  ui,
  current,
  token = 0;
const pan = { x: 0, y: 0 },
  pointer = { x: 0, y: 0 },
  still = () =>
    reduce.matches || options.still || document.documentElement.dataset.motion === 'false';
const now = new Date(),
  year = now.getFullYear(),
  epoch = Date.UTC(year, 0, 1);
const today = Math.floor((Date.UTC(year, now.getMonth(), now.getDate()) - epoch) / 86400000);
date.max = today;
date.value = today;
const historyKey = 'sky.' + year;
let events = read(historyKey, []);
if (!Array.isArray(events)) events = [];
events = events
  .filter(
    (e) =>
      e &&
      Number.isInteger(e.day) &&
      e.day >= 0 &&
      e.day <= today &&
      ['memory', 'habit', 'win'].includes(e.kind)
  )
  .slice(-730);
// Summary data is never written to local storage or a query string.
const imported = [];
for (const kind of ['habit', 'memory', 'win']) {
  for (const iso of Array.isArray(linked[kind]) ? linked[kind] : []) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) continue;
    const day = (Date.parse(iso + 'T00:00:00Z') - epoch) / 86400000;
    if (Number.isInteger(day) && day >= 0 && day <= today) imported.push({ kind, day });
  }
}
// Fictional session data makes Replay explorable on the review site alone.
if (preview) {
  for (const [i, kind] of [
    'memory',
    'habit',
    'habit',
    'memory',
    'win',
    'memory',
    'habit',
    'memory',
    'habit',
    'memory'
  ].entries()) {
    imported.push({ kind, day: Math.floor(((i + 1) * today) / 11) });
  }
}
let history;
function selectDay() {
  const day = Number(date.value),
    items = [...events, ...imported].filter((e) => e.day <= day).sort((a, b) => a.day - b.day);
  const stars = items.filter((e) => e.kind === 'memory');
  history = {
    date: epoch + day * 86400000 + 43200000,
    points: stars.map((e, i) => e.day * 7 + i),
    habit: Math.min(1, items.filter((e) => e.kind === 'habit').length / 7),
    win: items.some((e) => e.kind === 'win') ? 1 : 0
  };
  const formatted = new Date(epoch + 86400000 * day).toLocaleDateString(undefined, {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
  get('#day').textContent =
    formatted + ' · ' + items.length + (items.length === 1 ? ' moment' : ' moments');
  get('#undo').disabled = !events.length;
  refresh();
}
function record(kind) {
  revealUntil = t + 4;
  if (kind === 'undo') events.pop();
  else if (events.length < 730) events.push({ day: Number(date.value), kind });
  else return;
  const persistent = write(historyKey, events) && !demo;
  get('#privacy').textContent = persistent
    ? 'Only dates and types are saved in this browser. Undo removes the last entry.'
    : 'Manual changes are kept for this session.';
  selectDay();
  chime(kind === 'win' ? 2 : 1);
}
get('#privacy').textContent = preview
  ? 'Fictional examples. Add your own moments for this tab.'
  : imported.length
    ? 'Includes synced dates. Undo removes only manual entries.'
    : demo
      ? 'Session only. No app records are read.'
      : 'Add a moment on the selected date. Only dates and types are saved in this browser.';
get('#star').onclick = () => record('memory');
get('#habit').onclick = () => record('habit');
get('#win').onclick = () => record('win');
get('#undo').onclick = () => record('undo');
date.oninput = () => {
  playing = 0;
  selectDay();
};
get('#play').onclick = () => {
  playing = performance.now();
  date.value = 0;
  selectDay();
};
function chime(i) {
  if (options.touch && navigator.vibrate) navigator.vibrate(13);
  if (!options.sound) return;
  try {
    sound ??= new AudioContext();
    const osc = sound.createOscillator(),
      gain = sound.createGain(),
      time = sound.currentTime;
    osc.frequency.value = [196, 392, 587][i];
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.042, time + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.66);
    osc.connect(gain).connect(sound.destination);
    osc.start();
    osc.stop(time + 0.7);
  } catch {}
}
function resize() {
  w = dialog.clientWidth;
  h = dialog.clientHeight;
  if (!w || !h) return;
  sizes = anchors.map((a) => a.lastElementChild.offsetWidth);
  const measure = (el) => {
    const { x, y, width, height } = el.getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2, w: width, h: height };
  };
  ui = { footer: measure(get('footer')), header: measure(get('header')) };
  scene?.size(w, h, low);
}
function refresh() {
  if (opened && !frame && !document.hidden) frame = requestAnimationFrame(render);
}
function skip() {
  intro = 1;
  space.style.opacity = '1';
  nav.style.opacity = '1';
  poem.style.opacity = '0';
  refresh();
}
function render(ms) {
  frame = 0;
  if (!opened || document.hidden || !scene) return;
  const gap = last ? ms - last : 0;
  if (gap > 0 && gap < (low ? 30 : 14) && !still()) {
    refresh();
    return;
  }
  last = ms;
  const dt = Math.min(0.12, gap / 1000),
    quiet = still();
  if (!quiet && gap > 43 && gap < 400) slow++;
  else slow = Math.max(0, slow - 1);
  if (!low && slow > 12) {
    low = true;
    resize();
  }
  if (!quiet) {
    t += dt;
    if (!drag && ms > held && !flight && !panel) {
      elapsed += dt;
    }
    pan.x += (pointer.x - pan.x) * dt * 3;
    pan.y += (pointer.y - pan.y) * dt * 3;
  }
  if (playing) {
    const f = clamp((ms - playing) / 9000);
    date.value = Math.round(today * f);
    if (f === 1) playing = 0;
    selectDay();
  }
  if (quiet) skipIntro();
  if (intro < 1) {
    if (start === null) start = ms;
    intro = clamp((ms - start) / 3800);
    nav.style.opacity = ease((intro - 0.73) / 0.23);
    poem.style.opacity = ease((intro - 0.44) / 0.17) * (1 - ease((intro - 0.82) / 0.18));
  }
  sky.style.opacity = 0.045 + 0.955 * ease((intro - 0.15) / 0.52);
  sky.style.transform = 'translate(' + pan.x * 7 + 'px,' + pan.y * 6 + 'px) scale(1.03)';
  current = layout(w, h, ...phases(elapsed, spin, h > w * 1.08), ui.footer.y - ui.footer.h / 2);
  const points = current.bodies,
    labels = captions(w, h, points, sizes, current.moon, ui);
  current.labels = zen ? [] : labels;
  const moonButton = get('#moon');
  moonButton.style.left = current.moon.x + 'px';
  moonButton.style.top = current.moon.y + 'px';
  moonButton.style.opacity = nav.style.opacity;
  history.reveal =
    panel === album ||
    hover === 1 ||
    (!quiet && t < revealUntil) ||
    (pointer.x < -0.05 && pointer.y > 0.11 && pointer.y < 0.43);
  history.phase = moonPhase(
    panel === album ? history.date : Math.floor(Date.now() / 60000) * 60000
  );
  for (let i = 0; i < 3; i++) {
    const { x, y, r } = points[i],
      a = anchors[i],
      b = labels[i],
      hit = Math.max(44, r * 2);
    a.style.left = x + 'px';
    a.style.top = y + 'px';
    a.style.width = a.style.height = hit + 'px';
    const label = a.lastElementChild;
    label.style.left = b.x - x + hit / 2 + 'px';
    label.style.top = b.y - y + hit / 2 + 'px';
  }
  const clock = new Date();
  scene?.paint(
    current,
    t,
    intro,
    low,
    clock.getHours() + clock.getMinutes() / 60,
    hover,
    pan,
    history,
    !get('#legend').hidden
  );
  if (flight) {
    const f = ease((ms - flight.start) / 790),
      p = points[flight.index];
    space.style.transformOrigin = p.x + 'px ' + p.y + 'px';
    space.style.transform = 'scale(' + (1 + f * f * 6) + ')';
    space.style.opacity = 1 - ease((f - 0.72) / 0.28);
    if (f >= 1) {
      const url = flight.url;
      leave();
      if (url) location.assign(url);
      return;
    }
  }
  if ((!quiet && !panel) || playing || flight) refresh();
}
function skipIntro() {
  intro = 1;
  nav.style.opacity = 1;
  poem.style.opacity = 0;
}
function show(next) {
  if (flight) return;
  playing = 0;
  if (panel === album && next !== album) {
    date.value = today;
    selectDay();
  }
  panel = next;
  for (const p of [routes, form, album]) p.hidden = next !== p;
  nav.inert = !!next;
  get('#moon').inert = !!next;
  quick.setAttribute('aria-expanded', String(next === routes));
  rewind.setAttribute('aria-expanded', String(next === album));
  get('#legend').hidden = true;
  if (next === form) {
    for (const k of keys) form.elements[k].value = options[k];
    for (const k of ['still', 'touch', 'sound']) form.elements[k].checked = options[k];
    get('#status').textContent = demo ? 'Changes apply to this session.' : '';
  }
  if (next) next.querySelector('a,input,button')?.focus({ preventScroll: true });
  refresh();
}
function setZen(value) {
  show(null);
  zen = value;
  for (const el of [get('header'), get('footer'), nav, get('#portal'), get('#moon')])
    el.style.visibility = value ? 'hidden' : '';
  if (value) dialog.focus({ preventScroll: true });
  refresh();
}
function leave() {
  flight = null;
  opened = false;
  token++;
  cancelAnimationFrame(frame);
  frame = 0;
  drag = null;
  hover = -1;
  dialog.close();
  document.documentElement.removeAttribute('data-universe-open');
  document.dispatchEvent(new Event('universechange'));
}
function choose(i, event) {
  if (flight) {
    event.preventDefault();
    return;
  }
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  chime(i);
  const currentWorld = keys[i] === here && !standalone;
  const url = currentWorld ? '' : anchors[i].getAttribute('href');
  if (!currentWorld && (!(preview || publicDemo) || url !== previewRoutes[keys[i]])) return;
  event.preventDefault();
  show(null);
  if (still()) {
    leave();
    if (url) location.assign(url);
    return;
  }
  flight = { index: i, url, start: performance.now() };
  refresh();
}
function updateLinks() {
  for (const [i, a] of anchors.entries()) {
    const alt = routes.children[i];
    for (const item of [a, alt]) {
      const key = keys[i];
      if (key === here && !standalone) item.setAttribute('aria-current', 'page');
      item.href =
        (preview || publicDemo) && options[key] === defaults[key]
          ? previewRoutes[key]
          : options[key];
      item.target = '_blank';
      item.rel = 'noopener noreferrer';
      item.onclick = (e) => choose(i, e);
    }
  }
}
for (const [i, a] of anchors.entries()) {
  const alt = document.createElement('a');
  alt.textContent = a.textContent;
  routes.append(alt);
  a.onpointerenter = (e) => {
    if (e.pointerType !== 'touch') {
      hover = i;
      held = performance.now() + 850;
      refresh();
    }
  };
  a.onpointerleave = () => {
    hover = -1;
    refresh();
  };
  a.onfocus = () => {
    hover = i;
    if (a.matches(':focus-visible')) held = Infinity;
    refresh();
  };
  a.onblur = () => {
    held = 0;
    hover = -1;
    refresh();
  };
}
updateLinks();
get('#settings').onclick = () => show(panel === form ? null : form);
get('#cancel').onclick = () => show(null);
get('#reset').onclick = () => {
  for (const k of keys) form.elements[k].value = defaults[k];
};
form.onsubmit = (e) => {
  e.preventDefault();
  const values = {};
  for (const k of keys) {
    const field = form.elements[k];
    values[k] = valid(field.value.trim());
    if (!values[k]) {
      field.focus();
      get('#status').textContent = 'Use HTTPS addresses without credentials.';
      return;
    }
  }
  for (const k of ['still', 'touch', 'sound']) values[k] = form.elements[k].checked;
  options = values;
  updateLinks();
  chime(1);
  const overrides = { ...options };
  for (const k of keys) if (defaults[k] === options[k]) delete overrides[k];
  if (!write('options', overrides)) {
    get('#status').textContent = 'Storage unavailable. Changes apply only to this session.';
    return;
  }
  show(null);
};
get('#zen').onclick = () => setZen(true);
get('#portal').onclick = () => {
  const l = get('#legend');
  l.hidden = !l.hidden;
  chime(1);
  refresh();
};
quick.onclick = () => show(panel === routes ? null : routes);
get('#moon').onclick = rewind.onclick = () => show(panel === album ? null : album);
dialog.oncancel = (e) => {
  e.preventDefault();
  if (zen) setZen(false);
  else if (panel) show(null);
  else if (!standalone) leave();
};
dialog.addEventListener('keydown', (e) => {
  e.stopPropagation();
  if (intro < 1) skip();
  if (zen) {
    e.preventDefault();
    setZen(false);
  }
});
dialog.addEventListener(
  'wheel',
  () => {
    if (intro < 1) skip();
  },
  { passive: true }
);
let consume = false;
dialog.addEventListener(
  'pointerdown',
  (e) => {
    consume = intro < 1 || zen || Boolean(panel && space.contains(e.target));
    if (consume) {
      skip();
      if (zen) setZen(false);
      else if (panel) show(null);
      e.preventDefault();
      e.stopPropagation();
    }
  },
  true
);
dialog.addEventListener(
  'click',
  (e) => {
    if (consume && e.detail) {
      consume = false;
      e.stopPropagation();
      e.preventDefault();
    }
  },
  true
);
space.onpointerdown = (e) => {
  if (e.target !== space || flight) return;
  drag = { x: e.clientX, y: e.clientY, spin };
  space.setPointerCapture(e.pointerId);
};
space.onpointermove = (e) => {
  pointer.x = e.clientX / w - 0.5;
  pointer.y = e.clientY / h - 0.5;
  if (drag) {
    spin = drag.spin + ((e.clientX - drag.x) * 4) / w + ((e.clientY - drag.y) * 2) / h;
    refresh();
  }
};
space.onpointerup = space.onpointercancel = () => {
  drag = null;
};
window.addEventListener('resize', () => {
  if (opened) {
    resize();
    refresh();
  }
});
document.addEventListener('visibilitychange', () => {
  last = 0;
  refresh();
});
reduce.addEventListener('change', refresh);
async function enter() {
  if (opened) return;
  const id = ++token;
  opened = true;
  start = null;
  last = 0;
  held = 0;
  spin = 0;
  elapsed = 0;
  intro = still() || read('arrived', false) ? 1 : 0;
  if (!intro) write('arrived', true);
  space.style.transform = '';
  space.style.opacity = '1';
  nav.style.opacity = intro;
  document.documentElement.setAttribute('data-universe-open', '');
  document.dispatchEvent(new Event('universechange'));
  dialog.showModal();
  dialog.focus({ preventScroll: true });
  setZen(false);
  resize();
  selectDay();
  if (!scene) {
    const art = {};
    await Promise.all(
      [...root.querySelectorAll('img[id^=universe-]')].map(async (image) => {
        try {
          await image.decode();
          art[image.id.slice(9)] = image;
        } catch {}
      })
    );
    if (!opened || id !== token) return;
    scene = universeRenderer(art, canvas, sky);
    resize();
    refresh();
  }
}
document.addEventListener('universeopen', enter);
const trigger = document.querySelector('[data-worlds]');
if (trigger) {
  trigger.title = 'Universe home · YUTORI';
  trigger.setAttribute('aria-label', 'YUTORI universe home');
  const icon = get('#settings svg').cloneNode(true);
  icon.setAttribute('width', '21');
  icon.setAttribute('height', '21');
  icon.setAttribute('fill', 'none');
  icon.setAttribute('stroke', 'currentColor');
  icon.setAttribute('stroke-width', '1.55');
  trigger.replaceChildren(icon);
  if (!still() && icon.animate)
    icon.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], {
      duration: 50000,
      iterations: Infinity
    });
}
if (publicDemo)
  get('form small').textContent =
    'Default links open the public demos. Overrides apply to this tab.';

document.addEventListener('click', (e) => {
  const target = e.target.closest?.('[data-worlds],[data-world-settings]');
  if (!target) return;
  enter();
  if (target.hasAttribute('data-world-settings')) {
    skip();
    show(form);
  }
});

if (standalone) enter();

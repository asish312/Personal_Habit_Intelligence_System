import { el, button, glyph } from '../../shared/ui/index.mjs';
import { formatDay, formatValue } from '../../shared/presentation/index.mjs';

/** @typedef {{label:string,detail:string,observed:boolean,weight:number,hue:number}} Moment */
/** @typedef {import('../../../contracts/api.mjs').Snapshot} Snapshot */
/** @typedef {import('../../../contracts/api.mjs').Output<'observatory.get'>} Series */

/** Stable domain color, independent of activity order. @param {string} name */
export function domainHue(name) {
  let hash = 0;
  for (const char of name.toLowerCase()) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) | 0;
  return (hash >>> 0) % 360;
}

/** @param {Snapshot} snapshot */
export function domainMoments(snapshot) {
  /** @type {Map<string, {total:number,observed:number}>} */
  const groups = new Map();
  for (const activity of snapshot.activities) {
    const name = activity.dimension.trim() || 'Observations';
    const group = groups.get(name) || { total: 0, observed: 0 };
    group.total++;
    if (activity.count > 0 && activity.value !== null) group.observed++;
    groups.set(name, group);
  }
  return Array.from(groups, ([label, group]) => ({
    label,
    detail: group.observed + ' of ' + group.total + ' configured activities recorded',
    observed: group.observed > 0,
    weight: group.observed / group.total,
    hue: domainHue(label)
  })).sort((a, b) => a.label.localeCompare(b.label));
}

/** @param {Series} series @param {string} domain */
export function historyMoments(series, domain) {
  return series.points.map((point) => ({
    label: formatDay(point.date, { month: 'short', day: 'numeric', year: 'numeric' }),
    detail:
      point.value === null
        ? 'Not recorded'
        : formatValue(point.value, series.unit) +
          ' · ' +
          point.count +
          (point.count === 1 ? ' record' : ' records'),
    observed: point.value !== null,
    weight: point.value === null ? 0 : Math.min(1, Math.log2(1 + point.count) / 4),
    hue: domainHue(domain)
  }));
}

/** @param {number} progress @param {number} length */
export function momentIndex(progress, length) {
  return Math.max(0, Math.min(length - 1, Math.round(progress * (length - 1))));
}

/** @param {number} seed */
function noise(seed) {
  const n = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/** @param {number} hue @param {number} alpha @param {number} [light] */
function tint(hue, alpha, light = 68) {
  return 'hsla(' + hue + ', 68%, ' + light + '%, ' + alpha + ')';
}

/**
 * A bounded, read-only optical field. Its background filaments are decorative;
 * the foreground knots are the only data marks. All controls are ordinary DOM.
 * @param {HTMLCanvasElement} canvas @param {Moment[]} moments @param {()=>number} selection
 * @param {boolean} historical
 */
function renderField(canvas, moments, selection, historical) {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0,
    visible = false,
    disposed = false,
    last = 0,
    camera = selection(),
    palette = moments[selection()]?.hue ?? 197,
    pointerGlow = 0,
    pointerX = 0,
    pointerY = 0,
    width = 1,
    height = 1;
  const count = Math.max(1, moments.length);
  const particles = Array.from({ length: 1600 }, (_, i) => ({
    u: noise(i * 7 + 1),
    v: (noise(i * 7 + 2) + noise(i * 7 + 6) - 1) * 0.68,
    size: 0.3 + noise(i * 7 + 3) * 1.25,
    phase: noise(i * 7 + 4) * Math.PI * 2,
    alpha: 0.22 + noise(i * 7 + 5) * 0.65
  }));
  const motion = () => !media.matches && document.documentElement.dataset.motion !== 'false';

  /** @param {number} time */
  function paint(time) {
    if (!ctx || disposed) return;
    const active = moments[selection()];
    const moving = motion();
    const dateFraction = selection() / Math.max(1, count - 1);
    const shift = historical ? 100 * (dateFraction - 0.5) : 0;
    const targetHue = ((active?.hue ?? 197) + shift + 360) % 360;
    const hueDelta = ((targetHue - palette + 540) % 360) - 180;
    palette = (palette + hueDelta * (moving ? 0.07 : 1) + 360) % 360;
    const hue = palette;
    const t = moving ? time * 0.00013 : 0;
    camera += (selection() - camera) * (moving ? 0.085 : 1);
    const focus = !historical || count === 1 ? 0.5 : camera / (count - 1);
    const zoom = historical ? 1.08 + focus * 0.85 : 0.7;
    // Map both endpoints to the visible edges while zooming around the selected day.
    const lens = zoom * 0.9;
    const left = Math.atan(focus * lens),
      span = left + Math.atan((1 - focus) * lens);
    const cx = width * 0.5;
    const cy = height * 0.51;
    ctx.fillStyle = '#020411';
    ctx.fillRect(0, 0, width, height);
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height) * 0.65);
    glow.addColorStop(0, tint(hue, 0.34, 43));
    glow.addColorStop(0.48, tint(hue + 40, 0.13, 35));
    glow.addColorStop(1, 'rgba(7,10,16,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    /** @param {number} u @param {number} v */
    function position(u, v) {
      const angle = (u - focus) * 4.5;
      const depth = 1 / (1.15 + Math.abs(u - focus) * 1.6);
      return {
        x:
          width * (0.055 + (0.89 * (left + Math.atan((u - focus) * lens))) / span) +
          pointerX * depth * 8,
        y:
          cy +
          Math.sin(angle * 1.25 + t) * height * 0.125 +
          v * height * depth * zoom * 0.78 +
          pointerY * depth * 6,
        depth
      };
    }

    // Layered spectral filaments remain ambient rather than synthetic observations.
    ctx.globalCompositeOperation = 'screen';
    const spectrum = ctx.createLinearGradient(0, height, width, 0);
    spectrum.addColorStop(0, tint(hue + 50, 0.12, 62));
    spectrum.addColorStop(0.43, tint(hue, 0.58, 72));
    spectrum.addColorStop(0.75, tint(hue - 45, 0.36, 69));
    spectrum.addColorStop(1, tint(hue + 20, 0.04, 65));
    for (let band = 0; band < 33; band++) {
      ctx.beginPath();
      for (let step = 0; step <= 56; step++) {
        const u = (step / 56) * 1.4 - 0.2;
        const v = (band - 16) * 0.018 + Math.sin(u * 9 + band * 0.24 + t) * 0.13;
        const p = position(u, v);
        if (step === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = band % 6 === 0 ? spectrum : tint(hue + band * 3 - 45, 0.13);
      ctx.lineWidth = band % 6 === 0 ? 1.15 : 0.65;
      ctx.stroke();
    }
    for (const particle of particles) {
      const p = position(particle.u, particle.v + Math.sin(particle.phase + t * 3) * 0.025);
      if (p.x < -4 || p.x > width + 4 || p.y < 0 || p.y > height) continue;
      ctx.fillStyle = tint(hue + particle.v * 100, particle.alpha * p.depth, 76);
      ctx.fillRect(p.x, p.y, particle.size * p.depth, particle.size * p.depth);
    }
    ctx.globalCompositeOperation = 'source-over';
    if (moving && pointerGlow) {
      const x = cx + pointerX * width;
      const y = height * (0.5 + pointerY);
      const light = ctx.createRadialGradient(x, y, 0, x, y, 90);
      light.addColorStop(0, tint(hue, 0.12 * pointerGlow, 74));
      light.addColorStop(1, tint(hue, 0));
      ctx.fillStyle = light;
      ctx.fillRect(x - 90, y - 90, 180, 180);
    }

    // One foreground mark per configured domain or actual date. Missing stays hollow.
    moments.forEach((moment, i) => {
      const u = count === 1 ? 0.5 : i / (count - 1);
      const p = position(u, 0);
      if (p.x < -30 || p.x > width + 30) return;
      const selected = i === selection();
      const radius = (selected ? 6 : 2.5) + moment.weight * 3;
      if (moment.observed) {
        const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius * 4);
        halo.addColorStop(0, tint(moment.hue, 0.48, 82));
        halo.addColorStop(1, tint(moment.hue, 0));
        ctx.fillStyle = halo;
        ctx.fillRect(p.x - radius * 4, p.y - radius * 4, radius * 8, radius * 8);
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = selected ? '#f4f5f6' : tint(moment.hue, 0.8);
      ctx.lineWidth = selected ? 1.5 : 0.8;
      if (moment.observed) {
        ctx.fillStyle = tint(moment.hue, 0.9, 85);
        ctx.fill();
      }
      ctx.stroke();
    });
    const shade = ctx.createLinearGradient(0, 0, 0, height);
    shade.addColorStop(0, 'rgba(7,10,16,0.45)');
    shade.addColorStop(0.35, 'rgba(7,10,16,0)');
    shade.addColorStop(0.72, 'rgba(7,10,16,0)');
    shade.addColorStop(1, 'rgba(7,10,16,0.65)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, width, height);
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }

  /** @param {number} time */
  function tick(time) {
    frame = 0;
    if (!visible || document.hidden || disposed) return;
    if (time - last >= 32) {
      last = time;
      paint(time);
    }
    if (motion()) frame = requestAnimationFrame(tick);
  }

  function refresh() {
    stop();
    if (disposed) return;
    paint(performance.now());
    if (visible && !document.hidden && motion()) frame = requestAnimationFrame(tick);
  }

  function resize() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    width = box.width;
    height = box.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    refresh();
  }

  const resizeObserver = new ResizeObserver(resize);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) refresh();
    else stop();
  });
  const removal = new MutationObserver(() => {
    if (!canvas.isConnected) {
      disposed = true;
      stop();
      resizeObserver.disconnect();
      intersection.disconnect();
      removal.disconnect();
      document.removeEventListener('visibilitychange', refresh);
      media.removeEventListener('change', refresh);
    }
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!motion() || event.pointerType === 'touch') return;
    pointerGlow = 1;
    const box = canvas.getBoundingClientRect();
    pointerX = (event.clientX - box.left) / Math.max(1, box.width) - 0.5;
    pointerY = (event.clientY - box.top) / Math.max(1, box.height) - 0.5;
  });
  canvas.addEventListener('pointerleave', () => {
    pointerGlow = 0;
    pointerX = 0;
    pointerY = 0;
  });
  canvas.addEventListener('journey-change', refresh);
  document.addEventListener('visibilitychange', refresh);
  media.addEventListener('change', refresh);
  resizeObserver.observe(canvas);
  intersection.observe(canvas);
  // Wait until the page has mounted before treating disconnection as disposal.
  requestAnimationFrame(() => {
    if (!canvas.isConnected) {
      disposed = true;
      stop();
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', refresh);
      media.removeEventListener('change', refresh);
      return;
    }
    removal.observe(document.body, { childList: true, subtree: true });
    resize();
  });
}

/**
 * @param {Moment[]} moments @param {string} title @param {boolean} historical
 * @param {(index:number)=>void} open @param {(index:number)=>void} [onSelect]
 */
function scene(moments, title, historical, open, onSelect = () => {}) {
  const root = el('section', '', 'journey');
  const stage = el('div', '', 'journey-stage');
  const canvas = el('canvas', '', 'journey-canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const heading = el('div', '', 'journey-heading');
  heading.append(el('span', historical ? 'THE JOURNEY / EVIDENCE' : 'YUTORI / LIVE EVIDENCE'));
  heading.append(el('h2', title));
  const readout = el('div', '', 'journey-readout');
  const label = el('strong'),
    detail = el('p');
  readout.append(label, detail);
  stage.append(canvas, heading, readout);
  root.append(stage);
  if (!moments.length) {
    label.textContent = 'No configured evidence';
    detail.textContent = 'The environment does not invent observations.';
    return root;
  }
  let selected = historical ? moments.length - 1 : 0;
  const input = el('input');
  input.type = 'range';
  input.min = '0';
  input.max = String(moments.length - 1);
  input.step = '1';
  const inputLabel = historical ? 'Travel through recorded dates' : 'Select life domain';
  input.setAttribute('aria-label', inputLabel);
  const prev = button('←', () => seek(selected - 1)),
    next = button('→', () => seek(selected + 1));
  prev.setAttribute('aria-label', 'Previous evidence');
  next.setAttribute('aria-label', 'Next evidence');
  const controls = el('div', '', 'journey-controls');
  controls.append(prev, input, next);
  const actionLabel = historical ? 'Open selected date' : 'Open Life Patterns';
  const action = button(actionLabel, () => open(selected));
  const footer = el('div', '', 'journey-footer');
  const legend = el('small', 'Filled = recorded · hollow = unknown');
  footer.append(legend, action);
  const track = el('div', '', 'journey-track');
  const sticky = el('div', '', 'journey-sticky');
  sticky.append(stage, controls, footer);
  track.append(sticky);
  root.replaceChildren(track);

  /** @param {number} index */
  function select(index) {
    selected = Math.max(0, Math.min(moments.length - 1, index));
    const moment = moments[selected];
    input.value = String(selected);
    input.setAttribute('aria-valuetext', moment.label + ' · ' + moment.detail);
    label.textContent = moment.label;
    detail.textContent = moment.detail;
    prev.disabled = selected === 0;
    next.disabled = selected === moments.length - 1;
    canvas.dispatchEvent(new Event('journey-change'));
    onSelect(selected);
  }

  const stickyTop = () => parseFloat(getComputedStyle(sticky).top) || 0;
  function syncScroll() {
    if (track.dataset.travel !== 'true') return;
    const travel = track.offsetHeight - sticky.offsetHeight;
    if (travel <= 0) return;
    const progress = (stickyTop() - track.getBoundingClientRect().top) / travel;
    const index = momentIndex(progress, moments.length);
    if (index !== selected) select(index);
  }

  /** @param {number} index */
  function seek(index) {
    select(index);
    if (track.dataset.travel !== 'true') return;
    const travel = track.offsetHeight - sticky.offsetHeight;
    const fraction = selected / Math.max(1, moments.length - 1);
    const top =
      window.scrollY + track.getBoundingClientRect().top - stickyTop() + fraction * travel;
    window.scrollTo(0, top);
  }

  input.addEventListener('input', () => {
    seek(Number(input.value));
  });
  if (historical && moments.length > 1) {
    const toggle = button('Scroll through time', () => {
      const enabled = track.dataset.travel !== 'true';
      track.dataset.travel = String(enabled);
      toggle.textContent = enabled ? 'Exit scroll journey' : 'Scroll through time';
      toggle.setAttribute('aria-pressed', String(enabled));
      if (enabled) {
        window.addEventListener('scroll', syncScroll, { passive: true });
        window.scrollTo(0, window.scrollY + track.getBoundingClientRect().top - stickyTop());
        syncScroll();
      } else {
        window.removeEventListener('scroll', syncScroll);
      }
    });
    toggle.setAttribute('aria-pressed', 'false');
    sticky.append(toggle);
    const removal = new MutationObserver(() => {
      if (!root.isConnected) {
        window.removeEventListener('scroll', syncScroll);
        removal.disconnect();
      }
    });
    requestAnimationFrame(() => {
      if (root.isConnected) removal.observe(document.body, { childList: true, subtree: true });
    });
  }
  select(selected);
  renderField(canvas, moments, () => selected, true);
  return root;
}

// The same sky survives synchronous snapshot replacements. Only the data bindings change.
let chosenDomain = '';
const worlds = ['Horizon', 'Canopy', 'Orbit', 'Weave'];
let perspective = 'Horizon';
/** @param {string} name */
export function validWorld(name) {
  return worlds.includes(name) ? name : 'Horizon';
}
/** @type {{stage:HTMLDivElement,moments:Moment[],pick:(index:number)=>void,index:number}|undefined} */
let orbit;

/** @param {Snapshot} snapshot @param {()=>void} explore @param {(id:string)=>void} capture @param {(id:string)=>void} showWeek @param {()=>void} journal */
export function dailyJourney(snapshot, explore, capture, showWeek, journal) {
  perspective = validWorld(document.documentElement.dataset.world || '');
  const moments = domainMoments(snapshot);
  const root = el('section', '', 'journey home-sky');
  if (!moments.length) {
    root.append(
      el('p', 'No life domains configured yet.', 'sub'),
      button('Open Life Patterns', explore)
    );
    return root;
  }
  const rail = el('div', '', 'domain-path');
  rail.setAttribute('role', 'group');
  rail.setAttribute('aria-label', 'Select life domain');
  const evidence = el('div', '', 'domain-values');
  evidence.setAttribute('aria-live', 'polite');
  const buttons = moments.map((m, i) => {
    const b = button(m.label, () => pick(i), 'domain-choice');
    b.dataset.observed = String(m.observed);
    b.style.setProperty('--light', tint(m.hue, 1, 80));
    rail.append(b);
    return b;
  });
  if (!orbit || !orbit.stage.isConnected || orbit.moments.length !== moments.length) {
    const stage = el('div', '', 'journey-stage');
    const canvas = el('canvas', '', 'journey-canvas');
    canvas.setAttribute('aria-hidden', 'true');
    stage.append(canvas);
    const model = { stage, moments, pick, index: 0 };
    orbit = model;
    canvas.addEventListener('pick', (e) => {
      if (e instanceof CustomEvent) model.pick(e.detail);
    });
    orbitField(canvas, model.moments, () => model.index);
  }
  const current = orbit;
  current.moments.splice(0, current.moments.length, ...moments);
  current.pick = pick;
  current.stage.querySelectorAll('.knot').forEach((node, i) => {
    if (!(node instanceof HTMLButtonElement)) return;
    const m = moments[i];
    node.disabled = false;
    node.replaceChildren(el('span', m.label, 'pin-label'));
    node.title = m.label + ' · ' + m.detail;
    node.setAttribute('aria-label', node.title);
    node.dataset.observed = String(m.observed);
    node.style.setProperty('--light', tint(m.hue, 1, 82));
  });
  function refresh() {
    current.stage.querySelector('canvas')?.dispatchEvent(new Event('journey-change'));
  }
  /** @param {number} index */
  function pick(index) {
    const m = moments[index];
    chosenDomain = m.label;
    current.index = index;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
    if (rail.isConnected && rail.scrollWidth > rail.clientWidth)
      rail.scrollLeft =
        buttons[index].offsetLeft - (rail.clientWidth - buttons[index].offsetWidth) / 2;
    evidence.replaceChildren();
    const subset = snapshot.activities.filter(
      (a) => (a.dimension.trim() || 'Observations') === m.label
    );
    for (const a of subset) {
      const row = button('', () => capture(a.id), 'journey-record');
      const value =
        a.value === null
          ? 'Not recorded'
          : a.type === 'TEXT'
            ? 'Entry recorded'
            : formatValue(a.value, a.unit);
      row.append(el('span', a.name), el('strong', value));
      row.disabled = !snapshot.writesEnabled || snapshot.day > snapshot.today;
      const item = el('div', '', 'domain-item');
      item.append(row);
      if (a.type === 'NUMBER' && snapshot.day <= snapshot.today) {
        const history = button('', () => showWeek(a.id), 'to-history');
        history.append(glyph('chart'));
        history.title = 'View ' + a.name + ' through time';
        history.setAttribute('aria-label', history.title);
        item.append(history);
      } else if (a.type === 'TEXT') {
        const book = button('', journal, 'to-history');
        book.append(glyph('book'));
        book.title = 'Open Journal for this day';
        book.setAttribute('aria-label', book.title);
        item.append(book);
      }
      evidence.append(item);
    }
    refresh();
  }
  const switcher = el('div', '', 'perspective');
  switcher.setAttribute('role', 'group');
  switcher.setAttribute('aria-label', 'Choose a world');
  const choices = worlds.map((name) => {
    const b = button('', () => change(name));
    const disc = el('span', '', 'world-icon');
    disc.append(glyph(name.toLowerCase()));
    b.append(disc, el('span', name));
    switcher.append(b);
    return b;
  });
  /** @param {string} next */
  function change(next) {
    perspective = next;
    document.documentElement.dataset.world = next;
    choices.forEach((b, i) => b.setAttribute('aria-pressed', String(worlds[i] === next)));
    try {
      localStorage.setItem('yutori-world', next);
    } catch {}
    refresh();
  }
  const journey = button(
    'Travel through time',
    () => {
      const activity = snapshot.activities.find(
        (a) => a.type === 'NUMBER' && (a.dimension.trim() || 'Observations') === chosenDomain
      );
      showWeek(activity?.id || '');
    },
    'travel-link'
  );
  journey.append(glyph('down'));
  journey.hidden =
    !snapshot.activities.some((a) => a.type === 'NUMBER') || snapshot.day > snapshot.today;
  const controls = el('div', '', 'world-controls');
  controls.append(switcher, journey);
  root.append(current.stage, rail, evidence, controls);
  change(perspective);
  pick(
    Math.max(
      0,
      moments.findIndex((m) => m.label === chosenDomain)
    )
  );
  requestAnimationFrame(() => {
    if (rail.isConnected)
      rail.scrollLeft =
        buttons[current.index].offsetLeft -
        (rail.clientWidth - buttons[current.index].offsetWidth) / 2;
  });
  return root;
}
/** @param {Series} data @param {string} domain @param {(day:string)=>void} openDay */
export function historicalJourney(data, domain, openDay) {
  return scene(historyMoments(data, domain), 'A passage through time', true, (index) => {
    const point = data.points[index];
    if (point) openDay(point.date);
  });
}
// Positions also drive the keyboard and pointer controls before any frame paints.
function landscapeSlots() {
  const grove = perspective === 'Canopy';
  const coords = grove
    ? [
        [0.61, 0.29],
        [0.19, 0.59],
        [0.86, 0.76],
        [0.38, 0.12],
        [0.43, 0.85],
        [0.83, 0.45]
      ]
    : [
        [0.79, 0.23],
        [0.17, 0.47],
        [0.59, 0.78],
        [0.42, 0.14],
        [0.15, 0.85],
        [0.88, 0.57]
      ];
  return coords;
}

/** @param {number} k @param {number} total */
function weaveAngle(k, total) {
  return (6.283 * k) / Math.min(6, total) - 0.6;
}
/** Draw a projected path of light around the data points. The tails and blooms are ambient.
 * @param {CanvasRenderingContext2D} ctx @param {HTMLButtonElement[]} knots @param {Moment[]} moments
 * @param {number} w @param {number} h @param {number} t @param {number} index @param {number} tilt */
function landscape(ctx, knots, moments, w, h, t, index, tilt) {
  const slots = landscapeSlots();
  for (let i = 0; i < knots.length; i++) {
    if (knots[i].hidden) continue;
    const k = moments.length > 6 ? (i - index + moments.length) % moments.length : i;
    const [ax, ay] = slots[k];
    const x = w * ax,
      y = h * ay,
      moment = moments[i];
    const glow = ctx.createRadialGradient(x, y, 0, x, y, i === index ? 56 : 32);
    glow.addColorStop(0, tint(moment.hue, 0.72, 88));
    glow.addColorStop(0.18, tint(moment.hue, 0.28));
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 60, y - 60, 120, 120);
    ctx.fillStyle = tint(moment.hue, 0.92, 84);
    for (let j = 0; j < 100; j++) {
      const a = noise(j) * Math.PI * 2 + t * (0.12 + noise(j + 42) * 0.24);
      const d = 17 + noise(j + 4) * 42;
      const u = d * Math.cos(a) + tilt * 9,
        v = d * 0.38 * Math.sin(a);
      ctx.globalAlpha = 0.28 + noise(j + 14) * 0.69;
      ctx.fillRect(x + u * 0.93 + v * 0.36, y - u * 0.36 + v * 0.93, j % 9 ? 1 : 2, 1.4);
    }
    ctx.globalAlpha = 1;
    if (i === index) {
      // A drifting arc traces the selected light toward the water.
      for (let j = 0; j < 260; j++) {
        const p = (noise(j) + t * 0.042) % 1;
        const spread = noise(j + 33) - 0.5;
        const u = x + (w * 0.45 - x) * p + w * 0.12 * Math.sin(p * 5) + spread * 20 * p;
        const v = y + (h - y) * p + Math.sin(p * 12 + t * 0.6) * p * 14 + spread * 15;
        ctx.globalAlpha = Math.sin(p * Math.PI) * (0.55 + 0.45 * moment.weight);
        ctx.fillRect(u, v, j % 8 ? 1 : 2, 1.6);
      }
      ctx.globalAlpha = 1;
    }
  }
}

/** Project a tilted disk in two passes around its opaque core.
 * @param {HTMLCanvasElement} canvas @param {Moment[]} moments @param {()=>number} selection */
function orbitField(canvas, moments, selection) {
  const ctx = canvas.getContext('2d');
  const host = canvas.parentElement;
  if (!ctx || !host) return;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const knots = moments.map((m, i) => {
    const knot = button(
      '',
      () => {
        canvas.dispatchEvent(new CustomEvent('pick', { detail: i }));
      },
      'knot'
    );
    knot.title = m.label + ' · ' + m.detail;
    knot.setAttribute('aria-label', knot.title);
    knot.dataset.observed = String(m.observed);
    knot.style.setProperty('--light', tint(m.hue, 1, 82));
    host.append(knot);
    return knot;
  });
  const particles = Array.from({ length: 9000 }, (_, i) => {
    const spread = noise(i + 99);
    return [
      noise(i) * 6.283,
      0.46 + spread * spread * 0.9,
      (noise(i + 183) - 0.5) * (0.018 + spread * 0.13),
      noise(i + 301)
    ];
  });
  let last = 0,
    frame = 0,
    visible = false,
    px = 0,
    tilt = 0;
  // Lay out the buttons immediately, even when a browser defers visibility
  // notifications or motion is off. Dimensions only affect the Orbit projection.
  function place() {
    const w = host?.clientWidth || 320,
      h = host?.clientHeight || 190;
    const index = selection(),
      count = moments.length,
      slots = landscapeSlots();
    const angle = -0.37 + tilt * 0.18;
    const radius = Math.min(w * 0.36, h * 0.62);
    knots.forEach((node, i) => {
      const k = count > 6 ? (i - index + count) % count : i;
      node.hidden = k >= 6;
      node.setAttribute('aria-pressed', String(i === index));
      if (node.hidden) return;
      let [x, y] = slots[k];
      if (perspective === 'Weave') {
        const a = weaveAngle(k, count);
        x = 0.5 + Math.cos(a) * 0.34;
        y = 0.47 + Math.sin(a) * 0.34;
      } else if (perspective === 'Orbit') {
        const a = 0.98 + (k * 6.283) / Math.min(6, count);
        const u = radius * Math.cos(a),
          v = radius * 0.31 * Math.sin(a);
        x = 0.5 + (u * Math.cos(angle) - v * Math.sin(angle)) / w;
        y = 0.47 + (u * Math.sin(angle) + v * Math.cos(angle)) / h;
      }
      node.style.left = x * 100 + '%';
      node.style.top = y * 100 + '%';
      node.dataset.side = x > 0.55 ? 'left' : 'right';
    });
  }
  function refresh() {
    if (visible && !frame && !document.hidden) frame = requestAnimationFrame(draw);
  }
  /** @param {number} time */
  function draw(time) {
    frame = 0;
    if (!ctx || !host || !visible || document.hidden) return;
    const still = media.matches || document.documentElement.dataset.motion === 'false';
    if (!still && time - last < 40) {
      refresh();
      return;
    }
    last = time;
    const w = host.clientWidth,
      h = host.clientHeight;
    const scale = Math.min(devicePixelRatio, 1.6);
    if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const index = selection(),
      m = moments[index];
    const t = still ? 0 : time / 1000;
    const previousTilt = tilt;
    tilt += ((still ? 0 : px) - tilt) * 0.08;
    if (perspective === 'Horizon' || perspective === 'Canopy') {
      landscape(ctx, knots, moments, w, h, t, index, tilt);
      if (!still) refresh();
      return;
    }
    const R = Math.min(w * 0.36, h * 0.62);
    const angle = -0.37 + tilt * 0.18;
    ctx.translate(w / 2, h * 0.47);
    const count = w < 480 ? 3400 : particles.length;
    const visibleCount = Math.min(6, moments.length);
    if (perspective === 'Weave') {
      const span = Math.min(w * 0.39, h * 0.39);
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, span * 0.8);
      glow.addColorStop(0, '#fff');
      glow.addColorStop(0.04, '#fff3c5');
      glow.addColorStop(0.18, '#fdb27666');
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(-span, -span, span * 2, span * 2);
      ctx.globalCompositeOperation = 'lighter';
      knots.forEach((node, i) => {
        if (node.hidden) return;
        const k = moments.length > 6 ? (i - index + moments.length) % moments.length : i;
        const a = weaveAngle(k, moments.length);
        const x = Math.cos(a) * w * 0.34,
          y = Math.sin(a) * h * 0.34;
        const moment = moments[i];
        ctx.strokeStyle = tint(moment.hue, 0.12);
        for (let k = 0; k < 22; k++) {
          const bend = span * (0.2 + 0.2 * Math.sin(t * 0.35 + k * 0.31 + i));
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(
            x * 0.45 - y * 0.45,
            y * 0.45 + x * 0.45,
            x + bend * Math.cos(a + 2),
            y + bend * Math.sin(a + 2),
            x,
            y
          );
          ctx.stroke();
        }
        ctx.fillStyle = tint(moment.hue, 0.68, 76);
        for (let j = 0; j < Math.floor((count / visibleCount) * 0.55); j++) {
          const [phase, b, c, d] = particles[j];
          const distance = span * (0.035 + (b - 0.46) * 0.34);
          const angle = phase * 0.24 + distance * 0.13 + t * 0.19 + i + (j % 3) * 2.094;
          ctx.fillRect(
            x + Math.cos(angle) * distance + c * span,
            y + Math.sin(angle) * distance * 0.72 + c * span,
            d * 1.65,
            d * 1.65
          );
        }
      });
      ctx.globalCompositeOperation = 'source-over';
      if (!still) refresh();
      return;
    }
    ctx.rotate(angle);
    const r = R * 0.45;
    const halo = ctx.createRadialGradient(0, 0, r * 0.92, 0, 0, Math.min(R * 1.35, h * 0.46));
    halo.addColorStop(0, '#fff2d9');
    halo.addColorStop(0.035, '#ffb883aa');
    halo.addColorStop(0.18, tint(m.hue, 0.1 + m.weight * 0.13));
    halo.addColorStop(0.54, '#8260ef22');
    halo.addColorStop(1, 'transparent');
    ctx.fillStyle = halo;
    ctx.fillRect(-2 * R, -2 * R, 4 * R, 4 * R);

    for (let pass = 0; pass < 2; pass++) {
      if (pass) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = '#d1ae82';
        ctx.fillRect(-r, -r, r * 2, r * 2);
        for (let j = 0; j < 120; j++) {
          const v = j / 60 - 1;
          const intensity =
            0.54 + 0.17 * Math.cos(v * 14) + 0.13 * Math.sin(v * 41) + noise(j) * 0.15;
          ctx.strokeStyle = 'hsl(' + (31 + 7 * v) + ' 51% ' + intensity * 85 + '%)';
          ctx.lineWidth = r / 47;
          ctx.beginPath();
          ctx.moveTo(-r, v * r);
          ctx.quadraticCurveTo(0, (v + 0.38 * (1 - v * v)) * r, r, v * r);
          ctx.stroke();
        }
        const planet = ctx.createRadialGradient(
          -r * 0.84,
          -r * 0.58,
          0,
          -r * 0.94,
          -r * 0.5,
          r * 1.96
        );
        planet.addColorStop(0, '#ffefc8');
        planet.addColorStop(0.31, '#ffdfaa77');
        planet.addColorStop(0.54, '#28183060');
        planet.addColorStop(0.72, '#080819ed');
        planet.addColorStop(1, '#010107');
        ctx.fillStyle = planet;
        ctx.fillRect(-r, -r, 2 * r, 2 * r);
        ctx.restore();
      }
      for (let j = 0; j < 106; j++) {
        ctx.strokeStyle = j > 66 && j < 72 ? 'transparent' : j < 67 ? '#ffe0b54f' : '#fff3dc24';
        ctx.lineWidth = j === 4 ? 1.3 : 0.5;
        const radius = R * (0.54 + j * 0.006);
        ctx.beginPath();
        ctx.ellipse(
          0,
          0,
          radius,
          radius * 0.31,
          0,
          pass ? 0 : Math.PI,
          pass ? Math.PI : 2 * Math.PI
        );
        ctx.stroke();
      }
      for (let i = 0; i < count; i++) {
        const [a, b, c, d] = particles[i];
        const theta = a + (t * 0.08) / b;
        const z = Math.sin(theta);
        if ((z > 0 ? 1 : 0) !== pass) continue;
        const x = R * b * Math.cos(theta),
          y = R * (b * z * 0.31 + c + 0.016 * Math.sin(3 * theta + b * 19 + t * 0.25));
        ctx.fillStyle = b < 0.64 ? '#ffd0a0' : d > 0.52 ? '#fff6ea' : '#b4afff';
        ctx.globalAlpha = (0.16 + d * 0.8) * (1.4 - b * 0.65);
        const size = 0.45 + d * d * 1.55;
        ctx.fillRect(x, y, size, size * 0.8);
      }
      ctx.globalAlpha = 1;
    }
    if (Math.abs(tilt - previousTilt) > 0.0001) place();
    if (!still) refresh();
  }
  host.addEventListener('pointermove', (e) => {
    px = (e.clientX - host.getBoundingClientRect().left) / host.clientWidth - 0.5;
  });
  host.addEventListener('pointerleave', () => {
    px = 0;
  });
  canvas.addEventListener('journey-change', () => {
    place();
    const sky = document.querySelector('.space');
    if (sky instanceof HTMLElement) sky.dataset.hue = String(moments[selection()].hue);
    refresh();
  });
  const observer = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    refresh();
  });
  const resize = new ResizeObserver(() => {
    place();
    refresh();
  });
  const removal = new MutationObserver(() => {
    if (canvas.isConnected) return;
    visible = false;
    observer.disconnect();
    resize.disconnect();
    removal.disconnect();
    media.removeEventListener('change', refresh);
    document.removeEventListener('visibilitychange', refresh);
  });
  queueMicrotask(() => {
    if (!host.isConnected) return;
    place();
    observer.observe(host);
    resize.observe(host);
    removal.observe(document.body, { childList: true, subtree: true });
    media.addEventListener('change', refresh);
    document.addEventListener('visibilitychange', refresh);
  });
  canvas.dispatchEvent(new Event('journey-change'));
}

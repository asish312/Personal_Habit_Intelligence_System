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

/** @typedef {import('../../../contracts/api.mjs').Snapshot} Snapshot */
const colors = ['#a4e6d4', '#e9cb93', '#c4b0f4', '#87c6ed', '#eab0d2', '#a6d79d'];

/** @param {Snapshot|null} snapshot */
export function worldEvidence(snapshot) {
  /** @type {Map<string,{name:string,observed:number,total:number,color:string}>} */
  const groups = new Map();
  for (const activity of snapshot?.activities || []) {
    const name = activity.dimension.trim() || 'Observations';
    const group = groups.get(name) || {
      name,
      observed: 0,
      total: 0,
      color: colors[groups.size % colors.length]
    };
    group.total++;
    if (activity.count > 0 && activity.value !== null) group.observed++;
    groups.set(name, group);
  }
  return Array.from(groups.values());
}

/** @param {number} seed */
function random(seed) {
  const v = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

/** @param {CanvasRenderingContext2D} c @param {number} x @param {number} y @param {number} r @param {string} color */
function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, Math.max(1, r));
  g.addColorStop(0, color);
  g.addColorStop(1, 'transparent');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

/** @param {CanvasRenderingContext2D} c @param {number} x @param {number} y @param {number} r */
function planet(c, x, y, r) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.28);
  for (let pass = 0; pass < 2; pass++) {
    if (pass === 1) {
      c.save();
      c.rotate(0.28);
      c.beginPath();
      c.arc(0, 0, r, 0, Math.PI * 2);
      c.clip();
      const g = c.createLinearGradient(-r, -r, r, r);
      g.addColorStop(0, '#f0d9b2');
      g.addColorStop(0.35, '#c4aa85');
      g.addColorStop(0.72, '#776a5d');
      g.addColorStop(1, '#121928');
      c.fillStyle = g;
      c.fillRect(-r, -r, r * 2, r * 2);
      for (let i = 0; i < 118; i++) {
        const yy = -r + (i * r) / 59;
        c.strokeStyle = i % 3 === 0 ? '#382c263d' : '#fff2ce26';
        c.lineWidth = r * (0.005 + random(i) * 0.023);
        c.beginPath();
        c.moveTo(-r, yy);
        c.bezierCurveTo(-r * 0.3, yy + r * 0.15, r * 0.4, yy + r * 0.13, r, yy);
        c.stroke();
      }
      const shadow = c.createRadialGradient(-r * 0.4, -r * 0.3, r * 0.2, 0, 0, r * 1.1);
      shadow.addColorStop(0, 'transparent');
      shadow.addColorStop(0.65, '#06112122');
      shadow.addColorStop(1, '#030815bd');
      c.fillStyle = shadow;
      c.fillRect(-r, -r, r * 2, r * 2);
      c.restore();
    }
    for (let i = 0; i < 70; i++) {
      const radius = r * (1.24 + i * 0.019);
      c.strokeStyle =
        i > 37 && i < 43 ? '#11182378' : 'rgba(237,211,172,' + (0.13 + random(i + 44) * 0.43) + ')';
      c.lineWidth = Math.max(0.5, r * 0.019);
      c.beginPath();
      c.ellipse(
        0,
        0,
        radius,
        radius * 0.31,
        0,
        pass === 0 ? Math.PI : 0,
        pass === 0 ? Math.PI * 2 : Math.PI
      );
      c.stroke();
    }
  }
  c.restore();
}

/** @param {CanvasRenderingContext2D} c @param {number} x @param {number} y @param {number} len @param {number} angle @param {number} depth @param {number} seed */
function branch(c, x, y, len, angle, depth, seed) {
  const nx = x + Math.cos(angle) * len;
  const ny = y + Math.sin(angle) * len;
  const g = c.createLinearGradient(x, y, nx, ny);
  g.addColorStop(0, '#171c20');
  g.addColorStop(0.55, '#75624f');
  g.addColorStop(1, depth < 3 ? '#bfac88' : '#403a34');
  c.strokeStyle = g;
  c.lineWidth = Math.max(0.7, len * 0.13);
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo((x + nx) / 2 + (random(seed) - 0.5) * len * 0.6, (y + ny) / 2, nx, ny);
  c.stroke();
  if (depth === 0) {
    for (let i = 0; i < 16; i++) {
      const px = nx + (random(seed + i * 7) - 0.5) * len * 3.2;
      const py = ny + (random(seed + i * 11) - 0.5) * len * 2;
      c.fillStyle = ['#477e747a', '#9cc7a895', '#d6cfab9a', '#d9a5c27a'][i % 4];
      c.beginPath();
      c.ellipse(px, py, Math.max(1, len * 0.16), Math.max(0.7, len * 0.09), i, 0, Math.PI * 2);
      c.fill();
    }
    return;
  }
  branch(c, nx, ny, len * 0.72, angle - 0.34 - random(seed + 4) * 0.31, depth - 1, seed * 3 + 1);
  branch(c, nx, ny, len * 0.69, angle + 0.33 + random(seed + 8) * 0.29, depth - 1, seed * 3 + 2);
  if (depth > 2)
    branch(c, nx, ny, len * 0.58, angle + (random(seed + 9) - 0.5) * 0.45, depth - 1, seed * 3 + 3);
}

/** @param {CanvasRenderingContext2D} c @param {number} w @param {number} h @param {string} phase @param {string} mode */
function backdrop(c, w, h, phase, mode) {
  const day = phase === 'day';
  const twilight = phase === 'dawn' || phase === 'dusk';
  const sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#030713');
  sky.addColorStop(0.47, day ? '#34586b' : twilight ? '#624d68' : '#142b43');
  sky.addColorStop(0.72, twilight ? '#b68a72' : day ? '#7d9b9f' : '#264052');
  sky.addColorStop(1, '#071019');
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  glow(c, w * 0.68, h * 0.25, w * 0.36, '#7061b23b');
  glow(c, w * 0.18, h * 0.47, w * 0.3, twilight ? '#ffd2a56b' : '#318c9b40');
  for (let i = 0; i < 1400; i++) {
    c.fillStyle = 'rgba(208,226,250,' + (0.09 + random(i * 3 + 2) * 0.45) * (day ? 0.28 : 1) + ')';
    const size = i % 73 === 0 ? 1.45 : 0.55;
    c.fillRect(random(i * 3) * w, random(i * 3 + 1) * h * 0.76, size, size);
  }
  if (mode !== 'weave') {
    const r = Math.min(w * 0.17, h * 0.19);
    planet(c, w * 0.64, h * 0.31, r);
    const g = c.createRadialGradient(w * 0.84, h * 0.15, 0, w * 0.86, h * 0.18, r * 0.42);
    g.addColorStop(0, '#bae7e1');
    g.addColorStop(0.6, '#5087a1');
    g.addColorStop(1, '#101b30');
    c.fillStyle = g;
    c.beginPath();
    c.arc(w * 0.86, h * 0.18, r * 0.36, 0, Math.PI * 2);
    c.fill();
  }
  if (mode === 'orrery' || mode === 'weave') return;
  for (let layer = 0; layer < 5; layer++) {
    const base = h * (0.57 + layer * 0.045);
    c.beginPath();
    c.moveTo(0, h);
    for (let x = 0; x <= w + 6; x += 6) {
      const u = x / w;
      const a = Math.abs(Math.sin(u * (8 + layer * 2) + layer * 2.3)) * h * (0.07 + layer * 0.008);
      c.lineTo(x, base - a + Math.sin(u * 47 + layer) * h * 0.014 + Math.sin(u * 91) * h * 0.006);
    }
    c.lineTo(w, h);
    c.closePath();
    c.fillStyle = ['#364b60', '#253e50', '#172f3c', '#112630', '#091a23'][layer];
    c.fill();
  }
  const water = c.createLinearGradient(0, h * 0.72, 0, h);
  water.addColorStop(0, twilight ? '#77646d' : '#30566a');
  water.addColorStop(1, '#050e19');
  c.fillStyle = water;
  c.fillRect(0, h * 0.74, w, h * 0.26);
  for (let i = 0; i < 360; i++) {
    const y = h * (0.74 + random(i + 300) * 0.26);
    const x = random(i + 1000) * w;
    c.strokeStyle = i % 4 === 0 ? '#d4b69725' : '#8fcad020';
    c.lineWidth = 0.7 + (y / h - 0.74) * 3;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 5 + random(i + 65) * w * 0.09, y);
    c.stroke();
  }
  for (let i = 0; i < 3; i++) {
    const x = w * (0.08 + i * 0.4);
    const y = h * (0.59 + (i % 2) * 0.04);
    const r = w * 0.13;
    const stone = c.createLinearGradient(x, y, x + r, y + h * 0.16);
    stone.addColorStop(0, '#526759');
    stone.addColorStop(0.3, '#253d3d');
    stone.addColorStop(1, '#0a1720');
    c.fillStyle = stone;
    c.beginPath();
    c.moveTo(x - r, y + h * 0.02);
    c.quadraticCurveTo(x, y - h * 0.03, x + r, y);
    c.lineTo(x + r * 0.5, y + h * 0.17);
    c.lineTo(x - r * 0.7, y + h * 0.11);
    c.closePath();
    c.fill();
  }
}

export function livingHorizon() {
  const sky = el('div', '', 'living-sky');
  sky.setAttribute('aria-hidden', 'true');
  sky.dataset.renderer = 'layered-world';
  sky.append(el('canvas', '', 'sky-stars'));
  return sky;
}

/** @param {HTMLElement} sky @param {()=>Snapshot|null} read */
export function startHorizon(sky, read) {
  const canvas = sky.querySelector('canvas');
  const context = canvas?.getContext('2d');
  const plate = document.createElement('canvas');
  const cached = plate.getContext('2d');
  const tree = document.createElement('canvas');
  const foliage = tree.getContext('2d');
  if (!canvas || !context || !cached || !foliage) return () => {};
  const c = context;
  const surface = canvas;
  const back = cached;
  const leaves = foliage;
  const html = document.documentElement;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = media.matches;
  let w = 1,
    h = 1,
    scale = 1,
    frame = 0,
    last = 0,
    time = 0;
  let mode = 'habitat',
    phase = 'night',
    signature = '';
  let mx = 0.5,
    my = 0.5,
    tx = 0.5,
    ty = 0.5,
    presence = 0,
    ripple = 0;
  let realms = worldEvidence(null);
  function active() {
    if (document.hidden || reduced) return false;
    return html.dataset.motion !== 'false' && mode !== 'silent';
  }
  function prepare() {
    mode = html.dataset.atmosphere || 'habitat';
    phase = horizonClock(new Date()).phase;
    realms = worldEvidence(read());
    w = Math.max(1, innerWidth);
    h = Math.max(1, innerHeight);
    scale = Math.min(devicePixelRatio || 1, 1.35, Math.sqrt(1800000 / (w * h)));
    const next = JSON.stringify([w, h, scale, mode, phase]);
    if (next === signature) return;
    signature = next;
    surface.width = plate.width = tree.width = Math.ceil(w * scale);
    surface.height = plate.height = tree.height = Math.ceil(h * scale);
    back.setTransform(scale, 0, 0, scale, 0, 0);
    backdrop(back, w, h, phase, mode);
    leaves.setTransform(scale, 0, 0, scale, 0, 0);
    if (mode === 'habitat' || mode === 'canopy') {
      const size = Math.min(w, h);
      const x = w * (mode === 'canopy' ? 0.48 : 0.18);
      const y = h * 0.78;
      glow(leaves, x, y - size * 0.24, size * 0.39, '#69bda32c');
      branch(leaves, x, y, size * 0.18, -Math.PI / 2 + 0.13, 6, 9);
      for (let i = 0; i < 5; i++)
        branch(leaves, x, y, size * 0.085, Math.PI * (0.06 + i * 0.21), 3, i + 20);
    }
  }
  function draw() {
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.clearRect(0, 0, w, h);
    if (mode === 'silent') return;
    c.drawImage(plate, 0, 0, w, h);
    if (mode === 'habitat' || mode === 'canopy') {
      const shift = Math.sin(time * 0.35) * 2;
      c.drawImage(tree, shift, 0, w, h);
      for (let i = 0; i < 3; i++) {
        const x = w * (0.12 + i * 0.4);
        const y = h * (0.59 + (i % 2) * 0.04);
        for (let j = 0; j < 12; j++) {
          c.strokeStyle = j % 3 ? '#acd7dd42' : '#d9f0ec76';
          c.lineWidth = 0.8 + random(j) * 2;
          c.beginPath();
          c.moveTo(x + j * 1.5, y);
          c.bezierCurveTo(
            x + j * 1.5,
            y + h * 0.04,
            x + j * 1.5 + Math.sin(time + j) * 3,
            h * 0.72,
            x + j * 2 + 8,
            h * 0.76
          );
          c.stroke();
        }
        glow(c, x + 8, h * 0.76, 25, '#9de3dd44');
      }
      for (let i = 0; i < 24; i++) {
        const y = h * (0.77 + random(i + 20) * 0.22);
        const x = w * random(i + 800) + Math.sin(time * 0.24 + i) * 18;
        c.strokeStyle = '#c6dfdc32';
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 12 + random(i) * 55, y);
        c.stroke();
      }
    }
    const cx = w * (mode === 'canopy' ? 0.48 : 0.64);
    const cy = h * 0.49;
    const size = Math.min(w, h);
    if (mode === 'weave' || mode === 'orrery') {
      glow(c, cx, cy, size * 0.36, '#9982d438');
      for (let i = 0; i < 6; i++) {
        c.strokeStyle = '#e9d2a54d';
        c.lineWidth = 0.9;
        c.beginPath();
        c.ellipse(
          cx,
          cy,
          size * (0.13 + i * 0.043),
          size * (0.055 + i * 0.034),
          i * 0.54 + time * 0.016,
          0,
          Math.PI * 2
        );
        c.stroke();
      }
    }
    for (let i = 0; i < (w < 700 ? 75 : 150); i++) {
      const depth = 0.3 + random(i + 500) * 0.7;
      const x =
        random(i + 87) * w + Math.sin(time * 0.14 + i) * 22 * depth + (mx - 0.5) * depth * 28;
      const y = random(i + 193) * h + Math.cos(time * 0.12 + i * 2) * 17;
      c.fillStyle =
        'rgba(188,231,218,' + (0.27 + (0.34 * (1 + Math.sin(time * 0.8 + i))) / 2) + ')';
      c.beginPath();
      c.arc(x, y, 0.5 + depth * 1.1, 0, Math.PI * 2);
      c.fill();
      if (i % 9 === 0) glow(c, x, y, 11, '#b0e7d233');
    }
    // Each observed domain has an evidence trace. Unknown records do not diminish nature.
    realms.slice(0, 14).forEach((realm, i) => {
      const a = (i / Math.max(1, realms.length)) * Math.PI * 2 + time * 0.024;
      const x = cx + Math.cos(a) * size * 0.27;
      const y = cy + Math.sin(a) * size * 0.17;
      const r = realm.observed ? 4.5 : 2.5;
      c.strokeStyle = realm.color + '48';
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(cx, cy);
      c.quadraticCurveTo(
        cx + Math.cos(a + 0.65) * size * 0.15,
        cy + Math.sin(a + 0.65) * size * 0.14,
        x,
        y
      );
      c.stroke();
      glow(c, x, y, r * 6, realm.color + (realm.observed ? '65' : '23'));
      c.fillStyle = realm.color;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    });
    if (active() && presence > 0.01) {
      glow(c, mx * w, my * h, 115, 'rgba(190,233,214,' + presence * 0.15 + ')');
      if (ripple > 0) {
        c.strokeStyle = 'rgba(239,215,172,' + ripple * 0.45 + ')';
        c.beginPath();
        c.arc(mx * w, my * h, 18 + (1 - ripple) * 108, 0, Math.PI * 2);
        c.stroke();
      }
    }
  }
  /** @param {number} timestamp */
  function tick(timestamp) {
    frame = 0;
    if (!active()) {
      sky.dataset.running = 'false';
      return;
    }
    if (timestamp - last >= 42) {
      time += Math.min(0.08, (timestamp - last) / 1000);
      last = timestamp;
      mx += (tx - mx) * 0.07;
      my += (ty - my) * 0.07;
      presence *= 0.992;
      ripple = Math.max(0, ripple - 0.025);
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    prepare();
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    last = performance.now();
    html.dataset.skyPhase = phase;
    sky.dataset.running = String(active());
    sky.dataset.realms = String(realms.length);
    sky.dataset.observed = String(realms.reduce((sum, realm) => sum + realm.observed, 0));
    if (!document.hidden) draw();
    if (active()) frame = requestAnimationFrame(tick);
  }
  /** @param {PointerEvent} event */
  function pointer(event) {
    if (!active() || event.pointerType !== 'mouse') return;
    tx = event.clientX / w;
    ty = event.clientY / h;
    presence = 1;
  }
  /** @param {PointerEvent} event */
  function magic(event) {
    if (
      !active() ||
      !(event.target instanceof Element) ||
      event.target.closest('button,input,select,textarea,summary,a,dialog,.panel,header,nav')
    )
      return;
    tx = mx = event.clientX / w;
    ty = my = event.clientY / h;
    presence = ripple = 1;
  }
  window.addEventListener('resize', sync);
  window.addEventListener('pointermove', pointer, { passive: true });
  window.addEventListener('pointerdown', magic, { passive: true });
  document.addEventListener('visibilitychange', sync);
  media.addEventListener('change', sync);
  window.setInterval(() => {
    if (reduced !== matchMedia('(prefers-reduced-motion: reduce)').matches) sync();
  }, 250);
  window.setInterval(sync, 60000);
  sync();
  return sync;
}

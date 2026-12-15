import { random, glow } from './celestial.mjs';
/** @typedef {CanvasRenderingContext2D} Brush */
/** @typedef {ReturnType<typeof import('../entities/day/index.mjs').groveState>} Grove */
const tau = Math.PI * 2;
/** Coordinates correspond to the intrinsic 16:9 art, before responsive cropping.
 * @param {Brush} c @param {number} t */
function currents(c, t) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  const hue = '#5cceff';
  const falls = [
    [738, 186, 716, 292, 11],
    [782, 178, 756, 279, 7],
    [685, 215, 670, 289, 5]
  ];
  for (const [x, y, x2, y2, r] of falls) {
    c.strokeStyle = hue;
    for (let i = 1; i <= 88; i++) {
      const d = (random(i) + t * (0.54 + 0.25 * random(i + 387))) % 1;
      const dx = (random(i + 361) - 0.5) * r;
      const dy = d * d;
      c.globalAlpha = (0.06 + 0.47 * random(i + 93)) * Math.sin(Math.PI * d);
      c.lineWidth = 0.34 + random(i) * 0.87;
      const px = x + (x2 - x) * d + dx,
        py = y + (y2 - y) * dy;
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(px + (x2 - x) * 0.045, py + (y2 - y) * 0.095 * d);
      c.stroke();
    }
    c.globalAlpha = 0.36 + 0.14 * Math.sin(3 * t + x);
    glow(c, x2, y2, 19, '#9fe2ffb0');
  }
  // Short crest segments travel out from the far bank and broaden in perspective.
  for (let i = 0; i < 850; i++) {
    const u = random(i + 1),
      phase = random(i + 174) * tau;
    const z = (random(i + 1221) + t * (0.027 + random(i + 573) * 0.027)) % 1;
    const x = 96 + u * 607 + Math.cos(t * 0.8 + phase) * 8 * z - 30 * z * z;
    const y = 324 + z * z * 99 + 1.1 * z * Math.sin(phase + t);
    c.globalAlpha =
      Math.sin(z * Math.PI) *
      (0.08 + 0.46 * random(i + 81)) *
      Math.pow(0.5 + 0.5 * Math.sin(phase + t * 1.65), 2);
    c.fillStyle = u > 0.55 ? hue : '#df7bfa';
    c.fillRect(x, y, (1 + random(i + 213) * 16) * z, 0.4 + z * 0.8);
  }
  c.restore();
}
/** A falling stream accelerates under gravity. Separate jets curve over the
 * cliff, break into spray and widen into reflected ripples below the falls.
 * @param {Brush} c @param {number} t @param {number} w @param {number} h @param {boolean} portrait */
function lake(c, t, w, h, portrait) {
  const shore = h * (portrait ? 0.763 : 0.754),
    foot = w * (portrait ? 0.912 : 0.923);
  const top = h * (portrait ? 0.565 : 0.375),
    lip = w * (portrait ? 0.969 : 0.961);
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < (portrait ? 250 : 490); i++) {
    const u = (random(i + 12) + t * (0.49 + 0.24 * random(i + 389))) % 1;
    const z = u * u;
    const drift = (random(i + 712) - 0.5) * w * (portrait ? 0.031 : 0.015);
    const x = foot + (lip - foot) * Math.exp(-4 * u) + drift * (0.6 + 1.22 * u);
    const y = top + (shore - top) * z;
    c.globalAlpha = Math.sin(u * Math.PI) * (0.07 + 0.44 * random(i + 99));
    c.strokeStyle = i % 3 ? '#77c8fd' : '#b5f5ff';
    c.lineWidth = 0.3 + random(i + 63) * 1.5;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - 1 - (lip - foot) * 0.13 * Math.exp(-4 * u), y + u * (shore - top) * 0.066);
    c.stroke();
  }
  for (let i = 0; i < 65; i++) {
    const u = (random(i + 886) + t * 0.39) % 1;
    c.globalAlpha = (portrait ? 0.068 : 0.16) * Math.sin(u * Math.PI);
    glow(
      c,
      foot + Math.cos(i) * u * w * 0.076,
      shore - (0.025 * u + Math.sin(u * Math.PI) * random(i) * 0.023) * h,
      Math.min(h, w * 0.83) * (0.006 + 0.038 * u),
      '#acdbff'
    );
  }
  // Light paths spread from the vanishing line toward the observer.
  for (let i = 0; i < (portrait ? 770 : 1670); i++) {
    const phase = random(i + 141) * tau,
      z = (random(i + 5) + t * (0.034 + 0.024 * random(i + 251))) % 1;
    const s = 0.5 + (random(i + 613) - 0.5) * (0.98 + 0.32 * z);
    const x = s * w + 11 * Math.sin(t * 0.89 + phase) * z;
    const depth = z * z;
    if (Math.abs(s - 0.5) > 0.49 - 0.24 * depth) continue;
    const y = shore + (h - shore) * depth + z * Math.sin(t * 2.3 + phase) * 2;
    const column =
      Math.exp(-Math.pow((s - 0.5) / 0.091, 2)) +
      0.82 * Math.exp(-Math.pow((x - foot) / (0.043 * w), 2));
    c.fillStyle = Math.abs(s - 0.5) < 0.12 ? '#ffa473' : '#69cbff';
    c.globalAlpha =
      Math.sin(Math.PI * z) *
      (0.13 + column * 0.58) *
      Math.pow(0.5 + 0.5 * Math.cos(phase + t * 2.07), 2);
    c.fillRect(x, y, (0.9 + random(i) * w * 0.027) * z, 0.45 + z * 0.96);
  }
  for (let i = 0; i < 132; i++) {
    const u = (t * 0.046 + random(i + 23)) % 1;
    const x = (0.018 + random(i + 69) * 0.235 + Math.sin(t * 0.45 + i) * 0.024) * w;
    const y = h * ((portrait ? 0.56 : 0.07) + (portrait ? 0.219 : 0.68) * u);
    c.globalAlpha = Math.sin(u * Math.PI) * (0.6 + 0.36 * Math.cos(t * 1.44 + i));
    glow(c, x, y, 5 + random(i) * 6, '#f9894aac');
    c.fillStyle = '#ffebae';
    c.fillRect(x, y, 1.5, 1.6);
  }
  c.restore();
}
/** @param {Brush} c @param {number} t @param {Grove} state */
function tree(c, t, state) {
  const id = ['Stag', 'Wolf', 'Tiger', 'Crane'].indexOf(state.guardian);
  const light = ['#ffcc80', '#99cfff', '#61f0de', '#ffc1fb'][id];
  const sprite = document.getElementById('art-guardians');
  if (sprite instanceof HTMLImageElement && sprite.naturalWidth) {
    const size = id === 2 ? 72 : 63,
      side = sprite.naturalWidth / 2;
    glow(c, 424, 277, 43, light + '43');
    c.drawImage(
      sprite,
      (id % 2) * side,
      id > 1 ? side : 0,
      side,
      side,
      425 - size / 2,
      304 - size * 0.963,
      size,
      size
    );
  }
  c.save();
  c.globalCompositeOperation = 'lighter';
  const branches = [
    [413, 167],
    [626, 87],
    [538, 80],
    [337, 185],
    [670, 148],
    [456, 116],
    [552, 45],
    [272, 192]
  ];
  for (let i = 0; i < Math.min(branches.length, state.branches); i++) {
    const [x, y] = branches[i];
    const bend = i % 2 ? 1 : -1;
    glow(c, x, y, 47, light + '45');
    for (let j = 0; j < 80; j++) {
      const u = (j / 80 + t * 0.14 + i * 0.33) % 1;
      const px = 553 + (x - 553) * u * u + Math.sin(u * 6) * 24 * bend;
      const py = 299 + (y - 299) * Math.sin(u * 1.58);
      c.globalAlpha = Math.sin(u * Math.PI) * 0.84;
      c.fillStyle = light;
      c.fillRect(px + random(j) * 4, py + random(j + 22) * 4, 1.3, 1.2);
    }
  }
  for (let i = 0; i < 180; i++) {
    const x = 327 + random(i) * 346,
      y = 176 - (x - 327) * 0.2 + Math.cos(i) * 61 + Math.sin(t * 0.4 + i) * 6;
    c.globalAlpha = 0.45 + 0.42 * Math.sin(t * 1.4 + i);
    glow(c, x, y, 2 + random(i + 631) * 4, light);
    c.fillStyle = 'white';
    c.fillRect(x, y, 1, 1);
  }
  c.restore();
}
/** @param {HTMLDivElement} layer */
export function habitat(layer) {
  const canvas = document.createElement('canvas');
  canvas.className = 'habitat';
  layer.append(canvas);
  const c = canvas.getContext('2d');
  let w = 0,
    h = 0,
    scale = 1,
    x = 0,
    y = 0;
  function resize() {
    w = layer.clientWidth;
    h = layer.clientHeight;
    if (layer.classList.contains('horizon-art'))
      layer.classList.toggle('portrait-art', w < h * 0.94);
    const style = getComputedStyle(layer);
    scale = Math.max(w / 800, h / 450);
    x = ((w - scale * 800) * parseFloat(style.backgroundPositionX)) / 100;
    y = ((h - scale * 450) * parseFloat(style.backgroundPositionY)) / 100;
    canvas.width = w;
    canvas.height = h;
  }

  /** @param {number} time @param {Grove} state */
  function paint(time, state) {
    if (!c || !w || !h) return;
    const isTree = layer.classList.contains('canopy-art');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, w, h);
    if (!isTree) {
      lake(c, time, w, h, layer.classList.contains('portrait-art'));
      return;
    }
    c.setTransform(scale, 0, 0, scale, x, y);
    currents(c, time);
    tree(c, time, state);
  }
  return { resize, paint };
}

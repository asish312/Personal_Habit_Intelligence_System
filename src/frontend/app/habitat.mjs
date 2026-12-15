import { random, glow } from './celestial.mjs';
/** @typedef {CanvasRenderingContext2D} Brush */
/** @typedef {ReturnType<typeof import('../entities/day/index.mjs').groveState>} Grove */
const tau = Math.PI * 2;
/** Coordinates correspond to the intrinsic 16:9 art, before responsive cropping.
 * @param {Brush} c @param {number} t @param {boolean} grove */
function currents(c, t, grove) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  const hue = grove ? '#5cceff' : '#bce2ff';
  const falls = grove
    ? [
        [738, 186, 716, 292, 11],
        [782, 178, 756, 279, 7],
        [685, 215, 670, 289, 5]
      ]
    : [
        [711, 241, 678, 312, 7],
        [732, 241, 705, 286, 10],
        [727, 283, 702, 316, 13],
        [762, 229, 748, 288, 4]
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
    c.fillStyle = grove ? (u > 0.55 ? hue : '#df7bfa') : u > 0.23 && u < 0.65 ? '#ffbe80' : hue;
    c.fillRect(x, y, (1 + random(i + 213) * 16) * z, 0.4 + z * 0.8);
  }
  c.restore();
}
/** Latitude bands turn on a sphere. The ring particles follow a projected disk
 * with differential rotation and hide behind the night side.
 * @param {Brush} c @param {number} t */
function gasGiant(c, t) {
  c.save();
  c.translate(551, 141);
  c.rotate(-0.34);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 2000; i++) {
    const d = 129 + random(i) * 154;
    if (d > 203 && d < 214) continue;
    const a = random(i + 3412) * tau + t * 0.38 * Math.pow(170 / d, 1.5);
    const x = d * Math.cos(a),
      y = d * 0.124 * Math.sin(a);
    if (y < 0 && x * x + y * y < 110 ** 2) continue;
    c.globalAlpha = 0.13 + 0.65 * random(i + 3841);
    c.fillStyle = i % 3 ? '#ffd1a8' : '#9ed5ff';
    c.fillRect(x, y, 0.4 + random(i + 684), 0.6);
  }
  for (let i = 0; i < 510; i++) {
    const lat = (random(i + 7) - 0.5) * 2.8,
      radius = 107 * Math.cos(lat);
    const angle = random(775 + i) * tau + t * (0.12 + 0.041 * Math.cos(lat * 9));
    const depth = Math.cos(angle);
    if (depth <= 0) continue;
    const x = radius * Math.sin(angle),
      y = 107 * Math.sin(lat) + depth * radius * 0.094;
    if (Math.abs(y) < 22) continue;
    c.globalAlpha = 0.22 * depth * (0.58 - (0.42 * x) / 108);
    c.fillStyle = i % 2 ? '#f89a51' : '#ffdc96';
    c.beginPath();
    c.ellipse(
      x,
      y,
      depth * (1 + 14 * random(983 + i)),
      0.35 + 1.4 * random(571 + i),
      -0.09 * Math.sin(angle),
      0,
      tau
    );
    c.fill();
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
    const style = getComputedStyle(layer);
    scale = Math.max(w / 800, h / 450);
    x = ((w - scale * 800) * parseFloat(style.backgroundPositionX)) / 100;
    y = ((h - scale * 450) * parseFloat(style.backgroundPositionY)) / 100;
    canvas.width = w;
    canvas.height = h;
  }

  /** @param {number} time @param {Grove} state @param {boolean} journal */
  function paint(time, state, journal) {
    if (!c || !w || !h) return;
    const isTree = layer.classList.contains('canopy-art');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, w, h);
    c.setTransform(scale, 0, 0, scale, x, y);
    currents(c, journal && state.paused ? 0 : time, isTree);
    if (isTree) tree(c, time, state);
    else gasGiant(c, time);
  }
  return { resize, paint };
}

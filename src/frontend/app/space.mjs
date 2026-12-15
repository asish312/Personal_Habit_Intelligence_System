import { validWorld } from '../widgets/evidence-journey/index.mjs';
import { el } from '../shared/ui/index.mjs';
/** Persistent camera. Keep the stars in world coordinates as the page moves. */
export function space() {
  const sky = document.createElement('canvas');
  sky.className = 'space';
  sky.setAttribute('aria-hidden', 'true');
  const layers = el('div', '', 'backdrop');
  layers.setAttribute('aria-hidden', 'true');
  layers.append(el('div', '', 'horizon-art'), el('div', '', 'canopy-art'));
  document.body.prepend(layers, sky);
  // A tab gets one entrance. Date changes, mutations and reloads are immediate.
  const navigation = performance.getEntriesByType('navigation')[0];
  let entering =
    !(navigation instanceof PerformanceNavigationTiming) || navigation.type === 'navigate';
  try {
    entering = entering && !sessionStorage.getItem('yutori-arrived');
    sessionStorage.setItem('yutori-arrived', '1');
  } catch {}
  document.documentElement.dataset.entering = String(entering);
  let world = 'Horizon';
  try {
    world = validWorld(localStorage.getItem('yutori-world') || world);
  } catch {}
  document.documentElement.dataset.world = world;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  function camera() {
    const home = document.documentElement.dataset.route === 'today';
    const amount = home ? Math.min(1, Math.max(0, scrollY / Math.max(innerHeight, 1))) : 0;
    const still = media.matches || document.documentElement.dataset.motion === 'false';
    layers.style.opacity = String(1 - amount * 0.98);
    layers.style.transform = still ? 'none' : 'scale(' + (1 + amount * 0.44) + ')';
  }
  let next = 0;
  function queue() {
    if (!next)
      next = requestAnimationFrame(() => {
        next = 0;
        camera();
      });
  }
  new MutationObserver(queue).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-route', 'data-motion']
  });
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  media.addEventListener('change', queue);
  camera();
  const ctx = sky.getContext('2d');
  if (!ctx) return;
  const stars = Array.from({ length: 1450 }, () => [
    Math.random() - 0.5,
    Math.random() - 0.5,
    Math.random(),
    Math.random()
  ]);
  let x = 0,
    y = 0,
    dx = 0,
    dy = 0,
    last = 0,
    frame = 0,
    depth = 0;
  const start = performance.now();
  function refresh() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }
  /** @param {number} time */
  function draw(time) {
    frame = 0;
    if (!ctx || document.hidden) return;
    const still = media.matches || document.documentElement.dataset.motion === 'false';
    if (!still && time - last < 33) {
      refresh();
      return;
    }
    last = time;
    const w = innerWidth,
      h = innerHeight;
    if (sky.width !== w || sky.height !== h) {
      sky.width = w;
      sky.height = h;
    }
    const scroll = Math.max(0, scrollY / h);
    depth = still ? 0 : depth + (scroll - depth) * 0.12;
    x = still ? 0 : x + (dx - x) * 0.07;
    y = still ? 0 : y + (dy - y) * 0.07;
    const entry = still || !entering ? 0 : Math.pow(Math.max(0, 1 - (time - start) / 1600), 3);
    ctx.clearRect(0, 0, w, h);
    const route = document.documentElement.dataset.route;
    const hue =
      (route === 'journal'
        ? 174
        : route === 'life'
          ? 31
          : route === 'rhythm'
            ? 225
            : Number(sky.dataset.hue || 240)) +
      depth * 32;
    const night = document.documentElement.dataset.theme === 'obsidian';

    const glow = ctx.createRadialGradient(
      w * (0.72 + x * 0.15),
      h * (0.42 + y * 0.18),
      0,
      w * 0.7,
      h * 0.5,
      w * 0.8
    );
    glow.addColorStop(0, 'hsla(' + hue + ',60%,43%,.34)');
    glow.addColorStop(0.55, 'hsla(' + (hue + 20) + ',52%,24%,.17)');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.globalAlpha = night ? 0.18 : 1;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
    const scene = document.documentElement.dataset.world;
    const landscape =
      route === 'today' && (scene === 'Horizon' || scene === 'Canopy') && scroll < 1;
    if (landscape) {
      const t = still ? 0 : time / 1000;
      const size = w < 840 ? Math.min(530, w * 1.1) : h;
      const surface = w < 840 ? size * 0.8 + 58 : h * 0.77;
      const tint = scene === 'Canopy' ? '#88f6ff' : '#ffcd85';
      // Independent foreground fireflies, then broken streaks of reflected light.
      for (let i = 0; i < (w < 700 ? 78 : 165); i++) {
        const [a, b, c, d] = stars[i];
        const u = w * (0.5 + a) + Math.sin(t * 0.33 + i * 6) * 14 + x * 32 * c;
        const v = surface + (b * 0.45 - 0.04) * size + 14 * Math.sin(t * d + i) + y * 18;
        const alpha = 0.5 + 0.46 * Math.sin(i + t * (0.3 + d));
        ctx.fillStyle = i % 3 ? tint : '#aeeaff';
        ctx.globalAlpha = alpha * (1 - scroll) * 0.72;
        ctx.beginPath();
        ctx.arc(u, v, 0.45 + 1.45 * c, 0, 6.29);
        ctx.fill();
        ctx.globalAlpha *= 0.13;
        ctx.beginPath();
        ctx.arc(u, v, 2 + 4 * c, 0, 6.29);
        ctx.fill();
        ctx.globalAlpha = alpha * 0.38 * (1 - scroll);
        ctx.fillRect(
          w * (0.5 + a * 0.64) + Math.sin(i + t) * 5,
          surface + d * size * 0.134,
          1 + c * 9,
          0.9
        );
      }
      ctx.globalAlpha = 1;
    }
    // A reversible flight through inclined dust rings. The page supplies the
    // camera position, so travelling back reaches the same particles and hue.
    const passage =
      route === 'today' && scroll > 0.55 && !still
        ? document.querySelector('.passage-stage')
        : null;
    if (passage instanceof HTMLElement) {
      const bounds = passage.getBoundingClientRect();
      const fade = Math.max(0, 1 - Math.abs(bounds.top) / h);
      if (fade > 0) {
        const flight = Number(passage.style.getPropertyValue('--flight')) || 0;
        const size = Math.max(w, h);
        ctx.fillStyle = 'hsl(' + (196 + flight * 135) + ' 86% 80%)';
        for (let i = 0; i < (w < 700 ? 440 : 1100); i++) {
          const [a, b, c, d] = stars[i];
          const z = (c + flight * 1.6) % 1;
          const scale = (0.27 + d * 0.025 + b * 0.015) / (1.35 - z);
          const angle = a * 6.283 + z * 2 + flight;
          const tilt = 0.3 + z * 1.8;
          const u = Math.cos(angle) * scale * size;
          const v = Math.sin(angle) * scale * size * 0.67;
          const px = w / 2 + u * Math.cos(tilt) - v * Math.sin(tilt);
          const py = h / 2 + u * Math.sin(tilt) + v * Math.cos(tilt);
          const r = 0.35 + 1.55 * z * d;
          ctx.globalAlpha = fade * Math.sin(z * Math.PI) * (0.08 + 0.72 * d * d);
          ctx.fillRect(px, py, r, r);
        }
        ctx.globalAlpha = 1;
      }
    }
    if (route === 'journal') {
      const wave = still ? 0 : time * 0.00016;
      for (let j = 0; j < 2; j++) {
        const curtain = ctx.createLinearGradient(0, 0, 0, h * 0.72);
        curtain.addColorStop(0, 'transparent');
        curtain.addColorStop(0.52, j ? '#4676dd19' : '#38eecc20');
        curtain.addColorStop(1, 'transparent');
        ctx.strokeStyle = curtain;
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 68; i++) {
          ctx.beginPath();
          for (let px = 0; px <= w + 8; px += 8) {
            const q = px / w;
            const py =
              h *
              (0.23 +
                j * 0.08 +
                0.11 * Math.sin(7 * q + wave) +
                0.032 * Math.sin(21 * q + wave * 0.8 + i * 0.016) -
                i * 0.003);
            ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
      }
    }
    ctx.fillStyle = '#eeeaff';
    for (let i = 0; i < (w < 700 ? 460 : stars.length); i++) {
      const [a, b, c, d] = stars[i];
      const z = (c + depth * 0.28) % 1;
      const k = 0.65 + z * 1.8;
      const spin = entry * 3 * (1 + d);
      const ax = (a * Math.cos(spin) - b * Math.sin(spin)) * (1 - entry * 0.9);
      const ay = (b * Math.cos(spin) + a * Math.sin(spin)) * (1 - entry * 0.9);
      let px = w * (0.5 + ax * k) + x * 65 * z;
      let py = h * (0.5 + ay * k) + y * 45 * z + Math.sin((still ? 0 : time / 6500) + i) * 6;
      const rx = px - w * (dx + 0.5),
        ry = py - h * (dy + 0.5);
      const weight = still ? 0 : Math.max(0, 1 - Math.hypot(rx, ry) / 145);
      px += ry * weight * 0.52;
      py -= rx * weight * 0.52;
      ctx.globalAlpha = (night ? 0.7 : 1) * (0.2 + d * 0.75) * Math.sin(z * Math.PI);
      const r = 0.55 + d * d * 1.5;
      ctx.fillRect(px, py, r, r);
      if (d > 0.98) {
        ctx.fillRect(px - 3, py + 0.5, 8, 0.6);
        ctx.fillRect(px + 0.5, py - 3, 0.6, 8);
      }
    }
    ctx.globalAlpha = 1;
    if (!still) refresh();
  }
  window.addEventListener('pointermove', (e) => {
    dx = e.clientX / innerWidth - 0.5;
    dy = e.clientY / innerHeight - 0.5;
  });
  window.addEventListener('resize', refresh);
  media.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
  new MutationObserver(refresh).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-motion', 'data-route', 'data-world', 'data-theme']
  });
  new MutationObserver(refresh).observe(sky, { attributes: true, attributeFilter: ['data-hue'] });
  refresh();
}

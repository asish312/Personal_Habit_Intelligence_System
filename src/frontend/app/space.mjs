/** Persistent camera. Keep the stars in world coordinates as the page moves. */
export function space() {
  const sky = document.createElement('canvas');
  sky.className = 'space';
  sky.setAttribute('aria-hidden', 'true');
  document.body.prepend(sky);
  const ctx = sky.getContext('2d');
  if (!ctx) return;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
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
    const scroll = scrollY / h;
    depth = still ? 0 : depth + (scroll - depth) * 0.12;
    x = still ? 0 : x + (dx - x) * 0.07;
    y = still ? 0 : y + (dy - y) * 0.07;
    const entry = still ? 0 : Math.pow(Math.max(0, 1 - (time - start) / 1600), 3);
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
      const px = w * (0.5 + ax * k) + x * 65 * z;
      const py = h * (0.5 + ay * k) + y * 45 * z + Math.sin((still ? 0 : time / 6500) + i) * 6;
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
    attributeFilter: ['data-motion', 'data-route']
  });
  new MutationObserver(refresh).observe(sky, { attributes: true, attributeFilter: ['data-hue'] });
  refresh();
}

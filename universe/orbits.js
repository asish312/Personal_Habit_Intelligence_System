// Separate solar tracks. A slight difference in apparent speed keeps the
// two navigation targets on opposite sides without passing behind one another.
function layout(w, h, a, b) {
  const u = Math.min(w, h),
    cx = w / 2,
    cy = h / 2,
    tilt = (-0.23 * u) / Math.max(w, h);
  const ax = w * 0.268,
    ay = h * 0.266,
    outerX = w * 0.337,
    outerY = h * 0.335;
  const orbit = (rx, ry, phase) => {
    const dx = rx * Math.cos(phase),
      dy = ry * Math.sin(phase);
    return {
      x: cx + dx * Math.cos(tilt) - dy * Math.sin(tilt),
      y: cy + dx * Math.sin(tilt) + dy * Math.cos(tilt)
    };
  };
  const e = orbit(ax, ay, a + Math.PI),
    f = orbit(outerX, outerY, a + 0.14 * Math.sin(a * 2));
  const distance = Math.hypot(e.x - cx, e.y - cy);
  const radius = Math.min(0.104 * u, (distance - 0.1 * u) * 0.46);
  const moonR = radius * 0.19;
  const moon = {
    x: e.x + radius * 1.48 * Math.cos(b),
    y: e.y + radius * 1.34 * Math.sin(b),
    r: moonR
  };
  const sun = Math.min(0.127 * u, Math.hypot(moon.x - cx, moon.y - cy) - moonR - 0.009 * u);
  const ring = Math.min(u * 0.078, (Math.min(f.x, w - f.x, f.y, h - f.y) - 0.008 * u) / 2.28);
  const bodies = [
    { x: cx, y: cy, r: sun },
    { ...e, r: radius },
    { ...f, r: ring }
  ];
  return { bodies, moon, ax, ay, outerX, outerY, tilt, u };
}

// Mean synodic phase, measured from the January 2000 new Moon.
function moonPhase(ms) {
  const age = (ms - Date.UTC(2000, 0, 6, 18, 14)) / (29.530588853 * 86400000);
  return (age - Math.floor(age)) * 2 * Math.PI;
}

function captions(w, h, bodies, widths, moon) {
  const placed = [];
  const gap = (x, y, r) =>
    Math.hypot(Math.max(0, Math.abs(x - r.x) - r.w / 2), Math.max(0, Math.abs(y - r.y) - r.h / 2));
  const overlap = (a, b) =>
    Math.max(0, (a.w + b.w) / 2 - Math.abs(a.x - b.x)) *
    Math.max(0, (a.h + b.h) / 2 - Math.abs(a.y - b.y));
  const controls = [
    { x: w - 54, y: 29, w: 130, h: 56 },
    { x: h < 500 ? w * 0.07 : w / 2, y: h - 26, w: 108, h: 52 },
    { x: w * 0.12, y: h * 0.16, w: 44, h: 44 }
  ];
  if (moon) controls.push({ ...moon, w: 34, h: 34 });
  for (const index of [1, 2, 0]) {
    const p = bodies[index],
      width = widths[index];
    let best,
      score = Infinity;
    for (let pass = 0; pass < 3; pass++) {
      if (score < 300) break;
      for (const k of [0, 1, -1, 2, -2, 3, -3, 4]) {
        const a = (k * Math.PI) / 4,
          dx = sin(a),
          dy = cos(a),
          r = Math.max(22, p.r * (index === 2 ? 1.8 : 1));
        const px = p.x + dx * (r + width / 2 + 5 + pass * 38),
          py = p.y + dy * (r + 24 + pass * 45);
        const box = {
          x: clamp(px, width / 2 + 3, w - width / 2 - 3),
          y: clamp(py, 23, h - 23),
          w: width,
          h: 44
        };
        let cost = pass * 48 + Math.abs(k) * 4 + Math.hypot(px - box.x, py - box.y);
        for (const b of bodies)
          cost += Math.max(0, Math.max(23, b.r) + 2 - gap(b.x, b.y, box)) * 1000;
        for (const b of [...controls, ...placed.filter(Boolean)]) cost += overlap(box, b) * 30;
        if (cost < score) {
          score = cost;
          best = box;
        }
      }
    }
    placed[index] = best;
  }
  return placed;
}

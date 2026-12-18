function universeRenderer(art, scene, sky) {
  const c = scene.getContext('2d'),
    rand = random(5405),
    galaxy = spiral(),
    maps = surfaceMaps(art);
  const moonImage = buffer(84),
    moonCtx = moonImage.getContext('2d');
  let phaseCache = null,
    moonAngle = -100,
    lineFade = 0,
    lastSceneTime = 0;
  const rings = [ice(false), ice(true)],
    dust = Array.from({ length: 2600 }, () => [rand(), rand(), rand(), rand()]);
  // Cache the soft shadow independently of ring detail. The same map
  // shades the two layers, including ice passing in front of the globe.
  const iceLayer = buffer(800, 260),
    iceCtx = iceLayer.getContext('2d');
  const mask = buffer(240, 78),
    maskCtx = mask.getContext('2d');
  const tint = maskCtx.createImageData(240, 78);
  let maskAngle = -100;
  function shadeRings(angle, lx, ly) {
    if (Math.abs(angle - maskAngle) < 0.008) return;
    maskAngle = angle;
    for (let i = 0; i < 240 * 78; i++) {
      const x = ((i % 240) - 119.5) / 49.5,
        y = (Math.floor(i / 240) - 38.5) / 49.5;
      tint.data[4 * i + 3] = 255 * ringShadow(x, y, lx, ly);
    }
    maskCtx.putImageData(tint, 0, 0);
  }
  const vapor = buffer(64);
  halo(vapor.getContext('2d'), 32, 32, 32, '143,203,255');
  const motes = buffer(32);
  halo(motes.getContext('2d'), 16, 16, 16, '247,223,181');
  let w, h, q, spheres;
  function size(width, height, low) {
    w = width;
    h = height;
    q = Math.min(devicePixelRatio || 1, low ? 1 : 1.7, sqrt((low ? 930000 : 2100000) / (w * h)));
    scene.width = Math.ceil(w * q);
    scene.height = Math.ceil(h * q);
    c.setTransform(q, 0, 0, q, 0, 0);
    skyArt(sky, w, h, q, art);
    const cap = low ? 176 : 352;
    spheres = [0.23, 0.19, 0.098].map((n, i) =>
      sphere(Math.ceil(clamp(Math.min(w, h) * q * n, 80, cap)), i, maps)
    );
  }
  function track(x, y, rx, ry, tilt, t, small, low, bright) {
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    c.globalCompositeOperation = 'lighter';
    for (const factor of small ? [1] : [0.76, 1]) {
      c.beginPath();
      c.ellipse(0, 0, rx * factor, ry * factor, 0, 0, TAU);
      c.strokeStyle = '#ffcc7a';
      c.lineWidth = factor === 1 ? 0.9 : 0.64;
      c.globalAlpha = factor === 1 ? 0.28 + bright * 0.15 : 0.13;
      c.stroke();
    }
    for (let i = 0; i < (small ? 740 : low ? 680 : 1650); i++) {
      const [p, v, k, m] = dust[i],
        ang = TAU * p + t * (small ? 0.057 : 0.017) * (0.8 + 0.2 * m);
      const spread = 1 + (v - 0.5) * (0.012 + k ** 4 * 0.1);
      const px = rx * cos(ang) * spread,
        py = ry * sin(ang) * spread;
      c.globalAlpha = (0.2 + 0.7 * m) * (0.6 + 0.35 * sin(t + ang * 4));
      c.fillStyle = i % 4 ? '#ffcc7e' : '#fff3be';
      c.fillRect(px, py, 0.43 + k, 0.43 + k);
    }
    const a = -t * (small ? 0.4 : 0.135) + 1;
    for (let j = 0; j < 60; j++) {
      const u = j / 60;
      c.globalAlpha = (1 - u) ** 2;
      const d = 1 + u * 4;
      c.drawImage(motes, rx * cos(a + u * 0.35) - d, ry * sin(a + u * 0.35) - d, d * 2, d * 2);
    }
    c.globalAlpha = 1;
    halo(c, rx * cos(a), ry * sin(a), small ? 8 : 16, '255,207,138');
    c.restore();
  }
  function sun(p, t, r, low, heat) {
    const { x, y } = p;
    c.save();
    c.translate(x, y);
    c.globalCompositeOperation = 'lighter';
    halo(c, 0, 0, r * 4.7, '255,82,7', 0.59 + heat * 0.16);
    halo(c, 0, 0, r * 2.2, '255,143,20', 0.98);
    for (let j = 0; j < 6; j++) {
      c.rotate(TAU / 6);
      for (let k = 0; k < 38; k++) {
        const f = (dust[j * 38 + k][0] + t * 0.061) % 1;
        const a = -f * 1.65 + t * 0.06 + 0.1 * dust[j * 38 + k][1],
          rr = r * (1 + f * 2.9);
        c.globalAlpha = 0.47 * (1 - f) ** 2;
        c.drawImage(motes, rr * cos(a) - 3, rr * sin(a) - 3, 7, 7);
      }
    }
    // A slowly expanding scattering layer at the limb. Only three regions
    // emit plumes. Their offset peaks and lifetimes break up the silhouette.
    const breath = 0.5 + 0.5 * sin(t * 0.71);
    const edge = r * (1.46 + 0.081 * breath);
    const corona = c.createRadialGradient(0, 0, r * 0.96, 0, 0, edge);
    corona.addColorStop(0, 'rgba(255,196,78,.83)');
    corona.addColorStop(0.12, 'rgba(255,138,44,.53)');
    corona.addColorStop(0.36, 'rgba(249,100,23,.19)');
    corona.addColorStop(1, 'rgba(229,74,16,0)');
    c.globalAlpha = 0.83 + 0.17 * breath;
    c.fillStyle = corona;
    c.fillRect(-edge, -edge, edge * 2, edge * 2);
    for (let i = 0; i < 3; i++) {
      const strength = 0.49 + 0.43 * sin(t * (0.57 + i * 0.17) + i * 4.15);
      const length = r * (0.037 + 0.09 * strength);
      c.save();
      c.rotate([0.43, 2.45, 4.42][i] + t * (0.025 + i * 0.005));
      c.globalAlpha = strength;
      halo(c, r, 0, length * 2.3, '255,141,42', 0.52);
      for (let j = 0; j < 22; j++) {
        const f = j / 21,
          falloff = sin(Math.PI * f);
        const px = r * 0.96 + length * (1.46 * falloff - 0.18 * f);
        const py = length * (-1.1 + f * 1.85 + 0.38 * sin(f * 5 + t * 0.39));
        c.globalAlpha = strength * falloff * 0.47;
        const size = length * (0.47 + 0.29 * cos(3 * f));
        c.drawImage(motes, px - size, py - size, size * 2, size * 2);
      }
      c.restore();
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    c.drawImage(spheres[0](t, 0, 0, low), -r, -r, r * 2, r * 2);
    c.strokeStyle = '#ffeabc6b';
    c.lineWidth = 0.94;
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.stroke();
    c.restore();
  }
  function body(i, p, bodies, t, hour, low, shine) {
    const { x, y, r } = p,
      tilt = i === 2 ? -0.36 + 0.045 * sin(t * 0.12) : 0.39;
    const angle = Math.atan2(bodies[0].y - y, bodies[0].x - x) - tilt;
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    c.globalCompositeOperation = 'lighter';
    if (i === 1) halo(c, 0, 0, 2.07 * r, '41,145,255', 0.64 + shine * 0.36);
    else
      halo(
        c,
        0.64 * r * cos(angle),
        0.64 * r * sin(angle),
        1.55 * r,
        '255,158,50',
        0.45 + shine * 0.38
      );
    c.globalCompositeOperation = 'source-over';
    const radial = sqrt(1 - finoraLight ** 2),
      lx = cos(angle) * radial,
      ly = sin(angle) * radial;
    function band(front) {
      iceCtx.clearRect(0, 0, 800, 260);
      iceCtx.drawImage(rings[front], 0, 0);
      iceCtx.globalCompositeOperation = 'source-atop';
      iceCtx.drawImage(mask, 0, 0, 800, 260);
      iceCtx.globalCompositeOperation = 'source-over';
      c.drawImage(iceLayer, (-r * 400) / 165, (-r * 130) / 165, (r * 800) / 165, (r * 260) / 165);
      c.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 130; j++) {
        const [a, v, k] = dust[j],
          d = 1.27 + v;
        const phase = a * TAU - (t * 0.56) / d ** 1.5;
        if (sin(phase) > 0 !== Boolean(front)) continue;
        const shadow = ringShadow(d * cos(phase), d * ringSlope * sin(phase), lx, ly);
        c.globalAlpha = (0.28 + 0.6 * k) * (1 - 0.92 * shadow);
        if (j < 4)
          halo(c, r * d * cos(phase), r * ringSlope * d * sin(phase), 4 + shine * 5, '255,222,146');
        else {
          c.fillStyle = '#ffedc9';
          c.fillRect(r * d * cos(phase), r * ringSlope * d * sin(phase), 1, 1);
        }
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
    }
    if (i === 2) {
      shadeRings(angle, lx, ly);
      band(0);
    }
    c.drawImage(spheres[i](t, angle, hour, low), -r, -r, r * 2, r * 2);
    if (i === 1) {
      c.beginPath();
      c.arc(0, 0, r, 0, TAU);
      c.strokeStyle = '#75c5ffc4';
      c.lineWidth = 1;
      c.stroke();
    }
    // The limb fades to transparent before reaching the terminator.
    const rim = c.createLinearGradient(0, 0, r * cos(angle), r * sin(angle));
    rim.addColorStop(0, 'rgba(255,239,209,0)');
    rim.addColorStop(1, i === 1 ? '#def6ff' : '#ffe4ae');
    c.beginPath();
    c.arc(0, 0, r, angle - Math.PI / 2, angle + Math.PI / 2);
    c.strokeStyle = rim;
    c.lineWidth = 1.55;
    c.stroke();
    if (i === 2) band(1);
    c.restore();
  }
  function silver(p, sun, phase) {
    const { x, y, r } = p;
    const angle = Math.atan2(sun.y - y, sun.x - x);
    if (phaseCache !== phase || Math.abs(moonAngle - angle) > 0.009) {
      // The date controls illuminated fraction. The projected Sun controls
      // the orientation, including the change from waxing to waning.
      const [lx, ly, lz] = lunarLight(angle, phase);
      moonAngle = angle;
      const image = moonCtx.createImageData(84, 84);
      for (let i = 0; i < 84 * 84; i++) {
        const a = ((i % 84) - 41.5) / 42,
          b = (Math.floor(i / 84) - 41.5) / 42,
          z = sqrt(1 - a * a - b * b);
        if (!Number.isFinite(z)) continue;
        const k =
          Math.floor((0.5 + Math.asin(b) / Math.PI) * maps.height) * maps.width +
          Math.floor((0.5 + Math.atan2(a, z) / TAU) * maps.width);
        const lit = Math.max(0, a * lx + b * ly + z * lz);
        const v = (maps.dust[k] + 50) * (0.15 + 1.16 * sqrt(lit)) + 36 * (1 - z) ** 3 * lit;
        image.data.set([v * 0.96, v, v * 1.06, 255], i * 4);
      }
      moonCtx.putImageData(image, 0, 0);
      phaseCache = phase;
    }
    halo(c, x, y, 2 * r, '181,204,235', 0.33);
    c.drawImage(moonImage, x - r, y - r, 2 * r, 2 * r);
  }
  function outerSky(t, model, pan, low) {
    const { outerX, outerY, tilt, u } = model;
    c.save();
    c.translate(w / 2, h / 2);
    c.rotate(tilt);
    for (let i = 0; i < (low ? 380 : 1000); i++) {
      const [a, b, v, z] = dust[i + 750],
        f = 1.24 + (b + v - 1) * 0.105;
      const theta = a * TAU - t * (0.013 + 0.004 * z);
      const x = outerX * f * cos(theta) + pan.x * 20 * z,
        y = outerY * f * sin(theta) + pan.y * 16 * z;
      const d = 0.34 + z ** 4 * (1.4 + 0.4 * sin(theta));
      c.globalAlpha = 0.16 + 0.29 * v;
      c.fillStyle = i % 3 ? '#d5b89e' : '#aac8eb';
      c.fillRect(x, y, d, d * 0.88);
    }
    c.restore();
    // An elliptical flyby. The tail follows the anti-solar direction even in portrait.
    const visit = Math.floor((t + 31) / 47),
      progress = ((t + 31) % 47) / 6.4;
    if (progress >= 1) return;
    const x = w * (visit % 2 ? 1.08 - 1.16 * progress : 1.16 * progress - 0.08);
    const y = h * (0.088 + 0.13 * Math.pow(progress - 0.55, 2) + 0.044 * sin(visit * 5));
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(y - h / 2, x - w / 2));
    c.globalCompositeOperation = 'lighter';
    const fade = sin(Math.PI * progress) ** 0.6;
    const length = u * 0.165;
    // Overlapping radial wisps fade across the plume and along its length.
    for (let j = 0; j < 48; j++) {
      const f = j / 48,
        width = 1.8 + length * f * 0.105;
      c.globalAlpha = fade * 0.19 * (1 - f) ** 2;
      c.drawImage(vapor, f * length - length * 0.12, -width, length * 0.24, width * 2);
    }
    for (let j = 0; j < (low ? 36 : 90); j++) {
      const [a, b, k, v] = dust[j];
      const f = (a + t * (0.28 + 0.15 * k)) % 1;
      const spread = (b + v - 1) * (f * 0.14 + 0.012) * length;
      c.globalAlpha = fade * (1 - f) ** 2 * (0.28 + 0.6 * k);
      const size = 1.5 + 2 * k;
      c.drawImage(vapor, f * length - size / 2, spread - size / 2, size, size);
    }
    c.globalAlpha = fade;
    halo(c, 0, 0, u * 0.032, '120,192,255');
    disc(c, 0, 0, 1.7, '#ffffff');
    c.restore();
  }
  function paint(model, t, intro, low, hour, hover, pan, history, portal) {
    const { bodies, ax, ay, tilt, u, moon, outerX, outerY } = model;
    const [s, e, m] = bodies;
    c.clearRect(0, 0, w, h);
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.translate(w * 0.12, h * 0.16);
    c.rotate(-0.51);
    c.scale(1, 0.59);
    c.rotate(t * 0.012);
    const d = u * (portal ? 0.49 : 0.355);
    c.globalAlpha = 0.448;
    c.drawImage(galaxy, -d / 2, -d / 2, d, d);
    c.restore();
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < (low ? 195 : 500); i++) {
      const [a, b, f, k] = dust[i],
        x = ((a + t * 0.0012 * f) % 1) * (w + 80) - 40 + f * pan.x * 30;
      const y = ((b + t * 0.0006 * f) % 1) * (h + 80) - 40 + f * pan.y * 24;
      c.globalAlpha = 0.24 + 0.6 * sin(a * 11 + t * k) ** 2;
      if (i % 14 === 0) c.drawImage(motes, x, y, 7 + f * 12, 7 + f * 12);
      else {
        c.fillStyle = i % 2 ? '#c7dcfa' : '#ffeacb';
        c.fillRect(x, y, 0.6 + k, 0.6 + k);
      }
    }
    const ray = (t + 2) % 11;
    if (ray < 0.65) {
      const x = w * (0.84 - ray * 0.62),
        y = h * (0.075 + ray * 0.44);
      const g = c.createLinearGradient(x, y, x + w * 0.14, y - h * 0.096);
      g.addColorStop(0, 'white');
      g.addColorStop(1, '#80aeff00');
      c.globalAlpha = sin((ray * Math.PI) / 0.65);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + w * 0.14, y - h * 0.096);
      c.strokeStyle = g;
      c.lineWidth = 0.85;
      c.stroke();
    }
    c.restore();
    outerSky(t, model, pan, low);
    const shown = ease((intro - 0.33) / 0.49);
    c.save();
    c.translate(s.x, s.y);
    c.scale(1 + 0.53 * (1 - shown), 1 + 0.53 * (1 - shown));
    c.translate(-s.x, -s.y);
    if (shown) {
      track(s.x, s.y, ax, ay, tilt, t, false, low, history.habit);
      track(s.x, s.y, outerX, outerY, tilt, t, true, low, 0);
      // Feather orbit trails behind the caption text only.
      for (const label of model.labels) {
        c.save();
        c.translate(label.x, label.y);
        c.scale(label.w * 0.72, 24);
        c.globalCompositeOperation = 'destination-out';
        const mask = c.createRadialGradient(0, 0, 0.65, 0, 0, 1);
        mask.addColorStop(0, 'black');
        mask.addColorStop(1, 'transparent');
        c.fillStyle = mask;
        c.fillRect(-1, -1, 2, 2);
        c.restore();
      }
      silver(moon, s, history.phase);
      body(1, e, bodies, t, hour, low, hover === 1 ? 1 : 0);
      body(2, m, bodies, t, hour, low, hover === 2 ? 1 : history.win);
    }
    const r = s.r * (0.012 + 0.988 * ease((intro - 0.08) / 0.34));
    sun(s, t, r, low, hover === 0 ? 1 : history.habit);
    c.restore();
    c.save();
    lineFade = history.reveal
      ? 1
      : Math.max(0, lineFade - (t === lastSceneTime ? 1 : (t - lastSceneTime) * 1.4));
    lastSceneTime = t;
    let last;
    for (const id of history.points) {
      const [x, y] = dust[1700 + (id % 800)],
        px = w * (0.06 + 0.37 * x),
        py = h * (0.62 + 0.27 * y);
      c.globalAlpha = 0.33 + 0.67 * lineFade;
      if (last && lineFade) {
        c.globalAlpha = lineFade;
        c.beginPath();
        c.moveTo(...last);
        c.lineTo(px, py);
        c.strokeStyle = '#b8dfff43';
        c.lineWidth = 0.7;
        c.stroke();
      }
      halo(c, px, py, 10, '124,184,255');
      disc(c, px, py, 1.5, '#eafaff');
      last = [px, py];
    }
    c.restore();
  }
  return { size, paint };
}

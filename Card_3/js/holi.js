// Holi powder bursts drawn over a still painting (plan B test for March).
// holiBursts(frameEl) puts a canvas over frameEl and fires a soft pigment cloud every few seconds.
// Puffs are drawn normally (overlaps saturate, not darken); the whole canvas is multiplied
// onto the painting once, so the colour sits in the paper like watercolour instead of glowing.
function holiBursts(frame, opts = {}) {
  const every = opts.every || [2600, 4200];          // ms between bursts (min, max)
  const live = opts.live || (() => true);            // bursts fire only while this says the sheet is on screen
  const COLOURS = ['#f06aa6', '#f8d04a', '#6cc47e', '#6aaee6', '#f5995a', '#b48ae0'];   // pastel, as in the painting
  const cv = document.createElement('canvas');
  cv.className = 'fx';
  cv.style.mixBlendMode = 'multiply';
  frame.appendChild(cv);
  const g = cv.getContext('2d');
  let w = 0, h = 0, dpr = 1;
  const fit = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = frame.clientWidth; h = frame.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr;
  };
  fit(); new ResizeObserver(fit).observe(frame);

  const puffs = [], specks = [];
  const rnd = (a, b) => a + Math.random() * (b - a);

  function burst() {
    // somewhere in the air of the courtyard, not on the very edges
    const x = rnd(.2, .85) * w, y = rnd(.25, .6) * h;
    const main = COLOURS[Math.floor(Math.random() * COLOURS.length)];
    const second = COLOURS[Math.floor(Math.random() * COLOURS.length)];
    for (let i = 0; i < 16; i++) {
      const a = rnd(0, Math.PI * 2), sp = rnd(.02, .09) * w;   // how far this puff drifts
      puffs.push({ x, y, dx: Math.cos(a) * sp, dy: Math.sin(a) * sp * .7 - rnd(0, .03) * h,
        r0: rnd(.015, .03) * w, r1: rnd(.06, .12) * w, c: i % 3 ? main : second,
        t: -rnd(0, 180), life: rnd(2600, 3600) });
    }
    for (let i = 0; i < 26; i++) {
      const a = rnd(0, Math.PI * 2), sp = rnd(.15, .5) * w / 1000;
      specks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - .12 * w / 1000,
        r: rnd(.8, 2.2) * dpr, c: Math.random() < .6 ? main : second, t: 0, life: rnd(900, 1600) });
    }
  }

  const easeOut = k => 1 - Math.pow(1 - k, 3);
  let last = performance.now(), next = last + 900, drawnEmpty = false;
  function frameStep(now) {
    const dt = Math.min(now - last, 50); last = now;
    if (now >= next) {
      if (live()) burst();
      next = now + (live() ? rnd(every[0], every[1]) : 900);   // first burst comes soon after the sheet arrives
    }
    if (!puffs.length && !specks.length) { if (drawnEmpty) return requestAnimationFrame(frameStep); drawnEmpty = true; }
    else drawnEmpty = false;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i]; p.t += dt;
      if (p.t < 0) continue;
      const k = p.t / p.life;
      if (k >= 1) { puffs.splice(i, 1); continue; }
      const e = easeOut(Math.min(k * 1.6, 1));
      const px = p.x + p.dx * e, py = p.y + p.dy * e - k * .02 * h;   // drifts up a little as it fades
      const r = p.r0 + (p.r1 - p.r0) * e;
      const alpha = (k < .12 ? k / .12 : 1 - (k - .12) / .88) * .3;
      const gr = g.createRadialGradient(px, py, 0, px, py, r);
      gr.addColorStop(0, p.c); gr.addColorStop(.55, p.c + '99'); gr.addColorStop(1, p.c + '00');
      g.globalAlpha = alpha; g.fillStyle = gr;
      g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
    }
    for (let i = specks.length - 1; i >= 0; i--) {
      const s = specks[i]; s.t += dt;
      if (s.t >= s.life) { specks.splice(i, 1); continue; }
      s.vy += .00035 * dt * w / 1000;            // falls back down
      s.x += s.vx * dt; s.y += s.vy * dt;
      g.globalAlpha = .8 * (1 - s.t / s.life); g.fillStyle = s.c;
      g.beginPath(); g.arc(s.x, s.y, s.r / dpr, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
    requestAnimationFrame(frameStep);
  }
  requestAnimationFrame(frameStep);

  // self-check: a burst adds particles and they all expire
  burst();
  console.assert(puffs.length === 16 && specks.length === 26, 'holi: burst size');
  puffs.length = 0; specks.length = 0;
  return { burst, count: () => puffs.length + specks.length };
}

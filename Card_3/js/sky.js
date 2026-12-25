// Code effects over the still spill paintings, in the painted style:
//   starGlints(frame)  August: stars in the upper sky softly twinkle, and now and then a shooting star crosses.
//   fallingLeaves(frame)  October: autumn leaves drift down, swaying and turning.
// Each puts a canvas over frame and draws only while opts.live() says its sheet is on screen.

function fxCanvas(frame, blend) {
  const cv = document.createElement('canvas');
  cv.className = 'fx';
  cv.style.mixBlendMode = blend;
  frame.appendChild(cv);
  const s = { cv, g: cv.getContext('2d'), w: 0, h: 0, dpr: 1 };
  const fit = () => {
    s.dpr = Math.min(devicePixelRatio || 1, 2);
    s.w = frame.clientWidth; s.h = frame.clientHeight;
    cv.width = s.w * s.dpr; cv.height = s.h * s.dpr;
  };
  fit(); new ResizeObserver(fit).observe(frame);
  return s;
}

// runs step(dt) every frame while live; clears the canvas once when the sheet leaves
function fxLoop(s, live, step) {
  let last = performance.now(), cleared = false;
  // first tick on the next frame: live() may read state the page sets after building the sheets
  requestAnimationFrame(function tick(now) {
    const dt = Math.min(now - last, 50); last = now;
    if (live()) { cleared = false; s.g.setTransform(s.dpr, 0, 0, s.dpr, 0, 0); s.g.clearRect(0, 0, s.w, s.h); step(dt, now); }
    else if (!cleared) { s.g.setTransform(1, 0, 0, 1, 0, 0); s.g.clearRect(0, 0, s.cv.width, s.cv.height); cleared = true; }
    requestAnimationFrame(tick);
  });
}

const fxRnd = (a, b) => a + Math.random() * (b - a);

function starGlints(frame, opts = {}) {
  const live = opts.live || (() => true);
  const s = fxCanvas(frame, 'screen');   // light on the dark sky: screen adds light, multiply would only darken
  // glints sit in the upper part, where the painting is sky (placed in 0..1 so they follow resizes)
  const glints = Array.from({ length: 34 }, () => ({ x: Math.random(), y: fxRnd(.03, .5), r: fxRnd(1.2, 3.2),
    period: fxRnd(1800, 4200), phase: Math.random() * 6.3 }));
  let shot = null, nextShot = performance.now() + 2500;

  function sparkle(x, y, r, a) {
    const g = s.g;
    g.globalAlpha = a;
    const gr = g.createRadialGradient(x, y, 0, x, y, r * 3);
    gr.addColorStop(0, '#fff8e0'); gr.addColorStop(.35, 'rgba(255,240,200,.5)'); gr.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 3, 0, Math.PI * 2); g.fill();
    // a thin four-point cross, like a brush-flicked star
    g.strokeStyle = '#fff8e0'; g.lineWidth = .8;
    g.beginPath(); g.moveTo(x - r * 4, y); g.lineTo(x + r * 4, y); g.moveTo(x, y - r * 4); g.lineTo(x, y + r * 4); g.stroke();
  }

  fxLoop(s, live, (dt, now) => {
    for (const p of glints) {
      const k = .5 + .5 * Math.sin(now / p.period * 6.283 + p.phase);
      sparkle(p.x * s.w, p.y * s.h, p.r, Math.pow(k, 3) * .9);   // mostly dim, briefly bright
    }
    if (!shot && now >= nextShot) {
      const x = fxRnd(.15, .75) * s.w, y = fxRnd(.04, .22) * s.h;
      shot = { x, y, vx: fxRnd(.35, .5) * s.w / 1000, vy: fxRnd(.08, .16) * s.w / 1000, t: 0, life: 900 };
    }
    if (shot) {
      shot.t += dt;
      const k = shot.t / shot.life, hx = shot.x + shot.vx * shot.t, hy = shot.y + shot.vy * shot.t;
      const tail = .18 * s.w, len = Math.hypot(shot.vx, shot.vy);
      const g = s.g, gr = g.createLinearGradient(hx, hy, hx - shot.vx / len * tail, hy - shot.vy / len * tail);
      gr.addColorStop(0, 'rgba(255,248,224,.95)'); gr.addColorStop(1, 'rgba(255,248,224,0)');
      g.globalAlpha = Math.sin(Math.PI * Math.min(k, 1)); g.strokeStyle = gr; g.lineWidth = 1.6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx - shot.vx / len * tail, hy - shot.vy / len * tail); g.stroke();
      if (k >= 1) { shot = null; nextShot = now + fxRnd(5000, 9000); }
    }
    s.g.globalAlpha = 1;
  });

  console.assert(glints.length === 34 && glints.every(p => p.y < .55), 'stars: glints stay in the sky');
  return { count: () => glints.length };
}

function fallingLeaves(frame, opts = {}) {
  const live = opts.live || (() => true);
  const s = fxCanvas(frame, 'multiply');   // painted leaves sit in the paper like the watercolour under them
  const COLOURS = ['#e0902a', '#d8642c', '#c9a227', '#b5482a', '#e8b33a'];
  const leaves = [];
  const spawn = top => ({ x: Math.random(), y: top ? fxRnd(-.1, -.02) : Math.random(),
    size: fxRnd(7, 14), fall: fxRnd(.035, .07), sway: fxRnd(.015, .04), swayT: fxRnd(2500, 4500),
    spin: fxRnd(-1.2, 1.2), a: Math.random() * 6.3, phase: Math.random() * 6.3, c: COLOURS[Math.floor(Math.random() * COLOURS.length)] });
  for (let i = 0; i < 16; i++) leaves.push(spawn(false));

  function leaf(x, y, size, a, c, flip) {
    const g = s.g;
    g.save(); g.translate(x, y); g.rotate(a); g.scale(1, flip);   // flip: the leaf turning over shows narrower
    g.fillStyle = c; g.globalAlpha = .85;
    g.beginPath(); g.moveTo(0, -size);
    g.quadraticCurveTo(size * .75, -size * .2, 0, size);
    g.quadraticCurveTo(-size * .75, -size * .2, 0, -size); g.fill();
    g.strokeStyle = 'rgba(120,60,20,.5)'; g.lineWidth = .7;
    g.beginPath(); g.moveTo(0, -size * .85); g.lineTo(0, size * 1.25); g.stroke();   // midrib and stalk
    g.restore();
  }

  fxLoop(s, live, (dt, now) => {
    for (let i = 0; i < leaves.length; i++) {
      const p = leaves[i];
      p.y += p.fall * dt / 1000;
      p.a += p.spin * dt / 1000;
      if (p.y > 1.08) { leaves[i] = spawn(true); continue; }
      const sw = Math.sin(now / p.swayT * 6.283 + p.phase);
      leaf((p.x + p.sway * sw) * s.w, p.y * s.h, p.size, p.a + sw * .5, p.c, .35 + .65 * Math.abs(Math.cos(now / 900 + p.phase)));
    }
    s.g.globalAlpha = 1;
  });

  console.assert(leaves.length === 16 && spawn(true).y < 0, 'leaves: sixteen in the air, new ones start above the top');
  return { count: () => leaves.length };
}

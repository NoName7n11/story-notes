/* ================= EDIT ME ================= */
const CONFIG = {
  name: 'Priya',
  title: 'Happy Birthday',
  // Shown on the final card (max 3 short lines). Replace with the real wish.
  wish: [
    'May this year be full of good books,',
    'endless chocolate, and the cup finally coming home.',
    'Thank you for being exactly you.'
  ]
};
/* ============================================ */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- sound (all synthesized, no files) ---------- */
const Snd = (() => {
  let ctx, master, bus, verb, rainG, on = false, muted = false, tick = 0, chordI = 0, tmr, mood = 0;
  const N = { G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
  const penta = [[220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25], // A minor
                 [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99]]; // C major
  const chords = [[110, 220, 261.63, 329.63], [87.31, 174.61, 220, 261.63], [130.81, 196, 261.63, 329.63], [98, 196, 246.94, 293.66]];
  const MOODS = [
    { rain: .2, sc: 0, dens: .5, cut: 700 }, { rain: .04, sc: 1, dens: .55, cut: 1100 }, { rain: .05, sc: 0, dens: .35, cut: 600 },
    { rain: 0, sc: 1, dens: .8, cut: 1500 }, { rain: 0, sc: 1, dens: .7, cut: 1300 }, { rain: 0, sc: 0, dens: .6, cut: 900 }, { rain: 0, sc: 1, dens: .0, cut: 1600 }
  ];
  function impulse(sec) {
    const len = ctx.sampleRate * sec, b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    return b;
  }
  function init() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    verb = ctx.createConvolver(); verb.buffer = impulse(3.2);
    const vg = ctx.createGain(); vg.gain.value = .55; verb.connect(vg); vg.connect(master);
    bus = ctx.createGain(); bus.connect(master); bus.connect(verb);
    const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const rs = ctx.createBufferSource(); rs.buffer = nb; rs.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = .4;
    rainG = ctx.createGain(); rainG.gain.value = 0; rs.connect(bp); bp.connect(rainG); rainG.connect(master); rs.start();
  }
  function pad(freqs) {
    const t = ctx.currentTime, lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = MOODS[mood].cut; lp.connect(bus);
    freqs.forEach(f => [-6, 6].forEach(dt => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = dt;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.035, t + 2.2); g.gain.linearRampToValueAtTime(0, t + 7.5);
      o.connect(g); g.connect(lp); o.start(t); o.stop(t + 7.6);
    }));
  }
  function pluck(f, vol = .1, when = 0) {
    if (!ctx) return;
    const t = ctx.currentTime + when;
    [[1, 1], [2, .25], [3, .08]].forEach(([m, a]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * m;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * a, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + 1.7);
      o.connect(g); g.connect(bus); o.start(t); o.stop(t + 1.8);
    });
  }
  function loop() {
    if (!ctx) return;
    if (tick % 6 === 0 && mood !== 6) { pad(chords[chordI++ % 4]); }
    if (Math.random() < MOODS[mood].dens) { const s = penta[MOODS[mood].sc]; pluck(s[Math.floor(Math.random() * s.length)], rnd(.05, .11)); }
    tick++;
  }
  const HB = [['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2], ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
              ['G4', .75], ['G4', .25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2], ['F5', .75], ['F5', .25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 3]];
  let hbT;
  function hb() {
    if (!ctx || muted) return;
    let t = .3; const beat = .55;
    HB.forEach(([n, d]) => { pluck(N[n], .2, t); pluck(N[n] / 2, .07, t); t += d * beat; });
    [[130.81, 196, 261.63, 329.63]].forEach(c => pad(c));
    hbT = setTimeout(hb, (t + 5) * 1000);
  }
  return {
    start() { try { init(); master.gain.linearRampToValueAtTime(.85, ctx.currentTime + 2.5); on = true; tmr = setInterval(loop, 1100); loop(); this.mood(0); } catch (e) { console.warn('audio off', e); } },
    mood(i) {
      mood = i; clearTimeout(hbT); if (!ctx) return;
      rainG.gain.setTargetAtTime(MOODS[i].rain, ctx.currentTime, .8);
      if (i === 6) { hbT = setTimeout(hb, 900); }
    },
    toggle() { muted = !muted; if (ctx) master.gain.setTargetAtTime(muted ? 0 : .85, ctx.currentTime, .15); if (!muted && mood === 6) { clearTimeout(hbT); hbT = setTimeout(hb, 500); } return muted; },
    tap() { const s = penta[1]; pluck(s[4 + Math.floor(Math.random() * 5)], .13); },
    ok() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => pluck(f, .13, i * .09)); },
    six() { [392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => pluck(f, .14, i * .06)); },
    miss() { pluck(196, .12); },
    pop() { pluck(880 + Math.random() * 400, .12); },
    get ctx() { return ctx; }
  };
})();

/* ---------- state + helpers ---------- */
const scenes = $$('.scene');
const track = $('#track');
const S = [];
const done = Array(scenes.length).fill(false);
const seen = Array(scenes.length).fill(false);
let cur = 0, busy = false, started = false;

function cap(i, html) {
  const c = $('.cap', scenes[i]);
  gsap.killTweensOf(c);
  gsap.to(c, { opacity: 0, y: 8, duration: .22, onComplete() { c.innerHTML = html; gsap.to(c, { opacity: 1, y: 0, duration: .6 }); } });
}
function hint(i, text) {
  const h = $('.hint', scenes[i]); if (!h) return; gsap.killTweensOf(h);
  gsap.to(h, { opacity: 0, duration: .2, onComplete() { h.textContent = text || ''; if (text) gsap.to(h, { opacity: .95, duration: .6 }); } });
}
function finish(i) { done[i] = true; hint(i, ''); updateNav(); }

/* ---------- layout of hotspots on cover-fit images ---------- */
function layoutHots() {
  $$('.art').forEach(a => {
    const img = $('.bg', a); if (!img || !img.naturalWidth) return;
    const W = a.clientWidth, H = a.clientHeight, iw = img.naturalWidth, ih = img.naturalHeight, sc = Math.max(W / iw, H / ih);
    const ox = (W - iw * sc) / 2, oy = (H - ih * sc) / 2;
    $$('[data-nx]', a).forEach(h => { h.style.left = (ox + h.dataset.nx * iw * sc) + 'px'; h.style.top = (oy + h.dataset.ny * ih * sc) + 'px'; });
  });
}
$$('.bg').forEach(im => { im.complete ? layoutHots() : im.addEventListener('load', layoutHots); });

/* ---------- HUD letters ---------- */
const slots = $('#slots'); for (let k = 0; k < 5; k++) slots.appendChild(document.createElement('i'));
function giveLetter(letter, idx, fromEl) {
  const r = fromEl.getBoundingClientRect(), tgt = slots.children[idx].getBoundingClientRect();
  const t = document.createElement('div');
  t.textContent = letter;
  Object.assign(t.style, { position: 'fixed', zIndex: 40, left: (r.left + r.width / 2) + 'px', top: (r.top + r.height / 2) + 'px', transform: 'translate(-50%,-50%)',
    fontSize: '84px', fontWeight: 600, color: '#F7C767', textShadow: '0 0 24px rgba(247,199,103,.9),0 3px 10px #000', pointerEvents: 'none' });
  document.body.appendChild(t);
  Snd.ok(); burst(r.left + r.width / 2, r.top + r.height / 2, ['#F7C767', '#F3904B', '#F6EBD3'], 30, 6);
  gsap.fromTo(t, { scale: .2, opacity: 0 }, { scale: 1.4, opacity: 1, duration: .6, ease: 'back.out(2)' });
  gsap.to(t, { delay: 1.3, left: tgt.left + tgt.width / 2, top: tgt.top + tgt.height / 2, scale: .3, duration: .9, ease: 'power3.inOut',
    onComplete() { t.remove(); const s = slots.children[idx]; s.textContent = letter; s.classList.add('full'); gsap.fromTo(s, { scale: 1.6 }, { scale: 1, duration: .5, ease: 'back.out(3)' }); burst(tgt.left + 13, tgt.top + 16, ['#F7C767'], 12, 3); } });
}

/* ---------- particles / rain / fx canvas ---------- */
const fx = $('#fx'), fg = fx.getContext('2d'); let parts = [];
const drops = Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random(), l: rnd(10, 26), v: rnd(.9, 1.7) }));
function sizeFx() { fx.width = innerWidth; fx.height = innerHeight; }
function burst(x, y, colors, n = 24, sp = 5) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = rnd(sp * .3, sp); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: 0, max: rnd(40, 80), s: rnd(3, 8), c: colors[i % colors.length], star: Math.random() < .5 }); }
}
function star8(g, x, y, r, rot) {
  g.beginPath();
  for (let i = 0; i < 16; i++) { const a = rot + i * Math.PI / 8, rr = i % 2 ? r * .38 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  g.closePath();
}
function drawFx() {
  fg.clearRect(0, 0, fx.width, fx.height);
  if (cur === 0) {
    fg.strokeStyle = 'rgba(190,210,255,.32)'; fg.lineWidth = 1.2; fg.beginPath();
    drops.forEach(d => { const x = d.x * fx.width, y = d.y * fx.height; fg.moveTo(x, y); fg.lineTo(x - 3, y + d.l); d.y += d.v * .018; d.x -= .0008; if (d.y > 1.02) { d.y = -.05; d.x = Math.random() * 1.1; } });
    fg.stroke();
  }
  parts = parts.filter(p => p.life < p.max);
  parts.forEach(p => {
    p.life++; p.x += p.vx; p.y += p.vy; p.vy += .12; p.vx *= .985;
    fg.globalAlpha = 1 - p.life / p.max; fg.fillStyle = p.c;
    if (p.star) { star8(fg, p.x, p.y, p.s, p.life * .1); fg.fill(); } else { fg.beginPath(); fg.arc(p.x, p.y, p.s * .5, 0, 6.283); fg.fill(); }
  });
  fg.globalAlpha = 1;
}

/* ---------- navigation ---------- */
const dotsEl = $('#dots'); scenes.forEach(() => dotsEl.appendChild(document.createElement('i')));
const nextB = $('#next'), prevB = $('#prev');
function updateNav() {
  $$('i', dotsEl).forEach((d, i) => { d.className = i === cur ? 'on' : (seen[i] ? 'seen' : ''); });
  nextB.classList.toggle('ready', done[cur]); nextB.classList.toggle('locked', !done[cur] && cur < scenes.length - 1);
  document.body.classList.toggle('first', cur === 0); document.body.classList.toggle('last', cur === scenes.length - 1);
}
function nudge() {
  gsap.fromTo(nextB, { x: -7 }, { x: 0, duration: .6, ease: 'elastic.out(1,.3)' });
  const h = $('.hint', scenes[cur]); if (h) gsap.fromTo(h, { scale: 1.12 }, { scale: 1, duration: .5 });
}
function go(i) {
  if (!started || busy || i === cur || i < 0 || i >= scenes.length) return;
  if (i > cur && !done[cur]) { nudge(); Snd.miss(); return; }
  busy = true; const dir = i > cur ? 1 : -1, from = cur; cur = i; seen[i] = true;
  S[from].leave && S[from].leave(); Snd.mood(i);
  $$('.art,.ui', scenes[i]).forEach((el, k) => gsap.fromTo(el, { xPercent: dir * (el.classList.contains('art') ? 10 : 32), opacity: el.classList.contains('ui') ? 0 : 1 },
    { xPercent: 0, opacity: 1, duration: 1.2, ease: 'power3.out' }));
  gsap.to(track, { x: -i * innerWidth, duration: 1.1, ease: 'power3.inOut', onComplete() { busy = false; } });
  S[i].enter && S[i].enter(); updateNav();
}
nextB.onclick = () => go(cur + 1); prevB.onclick = () => go(cur - 1);
let wl = 0;
addEventListener('wheel', e => { e.preventDefault(); const n = performance.now(); if (n - wl < 1100 || Math.abs(e.deltaY) + Math.abs(e.deltaX) < 18) return; wl = n; go(cur + (e.deltaY + e.deltaX > 0 ? 1 : -1)); }, { passive: false });
let tx = 0, ty = 0, tOK = false;
addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; tOK = true; }, { passive: true });
addEventListener('touchmove', e => { e.preventDefault(); }, { passive: false });
addEventListener('touchend', e => {
  if (!tOK) return; tOK = false; const t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty;
  if (Math.max(Math.abs(dx), Math.abs(dy)) > 45) go(cur + ((Math.abs(dx) > Math.abs(dy) ? dx : dy) < 0 ? 1 : -1));
});
addEventListener('keydown', e => {
  if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) go(cur + 1);
  if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) go(cur - 1);
});
addEventListener('resize', () => { gsap.set(track, { x: -cur * innerWidth }); sizeFx(); layoutHots(); sizeStars(); });

/* ---------- scene logic ---------- */
// 0 rain
S[0] = {
  enter() {
    if (this.ran) return; this.ran = true;
    const L = ['It started on a rainy night.', 'One small umbrella. One tiny lantern.', 'And a long, quiet walk ahead.'];
    L.forEach((t, k) => gsap.delayedCall(.8 + k * 3, () => cap(0, t)));
    gsap.delayedCall(.8 + L.length * 3, () => { $('#lantern').classList.remove('off'); hint(0, 'tap the lantern'); });
  }
};
$('#lantern').onclick = function () {
  if (done[0]) return; this.classList.add('gone'); Snd.tap();
  cap(0, 'Every story begins with a <b>letter</b>.'); giveLetter('P', 0, this); finish(0);
};

// 1 books
const books = $$('.book'); let booksFound = 0;
S[1] = { enter() { if (this.ran) return; this.ran = true; gsap.delayedCall(.9, () => { cap(1, 'Behind the rain, a garden where books fly.'); hint(1, 'tap the books'); }); } };
books.forEach(b => b.onclick = function () {
  if (this.classList.contains('gone')) return; this.classList.add('gone'); Snd.tap(); booksFound++;
  const p = document.createElement('div'); p.className = 'pop'; p.textContent = this.dataset.w; p.style.left = this.style.left; p.style.top = this.style.top;
  this.parentNode.appendChild(p); gsap.fromTo(p, { y: 0, opacity: 0 }, { y: -26, opacity: 1, duration: .5 }); gsap.to(p, { delay: 2.4, opacity: 0, duration: .8, onComplete: () => p.remove() });
  burst(this.getBoundingClientRect().left + 32, this.getBoundingClientRect().top + 32, ['#F6EBD3', '#F7C767', '#D8D0E7'], 14, 4);
  if (booksFound === 5) { cap(1, 'Somebody who lives between the pages.'); gsap.delayedCall(.5, () => giveLetter('R', 1, this)); finish(1); }
  else hint(1, booksFound + ' / 5');
});

// 2 window
S[2] = { enter() { if (this.ran) return; this.ran = true; gsap.delayedCall(.9, () => { cap(2, 'Far from the noise, one window stays lit.'); hint(2, 'tap the glowing message'); }); } };
$('#bubble').onclick = function () {
  if (done[2] || this.classList.contains('gone')) return; this.classList.add('gone'); Snd.tap(); hint(2, '');
  const chat = $('#chat'); chat.innerHTML = '<div class="top">&#9679; whatsapp</div>';
  gsap.to(chat, { opacity: 1, scale: 1, duration: .6, ease: 'back.out(1.6)' });
  const lines = ['no instagram.', 'no snapchat.', 'just whatsapp &mdash; for the people who matter.', 'and a stack of books.'];
  lines.forEach((t, k) => {
    gsap.delayedCall(1 + k * 1.9, () => {
      const m = document.createElement('div'); m.className = 'msg' + (k === 3 ? ' me' : ''); m.innerHTML = t; chat.appendChild(m);
      gsap.from(m, { y: 14, opacity: 0, duration: .45 }); Snd.pop();
    });
  });
  const bub = this;
  gsap.delayedCall(1 + lines.length * 1.9, () => { cap(2, 'Quiet, on purpose.'); giveLetter('I', 2, chat); finish(2); gsap.to(chat, { delay: 2.4, opacity: 0, duration: .8 }); });
};

// 3 cricket
let sixes = 0, markTw, playing = false;
const meter = $('#meter'), mark = $('#mark');
S[3] = {
  enter() {
    if (!this.ran) { this.ran = true; gsap.delayedCall(.9, () => { cap(3, 'Then the stadium lights come on.'); hint(3, 'tap HIT when the marker is in the gold'); gsap.to(['#board', '#play'], { opacity: 1, duration: .8 }); $('#play').style.pointerEvents = 'auto'; startMark(); }); }
    else if (!done[3]) startMark();
  },
  leave() { markTw && markTw.pause(); }
};
function startMark() { markTw && markTw.kill(); gsap.set(mark, { left: '0%' }); markTw = gsap.to(mark, { left: '100%', duration: .85, ease: 'sine.inOut', yoyo: true, repeat: -1 }); }
$('#hit').onclick = function () {
  if (done[3] || !markTw) return;
  const pos = parseFloat(mark.style.left) / 100, ok = Math.abs(pos - .5) < .11, r = $('#board').getBoundingClientRect();
  if (ok) {
    sixes++; Snd.six(); $('#runs').textContent = sixes * 6;
    gsap.fromTo('#runs', { scale: 1.6 }, { scale: 1, duration: .5, ease: 'back.out(3)' });
    for (let k = 0; k < 4; k++) gsap.delayedCall(k * .12, () => burst(rnd(innerWidth * .2, innerWidth * .8), rnd(innerHeight * .15, innerHeight * .4), ['#F7C767', '#C0350F', '#F3904B', '#F6EBD3'], 26, 6));
    cap(3, sixes < 4 ? '<b>SIX!</b>' : '<b>SIX!</b> Ee sala cup namde.'); hint(3, sixes < 4 ? sixes + ' / 4' : '');
    if (sixes === 4) { markTw.pause(); gsap.delayedCall(.6, () => giveLetter('Y', 3, $('#board'))); gsap.to('#play', { opacity: 0, duration: .5 }); $('#play').style.pointerEvents = 'none'; finish(3); }
  } else { Snd.miss(); cap(3, 'So close. Wait for the gold.'); gsap.fromTo(meter, { x: -6 }, { x: 0, duration: .4, ease: 'elastic.out(1,.3)' }); }
};

// 4 chocolate
const COL = ['#C0350F', '#B89DBB', '#F7C767', '#F3904B', '#9FB7E3', '#89D385', '#D8D0E7'];
const spots = [[.2, .3], [.78, .26], [.5, .18], [.14, .54], [.84, .5], [.34, .62], [.66, .64]];
let got = 0;
function candySVG(c) {
  return `<svg viewBox="0 0 64 48"><path d="M2 8 L20 24 L2 40 Z" fill="${c}"/><path d="M62 8 L44 24 L62 40 Z" fill="${c}"/><ellipse cx="32" cy="24" rx="19" ry="15" fill="${c}"/><ellipse cx="32" cy="24" rx="19" ry="15" fill="none" stroke="#642F37" stroke-width="2.5"/><path d="M22 14 Q32 22 22 34 M34 12 Q44 24 34 36" stroke="#F6EBD3" stroke-opacity=".7" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
}
S[4] = {
  enter() {
    if (this.ran) return; this.ran = true;
    gsap.delayedCall(.9, () => {
      cap(4, 'Something sweet, scattered everywhere.'); hint(4, 'collect all 7'); gsap.to('#jar', { opacity: 1, duration: .8 });
      const host = $('#candies');
      spots.forEach(([x, y], k) => {
        const d = document.createElement('button'); d.className = 'candy'; d.innerHTML = candySVG(COL[k]); d.setAttribute('aria-label', 'chocolate');
        d.style.left = (x * 100) + '%'; d.style.top = (y * 100) + '%'; host.appendChild(d);
        gsap.from(d, { scale: 0, rotation: -90, duration: .7, delay: k * .12, ease: 'back.out(2)' });
        gsap.to(d, { y: '+=10', rotation: rnd(-12, 12), duration: rnd(1.4, 2.2), yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 1 });
        d.onclick = () => {
          if (d.dataset.t) return; d.dataset.t = 1; Snd.pop(); const r = d.getBoundingClientRect(), j = $('#jar').getBoundingClientRect();
          burst(r.left + 32, r.top + 24, [COL[k], '#F6EBD3'], 12, 4);
          gsap.killTweensOf(d); gsap.to(d, { left: j.left + j.width / 2 - host.getBoundingClientRect().left, top: j.top + j.height / 2 - host.getBoundingClientRect().top, scale: .3, opacity: 0, duration: .7, ease: 'power2.in' });
          got++; $('#cnt').textContent = got; gsap.fromTo('#jar', { scale: 1.25 }, { scale: 1, duration: .4, ease: 'back.out(3)' }); hint(4, got < 7 ? got + ' / 7' : '');
          if (got === 7) { cap(4, 'Chocolate. <b>Always</b> chocolate.'); gsap.delayedCall(.6, () => giveLetter('A', 4, $('#jar'))); finish(4); }
        };
      });
    });
  }
};

// 5 notebook
const sc = $('#stars'), sg = sc.getContext('2d'); let starsOn = false;
const starPts = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(1, 4), p: Math.random() * 6.28 }));
function sizeStars() { sc.width = innerWidth; sc.height = innerHeight; }
function drawStars(t) {
  sg.clearRect(0, 0, sc.width, sc.height);
  starPts.forEach(s => { sg.globalAlpha = .35 + .65 * Math.abs(Math.sin(t * .0012 + s.p)); sg.fillStyle = '#F6EBD3'; star8(sg, s.x * sc.width, s.y * sc.height, s.r * 2.2, 0); sg.fill(); });
  sg.globalAlpha = 1;
}
S[5] = {
  enter() {
    if (this.ran) return; this.ran = true; starsOn = true;
    const tiles = $('#tiles'), dates = $('#dates'); const day = new Date(new Date().getFullYear(), 11, 24).toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
    'PRIYA'.split('').forEach(l => { const d = document.createElement('div'); d.className = 'tile'; d.textContent = l; tiles.appendChild(d); });
    [['DAY', day], ['DATE', '24'], ['MONTH', 'DECEMBER']].forEach(([a, b]) => { const d = document.createElement('div'); d.className = 'dcard'; d.innerHTML = `<small>${a}</small><b>${b}</b>`; dates.appendChild(d); });
    const tl = gsap.timeline({ delay: 1.1 });
    tl.call(() => { $('#notecap').innerHTML = 'Five letters&hellip;'; }).to('#notecap', { opacity: 1, duration: .6 })
      .fromTo('.tile', { y: 40, scale: .5, rotation: -12, opacity: 0 }, { y: 0, scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(2)', onStart() { Snd.pop(); } }, '<.3')
      .call(() => Snd.ok(), null, '+=.1')
      .to('#notecap', { opacity: 0, duration: .3 }).call(() => { $('#notecap').innerHTML = 'and a day that\'s almost here.'; })
      .to('#notecap', { opacity: 1, duration: .6 })
      .fromTo('.dcard', { rotationX: -90, opacity: 0 }, { rotationX: 0, opacity: 1, duration: .8, stagger: .6, ease: 'back.out(1.5)', onStart() { Snd.pop(); } }, '<')
      .to('#notecap', { opacity: 0, duration: .3, delay: .8 }).call(() => { $('#notecap').innerHTML = 'Somebody <b>special</b> has a very big day coming&hellip;'; })
      .to('#notecap', { opacity: 1, duration: .8 })
      .call(() => { Snd.six(); burst(innerWidth / 2, innerHeight * .3, ['#F7C767', '#F3904B', '#D8D0E7'], 40, 7); finish(5); }, null, '+=.8');
  }
};

/* ---------- final card (canvas; shared by live view + exports) ---------- */
const cardC = $('#card'), cardG = cardC.getContext('2d');
const cardImg = new Image(); cardImg.src = 'assets/s7-card.jpg';
const LOOP = 4; // seconds, seamless loop
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = mulberry(24121);
const SPARK = Array.from({ length: 34 }, () => ({ x: 80 + R() * 920, y: 70 + R() * 1780, r: 14 + R() * 26, k: 1 + Math.floor(R() * 2), ph: R() }));
const CONF = Array.from({ length: 64 }, (_, i) => ({ x: R() * 1080, y: R(), v: 1 + Math.floor(R() * 2), s: 10 + R() * 18, ph: R(), sw: 1 + Math.floor(R() * 2), a: 14 + R() * 30, c: ['#F3904B', '#F7C767', '#D8D0E7', '#9FB7E3', '#F6EBD3', '#C0350F'][i % 6], shape: i % 3, rot: 1 + Math.floor(R() * 2) }));
function spark4(g, x, y, r, rot) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = rot + i * Math.PI / 4, rr = i % 2 ? r * .22 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); }
const ease = (p, a, b) => { const v = clamp((p - a) / (b - a)); return v * v * (3 - 2 * v); };
function drawCard(g, W, H, t, p) {
  const k = W / 1080, TAU = Math.PI * 2, u = t / LOOP;
  g.save(); g.scale(k, k); g.clearRect(0, 0, 1080, 1920);
  if (cardImg.complete && cardImg.naturalWidth) g.drawImage(cardImg, 0, 0, 1080, 1920); else { g.fillStyle = '#10204a'; g.fillRect(0, 0, 1080, 1920); }
  // soft glow behind text
  const gl = g.createRadialGradient(540, 1440, 20, 540, 1440, 520); gl.addColorStop(0, `rgba(247,199,103,${(.16 + .06 * Math.sin(u * TAU)) * ease(p, .2, .6)})`); gl.addColorStop(1, 'rgba(247,199,103,0)');
  g.fillStyle = gl; g.fillRect(0, 1000, 1080, 800);
  // sparkles
  SPARK.forEach(s => { const a = Math.pow(Math.max(0, Math.sin(TAU * (u * s.k + s.ph))), 3) * ease(p, 0, .5); if (a < .02) return; g.globalAlpha = a; g.fillStyle = '#FFF3C4'; spark4(g, s.x, s.y, s.r * (.5 + a * .6), 0); g.fill(); });
  // confetti
  const ca = ease(p, .45, .8);
  CONF.forEach(c => {
    const y = (((c.y + u * c.v) % 1) * 2020) - 50, x = c.x + Math.sin(TAU * (u * c.sw + c.ph)) * c.a, rot = TAU * (u * c.rot + c.ph);
    g.globalAlpha = ca * .9; g.fillStyle = c.c; g.save(); g.translate(x, y); g.rotate(rot);
    if (c.shape === 0) { star8(g, 0, 0, c.s, 0); g.fill(); } else if (c.shape === 1) { g.beginPath(); g.arc(0, 0, c.s * .45, 0, TAU); g.fill(); } else g.fillRect(-c.s * .6, -c.s * .22, c.s * 1.2, c.s * .44);
    g.restore();
  });
  g.globalAlpha = 1; g.textAlign = 'center';
  // text
  const rise = (a, b) => { const e = ease(p, a, b); g.globalAlpha = e; return (1 - e) * 36; };
  let dy = rise(.1, .4); g.fillStyle = '#F6EBD3'; g.font = 'italic 600 100px Fraunces, Georgia, serif'; g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 18; g.fillText(CONFIG.title, 540, 1255 + dy);
  dy = rise(.3, .65); g.font = '700 230px Caveat, "Segoe Script", cursive';
  const sw = (u * 2.4) - .7, gr = g.createLinearGradient(240, 0, 840, 0);
  gr.addColorStop(clamp(sw - .25), '#F7C767'); gr.addColorStop(clamp(sw), '#FFFFFF'); gr.addColorStop(clamp(sw + .25), '#F3904B');
  g.fillStyle = gr; g.fillText(CONFIG.name, 540, 1470 + dy + Math.sin(u * TAU) * 6);
  g.shadowBlur = 8; g.fillStyle = '#D8D0E7';
  CONFIG.wish.slice(0, 3).forEach((l, i) => {
    const d = rise(.55 + i * .1, .8 + i * .08); g.font = '400 34px Fraunces, Georgia, serif';
    const fit = Math.min(1, 700 / g.measureText(l).width); g.font = `400 ${Math.floor(34 * fit)}px Fraunces, Georgia, serif`; g.fillText(l, 540, 1560 + i * 46 + d);
  });
  g.restore();
}
let cardStart = 0, cardOn = false;
function liveCard(now) {
  const el = (now - cardStart) / 1000; drawCard(cardG, cardC.width, cardC.height, el % LOOP, clamp(el / 3.2));
}
function fontsReady() { return Promise.all([document.fonts.load('italic 600 100px Fraunces'), document.fonts.load('700 100px Caveat'), document.fonts.load('400 34px Fraunces')]).catch(() => {}); }
S[6] = {
  enter() { cardStart = performance.now(); cardOn = true; gsap.to('#dl', { opacity: 1, delay: 2.5, duration: .8 });
    gsap.delayedCall(.4, () => { burst(innerWidth / 2, innerHeight * .35, ['#F7C767', '#F3904B', '#D8D0E7', '#F6EBD3'], 60, 9); Snd.six(); }); },
  leave() { cardOn = false; }
};

/* exports */
function save(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
function offscreen(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
const FN = 'Happy-Birthday-' + CONFIG.name;
async function exportImg(kind, btn) {
  await fontsReady(); const label = btn.textContent; btn.disabled = true;
  try {
    if (kind === 'png') { const c = offscreen(1080, 1920); drawCard(c.getContext('2d'), 1080, 1920, 1.1, 1); c.toBlob(b => save(b, FN + '.png'), 'image/png'); }
    else if (kind === 'pdf') {
      const c = offscreen(1080, 1920); drawCard(c.getContext('2d'), 1080, 1920, 1.1, 1);
      const { jsPDF } = window.jspdf, doc = new jsPDF({ orientation: 'portrait', unit: 'px', format: [1080, 1920], hotfixes: ['px_scaling'] });
      doc.addImage(c.toDataURL('image/jpeg', .92), 'JPEG', 0, 0, 1080, 1920); doc.save(FN + '.pdf');
    } else if (kind === 'gif') {
      const w = 360, h = 640, c = offscreen(w, h), g = c.getContext('2d'), F = 32;
      const gif = new GIF({ workers: 2, quality: 12, width: w, height: h, workerScript: 'vendor/gif.worker.js' });
      for (let i = 0; i < F; i++) { drawCard(g, w, h, i / F * LOOP, 1); gif.addFrame(g, { copy: true, delay: LOOP / F * 1000 }); btn.textContent = Math.round(i / F * 40) + '%'; await new Promise(r => setTimeout(r)); }
      await new Promise((res, rej) => { gif.on('progress', p => { btn.textContent = (40 + Math.round(p * 60)) + '%'; }); gif.on('finished', b => { save(b, FN + '.gif'); res(); }); gif.on('abort', rej); gif.render(); });
    }
  } catch (e) { console.error(e); alert('Sorry, that download failed. Try another format.'); }
  btn.disabled = false; btn.textContent = label;
}
$('#dl').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; Snd.tap();
  if (b.dataset.k === 'replay') { cardStart = performance.now(); burst(innerWidth / 2, innerHeight * .4, ['#F7C767', '#F3904B', '#D8D0E7'], 50, 8); return; }
  exportImg(b.dataset.k, b);
});

/* ---------- main loop + start ---------- */
function frame(now) {
  drawFx(); if (starsOn && cur === 5) drawStars(now); if (cardOn) liveCard(now);
  requestAnimationFrame(frame);
}
$('#snd').onclick = function () { this.classList.toggle('muted', Snd.toggle()); };
$('#open').onclick = async () => {
  Snd.start(); await fontsReady(); sizeFx(); sizeStars(); layoutHots();
  gsap.to('#start', { opacity: 0, duration: 1, onComplete() { $('#start').remove(); } });
  started = true; seen[0] = true; document.body.classList.add('live', 'first'); updateNav(); S[0].enter();
};
sizeFx(); sizeStars(); requestAnimationFrame(frame);
liveCard(performance.now());

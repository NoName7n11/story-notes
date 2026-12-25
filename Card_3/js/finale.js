// After the star: December's dates take a password (2, then 4, then 12), then the cake,
// the "why this theme" page, and the card with its downloads (picture, PDF, moving GIF).
// Once opened it stays open (localStorage), so a reload never makes her tap the dates again.
// The words here are drafts until the user sends the final ones.
const NAME = 'Priya';
const PASS = [2, 4, 12];
const WISH = ['May this year be full of good books,', 'sweet things and sixes. Happy birthday!'];   // draft
const WHY = [   // draft, one per month, in calendar order
  'Kites, because a new year should start by looking up.',
  'Chocolates, because you never say no to them.',
  'Colour, because you make any room brighter.',
  'Books, because you are always halfway through one.',
  'Biryani and the Charminar: a little Hyderabad, wherever you are.',
  'Rain and old movies, for the quiet days you love.',
  'Cricket, because nobody cheers for RCB like you.',
  'Stars, because you think big and look far.',
  'Ganesha, for every good beginning.',
  'Autumn, calm and golden, a bit like you.',
  'Diwali, for light, and the people who bring it.',
  'December, because it holds your day.',
];

// faded cut-outs round the edges of the why page, behind the words
const WHY_DECO = [['deco-jan-kite', 'tl'], ['deco-nov-lanterns', 'tr'], ['deco-feb-tulips', 'bl'], ['deco-jul-bat', 'br'], ['deco-sep-marigold', 'top']]
  .map(([src, at]) => `<img class="wd-deco ${at}" src="media/${src}.webp" alt="">`).join('');

// one tap of the password: how many dates are right so far (a wrong tap starts again, or counts as a new first date)
const passStep = (got, d) => d === PASS[got] ? got + 1 : (d === PASS[0] ? 1 : 0);
console.assert(passStep(0, 2) === 1 && passStep(1, 4) === 2 && passStep(2, 12) === 3, 'the password opens on 2, 4, 12');
console.assert(passStep(1, 5) === 0 && passStep(2, 2) === 1 && passStep(0, 4) === 0, 'a wrong date starts again');
console.assert(WHY.length === 12, 'one reason per month');

function startFinale({ dec, toGrid }) {
  const body = document.body;

  // ---- the password, on December's calendar ----
  const say = dec.querySelector('.say'), cal = say.querySelector('.cal');
  const dates = [...cal.querySelectorAll('span:not(.wd)')].filter(s => s.textContent);
  say.insertAdjacentHTML('beforeend', '<p class="ask">tap the three secret dates</p>');
  let got = 0, down = null;
  cal.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  cal.addEventListener('click', e => {
    const d = e.target.closest('span');
    if (body.dataset.unlocked !== '1' || body.classList.contains('opened') || !dates.includes(d)) return;
    if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 10) return;   // a swipe, not a tap
    const next = passStep(got, +d.textContent);
    if (next !== got + 1) {
      dates.forEach(x => x.classList.remove('ring'));
      gsap.fromTo(cal, { rotate: 0 }, { keyframes: [{ rotate: -3 }, { rotate: 3 }, { rotate: -1.5 }, { rotate: 0 }], duration: .45 });
    }
    if (next) d.classList.add('ring');
    got = next;
    if (got === PASS.length) opened(true);
  });

  // ---- the cake: small, beside the calendar ----
  const cake = Object.assign(document.createElement('div'), { className: 'cake' });
  // phone: beside the calendar, in the words; laptop: the sheet's bottom-right corner (user review)
  const phoneMQ = matchMedia('(max-aspect-ratio: 4/5)');
  const place = () => (phoneMQ.matches ? say : dec).appendChild(cake);
  place(); phoneMQ.addEventListener('change', place);
  cake.innerHTML = '<img src="media/cake.webp" alt="A birthday cake"><span>tap the cake</span>';
  function opened(now) {
    body.classList.add('opened');
    body.dataset.unlocked = '1';
    dates.forEach(x => x.classList.toggle('ring', PASS.includes(+x.textContent)));
    try { localStorage.setItem('c3-opened', '1'); } catch (e) { /* private mode: it just will not be remembered */ }
    if (now) gsap.fromTo(cake, { y: 60, scale: .4, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 1, delay: .5, ease: 'back.out(1.8)' });
    else gsap.set(cake, { opacity: 1 });
  }
  // back to the year locks December again: no cake, no circles, and the star and the three dates open it anew (user review)
  function locked() {
    body.classList.remove('opened');
    delete body.dataset.unlocked;
    dates.forEach(x => x.classList.remove('ring'));
    got = 0;
    gsap.set(cake, { opacity: 0 });
    try { localStorage.removeItem('c3-opened'); } catch (e) { /* no storage */ }
  }
  try { if (localStorage.getItem('c3-opened') === '1') opened(false); } catch (e) { /* no storage */ }
  cake.addEventListener('click', () => show(why));

  // ---- full pages over the calendar: why, then the card ----
  const page = cls => body.appendChild(Object.assign(document.createElement('section'), { className: 'over ' + cls }));
  function show(el) {
    document.querySelectorAll('.over.on').forEach(o => o.classList.remove('on'));
    body.classList.toggle('over-on', !!el);
    if (!el) return;
    el.classList.add('on');
    el.scrollTop = 0;
    gsap.fromTo([...el.children].filter(c => !c.matches('.wd-deco, .cd')), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .12, ease: 'power3.out' });
    if (el === cardv) Card.open(); else Card.close();
  }

  const why = page('why');
  why.innerHTML = WHY_DECO + '<h2>Why this theme</h2><ul>' + WHY.map((w, m) =>
    `<li><img src="media/tile-${String(m + 1).padStart(2, '0')}.webp" alt=""><p><b>${MONTHS[m]}</b>${w}</p></li>`).join('') +
    '</ul><p class="next">and now, your card &rarr;</p>';
  why.querySelector('.next').addEventListener('click', () => show(cardv));

  const cardv = page('cardv');
  // the card page's own decorations (user review: too empty): bunting, balloons, gifts, and the envelope it came out of
  cardv.innerHTML = ['bunting', 'balloons', 'gifts', 'envelope'].map(k => `<img class="cd ${k}" src="media/deco-card-${k}.webp" alt="">`).join('') +
    '<canvas aria-label="Birthday card"></canvas><div class="tags">' +
    '<span class="tag" data-k="png">keep it as a picture</span><span class="tag" data-k="pdf">as a PDF</span>' +
    '<span class="tag" data-k="gif">as a moving GIF</span>' +
    '<span class="tag back" data-k="grid"><img src="media/title-2027.webp" alt="">back to the year</span></div>';
  const Card = cardMaker(cardv.querySelector('canvas'));
  cardv.querySelector('.tags').addEventListener('click', e => {
    const t = e.target.closest('.tag');
    if (!t || t.classList.contains('busy')) return;
    if (t.dataset.k === 'grid') { show(null); locked(); toGrid(); } else Card.save(t.dataset.k, t);
  });
}

// The card: one drawing used for the live view and every download, so what she keeps is what she saw.
function cardMaker(cv) {
  const LOOP = 4, TAU = Math.PI * 2, FN = 'Happy-Birthday-' + NAME;
  const hash = i => { const x = Math.sin(i * 127.1 + 1.7) * 43758.5453; return x - Math.floor(x); };
  const IMG = {}, SRC = { cake: 'cake.webp', kite: 'deco-jan-kite.webp', lanterns: 'deco-nov-lanterns.webp', tulips: 'deco-feb-tulips.webp',
    choco: 'deco-choco.webp', book: 'deco-apr-book.webp', bat: 'deco-jul-bat.webp', star: 'star.webp' };
  let ready = null, open = false, t = 0, raf = 0, last = 0;
  const prepare = () => ready || (ready = Promise.all([
    document.fonts.load('700 100px Caveat'), document.fonts.load('500 100px Caveat'),
    ...Object.entries(SRC).map(([k, s]) => new Promise(r => { const i = new Image(); i.onload = () => { IMG[k] = i; r(); }; i.onerror = r; i.src = 'media/' + s; })),
  ]));
  const cyc = (n, ph = 0) => Math.sin(t * TAU * n / LOOP + ph);   // n whole cycles per loop, so the GIF loops cleanly
  const CONF = Array.from({ length: 40 }, (_, i) => ({ x: hash(i * 3.3), y: hash(i * 5.7), s: 7 + hash(i) * 8, sp: 1 + (i % 2), rot: hash(i * 9) * 6,
    c: ['#e4574f', '#f0c36a', '#8fb8a0', '#a7c4e2', '#e8a3a8', '#e9a23b'][i % 6] }));
  const STARS = [[150, 640, 1], [930, 600, 2], [110, 1180, 3], [980, 1240, 1], [800, 300, 2]];

  // draw a painting (white paper) so it multiplies into the cream; x, y is its centre
  function put(g, img, x, y, w, r = 0, a = 1) {
    if (!img) return;
    const h = w * img.height / img.width;
    g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = a;
    g.translate(x, y); g.rotate(r); g.drawImage(img, -w / 2, -h / 2, w, h); g.restore();
  }

  function draw(g, w, h, time) {
    t = ((time % LOOP) + LOOP) % LOOP;
    g.save(); g.scale(w / 1080, h / 1920);
    g.fillStyle = '#f7efe1'; g.fillRect(0, 0, 1080, 1920);
    [['232,163,168', 160, 1500, 640, .3], ['167,196,226', 960, 420, 560, .3], ['240,195,106', 860, 1300, 520, .28], ['143,184,160', 140, 300, 440, .22]].forEach(([c, x, y, r, a]) => {
      const gr = g.createRadialGradient(x, y, 10, x, y, r); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    });
    // the year around her: a few of the months' cut-outs
    put(g, IMG.kite, 115, 150, 180, cyc(1) * .08);
    put(g, IMG.lanterns, 975, 140, 150, cyc(1, 2) * .05);
    put(g, IMG.tulips, 120, 930, 210, -.1);
    put(g, IMG.choco, 955, 960, 200, .08);
    put(g, IMG.book, 150, 1420, 260, -.12);
    put(g, IMG.bat, 930, 1440, 270, .15);
    STARS.forEach(([x, y, n], i) => put(g, IMG.star, x, y, 70 * (.85 + .15 * cyc(n, i)), cyc(1, i) * .2, .9));
    // the words
    g.textAlign = 'center'; g.fillStyle = '#c4613f';
    g.font = '700 150px Caveat';
    g.save(); g.translate(540, 335); g.rotate(-.03 + cyc(1) * .006); g.fillText('Happy Birthday', 0, 0); g.restore();
    g.fillStyle = '#3b3330'; g.font = '700 250px Caveat'; g.fillText(NAME, 540, 575);
    g.strokeStyle = '#e9a23b'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath();
    for (let x = 330; x <= 750; x += 6) g.lineTo(x, 618 + Math.sin(x * .045 + t * TAU / LOOP) * 8);
    g.stroke();
    g.fillStyle = '#c4613f'; g.font = '500 58px Caveat'; g.fillText('24 · 12', 540, 700);
    // the cake, with its candles glowing
    const cw = 600, cx = 540, cy = 1110;
    put(g, IMG.cake, cx, cy + cyc(1) * 4, cw);
    if (IMG.cake) {
      const k = cw / IMG.cake.width, top = cy - IMG.cake.height * k / 2 + cyc(1) * 4;
      [[232, 72], [311, 46], [384, 72]].forEach(([fx, fy], i) => {
        const x = cx - cw / 2 + fx * k, y = top + fy * k, r = 90 * (1 + cyc(4 + i, i) * .08);
        const gl = g.createRadialGradient(x, y, 4, x, y, r); gl.addColorStop(0, 'rgba(255,205,110,.55)'); gl.addColorStop(1, 'rgba(255,205,110,0)');
        g.fillStyle = gl; g.fillRect(x - r, y - r, r * 2, r * 2);
      });
    }
    // the wish, on a paper slip
    g.save(); g.translate(540, 1690); g.rotate(-.02);
    g.fillStyle = '#fbf5ea'; g.shadowColor = 'rgba(80,50,30,.14)'; g.shadowBlur = 20; g.shadowOffsetY = 6; g.fillRect(-420, -110, 840, 220); g.shadowColor = 'transparent';
    g.fillStyle = 'rgba(240,195,106,.7)'; g.save(); g.rotate(.06); g.fillRect(-70, -128, 140, 36); g.restore();
    g.fillStyle = '#3b3330'; g.font = '500 54px Caveat';
    WISH.forEach((line, i) => g.fillText(line, 0, -18 + i * 64));
    g.restore();
    // confetti falling on the loop
    CONF.forEach(c => {
      const y = ((c.y + t / LOOP * c.sp) % 1) * 2000 - 40, x = c.x * 1080 + cyc(c.sp, c.x * 7) * 20;
      g.save(); g.translate(x, y); g.rotate(c.rot + t * TAU / LOOP * c.sp); g.fillStyle = c.c; g.globalAlpha = .85;
      g.fillRect(-c.s, -c.s * .45, c.s * 2, c.s * .9); g.restore();
    });
    g.restore();
  }

  function loop(now) {
    if (!open) return;
    t += Math.min(.05, (now - (last || now)) / 1000); last = now;
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    draw(cv.getContext('2d'), w, h, t);
    raf = requestAnimationFrame(loop);
  }

  // ---- downloads ----
  const need = src => new Promise((ok, no) => {
    if (document.querySelector(`script[src="${src}"]`)) return ok();
    document.head.appendChild(Object.assign(document.createElement('script'), { src, onload: ok, onerror: no }));
  });
  function keep(blob, name) {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const still = () => { const c = canvas(1080, 1920); draw(c.getContext('2d'), 1080, 1920, .4); return c; };
  async function save(kind, tag) {
    const label = tag.textContent; tag.classList.add('busy');
    try {
      await prepare();
      if (kind === 'png') await new Promise(r => still().toBlob(b => { keep(b, FN + '.png'); r(); }, 'image/png'));
      else if (kind === 'pdf') {
        await need('vendor/jspdf.umd.min.js');
        const doc = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'px', format: [1080, 1920], hotfixes: ['px_scaling'] });
        doc.addImage(still().toDataURL('image/jpeg', .92), 'JPEG', 0, 0, 1080, 1920); keep(doc.output('blob'), FN + '.pdf');
      } else if (kind === 'gif') {
        await need('vendor/gif.js');
        const w = 360, h = 640, c = canvas(w, h), g = c.getContext('2d'), N = 36;
        const gif = new GIF({ workers: 2, quality: 10, width: w, height: h, workerScript: 'vendor/gif.worker.js' });
        for (let i = 0; i < N; i++) {
          draw(g, w, h, i / N * LOOP); gif.addFrame(g, { copy: true, delay: LOOP / N * 1000 });
          tag.textContent = Math.round(i / N * 40) + '%'; await new Promise(r => setTimeout(r));
        }
        await new Promise((res, rej) => {
          gif.on('progress', p => { tag.textContent = (40 + Math.round(p * 60)) + '%'; });
          gif.on('finished', b => { keep(b, FN + '.gif'); res(); }); gif.on('abort', rej); gif.render();
        });
      }
      tag.textContent = label;
    } catch (e) { console.error(e); tag.textContent = 'that one did not save, tap to try again'; }
    tag.classList.remove('busy');
  }

  return {
    async open() { if (open) return; open = true; await prepare(); last = 0; raf = requestAnimationFrame(loop); },
    close() { open = false; cancelAnimationFrame(raf); },
    save,
  };
}

// Builds the twelve month sheets and the grid after them, and turns exactly one sheet per swipe, wheel gesture or arrow key.
// Only the loops on the current sheet and its neighbours play.
(() => {
  const stage = document.getElementById('stage');
  const track = document.getElementById('track');
  const hint = document.getElementById('hint');
  const tocal = document.getElementById('tocal');   // the small painted calendar: from any month straight to the grid
  const pad2 = n => String(n).padStart(2, '0');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function calGrid(m) {
    const g = document.createElement('div');
    g.className = 'cal';
    WEEKDAYS.forEach((w, i) => g.insertAdjacentHTML('beforeend', `<span class="wd${i ? '' : ' sun'}">${w}</span>`));
    monthGrid(m).flat().forEach((d, i) => g.insertAdjacentHTML('beforeend', `<span class="${i % 7 ? '' : 'sun'}">${d || ''}</span>`));
    return g;
  }

  function media(src) {
    if (!src.endsWith('.mp4')) return Object.assign(new Image(), { src: 'media/' + src, alt: '' });
    const v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.preload = 'auto';
    v.src = 'media/' + src;
    return v;
  }

  const sheets = SHEETS.map((s, i) => {
    const el = document.createElement('section');
    el.className = `sheet L-${s.layout}`;
    el.setAttribute('aria-label', `${s.name} ${YEAR}`);
    el.style.setProperty('--tone', s.sw[0]);

    // a spill sheet: the painting behind everything, the words together on a soft paper wash over it.
    // A cover sheet (December) is built the same way, but its painting stays on its own page.
    let say = el;
    const full = s.layout === 'spill' || s.layout === 'cover';
    if (full) {
      const sp = document.createElement('div');
      sp.className = 'spill';
      // a tall version, when there is one, replaces the wide painting on phones (same breakpoint as the CSS)
      sp.insertAdjacentHTML('beforeend', `<picture>${s.tall ? `<source media="(max-aspect-ratio: 4/5)" srcset="media/${s.tall}">` : ''}` +
        `<img src="media/${s.panels[0]}" alt=""></picture>`);
      el.appendChild(sp);
      // effects stay within the month's own screen, while the painting runs on into the neighbours
      const fxBox = el.appendChild(Object.assign(document.createElement('div'), { className: 'fxbox' }));
      const FX = { holi: holiBursts, stars: starGlints, leaves: fallingLeaves };
      if (FX[s.fx]) FX[s.fx](fxBox, { live: () => cur === i });
      say = el.appendChild(Object.assign(document.createElement('div'), { className: 'say' }));
      say.appendChild(Object.assign(document.createElement('div'), { className: 'wash' }));
    }

    const title = document.createElement('div');
    title.className = 'title';
    // a dark sheet uses the lettering with its white paper keyed out (-light), since multiply would sink it into the dark
    if (s.dark) el.classList.add('dark');
    title.innerHTML = `<img src="media/title-${pad2(i + 1)}-${s.name.toLowerCase()}${s.dark ? '-light' : ''}.webp" alt="${s.name}">` +
      (s.year ? `<img class="yr" src="media/title-2027.webp" alt="${YEAR}">` : '');
    say.appendChild(title);

    const panel = (src, k) => {
      const fig = document.createElement('figure');
      fig.className = 'p ' + 'abc'[k];
      const frame = document.createElement('div');
      frame.className = 'frame';
      frame.appendChild(media(src));
      if (k === 0) {
        if (s.cal) frame.appendChild(calGrid(i));
        frame.insertAdjacentHTML('beforeend', `<div class="sw">${s.sw.map(c => `<i style="background:${c}"></i>`).join('')}</div>`);
      }
      fig.appendChild(frame);
      return fig;
    };
    const lineEl = text => {
      const line = document.createElement('p');
      line.className = 'line';
      // the inner span is what the entrance animates; the <p> itself carries the parallax (GSAP would swallow its translate)
      line.appendChild(document.createElement('span')).textContent = text;
      return line;
    };

    // a passage may come in parts; a block layout gives each painting its own part, which wraps round it
    const parts = [].concat(s.line);
    const blocks = /^g\d$/.test(s.layout);
    if (s.flip) el.classList.add('flip');
    if (blocks) s.panels.forEach((src, k) => {
      const blk = el.appendChild(Object.assign(document.createElement('div'), { className: 'blk' }));
      blk.append(panel(src, k), lineEl(parts[k]));
    });
    else {
      if (!full) s.panels.forEach((src, k) => el.appendChild(panel(src, k)));
      say.appendChild(lineEl(parts.join(' ')));
      // on a cover sheet the calendar sits under the words, the lower arm of the L
      if (full && s.cal) say.appendChild(calGrid(i));
    }

    // painted cut-outs tucked into an empty space, measured from a corner (at: tl | tr | bl | br).
    // x, y move it off that corner on laptop. On phone only those with phone: { at, w, x, y } show, measured from
    // phone.at (default: at). laptop: false keeps one to the phone. phone.back / back: big and faded, under the words (phone / laptop).
    (s.deco || []).forEach(d => {
      const ph = d.phone, v = { w: d.w, x: d.x, y: d.y, pw: ph && ph.w, px: ph && ph.x, py: ph && ph.y };
      const style = Object.entries(v).filter(([, val]) => val).map(([k, val]) => `--${k}:${val}`).join(';');
      const cls = [d.at, d.mirror && 'mirror', d.sway && 'sway', ph && 'ph', ph && 'p-' + (ph.at || d.at), ph && ph.back && 'back', d.back && 'lback', d.laptop === false && 'nolap'];
      el.insertAdjacentHTML('beforeend', `<img class="deco ${cls.filter(Boolean).join(' ')}" src="media/${d.src}" alt="" style="${style}">`);
    });

    // a faint painted scatter behind the page, for the space a tall phone leaves (CSS shows it on phone only)
    if (s.bg) { el.classList.add('has-bg'); el.style.setProperty('--bg', `url(${new URL('media/' + s.bg, location.href)})`); }   // absolute: a var()'s url() resolves against the stylesheet

    track.appendChild(el);
    return el;
  });
  console.assert(sheets.length === 12 && sheets.every(el => el.querySelector('.title') && el.querySelector('.line')), 'every sheet has a title and a line');
  console.assert(sheets.every((el, i) => !/^g\d$/.test(SHEETS[i].layout) ||
    [...el.querySelectorAll('.blk')].map(b => b.querySelectorAll('.p, .line').length).join() === '2,2'), 'a block sheet pairs each painting with its part of the passage');

  // phone, sheets marked fit: the words and paintings grow (up to 1.5×) until the passage reaches the lower part
  // of the page, leaving the bottom for its cut-out. Measured again when fonts, paintings or the screen size change.
  const phone = matchMedia('(max-aspect-ratio: 4/5)');
  const fitSheets = sheets.filter((el, i) => SHEETS[i].fit || SHEETS[i].lapfit);
  function fit(el) {
    el.style.setProperty('--fit', 1);
    el.classList.remove('cramped');
    const blks = [...el.querySelectorAll('.blk')];
    if (!phone.matches) return lapFit(el, blks);
    if (!SHEETS[sheets.indexOf(el)].fit) return;   // lapfit alone: the phone page stays as it was
    // layout boxes (offsetTop), so the parallax translate does not count
    const bottom = () => Math.max(...blks.map(b => b.offsetTop + b.offsetHeight));
    const room = el.clientHeight * .84;
    let lo = 1, hi = 1.5;
    for (let k = 0; k < 7; k++) {
      const mid = (lo + hi) / 2;
      el.style.setProperty('--fit', mid);
      if (bottom() <= room) lo = mid; else hi = mid;
    }
    el.style.setProperty('--fit', lo.toFixed(3));
    console.assert(lo === 1 || bottom() <= room + 1, 'fit keeps the passage above the cut-out room');
    el.classList.toggle('cramped', bottom() > room);
  }
  // laptop, sheets marked lapfit: the paintings already take the height, so only the words grow, as long as
  // each block stays the height its painting gives it (the words fill the space beside the painting)
  function lapFit(el, blks) {
    if (!SHEETS[sheets.indexOf(el)].lapfit) return;
    const h0 = blks.map(b => b.offsetHeight);
    const ok = () => blks.every((b, k) => b.offsetHeight <= h0[k] + 1);
    let lo = 1, hi = 1.8;
    for (let k = 0; k < 7; k++) {
      const mid = (lo + hi) / 2;
      el.style.setProperty('--fit', mid);
      if (ok()) lo = mid; else hi = mid;
    }
    el.style.setProperty('--fit', lo.toFixed(3));
    console.assert(ok(), 'laptop fit keeps each block its painting\'s height');
  }
  let fitQuiet;
  const refit = () => { clearTimeout(fitQuiet); fitQuiet = setTimeout(() => fitSheets.forEach(fit), 60); };
  fitSheets.forEach(el => el.querySelectorAll('video, img').forEach(m => m.addEventListener(m.tagName === 'VIDEO' ? 'loadedmetadata' : 'load', refit)));
  document.fonts.ready.then(refit);
  document.fonts.addEventListener('loadingdone', refit);   // ready can resolve before the hand font even starts loading
  addEventListener('resize', refit);
  refit();

  // after December: the grid of the year. A tile opens its month; the star opens December with the password
  // unlocked (body[data-unlocked], read by finale.js)
  const DEC = 11;
  const grid = buildGrid({
    pick: m => go(m),
    star: () => { document.body.dataset.unlocked = '1'; go(DEC); },
  });
  track.appendChild(grid.el);
  sheets.push(grid.el);
  // the password, the cake, the "why" page and the card (finale.js); the card's tile leads back to the grid
  startFinale({ dec: sheets[DEC], toGrid: () => go(sheets.length - 1) });
  const over = () => document.body.classList.contains('over-on');   // a full page (why, card) is open over the calendar

  // ---- the sheet that comes in: title, then panels, then the line ----
  function enter(el, delay) {
    if (calm) return;
    // inner elements only: the outer boxes carry the parallax `translate`, which GSAP would fold into its own transform
    const t = el.querySelectorAll('.title img'), f = el.querySelectorAll('.frame'), l = [...el.querySelectorAll('.line span')];
    gsap.killTweensOf([...t, ...f, ...l]);
    gsap.fromTo(t, { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: .6, delay, ease: 'power2.out' });
    if (f.length) gsap.fromTo(f, { y: 18, scale: .95, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .75, delay: delay + .15, stagger: .13, ease: 'power3.out' });
    if (l.length) gsap.fromTo(l, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .6, delay: delay + .45, stagger: .25, ease: 'power2.out' });
  }

  // ---- the view glides; each layer of a sheet moves at its own speed (parallax) ----
  const N = sheets.length;
  const view = { x: 0 };                       // left edge of the view, in px
  let W = innerWidth, cur = -1, drawn = NaN;
  // how much faster (+) or slower (-) than the page each layer travels while a sheet is off centre
  // all positive, so a neighbour's layers drift away from the screen at rest instead of peeking into it
  const DEPTH = { title: .28, a: .1, b: .05, c: .03, line: .38, say: .2 };
  // a spill sheet moves its wash, title and line together, each on its own: a translate on .say itself
  // would isolate it, and the title's white would multiply onto the wash alone and show as a pale box
  const layers = sheets.map(el => el.querySelector('.say') ? ['.wash', '.title', '.line', '.cal', '.cake'].map(q => [el.querySelector(q), DEPTH.say]).filter(([q]) => q) : [
    [el.querySelector('.title'), DEPTH.title], ...[...el.querySelectorAll('.line')].map(l => [l, DEPTH.line]),
    ...[...el.querySelectorAll('.p')].map(p => [p, DEPTH[p.classList[1]]]),
  ]);

  function draw() {
    if (view.x === drawn) return;
    drawn = view.x;
    track.style.transform = `translate3d(${-view.x}px,0,0)`;
    layers.forEach((ls, k) => {
      const off = k * W - view.x;              // 0 when this sheet is centred
      if (Math.abs(off) > W * 1.5) return;     // far away: nothing to see
      for (const [el, f] of ls) el.style.translate = calm ? '' : `${(off * f).toFixed(1)}px 0`;
    });
  }
  gsap.ticker.add(draw);
  addEventListener('resize', () => { W = innerWidth; gsap.killTweensOf(view); view.x = Math.max(cur, 0) * W; });

  function go(i, instant = false, fromDrag = false) {
    i = Math.max(0, Math.min(N - 1, i));
    gsap.killTweensOf(view);
    if (instant || calm) view.x = i * W;
    // from a drag the page is already moving, so it only eases out; from wheel or keys it eases in and out
    else gsap.to(view, { x: i * W, duration: fromDrag ? 1.0 : 1.6, ease: fromDrag ? 'power3.out' : 'power2.inOut' });
    if (i === cur) return;                     // a swipe too short, or past either end: settle back
    const first = cur < 0;
    cur = i;
    sheets.forEach((el, k) => el.classList.toggle('here', k === i));
    if (sheets[i] === grid.el) grid.show();
    sheets.forEach((el, k) => el.querySelectorAll('video').forEach(v => {
      if (Math.abs(k - i) <= 1) v.play().catch(() => {}); else v.pause();
    }));
    enter(sheets[i], instant ? 0 : .3);
    history.replaceState(null, '', '#' + (i + 1));
    tocal.classList.toggle('off', i === N - 1);
    if (!first || i === N - 1) hint.classList.add('off');   // also hidden on the last page, which has no next
  }

  tocal.addEventListener('click', () => go(N - 1));

  // wheel and trackpad: one step per gesture; the gesture ends when the wheel has been quiet for a moment
  // a trackpad keeps sending small deltas after a flick: a step also waits out a short lock (user review: too fast)
  let wheelBusy = false, wheelQuiet, wheelLock = 0;
  addEventListener('wheel', e => {
    if (over()) return;   // the why page scrolls on its own
    e.preventDefault();
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    clearTimeout(wheelQuiet);
    wheelQuiet = setTimeout(() => { wheelBusy = false; }, 220);
    if (wheelBusy || Math.abs(d) < 8 || performance.now() < wheelLock) return;
    wheelBusy = true; wheelLock = performance.now() + 1100;
    go(cur + Math.sign(d));
  }, { passive: false });

  // swipe or drag: the page follows the finger, stretching like rubber past either end;
  // it turns if dragged a sixth of the way or flicked (left or up = next)
  let x0 = null, y0 = 0, vx = 0, lastX = 0, lastT = 0;
  stage.addEventListener('pointerdown', e => {
    x0 = lastX = e.clientX; y0 = e.clientY; vx = 0; lastT = performance.now();
  });
  addEventListener('pointermove', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    const now = performance.now();
    vx = (e.clientX - lastX) / Math.max(1, now - lastT); lastX = e.clientX; lastT = now;   // px per ms
    if (Math.abs(dx) <= Math.abs(e.clientY - y0)) return;
    gsap.killTweensOf(view);
    let x = cur * W - dx;
    if (x < 0 || x > (N - 1) * W) x = cur * W - dx * .3;
    view.x = x;
  });
  const release = e => {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    x0 = null;
    if (e.type !== 'pointerup') return go(cur, false, true);
    if (Math.abs(dx) >= Math.abs(dy)) {
      const turn = Math.abs(dx) > W / 6 || (Math.abs(vx) > .5 && Math.abs(dx) > 20);
      return go(turn ? cur - Math.sign(dx) : cur, false, true);
    }
    go(Math.abs(dy) > 40 ? cur - Math.sign(dy) : cur);
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);

  addEventListener('keydown', e => {
    if (over()) return;
    const step = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ' ': 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key];
    if (step) { e.preventDefault(); go(cur + step); }
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(N - 1);
  });

  go((parseInt(location.hash.slice(1), 10) || 1) - 1, true);
})();

// The year at a glance: a painted 3×4 grid of tiles, the sheet after December.
// A tile tap opens its month (December too, as a normal sheet). A few seconds after the grid first shows,
// the painted star appears bottom left; only the star opens December's puzzle.
function buildGrid({ pick, star }) {
  const el = document.createElement('section');
  el.className = 'sheet L-grid';
  el.setAttribute('aria-label', `${YEAR} at a glance`);
  el.innerHTML = `<div class="title"><img src="media/title-2027.webp" alt="${YEAR}"></div><div class="tiles"></div>` +
    `<button class="star" aria-label="A star"><img src="media/star.webp" alt=""></button>` +
    // painted corners for the empty top band (user review): a garland in the top-left L, fairy lights top right
    `<img class="gdeco gl" src="media/deco-grid-corner.webp" alt=""><img class="gdeco gr" src="media/deco-grid-lights.webp" alt="">`;
  const tiles = el.querySelector('.tiles'), starEl = el.querySelector('.star');

  MONTHS.forEach((name, m) => {
    const t = document.createElement('button');
    t.className = 'tile';
    t.setAttribute('aria-label', name);
    // a slight, fixed tilt per tile, like prints pasted down by hand
    t.style.rotate = `${((m * 37) % 7 - 3) * .45}deg`;
    t.style.setProperty('--wash', `url(${new URL(`media/tile-${String(m + 1).padStart(2, '0')}.webp`, location.href)})`);   // laptop: its own paint, blurred, fills a wide tile
    // the tiny grid is decoration only: dates, no weekday names
    const days = monthGrid(m).flat().map(d => `<i>${d || ''}</i>`).join('');
    t.innerHTML = `<img src="media/tile-${String(m + 1).padStart(2, '0')}.webp" alt="">` +
      `<span class="num">${String(m + 1).padStart(2, '0')}</span><span class="name">${name}</span><span class="mini">${days}</span>`;
    t.addEventListener('click', e => { if (!moved(e)) pick(m); });
    tiles.appendChild(t);
  });
  console.assert(tiles.children.length === 12 && tiles.querySelectorAll('.mini i').length % 7 === 0, 'twelve tiles, each with a tiny grid');

  // a tap, not the end of a swipe across the grid: the pointer stayed within 10 px of where it went down
  let down = null;
  el.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  const moved = e => !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 10;
  starEl.addEventListener('click', e => { if (!moved(e)) star(); });

  // called each time the grid becomes the current sheet
  let starTimer, starShown = false;
  function show() {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!calm) gsap.fromTo(tiles.children, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .6, delay: .3, stagger: .05, ease: 'power2.out' });
    if (starShown) return;
    clearTimeout(starTimer);
    starTimer = setTimeout(() => {
      if (!el.classList.contains('here')) return;   // left before it came: try again on the next visit
      starShown = true;
      starEl.classList.add('on');
      if (!calm) gsap.fromTo(starEl, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: .9, ease: 'back.out(2.2)' });
    }, 3000);
  }
  return { el, show };
}

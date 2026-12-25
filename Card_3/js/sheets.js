// The twelve month sheets. Panels are files in media/ (an .mp4 is a silent loop, a .webp a still).
// layout: duo (2 panels), duor (2 panels, mirrored), solo (1 big painting), trio (3 panels), spill (see March).
// g2, g3, g4 (2 panels) follow the hand-drawn sketches Group 2, 3 and 4: each painting has its own block and
// its part of the passage (line is then a pair) wraps round it. flip mirrors the second row, for a sheet whose
// left neighbour is a spill month, so the corner its painting fades into stays light.
// sw: the paint-swatch dots under the first panel, taken from that month's paintings; sw[0] also tints the page.
// line: placeholder text until the real lines are decided (see copy.md).
const SHEETS = [
  { name: 'January', layout: 'g4', lapfit: true, panels: ['jan-kites-lock.mp4', 'jan-harvest.webp'],
    deco: [{ src: 'deco-jan-kite.webp', at: 'tl', w: '60vh', x: '34vw', y: '16vh', back: true, sway: true, phone: { at: 'bl', w: '22vw', x: '72vw', y: '1vh' } }],
    sw: ['#f2b236', '#8fc3e0', '#d9734e', '#9bb979'],
    line: ['The year opens on the rooftops. Kites tug at their strings, someone shouts that they have cut one loose, ' +
      'and the whole sky is busy with paper and colour.',
      'Downstairs the harvest waits: sugarcane, sesame sweets, and a pot of milk rice boiling over for luck. ' +
      'Start the year full, and let it spill over.'] },
  // fit: on phone the words and paintings grow to fill the page (see main.js)
  // lapfit: the same on laptop, words only (main.js); back: big and faded under the words on laptop
  { name: 'February', layout: 'g3', fit: true, lapfit: true, panels: ['feb-choco-lock.mp4', 'feb-flowers-lock.mp4'],
    bg: 'bg-feb-petals.webp',
    deco: [{ src: 'deco-feb-bow.webp', at: 'tl', w: '46vh', x: '30vw', y: '12vh', back: true, phone: { at: 'bl', w: '62vw', x: '0px', y: '1vh', back: true } },
      { src: 'deco-feb-tulips.webp', at: 'br', w: '52vh', x: '20vw', y: '2vh', back: true, phone: { at: 'tr', w: '50vw', x: '0px', y: '0px', back: true } }],
    sw: ['#e8a3a8', '#7a4a33', '#f3d9b0', '#e4574f'],
    line: ['February keeps things small and sweet. A box of chocolates left open on the table, ' +
      'one square at a time, because the good things are better slowly.',
      'And then the flowers, tulips and roses tumbling out of the basket as if winter forgot to stay. ' +
      'Keep a little of both, the sweetness and the bloom, for the days that need them.'] },
  // spill: one still painting covers the sheet and runs into the neighbours' margins; fx is drawn over it
  // one wide painting (laptop) or square one (phone): the middle is March, the ends bleed into Feb and Apr
  { name: 'March', layout: 'spill', fx: 'holi', panels: ['mar-holi-pano.webp'], tall: 'mar-holi-square.webp',
    sw: ['#ee7fb0', '#f6d04d', '#79c27a', '#6fb4e3'],
    line: 'Colour arrives before anyone does. A fistful of pink, a streak of yellow across the courtyard, ' +
      'and suddenly nobody is a stranger. Let it find you, let it stain your sleeves, and let the laughter stay a while.' },
  { name: 'April', layout: 'g2', fit: true, lapfit: true, flip: true, panels: ['apr-books-lock.mp4', 'apr-nook.webp'],
    deco: [{ src: 'deco-apr-book.webp', at: 'bl', w: '44vh', x: '6vw', y: '2vh', back: true, phone: { w: '34vw', x: '34vw', y: '4vh' } },
      { src: 'deco-apr-sprig.webp', at: 'tl', w: '46vh', x: '38vw', y: '2vh', back: true, phone: { at: 'tr', w: '56vw', x: '0px', y: '0px', back: true } }],
    sw: ['#f0c36a', '#e07b5f', '#8fb8a0', '#a7c4e2'],
    line: ['A window seat, a stack of books, and tea going cold because the chapter is too good to stop. ' +
      'The curtains breathe in and out with the breeze.',
      'Later, the reading moves to the bed by the lamp, and the cat claims the open page. ' +
      'Some days the best place to be is somewhere inside a story.'] },
  { name: 'May', layout: 'g4', fit: true, lapfit: true, panels: ['may-biryani-lock.mp4', 'may-charminar-lock.mp4'],
    deco: [{ src: 'deco-may-chai.webp', at: 'bl', w: '50vh', x: '20vw', y: '2vh', back: true, phone: { at: 'tr', w: '52vw', x: '0px', y: '0px', back: true } }],
    sw: ['#e9a23b', '#c46a3a', '#9cc68a', '#f0a7a0'],
    line: ['May is long, hot afternoons and a pot of biryani opened at the table, steam curling up, ' +
      'everyone reaching in before the plates are even set.',
      'In the evening the old city wakes up around the Charminar: chai on every corner, ' +
      'bangles in every stall, and a sky the colour of rose syrup.'] },
  { name: 'June', layout: 'trio', panels: ['jun-window-lock.mp4', 'jun-phone-lock.mp4', 'jun-movie-lock.mp4'],
    deco: [{ src: 'deco-jun-boat.webp', at: 'bl', w: '40vh', x: '33vw', y: '0px', back: true, sway: true },
      { src: 'deco-jun-cloud.webp', at: 'tl', w: '54vh', x: '24vw', y: '-9vh', back: true, phone: { at: 'tr', w: '52vw', x: '0px', y: '0px', back: true } }],
    sw: ['#8db8da', '#b9c2c9', '#e5a8a0', '#a8c09a'],
    line: 'Rain tapping on glass, old movies, and cosy hours indoors.' },
  { name: 'July', layout: 'g2', fit: true, lapfit: true, panels: ['jul-stadium-lock.mp4', 'jul-six-lock.mp4'],
    deco: [{ src: 'deco-jul-stumps.webp', at: 'tl', w: '28vh', x: '44vw', y: '3vh', back: true, phone: { at: 'tr', w: '30vw', x: '6vw', y: '0px', back: true } },
      { src: 'deco-jul-bat.webp', at: 'br', w: '54vh', x: '6vw', y: '0px', back: true, phone: { at: 'bl', w: '70vw', x: '0px', y: '1vh', back: true } }],
    sw: ['#c8332e', '#2f2a2a', '#d9a640', '#8fbf6a'],
    line: ['Floodlights on, the stands in red and gold, and fireworks going up before the first ball. ' +
      'Forty thousand people holding the same breath.',
      'Then one clean hit, the ball climbing into the sunset, and the whole ground on its feet. ' +
      'Whatever the score, cheer like it is the final.'] },
  // dark: the words go straight on the night sky in light ink (a paper wash there looks like a hole)
  { name: 'August', layout: 'spill', fx: 'stars', dark: true, panels: ['aug-sky-pano.webp'], tall: 'aug-sky-square.webp',
    sw: ['#2e3d6b', '#f2d27a', '#7b6fa8', '#c98a63'],
    line: 'Up on the roof after everyone is asleep, a blanket over the wall and a telescope pointed at the Milky Way. ' +
      'The city glows small and warm below. Count the stars until you lose count, and make a wish on the one that falls.' },
  { name: 'September', layout: 'g3', fit: true, lapfit: true, panels: ['sep-ganesh-lock.mp4', 'sep-modak.webp'],
    deco: [{ src: 'deco-sep-marigold.webp', at: 'tl', w: '80vw', x: '10vw', y: '-3vh', back: true, phone: { at: 'tr', w: '60vw', x: '0px', y: '0px', back: true } },
      { src: 'deco-sep-diyas.webp', at: 'bl', w: '50vh', x: '47vw', y: '-1vh', back: true, phone: { at: 'bl', w: '72vw', x: '0px', y: '1vh', back: true } }],
    sw: ['#f2a43a', '#e06a3e', '#6fa85a', '#ec9fb0'],
    line: ['Marigolds, banana leaves, and a row of small lamps: Ganesha comes home for a few days, ' +
      'and the house smells of incense and flowers.',
      'There are modaks on the brass plate, still warm, and everyone pretends the first one is for him. ' +
      'May every beginning this year be as sweet.'] },
  { name: 'October', layout: 'spill', fx: 'leaves', panels: ['oct-trees-pano.webp'], tall: 'oct-trees-square.webp',
    sw: ['#e0a040', '#e46fa0', '#9cbf6a', '#a8cbe0'],
    line: 'The street turns gold. Leaves let go one at a time, the rain leaves small mirrors on the road, ' +
      'and the bougainvillea spills over the wall as if it never heard about autumn. Take the long way home today.' },
  { name: 'November', layout: 'g3', fit: true, lapfit: true, flip: true, panels: ['nov-diyas-lock.mp4', 'nov-fireworks-lock.mp4'],
    deco: [{ src: 'deco-nov-lanterns.webp', at: 'tl', w: '36vh', x: '40vw', back: true, sway: true, phone: { at: 'tr', w: '40vw', x: '2vw', y: '0px', back: true } },
      { src: 'deco-nov-rangoli.webp', at: 'bl', w: '50vh', x: '2vw', y: '2vh', back: true, phone: { w: '62vw', x: '0px', y: '1vh', back: true } }],
    sw: ['#f0b347', '#2f3b66', '#e5733e', '#e87aa6'],
    line: ['Diwali begins at the doorstep: a rangoli drawn at dusk, a paper lantern swaying, ' +
      'and a diya on every step so no corner is left dark.',
      'Then the sky takes over, bursting gold and pink above the rooftops. ' +
      'A single diya lights the dark, but a thousand make it home.'] },
  // cover (the Group 6 sketch): the painting fills December's own page without spilling; the words and,
  // under them, the calendar (the puzzle uses it in phase 4) sit together on the calm top right, in an L
  { name: 'December', layout: 'cover', cal: true, panels: ['dec-cover.webp'], tall: 'dec-cover-tall.webp',
    // the lights spiral round both top corners: one painting, mirrored for the right
    deco: [{ src: 'deco-dec-lights.webp', at: 'tl', w: '34vh', phone: { w: '34vw' } },
      { src: 'deco-dec-lights.webp', at: 'tr', w: '34vh', mirror: true, phone: { w: '34vw' } }],
    sw: ['#ef8b3a', '#4f7f5a', '#8a5a44', '#b9d3e6'],
    line: 'The last page of the year: cocoa going cold beside a bowl of oranges, fairy lights on the table, ' +
      'and one small gift still wrapped. Every day of this month is a clue. Solve them, and see what waits inside.' },
];

// self-check: one sheet per month, in order, with the panel count each layout expects
const PANELS_FOR = { duo: 2, duor: 2, solo: 1, trio: 3, spill: 1, cover: 1, g2: 2, g3: 2, g4: 2 };
console.assert(SHEETS.length === 12 && SHEETS.every((s, i) => s.name === MONTHS[i]), 'twelve sheets in month order');
console.assert(SHEETS.every(s => s.panels.length === PANELS_FOR[s.layout]), 'panel count matches layout');

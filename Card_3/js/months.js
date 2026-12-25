// One entry per month page. Positions are in page units (u): the page is 100u tall.
// Text lines are placeholders until the real ones arrive.
// Panel media: .mp4 plays as a silent loop, anything else is a still. d = parallax depth.
const PAGES = [
  {
    m: 5, w: 300, sound: 'media/jun-rain.m4a',
    swatch: ['#e7a59d', '#8db8da', '#9dbd7b', '#d9774f', '#f1c45a'],
    items: [
      { t: 'title', src: 'media/jun-title.webp', x: 6,   y: 8,  w: 46, d: 0.9 },
      { t: 'grid',                               x: 10,  y: 40, w: 38, d: 1.0 },
      { t: 'line',  text: 'Rain tapping on glass, old movies, and cozy hours indoors.', x: 8, y: 80, w: 44, d: 1.05 },
      { t: 'panel', src: 'media/jun-window.mp4', x: 62,  y: 8,  w: 70, r: -1.5, d: 1.0, sw: 1 },
      { t: 'hindi', src: 'media/jun-hindi.webp', x: 70,  y: 64, w: 50, d: 1.12 },
      { t: 'line',  text: '[your line for this panel]', x: 74, y: 84, w: 40, d: 1.12 },
      { t: 'line',  text: '[your line about texting]', x: 146, y: 24, w: 40, d: 1.08 },
      { t: 'panel', src: 'media/jun-phone.mp4', x: 140, y: 40, w: 58, r: 1.2, d: 0.94 },
      { t: 'panel', src: 'media/jun-movie.webp', x: 212, y: 10, w: 62, r: -0.8, d: 1.04, sw: 1 },
      { t: 'line',  text: '[your line about movie nights]', x: 220, y: 66, w: 44, d: 1.1 },
      { t: 'next',  text: 'July \u2192', x: 280, y: 86, w: 16, d: 1.0 },
    ],
  },
];

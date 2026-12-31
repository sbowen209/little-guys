/**
 * @file ui/shapes.js
 * @description The colours and shapes that effects share, so that fire, brick, bone or a leaf looks
 * the same whoever uses it. Shapes are drawn round 0 0 unless they say otherwise.
 */

export const range = (n) => Array.from({ length: n }, (_, i) => i);
/** A point on a circle, for things that fly outwards. */
export const around = (i, of, far, from = 0) => ({ x: Math.cos((i / of) * 6.283 + from) * far, y: Math.sin((i / of) * 6.283 + from) * far });

/** The outline of nearly everything. */
export const INK = '#2a1d0d';
/** One kind of fire. */
export const FIRE = { edge: '#7a1a03', outer: '#f4511e', inner: '#ffc93c', core: '#fff3c4' };
/** One kind of lightning. What helps is gold, and what hurts is violet white. */
export const LIGHT = { warm: { glow: '#facc15', body: '#fde047', core: '#fffbe6' }, cold: { glow: '#7c5cff', body: '#8fd8ff', core: '#ffffff' } };
/** One kind of venom. */
export const VENOM = { edge: '#23400c', dark: '#5b9a1d', body: '#8fd42f', light: '#dcf98a' };
/** Toxic, in the Redux: the same, and purple. */
export const TOXIN = { edge: '#2b0a4e', dark: '#7e22ce', body: '#b04ff7', light: '#f0d6ff' };
/** What a Super Simian burns with. */
export const KI = { edge: '#8a4b00', outer: '#ffb300', inner: '#ffe259', core: '#fffbe0' };
/** What Shiva burns with when she comes back transformed. */
export const WRATH = { edge: '#5c0610', outer: '#e11d2e', inner: '#ff8a5c', core: '#ffe9dc' };
/** One kind of wind, with dust in it. */
export const WIND = { edge: '#1e3a5f', dark: '#7fb2dd', body: '#c4e2f8', light: '#f4fbff', dust: '#d9b77a' };
/** Renekton's sea, with foam on it. */
export const SEA = { edge: '#0b2f4d', deep: '#14608f', body: '#2b97cf', light: '#8ed8fb', foam: '#f4fcff' };
/** One kind of blood, for Marinska. */
export const BLOOD = { edge: '#33030d', deep: '#5e0818', body: '#a3112b', bright: '#dc2443', light: '#ff8c9c' };
/** What Sorrow is made of, and Remielle's wool, with a curl of it. */
export const GHOST = { edge: '#2a1f4d', deep: '#5b4a9c', body: '#9c8be0', light: '#d9d0ff', core: '#ffffff' };
/** A curl of mist or shadow. */
export const WISP = 'M-9 9C-13-6-1-16 11-12 3-8-1-1 3 8-1 13-7 13-9 9Z';
/** The mist Sorrow's Children are made of. */
export const MIST = { edge: '#12352a', deep: '#1f5a45', body: '#5fbf8f', light: '#c4f2d8', gold: '#d9b36a' };
export const WOOL = { edge: '#4d453c', body: '#f4ede2', shade: '#d3c6b4' };
export const CURL = 'M-12 4C-15-3-9-9-4-7-3-13 6-13 7-7 13-8 16 0 11 4 12 10 3 13 0 9-5 13-13 11-12 4Z';
/** Every colour of a party. */
export const PARTY = ['#f472b6', '#fb923c', '#facc15', '#4ade80', '#38bdf8', '#a78bfa'];
/** Bricks for Block. */
export const BRICK = { edge: '#2b4a6d', dark: '#a9c8ea', light: '#c8def4' };
/** Quills, and what they are outlined in. */
export const QUILL = { edge: '#3a2712', light: '#f5e6c4', dark: '#c9a76a' };

/** A jagged line through the points, always the same for the same points. `lean` makes a second one go its own way. */
export const lightning = (points, lean = 1) => points.slice(1).map((to, i) => {
  const from = points[i];
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const long = Math.hypot(dx, dy) || 1;
  const steps = Math.max(4, Math.round(long / 62));
  return range(steps + 1).map((s) => {
    const wobble = s === 0 || s === steps ? 0 : (s % 2 ? 1 : -1) * lean * (13 + ((s * 7 + i * 5) % 11));
    const [x, y] = [from.x + (dx * s) / steps - (dy / long) * wobble, from.y + (dy * s) / steps + (dx / long) * wobble];
    return `${i === 0 && s === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
}).join(' ');

/** A flame that stands on its foot, 36 high, and the lighter one inside it. */
export const FLAME = 'M0-18C7-9 11-3 11 5A11 11 0 0 1-11 5C-11-3-5-6 0-18Z';
export const FLAME_IN = 'M0-7C4-2 6 2 6 7A6 6 0 0 1-6 7C-6 2-2 0 0-7Z';
export const CHUNK = 'M-9 7-11-5-1-11 10-6 9 8Z';
export const LEAF = 'M-12 0C-6-9 6-9 12 0 6 9-6 9-12 0Z';
export const DROPLET = 'M0-10C6-2 8 2 8 5A8 8 0 0 1-8 5C-8 2-6-2 0-10Z';
export const SPARKLE = 'M0-11 3-3 11 0 3 3 0 11-3 3-11 0-3-3Z';
export const TUFT = 'M-12 6C-10-6-3-10 0-12 1-6 5-8 11-9 9-2 12 0 13 5 6 9-5 10-12 6Z';
export const FEATHER = 'M-16 4C-10-8 6-12 17-7 12 5-2 12-16 4Z';
/** A heart as in the cartoons. */
export const HEART = 'M0 12C-14 2-15-3-13.500-7.500-12-12-5-13 0-6 5-13 12-12 13.500-7.500 15-3 14 2 0 12Z';
/** The diamond in a fox's fur, open in the middle. */
export const GEM = 'M0-15 9 0 0 15-9 0ZM0-6-3.500 0 0 6 3.500 0Z';
/** A cat's paw. */
export const PAW = 'M-7 6C-7-1 7-1 7 6 7 12-7 12-7 6ZM-10.500-3.500a3 4 0 1 0 .1 0ZM-3.700-9a3 4 0 1 0 .1 0ZM3.900-9a3 4 0 1 0 .1 0ZM10.700-3.500a3 4 0 1 0 .1 0Z';
/** Honey, and one cell of the comb it comes from. */
export const HONEY = { edge: '#5c3206', dark: '#c9780a', body: '#f5a623', light: '#ffd35c', shine: '#fff0b8' };
export const HEX = 'M0-22 19-11V11L0 22-19 11V-11Z';
/** Ice, and one crystal of it, that stands on its foot. */
export const ICE = { edge: '#155e75', dark: '#38bdf8', body: '#a5f3fc', light: '#f0fdff' };
export const CRYSTAL = 'M0-24 8-8 6 12-6 12-8-8Z';
export const PLATE = 'M0-13 11-6V6L0 13-11 6V-6Z';

/**
 * The six types on their emblems, on a field of 24 by 24. `hex` and the darker `from` are the colours of the cards, a
 * little stronger, since an emblem is small.
 */
export const TYPES = {
  FIRE: { from: '#d81f45', hex: '#ff5c77', d: 'M12 2.500C15 7 18.500 10 18.500 14.500A6.500 6.500 0 0 1 5.500 14.500C5.500 11.500 7 10 8.200 8 9 9.500 9.600 10.300 10.600 11 11.600 8.500 11.800 5.500 12 2.500Z' },
  WATER: { from: '#1f86d6', hex: '#5cc4ff', d: 'M12 2.500C15.500 7.500 18.500 11 18.500 15A6.500 6.500 0 0 1 5.500 15C5.500 11 8.500 7.500 12 2.500Z' },
  AIR: { from: '#8fd6de', hex: '#e2fbff', d: 'M3 8.500H13.500A2.700 2.700 0 1 0 11 5M3 12.500H18A2.700 2.700 0 1 1 15.500 16M3 16.500H9.500A2.400 2.400 0 1 1 7.500 19.700', line: true },
  EARTH: { from: '#8f4f12', hex: '#cf7d2c', d: 'M2.500 19.500 9 6.500 12.300 12.500 14.500 9 21.500 19.500Z' },
  SHADOW: { from: '#6d3fe0', hex: '#a78bfa', d: 'M12 3.500A8.500 8.500 0 1 0 12 20.500 8.500 8.500 0 0 0 12 3.500ZM14.200 6.600A6.200 6.200 0 1 1 14.200 17.400 7 7 0 0 0 14.200 6.600Z' },
  SPIRIT: { from: '#c13fd6', hex: '#f39bff', d: 'M12 2 14.400 9.600 22 12 14.400 14.400 12 22 9.600 14.400 2 12 9.600 9.600Z' },
};

/** A comic star round 90 90, with every other point a little shorter. */
export const star = (points, out, inner, turn = 0) => `M${range(points * 2).map((i) => {
  const angle = (i / (points * 2)) * 6.283 + turn;
  const far = i % 2 ? inner : out * (i % 4 ? 0.86 : 1);
  return `${(90 + Math.cos(angle) * far).toFixed(1)} ${(90 + Math.sin(angle) * far).toFixed(1)}`;
}).join('L')}Z`;
/** A hexagon round 90 90, standing on a point. */
export const hexagon = (far) => `M${range(6).map((i) => { const { x, y } = around(i, 6, far, 0.5236); return `${(90 + x).toFixed(1)} ${(90 + y).toFixed(1)}`; }).join('L')}Z`;

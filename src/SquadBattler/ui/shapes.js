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
export const PLATE = 'M0-13 11-6V6L0 13-11 6V-6Z';

/** A comic star round 90 90, with every other point a little shorter. */
export const star = (points, out, inner, turn = 0) => `M${range(points * 2).map((i) => {
  const angle = (i / (points * 2)) * 6.283 + turn;
  const far = i % 2 ? inner : out * (i % 4 ? 0.86 : 1);
  return `${(90 + Math.cos(angle) * far).toFixed(1)} ${(90 + Math.sin(angle) * far).toFixed(1)}`;
}).join('L')}Z`;
/** A hexagon round 90 90, standing on a point. */
export const hexagon = (far) => `M${range(6).map((i) => { const { x, y } = around(i, 6, far, 0.5236); return `${(90 + x).toFixed(1)} ${(90 + y).toFixed(1)}`; }).join('L')}Z`;

/**
 * @file ui/kit/carve.js
 * @description Letters as on the friend's badges: pale gold, worn, with a dark carved edge and a side you can see. Drawn once per word
 * and size on a small canvas, because effects like these are slow when they move.
 */

export const LETTERS = '"Modern Antiqua", "Palatino Linotype", serif';

/** Top, middle and bottom of a letter, its side, and its edge. */
const TONES = {
  gold: ['#fbf0da', '#ebcfa3', '#c99a5e', '#784819', '#1a0a03'],
  blue: ['#d8fbff', '#6fe0ee', '#1f9fc0', '#0d4d6b', '#04141f'],
  red: ['#ffd9c2', '#f0725a', '#b3231a', '#5c0d0a', '#1c0403'],
  grey: ['#d9dce0', '#a3a9b2', '#6b7480', '#363c45', '#0d0f12'],
  green: ['#ecffd6', '#a7e06a', '#4f9a2a', '#22500f', '#071703'],
  violet: ['#f4e2ff', '#c99af0', '#7d3fb8', '#3b1560', '#12051f'],
};

let wear;
/** Fine cracks and grain, to lie over letters. The same every time. */
function wearOf() {
  if (wear) return wear;
  wear = document.createElement('canvas');
  wear.width = 256;
  wear.height = 256;
  const c = wear.getContext('2d');
  let seed = 7;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 2600; i += 1) {
    c.fillStyle = random() < 0.55 ? `rgba(70,34,8,${random() * 0.20})` : `rgba(255,248,226,${random() * 0.24})`;
    c.fillRect(random() * 256, random() * 256, 1 + random() * 3, 1 + random() * 2);
  }
  c.strokeStyle = 'rgba(74,38,12,.40)';
  for (let i = 0; i < 26; i += 1) {
    let [x, y, angle] = [random() * 256, random() * 256, random() * 6.28];
    c.lineWidth = 0.5 + random() * 0.8;
    c.beginPath();
    c.moveTo(x, y);
    for (let k = 0; k < 9; k += 1) { angle += (random() - 0.5) * 1.5; x += Math.cos(angle) * 6; y += Math.sin(angle) * 6; c.lineTo(x, y); }
    c.stroke();
  }
  return wear;
}

/** His letters stand closer and narrower than the font has them. */
const NARROW = 0.88;

/** Whether the letters are here. Before that a word would be drawn in another font. */
let ready = false;
const waiting = typeof document === 'undefined' ? Promise.resolve() : document.fonts.load(`40px ${LETTERS}`, 'Aa1').then(() => { ready = true; }, () => { ready = true; });
export const lettersReady = () => (ready ? null : waiting);

const kept = new Map();
/**
 * A picture of `text`, letters `size` pixels high. Returns { canvas, width, height, base }, all in those pixels. It is kept, so ask again freely.
 * `tight` leaves out the shadow around it.
 */
export function carve(text, size, tone = 'gold', { tight = false } = {}) {
  const key = `${text}|${Math.round(size)}|${tone}|${tight}|${ready}`;
  if (kept.has(key)) return kept.get(key);
  const canvas = document.createElement('canvas');
  const c = canvas.getContext('2d');
  const [top, middle, bottom, side, edge] = TONES[tone];
  const font = `${size}px ${LETTERS}`;
  const deep = Math.max(1, size * 0.052);
  const room = Math.ceil(size * (tight ? 0.13 : 0.24));
  c.font = font;
  const spacing = `${(size * 0.012).toFixed(2)}px`;
  if ('letterSpacing' in c) c.letterSpacing = spacing;
  const { width: long, actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } = c.measureText(text);
  const [ascent, descent] = [Math.max(up, size * 0.74), Math.max(down, size * 0.05)];
  canvas.width = Math.ceil(long * NARROW + room * 2);
  canvas.height = Math.ceil(ascent + descent + deep + room * 2);
  const [x, y] = [room / NARROW, room + ascent];
  const pen = () => { c.font = font; if ('letterSpacing' in c) c.letterSpacing = spacing; c.lineJoin = 'miter'; c.miterLimit = 2.5; c.textBaseline = 'alphabetic'; };
  const thick = size * 0.021;
  pen();
  c.save();
  c.scale(NARROW, 1);
  if (!tight) { c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = size * 0.13; c.shadowOffsetY = size * 0.045; }
  // The dark edge, and the side of the letter under it.
  c.strokeStyle = edge;
  c.lineWidth = thick * 2 + size * 0.085;
  c.strokeText(text, x, y + deep * 0.7);
  c.shadowColor = 'transparent';
  c.lineWidth = thick * 2 + size * 0.012;
  c.strokeStyle = side;
  c.fillStyle = side;
  for (let i = Math.ceil(deep); i > 0; i -= 1) { c.strokeText(text, x - i * 0.24, y + i); c.fillText(text, x - i * 0.24, y + i); }
  c.restore();
  // The face, on a sheet of its own so that wear stays on the letters.
  const face = document.createElement('canvas');
  face.width = canvas.width;
  face.height = canvas.height;
  const f = face.getContext('2d');
  f.font = font;
  if ('letterSpacing' in f) f.letterSpacing = spacing;
  f.lineJoin = 'miter';
  f.miterLimit = 2.5;
  const light = f.createLinearGradient(0, y - size * 0.74, 0, y + size * 0.04);
  light.addColorStop(0, top);
  light.addColorStop(0.5, middle);
  light.addColorStop(1, bottom);
  f.fillStyle = light;
  f.strokeStyle = light;
  f.lineWidth = thick * 2;
  f.save();
  f.scale(NARROW, 1);
  f.strokeText(text, x, y);
  f.fillText(text, x, y);
  f.restore();
  f.globalCompositeOperation = 'source-atop';
  const paper = f.createPattern(wearOf(), 'repeat');
  paper.setTransform?.(new DOMMatrix().scale(Math.max(0.5, size / 110)));
  f.fillStyle = paper;
  f.fillRect(0, 0, face.width, face.height);
  // A small light on the upper edge.
  f.globalCompositeOperation = 'source-over';
  c.drawImage(face, 0, 0);
  const glint = document.createElement('canvas');
  glint.width = canvas.width;
  glint.height = canvas.height;
  const g = glint.getContext('2d');
  g.drawImage(face, 0, 0);
  g.globalCompositeOperation = 'destination-out';
  g.drawImage(face, size * 0.010, Math.max(0.7, size * 0.022));
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = 'rgba(255,252,240,.85)';
  g.fillRect(0, 0, glint.width, glint.height);
  c.drawImage(glint, 0, 0);
  const made = { canvas, width: canvas.width, height: canvas.height, base: y, room };
  if (kept.size > 260) kept.clear();
  kept.set(key, made);
  return made;
}

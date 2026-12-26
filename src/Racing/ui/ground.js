/**
 * @file ui/ground.js
 * @description The grain of the track and of the lawn: small pictures of loose sand and of short grass
 * that repeat without a seam. Each is made once, the first time a course is drawn, and is the same every
 * time.
 */

import { seeded } from '../rules/dice.js';

export const TILE = 220;

/** [how many, smallest, largest, colour, how strong] of each kind of grain. */
const SAND = [
  [5200, 0.5, 1, '122, 74, 30', 0.2],
  [4200, 0.5, 1, '255, 240, 206', 0.3],
  [420, 0.8, 1.5, '112, 66, 26', 0.24],
  [260, 0.9, 1.7, '255, 244, 216', 0.36],
];
/** The same for blades, where the size is how long one is. */
const GRASS = [
  [2600, 2.5, 5, '52, 104, 28', 0.2],
  [2100, 2.5, 5, '206, 238, 134', 0.24],
  [420, 5, 8, '44, 92, 24', 0.26],
  [340, 5, 8, '222, 246, 154', 0.32],
];

const grainOf = (pen, x, y, size) => pen.fillRect(x, y, size * 1.4, size);
/** Thin, upright, and leaning a little to one side or the other. */
const bladeOf = (pen, x, y, size, lean) => { pen.beginPath(); pen.moveTo(x, y); pen.lineTo(x + (lean - 0.5) * size * 0.8, y - size); pen.stroke(); };

const draw = (kinds, seed, one) => {
  const canvas = document.createElement('canvas');
  canvas.width = TILE;
  canvas.height = TILE;
  const pen = canvas.getContext('2d');
  const part = seeded(seed);
  for (const [many, low, high, colour, strong] of kinds) {
    for (let i = 0; i < many; i += 1) {
      const [x, y, size, lean] = [part() * TILE, part() * TILE, low + part() * (high - low), part()];
      pen.fillStyle = `rgba(${colour}, ${(strong * (0.4 + 0.6 * part())).toFixed(3)})`;
      pen.strokeStyle = pen.fillStyle;
      // One that crosses an edge comes in again at the other side.
      const near = (at) => [0, ...(at < high ? [TILE] : []), ...(at > TILE - high ? [-TILE] : [])];
      for (const dx of near(x)) for (const dy of near(y)) one(pen, x + dx, y + dy, size, lean);
    }
  }
  return canvas.toDataURL();
};

/** As a data URL, or null where there is no canvas: the ground is plain, then. */
const once = (make) => {
  let made;
  return () => {
    if (made === undefined) try { made = make(); } catch { made = null; }
    return made;
  };
};
export const sandTile = once(() => draw(SAND, 1971, grainOf));
export const grassTile = once(() => draw(GRASS, 2026, bladeOf));

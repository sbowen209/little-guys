/**
 * @file ui/stage/layout.js
 * @description Where everything is on the board. No WebGL and no React, so it can be tested. The measure is that of the friend's
 * maps: a zone is 700 by 490, x goes right and y goes down, and 0, 0 is the middle of the temple. The three columns are
 * A, B and C, the seven rows are the temple, levels 5 to 1, and the clearing. Between the zones lies forest.
 */

import { KINDS_OF_PIECE, MAPS, PIECES_SHEET, TOKENS_SHEET } from '../../data/maps.js';
import { seeded } from '../../rules/dice.js';

export const ZONE = { w: 700, h: 490 };
export const STEP = { x: 770, y: 560 };
export const ROWS = 7;
export const PLACES = Object.keys(MAPS);

/** Column -1 to 1 and row 0 to 6. */
export const cellOf = (id) => (id === 'goal' ? [0, 0] : id === 'start' ? [0, 6] : ['ABC'.indexOf(id[1]) - 1, 6 - Number(id[0])]);
export const centreOf = (id) => { const [column, row] = cellOf(id); return { x: column * STEP.x, y: row * STEP.y }; };
/** From a spot inside a zone, counted from its top left corner, to one on the board. */
export const onBoard = (id, [x, y]) => { const c = centreOf(id); return { x: c.x - ZONE.w / 2 + x, y: c.y - ZONE.h / 2 + y }; };
export const cellNumber = (id) => { const [column, row] = cellOf(id); return row * 3 + column + 1; };

/** Where the feet of a hero are, in each zone: open grass, near the middle. */
const FEET = {
  start: [350, 372], '1A': [345, 392], '1B': [336, 372], '1C': [372, 350], '2A': [500, 352], '2B': [350, 376], '2C': [350, 424], '3A': [346, 352], '3B': [404, 474], '3C': [318, 372],
  '4A': [476, 276], '4B': [334, 422], '4C': [404, 372], '5A': [354, 446], '5B': [356, 366], '5C': [404, 338], goal: [262, 398],
};
export const feetIn = (id) => onBoard(id, FEET[id]);

/** The three you can meet stand beside their zone, on the side he has them. */
export const besideOf = (id, i) => onBoard(id, [id[1] === 'A' ? -42 : ZONE.w + 42, 158 + i * 78]);
export const TOKEN = 74;

const PIECE = Object.fromEntries(KINDS_OF_PIECE.map((name, i) => [name, i]));
/** How far the top of a piece sways, in the measure of the map, and how much its leaves tremble. */
const SWAY = {
  tree_dark: [2.6, 1], tree_light: [2.8, 1], bramble: [1.5, 0], fern_green: [2.2, 0], fern_violet: [2.2, 0], aloe: [1, 0], thistle: [2.4, 0], bud: [1.2, 0],
  beast: [3, 0], bell: [2.4, 0], lotus: [1.1, 0], rose: [1.8, 0],
};
/** These throw a shadow that is not in their picture. */
const THROWS = ['fern_green', 'fern_violet', 'bramble', 'thistle', 'bud', 'beast', 'bell', 'rose', 'lotus'];
export const KIND = { plain: 0, smoke: 1, fish: 2, fall: 3, shadow: 4, foam: 5 };
export const NUMBERS = 17;

/** One picture as the numbers a copy is made of. */
export function copy(at, sheet, { x, y, w, h, turned = false, sway = 0, tremble = 0, wait = 0, tone = [1, 1, 1, 1], kind = 0, more = 0 }) {
  const [u, v, du, dv] = at;
  return [x, y, turned ? -w : w, h, u / sheet.width, v / sheet.height, (u + du) / sheet.width, (v + dv) / sheet.height, sway, tremble, wait, kind, ...tone, more];
}
export const tokenAt = (name) => TOKENS_SHEET.at[name];

/** A piece of the map: with its shadow, if it throws one. */
function lay(name, place, tone = 1, colour = [1, 1, 1]) {
  const { x, y, w, h, turned, wait, more } = place;
  const [sway = 0, tremble = 0] = SWAY[name] ?? [];
  const at = PIECES_SHEET.at[name];
  const base = { x, y, w, h, turned, wait, more: name === 'smoke' ? more : tremble };
  const shade = [...colour.map((c) => c * tone), 1];
  const out = [];
  if (name.startsWith('tree')) out.push(copy(PIECES_SHEET.at.tree_shadow, PIECES_SHEET, { ...base, tone: [0, 0, 0, 0.62] }));
  if (THROWS.includes(name)) out.push(copy(at, PIECES_SHEET, { ...base, kind: KIND.shadow, tone: [0, 0, 0, 0.5] }));
  const kind = { smoke: KIND.smoke, fish: KIND.fish, waterfall: KIND.fall, mist: KIND.foam }[name] ?? KIND.plain;
  out.push(copy(at, PIECES_SHEET, { ...base, sway: sway * Math.min(1.4, h / 60 + 0.4), tremble, kind, tone: shade }));
  return out;
}

/** The smoke of a zone: green over the swamp, violet over poison. The clearing has both. */
const isPoison = (id, x) => id[1] === 'C' || (id === 'start' && x > ZONE.w / 2);

function zonePieces(id) {
  const random = seeded(cellNumber(id) + 40);
  return MAPS[id].pieces.flatMap(([kind, x, y, w, h, turned]) => {
    const name = KINDS_OF_PIECE[kind];
    return lay(name, { ...onBoard(id, [x, y]), w, h, turned: Boolean(turned), wait: random(), more: isPoison(id, x) ? 1 : 0 });
  });
}

const WEST = -STEP.x * 1.5 - 620;
const EAST = -WEST;

/** The forest between the zones: his trees in rows, dark, with brambles and ferns under them. */
function forest(row) {
  const random = seeded(900 + row);
  const between = (a, b) => a + random() * (b - a);
  const top = row * STEP.y - STEP.y / 2;
  const isZone = (x, y) => {
    const column = Math.round(x / STEP.x);
    if (Math.abs(column) > 1 || row < 0 || row >= ROWS || ((row === 0 || row === 6) && column)) return false;
    const [dx, dy] = [Math.abs(x - column * STEP.x) - ZONE.w / 2, Math.abs(y - row * STEP.y) - ZONE.h / 2];
    return dx < 12 && dy < 30 ? [dx, dy] : false;
  };
  /** Beside a zone there is room for the three who live there. */
  const isTaken = (x, y) => row > 0 && row < 6 && y > top + 130 && y < top + 478 && [-STEP.x * 1.5 + 14, STEP.x / 2, STEP.x * 1.5 - 14].some((at) => Math.abs(x - at) < 62);
  const all = [];
  for (let y = top + 16; y < top + STEP.y; y += 62) {
    for (let x = WEST + between(0, 60); x < EAST; x += between(74, 112)) {
      const foot = { x: x + between(-14, 14), y: y + between(-16, 16) };
      if (isZone(foot.x, foot.y) || isTaken(foot.x, foot.y)) continue;
      const size = between(128, 172);
      const dim = between(0.42, 0.58);
      // The crown of a tree is above its foot, so just below a zone it would hide the map: something low grows there.
      const low = isZone(foot.x, foot.y - 60);
      if (low && random() < 0.6) {
        const w = between(60, 104);
        all.push([foot.y, 'bramble', { x: foot.x, y: foot.y - w * 0.3, w, h: w * 0.95, turned: random() < 0.5, wait: random() }, dim + 0.1]);
      } else if (!low) all.push([foot.y, random() < 0.78 ? 'tree_dark' : 'tree_light', { x: foot.x, y: foot.y - size * 0.34, w: size, h: size, turned: random() < 0.5, wait: random() }, dim]);
      if (random() < 0.3) all.push([foot.y + 14, random() < 0.5 ? 'fern_green' : 'fern_violet', { x: foot.x + between(-60, 60), y: foot.y + 4, w: 38, h: 39, turned: random() < 0.5, wait: random() }, 0.55]);
    }
  }
  return all.sort((a, b) => a[0] - b[0]).flatMap(([, name, place, dim]) => lay(name, place, dim, [0.82, 0.95, 1]));
}

/** Everything on the board, row by row from the top, and which copies belong to which row. */
export function buildBoard() {
  const numbers = [];
  const rows = [];
  const zones = {};
  let count = 0;
  const add = (copies) => { const from = count; for (const one of copies) { numbers.push(...one); count += 1; } return [from, count]; };
  for (let row = -1; row <= ROWS; row += 1) {
    const from = count;
    for (const id of PLACES) if (cellOf(id)[1] === row) zones[id] = add(zonePieces(id));
    const trees = add(forest(row));
    rows.push({ row, from, to: count, trees });
  }
  return { data: new Float32Array(numbers), count, rows, zones };
}

/** The numbers of one copy: where its feet are, for who stands behind whom. */
export const footOf = (data, i) => data[i * NUMBERS + 1] + data[i * NUMBERS + 3] * 0.36;

/** A phone, or a tablet held upright: there the buttons get a row of their own. The styles ask the same with a media query. */
export const isNarrowAt = (width, height) => width < 700 || (width < 1000 && height >= width);
/** How much of the screen the bar at the bottom takes, in pixels. The same number is --bar in the styles. */
export const barOf = (width, height) => (height < 480 ? 62 : isNarrowAt(width, height) ? 176 : 92);

/** The camera when you are in a zone. `scale` is pixels for one step on the map. x and y are what lies in the middle of the screen. */
export function restIn(id, width, height) {
  const bar = barOf(width, height);
  const open = height - bar;
  const scale = Math.max(open / (ZONE.h + 12), width / 905);
  const centre = centreOf(id);
  const feet = feetIn(id);
  const [seenX, seenY] = [width / scale, open / scale];
  const follow = (at, middle, room, seen) => { const far = Math.max(0, room / 2 - seen / 2); return middle + Math.min(far, Math.max(-far, at - middle)); };
  const x = follow(feet.x, centre.x, ZONE.w + 20, seenX);
  const y = follow(feet.y - 40, centre.y, ZONE.h + 12, seenY);
  return { x, y: y + bar / 2 / scale, scale };
}

/** What you see of a zone at rest, counted from its top left corner. The badges go in these corners. */
export function windowIn(id, width, height) {
  const { x, y, scale } = restIn(id, width, height);
  const c = centreOf(id);
  const bar = barOf(width, height);
  const [left, top] = [c.x - ZONE.w / 2, c.y - ZONE.h / 2];
  return {
    x0: Math.max(0, x - width / 2 / scale - left), x1: Math.min(ZONE.w, x + width / 2 / scale - left),
    y0: Math.max(0, y - height / 2 / scale - top), y1: Math.min(ZONE.h, y + (height / 2 - bar) / scale - top), scale,
  };
}

/** The board from far away. On a phone all of it, on a wide screen four rows, and you can move over it. */
export function wholeBoard(width, height, at) {
  const scale = Math.min(width / 2330, 0.44);
  const tall = height / scale;
  const middle = 3 * STEP.y;
  const far = Math.max(0, (ROWS * STEP.y + 200 - tall) / 2);
  const side = Math.max(0, (3 * STEP.x + 200 - width / scale) / 2);
  return { x: Math.min(side, Math.max(-side, at.x)), y: middle + Math.min(far, Math.max(-far, at.y - middle)), scale };
}

/** What glows by itself, brighter the higher you are, where it is dark: [x, y, size, strength, red, green, blue, wait]. */
const GLOWING = { bud: [34, [0.42, 0.40, 1]], fern_green: [19, [0.05, 0.75, 0.42]], fern_violet: [19, [0.42, 0.22, 0.9]], beast: [46, [0.32, 0.18, 0.8]], aloe: [22, [0.85, 0.10, 0.16]], thistle: [20, [0.95, 0.30, 0.10]], lotus: [18, [0.6, 0.9, 0.2]], bell: [18, [0.8, 0.15, 0.7]], altar: [40, [1, 0.25, 0.05]] };
export function buildGlows() {
  const out = [];
  for (const id of PLACES) {
    const random = seeded(cellNumber(id));
    const level = Math.min(5, 6 - cellOf(id)[1]);
    const strength = id === 'goal' ? 0.5 : 0.10 + level * 0.062;
    for (const [kind, x, y, , h] of MAPS[id].pieces) {
      const glow = GLOWING[KINDS_OF_PIECE[kind]];
      if (!glow) continue;
      const spot = onBoard(id, [x, y - h * 0.18]);
      out.push(spot.x, spot.y, glow[0] * (0.9 + level * 0.12), strength, ...glow[1], random());
    }
  }
  return new Float32Array(out);
}

/** Where the pieces of the game lie in a zone, counted on the board: his badges in the corners, and room for the coin to land. */
export function tableIn(id, width, height) {
  const w = windowIn(id, width, height);
  const wide = w.x1 - w.x0;
  const isNarrow = wide < 480;
  const badge = Math.min(70, wide / 6.25);
  const big = Math.min(200, wide * 0.42, (w.y1 - w.y0) * 0.44);
  const feet = feetIn(id);
  const origin = onBoard(id, [0, 0]);
  const slot = (i, done) => ({ x: origin.x + (done ? w.x1 - badge * (2.5 - i) - 4 : w.x0 + badge * (i + 0.5) + 4), y: origin.y + w.y0 + badge / 2 + 4 });
  const radius = isNarrow ? Math.min(66, wide * 0.21) : 90;
  const right = feet.x - origin.x < 380;
  const land = isNarrow ? { x: (origin.x + w.x0 + origin.x + w.x1) / 2, y: feet.y - 128 - radius } : { x: feet.x + (right ? 1 : -1) * 172, y: Math.min(feet.y - 78, origin.y + 290) };
  const fallen = isNarrow ? { x: origin.x + w.x0 + wide * 0.26, y: feet.y - 70, w: wide * 0.42 } : right ? { x: feet.x - 178, y: Math.min(feet.y + 4, origin.y + 372), w: 190 } : { x: Math.min(feet.x + 120, origin.x + 602), y: feet.y - 84, w: 172 };
  const corner = (side) => ({ x: origin.x + (side > 0 ? w.x1 - big / 2 - 4 : w.x0 + big / 2 + 4), y: origin.y + w.y1 - big / 2 - 4 });
  return { badge, big, slot, land, radius, feet, fallen, clear: corner(1), special: corner(-1), isNarrow };
}

/** The five in the clearing: a loose row, and the one you choose comes forward. */
export function pickSpots(width, height) {
  const w = windowIn('start', width, height);
  const isNarrow = w.x1 - w.x0 < 480;
  const origin = onBoard('start', [0, 0]);
  const middle = origin.x + (w.x0 + w.x1) / 2;
  const ids = ['marinska', 'crocagator', 'gil', 'tornado_werewolf', 'shiva'];
  const rows = isNarrow ? [[-96, 236], [96, 236], [0, 218], [-56, 322], [56, 322]] : [[-232, 292], [-122, 252], [0, 232], [122, 252], [226, 292]];
  const front = { x: middle, y: origin.y + (isNarrow ? 452 : 392) };
  return Object.fromEntries(ids.map((id, i) => [id, { x: middle + rows[i][0], y: origin.y + rows[i][1], h: isNarrow ? 92 : 112, front }]));
}
/** While you choose. On a phone lying down the camera stands higher, so that nobody loses their head. */
export function restToPick(width, height) {
  const rest = restIn('start', width, height);
  return height < 480 ? { ...rest, y: onBoard('start', [0, 84]).y + height / 2 / rest.scale } : rest;
}
/**
 * Where a few words about what happened leave the most free on a phone held upright: 'low' above the bar, 'high' under the three badges, or
 * 'under' the feet, with how far down that is. `hasBadge`: something large lies in a bottom corner, which they would cover.
 */
export function wordsIn(id, width, height, hasBadge) {
  const { land, radius, feet, special, big } = tableIn(id, width, height);
  const [found, stands, corner] = [land, feet, special].map((at) => onScreen(id, at, width, height));
  const isFree = found.y - radius * found.scale * 0.75 >= 150;
  if (!hasBadge) return { at: height - barOf(width, height) - stands.y >= 110 || !isFree ? 'low' : 'high' };
  if (!isFree && stands.y + 110 <= corner.y - (big / 2) * corner.scale) return { at: 'under', y: stands.y + 12 };
  return { at: 'high' };
}
/** From the board to the screen, in pixels, at rest. */
export function onScreen(id, { x, y }, width, height, rest = restIn(id, width, height)) {
  return { x: (x - rest.x) * rest.scale + width / 2, y: (y - rest.y) * rest.scale + height / 2, scale: rest.scale };
}

/**
 * Where the two stand in the cave, in pixels of the screen: feet and height. On a phone held upright the enemy stands further
 * back, above you, so that both can be large. `medals` is the middle between the two rolls, and `medal` how wide one is.
 */
export function ringIn(width, height) {
  if (isNarrowAt(width, height) && height > 480) {
    // Everything above the leather, which is as high on every phone.
    const open = height - 236;
    return { hero: { x: width * 0.29, y: open * 0.80, tall: open * 0.44 }, enemy: { x: width * 0.69, y: open * 0.585, tall: open * 0.40 }, medals: { x: width / 2, y: open - Math.min(132, width * 0.33) * 0.44 }, medal: Math.min(132, width * 0.33), wide: width * 0.62 };
  }
  if (height <= 480) return { hero: { x: width * 0.25, y: height * 0.84, tall: height * 0.66 }, enemy: { x: width * 0.75, y: height * 0.84, tall: height * 0.66 }, medals: { x: width / 2, y: height * 0.56 }, medal: Math.min(112, width * 0.14), wide: width * 0.34 };
  return { hero: { x: width * 0.255, y: height * 0.825, tall: height * 0.62 }, enemy: { x: width * 0.745, y: height * 0.825, tall: height * 0.62 }, medals: { x: width / 2, y: height * 0.645 }, medal: Math.min(214, width * 0.155), wide: width * 0.40 };
}

export { PIECE };

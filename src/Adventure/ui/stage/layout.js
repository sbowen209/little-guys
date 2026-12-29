/**
 * @file ui/stage/layout.js
 * @description Where everything is on the board. No WebGL and no React, so it can be tested. The measure is that of the friend's
 * maps: a zone is 700 by 490, x goes right and y goes down, and 0, 0 is the middle of the temple. The three columns are
 * A, B and C, the seven rows are the temple, levels 5 to 1, and the clearing. Between the zones lies forest.
 */

import { KINDS_OF_PIECE, MAPS, PIECES_SHEET } from '../../data/maps.js';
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

const PIECE = Object.fromEntries(KINDS_OF_PIECE.map((name, i) => [name, i]));
/** These throw a shadow that is not in their picture. */
const THROWS = ['fern_green', 'fern_violet', 'bramble', 'thistle', 'bud', 'beast', 'bell', 'rose', 'lotus'];
export const KIND = { plain: 0, smoke: 1, fish: 2, fall: 3, shadow: 4, foam: 5 };
export const NUMBERS = 16;

/**
 * One picture as the numbers a copy is made of. `own` is the number of the cell it belongs to: it goes when the camera is close to another zone. Below 0 it is the
 * other way round: a tree that stands there only then. 0 is always there.
 */
export function copy(at, sheet, { x, y, w, h, turned = false, wait = 0, tone = [1, 1, 1, 1], kind = 0, more = 0, own = 0 }) {
  const [u, v, du, dv] = at;
  return [x, y, turned ? -w : w, h, u / sheet.width, v / sheet.height, (u + du) / sheet.width, (v + dv) / sheet.height, wait, kind, ...tone, more, own];
}

/** A piece of the map: with its shadow, if it throws one. */
function lay(name, place, tone = 1, colour = [1, 1, 1]) {
  const { x, y, w, h, turned, wait, more, own = 0 } = place;
  const at = PIECES_SHEET.at[name];
  const base = { x, y, w, h, turned, wait, more: name === 'smoke' ? more : 0, own };
  const shade = [...colour.map((c) => c * tone), 1];
  const out = [];
  if (name.startsWith('tree')) out.push(copy(PIECES_SHEET.at.tree_shadow, PIECES_SHEET, { ...base, tone: [0, 0, 0, 0.62] }));
  if (THROWS.includes(name)) out.push(copy(at, PIECES_SHEET, { ...base, kind: KIND.shadow, tone: [0, 0, 0, 0.5] }));
  const kind = { smoke: KIND.smoke, fish: KIND.fish, waterfall: KIND.fall, mist: KIND.foam }[name] ?? KIND.plain;
  out.push(copy(at, PIECES_SHEET, { ...base, kind, tone: shade }));
  return out;
}

/** The smoke of a zone: green over the swamp, violet over poison. The clearing has both. */
const isPoison = (id, x) => id[1] === 'C' || (id === 'start' && x > ZONE.w / 2);

function zonePieces(id) {
  const random = seeded(cellNumber(id) + 40);
  return MAPS[id].pieces.flatMap(([kind, x, y, w, h, turned]) => {
    const name = KINDS_OF_PIECE[kind];
    return lay(name, { ...onBoard(id, [x, y]), w, h, turned: Boolean(turned), wait: random(), more: isPoison(id, x) ? 1 : 0, own: cellNumber(id) });
  });
}

/** On a wide screen there is a lot of it beside the zones when the whole map is in view. */
const WEST = -STEP.x * 1.5 - 2300;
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
  const all = [];
  for (let y = top + 16; y < top + STEP.y; y += 62) {
    for (let x = WEST + between(0, 60); x < EAST; x += between(74, 112)) {
      const foot = { x: x + between(-14, 14), y: y + between(-16, 16) };
      if (isZone(foot.x, foot.y)) continue;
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
  return all;
}

/**
 * The same forest where a zone is, for when the camera is close to another one: then there is nothing but his trees round it (the friend's notes, 29 December
 * 2026). It also fills the strip below a zone, where otherwise only low things grow.
 */
function thicket(id) {
  const random = seeded(1700 + cellNumber(id));
  const between = (a, b) => a + random() * (b - a);
  const { x: cx, y: cy } = centreOf(id);
  const own = -cellNumber(id);
  const all = [];
  for (let y = cy - ZONE.h / 2 - 20; y < cy + ZONE.h / 2 + 84; y += 54) {
    for (let x = cx - ZONE.w / 2 - 8 + between(0, 50); x < cx + ZONE.w / 2 + 12; x += between(68, 100)) {
      const foot = { x: x + between(-14, 14), y: y + between(-15, 15) };
      const size = between(130, 176);
      const dim = between(0.42, 0.58);
      all.push([foot.y, random() < 0.78 ? 'tree_dark' : 'tree_light', { x: foot.x, y: foot.y - size * 0.34, w: size, h: size, turned: random() < 0.5, wait: random(), own }, dim]);
      if (random() < 0.24) { const w = between(60, 100); all.push([foot.y + 10, 'bramble', { x: foot.x + between(-50, 50), y: foot.y - w * 0.2, w, h: w * 0.95, turned: random() < 0.5, wait: random(), own }, dim + 0.1]); }
      if (random() < 0.3) all.push([foot.y + 14, random() < 0.5 ? 'fern_green' : 'fern_violet', { x: foot.x + between(-60, 60), y: foot.y + 4, w: 38, h: 39, turned: random() < 0.5, wait: random(), own }, 0.55]);
    }
  }
  return all;
}
/** All of a row, whoever stands lower in front. */
const inOrder = (all) => all.sort((a, b) => a[0] - b[0]).flatMap(([, name, place, dim]) => lay(name, place, dim, [0.82, 0.95, 1]));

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
    const trees = add(inOrder([...forest(row), ...PLACES.filter((id) => cellOf(id)[1] === row).flatMap(thicket)]));
    rows.push({ row, from, to: count, trees });
  }
  return { data: new Float32Array(numbers), count, rows, zones };
}

/** The numbers of one copy: where its feet are, for who stands behind whom. */
export const footOf = (data, i) => data[i * NUMBERS + 1] + data[i * NUMBERS + 3] * 0.36;

/** A phone, or a tablet held upright: there the buttons get a row of their own. The styles ask the same with a media query. */
export const isNarrowAt = (width, height) => width < 700 || (width < 1000 && height >= width);
const isLowAt = (height) => height < 480;

/** How tall your hero is on the screen while you are in a zone, in pixels, and where they stand once the climb is over: then the words lie below. */
export const standIn = (width, height, isEnd = false) => (isEnd ? { x: width * (isLowAt(height) ? 0.2 : 0.5), y: height * (isLowAt(height) ? 0.86 : 0.47), tall: height * (isLowAt(height) ? 0.4 : 0.24) } : isLowAt(height) ? { x: width / 2, y: height * 0.8, tall: 96 } : isNarrowAt(width, height) ? { x: width / 2, y: height - 206, tall: Math.min(168, height * 0.18) } : { x: width / 2, y: height * 0.82, tall: height * 0.215 });

/**
 * The camera when you are in a zone. `scale` is pixels for one step on the map, x and y are what lies in the middle of the screen. That is always the middle of
 * the zone (the friend's notes, 29 December 2026). You see all of it, or most of it, and round it only trees. At the end of a climb it looks at your hero.
 */
export function restIn(id, width, height, isEnd = false) {
  const [across, down] = [width / (ZONE.w + 80), height / (ZONE.h + 60)];
  const scale = Math.sqrt(across * down) * 0.8;
  if (!isEnd) return { ...centreOf(id), scale };
  const [feet, at] = [feetIn(id), standIn(width, height, isEnd)];
  return { x: feet.x - (at.x - width / 2) / scale, y: feet.y - (at.y - height / 2) / scale, scale };
}

/** What has to be in view when you see all of it: half of the temple, the five levels, and the clearing. */
const WHOLE = { left: -STEP.x * 1.5 + 5, right: STEP.x * 1.5 - 5, top: -190, bottom: 6 * STEP.y + 170 };
/** On a phone lying down there is no height to give away. */
const WHOLE_LOW = { ...WHOLE, top: 110, bottom: 6 * STEP.y - 20 };
/** Held upright the names above the three columns come first: the temple may go behind your name and Hearts. */
const WHOLE_NARROW = { ...WHOLE, top: STEP.y - ZONE.h / 2 - 34 };
/** So much of a narrow screen belongs to your name and Hearts at the top, and to what you have and the buttons at the bottom. */
export const HEAD = 68;
export const FOOT = 212;
/** The camera from which the whole map is in view, at any size of screen. */
export function wholeIn(width, height) {
  const isNarrow = isNarrowAt(width, height) && !isLowAt(height);
  const { left, right, top, bottom } = isLowAt(height) ? WHOLE_LOW : isNarrow ? WHOLE_NARROW : WHOLE;
  const [head, foot] = isNarrow ? [HEAD, FOOT] : [0, isNarrowAt(width, height) ? FOOT : 0];
  const scale = Math.min(width / (right - left), (height - head - foot) / (bottom - top));
  return { x: 0, y: (top + bottom) / 2 + (foot - head) / 2 / scale, scale };
}
/** The names of the levels stand so far left of the map, in its own measure, and are so wide on the screen. */
export const LEVELS_AT = 40;
const LEVELS_WIDE = 100;
/** What lies down the left side begins here, is never wider than this, and cannot be read if it is narrower than that. */
export const SIDE = { from: 24, most: 252, least: 190 };
/** How wide the list of pets can be beside the whole map, or 0 if it has no room there. */
export function roomBeside(width, height) {
  if (isNarrowAt(width, height) || isLowAt(height)) return 0;
  const room = width / 2 - (STEP.x + ZONE.w / 2 + LEVELS_AT) * wholeIn(width, height).scale - LEVELS_WIDE - SIDE.from;
  return room < SIDE.least ? 0 : Math.min(SIDE.most, Math.floor(room));
}
/** Where your hero stands when the whole map is in view: feet and height, on the board. In a zone at the right, so that its badges stay in sight. */
export const smallIn = (id) => { const c = centreOf(id); return id === 'start' ? { x: 0, y: c.y + 70, h: 380 } : id === 'goal' ? { x: 0, y: 262, h: 290 } : { x: c.x + 195, y: c.y + 236, h: 340 }; };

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

/** The clearing while you choose who climbs: closer, and with a bar at the bottom. The same number is --bar in the styles. */
const barOf = (width, height) => (isLowAt(height) ? 62 : isNarrowAt(width, height) ? 176 : 92);
export function restToPick(width, height) {
  const bar = barOf(width, height);
  const open = height - bar;
  const scale = Math.max(open / (ZONE.h + 12), width / 905);
  const [centre, feet] = [centreOf('start'), feetIn('start')];
  const follow = (at, middle, room, seen) => { const far = Math.max(0, room / 2 - seen / 2); return middle + Math.min(far, Math.max(-far, at - middle)); };
  const y = follow(feet.y - 40, centre.y, ZONE.h + 12, open / scale) + bar / 2 / scale;
  // On a phone lying down the camera stands higher, so that nobody loses their head.
  return { x: follow(feet.x, centre.x, ZONE.w + 20, width / scale), y: isLowAt(height) ? onBoard('start', [0, 84]).y + height / 2 / scale : y, scale };
}
/** The five in the clearing: a loose row, and the one you choose comes forward. */
export function pickSpots(width, height) {
  const { x, scale } = restToPick(width, height);
  const origin = onBoard('start', [0, 0]);
  const [x0, x1] = [Math.max(0, x - width / 2 / scale - origin.x), Math.min(ZONE.w, x + width / 2 / scale - origin.x)];
  // All five side by side need this much.
  const isNarrow = x1 - x0 < 570;
  const middle = origin.x + (x0 + x1) / 2;
  const ids = ['marinska', 'crocagator', 'gil', 'tornado_werewolf', 'shiva'];
  const rows = isNarrow ? [[-96, 236], [96, 236], [0, 218], [-56, 322], [56, 322]] : [[-232, 292], [-122, 252], [0, 232], [122, 252], [226, 292]];
  const front = { x: middle, y: origin.y + (isNarrow ? 452 : 392) };
  return Object.fromEntries(ids.map((id, i) => [id, { x: middle + rows[i][0], y: origin.y + rows[i][1], h: isNarrow ? 92 : 112, front }]));
}
/** From the board to the screen, in pixels, as the camera sees it. */
export const onScreen = ({ x, y }, width, height, camera) => ({ x: (x - camera.x) * camera.scale + width / 2, y: (y - camera.y) * camera.scale + height / 2, scale: camera.scale });

/**
 * Where the two stand in a fight, in pixels of the screen: feet and height. On a phone held upright the enemy stands further
 * back, above you, so that both can be large, and the picture behind them ends at `ground`. `medals` is the middle between the two rolls, and `medal` how wide one is.
 */
export function ringIn(width, height) {
  if (isNarrowAt(width, height) && height > 480) {
    // Everything above the leather and what you have, which are as high on every phone.
    const open = height - 262;
    return { hero: { x: width * 0.29, y: open * 0.80, tall: open * 0.44 }, enemy: { x: width * 0.69, y: open * 0.66, tall: open * 0.40 }, ground: open * 1.03, medals: { x: width / 2, y: open - Math.min(132, width * 0.33) * 0.44 }, medal: Math.min(132, width * 0.33) };
  }
  if (height <= 480) return { hero: { x: width * 0.25, y: height * 0.84, tall: height * 0.66 }, enemy: { x: width * 0.75, y: height * 0.84, tall: height * 0.66 }, medals: { x: width / 2, y: height * 0.56 }, medal: Math.min(112, width * 0.14) };
  return { hero: { x: width * 0.255, y: height * 0.825, tall: height * 0.62 }, enemy: { x: width * 0.745, y: height * 0.825, tall: height * 0.62 }, medals: { x: width / 2, y: height * 0.645 }, medal: Math.min(214, width * 0.155) };
}

export { PIECE };

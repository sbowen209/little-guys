/**
 * @file ui/layout.js
 * @description Where things stand in the arena. It is worked out for the screen it is on, so a
 * fight fills a phone as well as a desktop:
 *
 *   wide   the squads side by side, yours on the left
 *   tall   the squads one above the other, theirs at the top. It is the wide arena turned a
 *          quarter to the left, so rows run up the screen and the two frontlines still meet
 *
 * Either way the grids lie on the sand in perspective: cells further up are further away, so
 * they are smaller. Everything is measured in arena units; `scale` turns them into pixels.
 * The formation board turns the same way, in squad.css.
 */

import { depthOf, rowOf } from '../rules/grid.js';

/** Cells in reading order on a wide screen. The enemy grid is mirrored. */
export const SCREEN_ORDER = {
  0: [1, 4, 7, 2, 5, 8, 3, 6, 9],
  1: [7, 4, 1, 8, 5, 2, 9, 6, 3],
};

export const sideOf = (uid) => (uid[0] === 'a' ? 0 : 1);
/** The place in the air above a unit where what Marinska draws out of her enemies gathers, and where she comes from. Never so high that the bars at the top cover it. */
export const skyOver = ({ x, y, scale }) => ({ x, y: Math.max(y - 268 * scale, 118), scale });
export const cellName = ({ side, cell }) => `${side === 0 ? 'a' : 'b'}${cell}`;

const clamp = (low, value, high) => Math.max(low, Math.min(high, value));
const between = (from, to, share) => from + (to - from) * share;

/** Half the gap between two cells. */
const GAP = 3;
/** A unit's centre is this far above its feet. */
const WAIST = 50;
/** Its name and bars: they start `over` its feet, so little hangs below them. The size of a name is in fight.css too. */
export const PLATE = { width: 160, height: 29, over: 12, name: 16 };
/** How far below a unit's feet its readout ends. */
const hangs = (readouts) => PLATE.height * readouts - PLATE.over;
/** Where the readout of a unit ends whose middle is at `y`. */
export const readoutEnds = (arena, y) => y + WAIST + hangs(arena.readouts);
/** Clear air between a readout and the head of whoever stands below it. */
const AIR = 3;
/** From there to the top of that readout, for a head that may come in front of it (`over` of a place). A unit is made larger or smaller from its centre, so its feet are not quite on the ground. */
const overIt = (readouts, scale) => AIR + PLATE.height * readouts - WAIST * (1 - scale);
/** Names should be at least this many pixels high, so on a small screen the readouts are drawn larger. */
const READABLE = 11.5;
const readoutScale = (scale, most) => clamp(1, READABLE / (PLATE.name * scale), most);

/* ── WIDE ────────────────────────────────────────────────────────── */

/** Top and bottom of each row on the ground, and the line its units stand on, from the top of the first row. */
const ROWS = { edges: [0, 138, 328, 518], feet: [80, 272, 466] };
/** How far from the middle each column starts and ends, before perspective: backline, midline, frontline. */
const COLUMNS = [[506, 711], [301, 506], [96, 301]];
/** What has to fit on the screen: both grids, with room for the heads of the top row. */
const WIDE = { width: 1530, height: 590, heads: 68 };
/** The arena as it was drawn, 1600x900. A roomy screen shows this much of it, crowd and all. */
const FULL = { width: 1600, height: 900 };

const wideArena = ({ width, height, top, bottom }) => {
  const tight = Math.min(width / WIDE.width, (height - top - bottom) / WIDE.height);
  const scale = Math.min(tight, Math.max(0.8, Math.min(width / FULL.width, height / FULL.height)));
  const [w, h, roof, floor] = [width, height, top, height - bottom].map((n) => n / scale);
  // Room to spare goes to the crowd first, then to longer rows and wider columns.
  const long = clamp(1, (floor - roof - 130) / WIDE.height, 1.25);
  const broad = clamp(1, (w - 20) / (FULL.width - 20), 1.22);
  const spare = floor - roof - WIDE.heads - ROWS.edges[3] * long;
  const readouts = readoutScale(scale, 1.56);
  /** Large readouts hang out below the last row. */
  const hang = Math.max(0, ROWS.feet[2] - ROWS.edges[3] + hangs(readouts));
  const first = floor - 4 - hang - clamp(0, (spare - 220) / 2, 90) - ROWS.edges[3] * long;
  const middle = w / 2;
  /** `y` is counted from the top of the first row, before stretching. */
  const depthScale = (y) => between(0.87, 1.04, (y - ROWS.feet[0]) / (ROWS.feet[2] - ROWS.feet[0]));
  const across = (side, distance, y) => middle + (side === 0 ? -1 : 1) * distance * broad * depthScale(y);
  return {
    tall: false, scale, width: w, height: h, readouts,
    sand: first - 32, ring: { y: first + 273 * long, height: 282 * long },
    ahead: (side) => ({ x: side === 0 ? 1 : -1, y: 0 }),
    /** Centre of a unit in this cell, how large it is drawn there, how tall it may be, and how wide its readout. */
    centre: (side, cell) => {
      const row = rowOf(cell);
      const feet = ROWS.feet[row];
      const above = row ? (feet - ROWS.feet[row - 1]) * long - hangs(readouts) : first + feet * long - roof;
      const [from, to] = COLUMNS[depthOf(cell)];
      const size = depthScale(feet);
      return { x: across(side, (from + to) / 2, feet), y: first + feet * long - WAIST, scale: size, tallest: above - AIR, over: row ? overIt(readouts, size) : 0, plate: Math.min(PLATE.width, ((to - from) * broad * size - 8) / readouts) };
    },
    /** The four corners of a cell on the ground. */
    corners: (side, cell) => {
      const [from, to] = COLUMNS[depthOf(cell)];
      const [high, low] = [ROWS.edges[rowOf(cell)] + GAP, ROWS.edges[rowOf(cell) + 1] - GAP];
      return [[from + GAP, high], [to - GAP, high], [to - GAP, low], [from + GAP, low]].map(([distance, y]) => [across(side, distance, y), first + y * long]);
    },
  };
};

/* ── TALL ────────────────────────────────────────────────────────── */

/** `rows` is the space the six ranks need at least, `between` the sand between the two frontlines. */
const TALL = { width: 800, height: 1010, heads: 45, between: 36, rank: [150, 215], column: 290 };
/** How much smaller the furthest rank is, and how much larger the nearest. */
const RANK_SCALE = [0.9, 0.928, 0.956, 0.984, 1.012, 1.04];
const RANK_TOTAL = RANK_SCALE.reduce((a, b) => a + b, 0);

const tallArena = ({ width, height, top, bottom }) => {
  const scale = Math.min(1, width / TALL.width, (height - top - bottom) / TALL.height);
  const [w, h, roof, floor] = [width, height, top, height - bottom].map((n) => n / scale);
  const room = floor - roof - TALL.heads - TALL.between;
  // Leaves some of the wall and the crowd in sight before the ranks take the rest.
  const rank = clamp(TALL.rank[0], (room - 60) / 6, TALL.rank[1]);
  const first = floor - 6 - rank * 6 - TALL.between - Math.max(0, room - rank * 6 - 230) / 2;
  const column = Math.min(TALL.column, (w - 24) / 3 / RANK_SCALE[5]);
  const middle = w / 2;
  const readouts = readoutScale(scale, 1.85);

  let y = first;
  const ranks = RANK_SCALE.map((size, i) => {
    if (i === 3) y += TALL.between;
    const from = y;
    y += (rank * 6 * size) / RANK_TOTAL;
    return { from, to: y, size };
  });
  const feetOf = ({ from, to }) => Math.min(from + (to - from) * 0.84, to - hangs(readouts) - 2);
  /** Ranks count from the top of the screen: their backline first, yours last. */
  const rankAt = (side, cell) => (side === 0 ? 5 - depthOf(cell) : depthOf(cell));
  const rankOf = (side, cell) => ranks[rankAt(side, cell)];
  const sizeAt = (at) => between(RANK_SCALE[0], RANK_SCALE[5], (at - ranks[0].from) / (ranks[5].from - ranks[0].from));
  const across = (row, at) => middle + row * column * sizeAt(at);
  return {
    tall: true, scale, width: w, height: h, readouts,
    sand: first - 14, ring: { y: (ranks[2].to + ranks[3].from) / 2, height: (y - first) / 2 + 26 },
    ahead: (side) => ({ x: 0, y: side === 0 ? -1 : 1 }),
    centre: (side, cell) => {
      const at = rankAt(side, cell);
      const { size } = ranks[at];
      const feet = feetOf(ranks[at]);
      const above = feet - (at ? feetOf(ranks[at - 1]) + hangs(readouts) : roof);
      const scaled = size * clamp(0.86, rank / 178, 1.15);
      return { x: across(rowOf(cell) - 1, feet), y: feet - WAIST, scale: scaled, tallest: above - AIR, over: at ? overIt(readouts, scaled) : 0, plate: Math.min(PLATE.width, (column * size - 12) / readouts) };
    },
    corners: (side, cell) => {
      const { from, to } = rankOf(side, cell);
      const row = rowOf(cell) - 1;
      const [high, low] = [from + GAP, to - GAP];
      return [[row - 0.5, high, GAP], [row + 0.5, high, -GAP], [row + 0.5, low, -GAP], [row - 0.5, low, GAP]].map(([edge, at, inset]) => [across(edge, at) + inset, at]);
    },
  };
};

/** Two cells as one place, for whoever stands in both: their feet in the lower one, as tall as both allow, and with bars that are wider than usual. */
const WIDER = 1.55;
const both = (a, b) => {
  const [low, high] = a.y >= b.y ? [a, b] : [b, a];
  // One above the other on the screen, or side by side.
  if (Math.abs(a.y - b.y) > Math.abs(a.x - b.x)) return { ...low, x: between(low.x, high.x, 0.35), tallest: low.y - high.y + high.tallest, plate: Math.min(PLATE.width * WIDER, low.plate * 1.2) };
  return { ...low, x: (a.x + b.x) / 2, tallest: Math.min(a.tallest, b.tallest), plate: Math.min(PLATE.width * WIDER, a.plate + b.plate) };
};
/** The cells of a line, from the one nearest to `from`. */
export const lineOf = (arena, side, cells, from) => cells.map((cell) => arena.centre(side, cell)).sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y));

/**
 * The arena for a screen of this size, in pixels. `top` and `bottom` are how much of it the
 * bars over the fight take up.
 */
export const arenaFor = (screen) => {
  const arena = (screen.height >= screen.width ? tallArena : wideArena)(screen);
  // Where a unit stands now. Its uid keeps the cell it started in, and it can be moved.
  const unit = ({ side, cell, also, out }) => {
    // Among the enemies for a moment, or pulled over to them.
    if (out) return arena.centre(1 - side, out);
    return also && also !== cell ? both(arena.centre(side, cell), arena.centre(side, also)) : arena.centre(side, cell);
  };
  return { ...arena, unit };
};

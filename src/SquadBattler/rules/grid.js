/**
 * @file rules/grid.js
 * @description The 3x3 battlefield: where cells are, who covers whom, who can be
 * hit, and which cells a shape touches. Pure geometry, with no pets and no UI.
 *
 *    a1  a4  a7        b7  b4  b1
 *    a2  a5  a8        b8  b5  b2
 *    a3  a6  a9        b9  b6  b3
 *
 * Words, used the same way everywhere:
 *   row      horizontal: 1-4-7, 2-5-8, 3-6-9.
 *   column   vertical: backline 1-2-3, midline 4-5-6, frontline 7-8-9.
 *   in front closer to the enemy in the same row.
 *   behind   further from the enemy in the same row.
 */

export const CELLS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export const COLUMNS = ['back', 'mid', 'front'];
export const COLUMN_LABEL = { back: 'Backline', mid: 'Midline', front: 'Frontline' };

/** 0 = backline, 1 = midline, 2 = frontline. */
export const depthOf = (cell) => Math.floor((cell - 1) / 3);
export const columnOf = (cell) => COLUMNS[depthOf(cell)];
/** 0 = top row, 1 = middle row, 2 = bottom row. */
export const rowOf = (cell) => (cell - 1) % 3;

/** The cell at a row and depth, or null when that is off the grid. */
export const cellAt = (row, depth) =>
  row < 0 || row > 2 || depth < 0 || depth > 2 ? null : depth * 3 + row + 1;

const offset = (cell, dRow, dDepth) => cellAt(rowOf(cell) + dRow, depthOf(cell) + dDepth);
const present = (list) => list.filter((cell) => cell !== null);

export const cellsInFront = (cell) => CELLS.filter((c) => rowOf(c) === rowOf(cell) && depthOf(c) > depthOf(cell));
export const cellsBehind = (cell) => CELLS.filter((c) => rowOf(c) === rowOf(cell) && depthOf(c) < depthOf(cell));

/** Up, down, left and right. Never diagonal. */
export const adjacentCells = (cell) =>
  present([offset(cell, -1, 0), offset(cell, 1, 0), offset(cell, 0, 1), offset(cell, 0, -1)]);

export const areAdjacent = (a, b) => adjacentCells(a).includes(b);

/**
 * The cells somebody takes who stands in `cell`: that one, and for whoever `spans` another one ({ row, depth } from there) that one too. It is null
 * where that would be off the grid.
 */
export const footprint = (spans, cell) => (spans ? [cell, offset(cell, spans.row, spans.depth)] : [cell]);

/** Above and below: side by side as seen from the enemy. */
export const columnAdjacent = (cell) => present([offset(cell, -1, 0), offset(cell, 1, 0)]);
/** The cell right behind, or null at the back. */
export const cellBehind = (cell) => offset(cell, 0, -1);

/* ── WHO CAN BE HIT ──────────────────────────────────────────────── */

/**
 * Can an attack of this type pick the unit in `cell`? `occupied` holds the cells
 * of every standing unit on that team; knocked-out units no longer cover anyone.
 */
export const canReach = (attackType, cell, occupied) => {
  if (!occupied.has(cell)) return false;
  if (attackType === 'melee') return !cellsInFront(cell).some((c) => occupied.has(c));
  if (attackType === 'ranged') return !cellsBehind(cell).some((c) => occupied.has(c));
  return true; // hybrid
};

export const reachableCells = (attackType, occupied) =>
  CELLS.filter((cell) => canReach(attackType, cell, occupied));

/* ── SHAPES ──────────────────────────────────────────────────────── */

/**
 * Each shape returns the cells it covers, the target's own cell first. Empty
 * cells are included, so the screen can light up the whole area.
 */
export const SHAPES = {
  single: {
    label: 'Single',
    text: 'the target only',
    cells: (cell) => [cell],
  },
  splash: {
    label: 'Splash',
    text: 'the target and every adjacent cell',
    cells: (cell) => [cell, ...adjacentCells(cell)],
  },
  row: {
    label: 'Row',
    text: 'everyone in the target\'s row, front to back',
    cells: (cell) => [cell, ...CELLS.filter((c) => c !== cell && rowOf(c) === rowOf(cell))],
  },
  column: {
    label: 'Column',
    text: 'everyone in the target\'s column: frontline, midline or backline',
    cells: (cell) => [cell, ...CELLS.filter((c) => c !== cell && depthOf(c) === depthOf(cell))],
  },
  square: {
    label: 'Square',
    text: 'a block of four cells with the target in it, where it covers the most units',
    cells: (cell, { occupied, rng }) => {
      const blocks = [-1, 1].flatMap((dRow) => [-1, 1].map((dDepth) => [cell, offset(cell, dRow, 0), offset(cell, 0, dDepth), offset(cell, dRow, dDepth)])).filter((block) => !block.includes(null));
      const count = (block) => block.filter((c) => occupied.has(c)).length;
      const most = Math.max(...blocks.map(count));
      const best = blocks.filter((block) => count(block) === most);
      return rng ? rng.pick(best) : best[0];
    },
  },
  pierce: {
    label: 'Pierce',
    text: 'the target and the cell right behind it',
    cells: (cell) => [cell, ...present([offset(cell, 0, -1)])],
  },
  /** No move has the next three any more. They are here for fights recorded when one did. */
  cross: {
    retired: true,
    label: 'X-cut',
    text: 'the target and the four diagonal cells',
    cells: (cell) => [
      cell,
      ...present([offset(cell, -1, -1), offset(cell, -1, 1), offset(cell, 1, -1), offset(cell, 1, 1)]),
    ],
  },
  twin: {
    label: 'Twin',
    text: 'the target and one unit beside it in the same column, if nobody stands in front of that one',
    cells: (cell, { occupied, rng }) => {
      const beside = columnAdjacent(cell).filter((c) => canReach('melee', c, occupied));
      return beside.length ? [cell, rng ? rng.pick(beside) : beside[0]] : [cell];
    },
  },
  /** Fixed on the board: it does not move with its target. */
  saber: {
    label: 'X',
    text: 'the four corners and the middle of the enemy grid',
    fixed: true,
    cells: () => [5, 1, 9, 3, 7],
  },
  /** Where it goes is worked out in simulate.js, one jump at a time. */
  leap: {
    label: 'Leap',
    text: 'the target, then it can jump on to other enemies, wherever they stand',
    cells: (cell) => [cell],
  },
  fork: {
    retired: true,
    label: 'Fork',
    text: 'the target and one unit next to it',
    cells: (cell, { occupied, rng }) => {
      const next = adjacentCells(cell).filter((c) => occupied.has(c));
      return next.length ? [cell, rng ? rng.pick(next) : next[0]] : [cell];
    },
  },
  chain: {
    retired: true,
    label: 'Chain',
    text: 'the target, then jumps to up to 2 more units standing next to each other',
    cells: (cell, { occupied, rng }) => {
      const path = [cell];
      while (path.length < 3) {
        const next = adjacentCells(path[path.length - 1]).filter((c) => occupied.has(c) && !path.includes(c));
        if (!next.length) break;
        path.push(rng ? rng.pick(next) : next[0]);
      }
      return path;
    },
  },
  all: {
    label: 'Everyone',
    text: 'every cell',
    cells: (cell) => [cell, ...CELLS.filter((c) => c !== cell)],
  },
};

export const shapeCells = (shape, cell, { occupied = new Set(), rng = null } = {}) =>
  SHAPES[shape].cells(cell, { occupied, rng });

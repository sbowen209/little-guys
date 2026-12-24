/**
 * @file ui/layout.js
 * @description Where things stand on the 1600x900 fight stage. The two grids lie on the
 * sand in perspective: rows further up are further away, so they are smaller and closer
 * together, and everything leans towards the middle of the arena.
 */

import { depthOf, rowOf } from '../rules/grid.js';

export const STAGE = { width: 1600, height: 900 };
/** Cells in reading order on screen. The enemy grid is mirrored. */
export const SCREEN_ORDER = {
  0: [1, 4, 7, 2, 5, 8, 3, 6, 9],
  1: [7, 4, 1, 8, 5, 2, 9, 6, 3],
};
const MIDDLE = STAGE.width / 2;

/** Top and bottom of each row on the ground, and the line its units stand on. */
const ROW_EDGES = [272, 410, 600, 790];
const FEET = [352, 544, 738];
/** How far from the middle each column starts and ends, before perspective: backline, midline, frontline. */
const COLUMN_EDGES = [[506, 711], [301, 506], [96, 301]];
/** Half the gap between two cells. */
const GAP = 3;
/** A unit's centre is this far above its feet. */
const WAIST = 50;

const scaleAt = (y) => 0.87 + ((y - FEET[0]) / (FEET[2] - FEET[0])) * 0.17;
const onGround = (side, distance, y) => MIDDLE + (side === 0 ? -1 : 1) * distance * scaleAt(y);

/** Centre of a unit in this cell, and how large it is drawn there. Side 1 is the mirror image of side 0. */
export const cellCentre = (side, cell) => {
  const feet = FEET[rowOf(cell)];
  const [from, to] = COLUMN_EDGES[depthOf(cell)];
  return { x: onGround(side, (from + to) / 2, feet), y: feet - WAIST, scale: scaleAt(feet) };
};

/** The four corners of a cell on the ground, as SVG points. */
export const cellCorners = (side, cell) => {
  const [from, to] = COLUMN_EDGES[depthOf(cell)];
  const [top, bottom] = [ROW_EDGES[rowOf(cell)] + GAP, ROW_EDGES[rowOf(cell) + 1] - GAP];
  return [[from + GAP, top], [to - GAP, top], [to - GAP, bottom], [from + GAP, bottom]]
    .map(([distance, y]) => `${onGround(side, distance, y).toFixed(1)},${y}`).join(' ');
};

export const sideOf = (uid) => (uid[0] === 'a' ? 0 : 1);
/** Where a unit stands now. Its uid keeps the cell it started in, which Surprise! can change. */
export const unitCentre = (unit) => cellCentre(unit.side, unit.cell);
export const cellName = ({ side, cell }) => `${side === 0 ? 'a' : 'b'}${cell}`;

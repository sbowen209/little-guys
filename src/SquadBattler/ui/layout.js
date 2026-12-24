/**
 * @file ui/layout.js
 * @description Where things stand on the 1600x900 fight stage. Rows further up the
 * screen lean towards the middle, which is all the perspective the field has.
 */

import { depthOf, rowOf } from '../rules/grid.js';

export const STAGE = { width: 1600, height: 900 };
export const CELL = { width: 196, height: 200 };
const LEFT = 74;
const TOP = 104;
const LEAN = 20;

/** Centre of a cell. Side 1 is the mirror image of side 0. */
export const cellCentre = (side, cell) => {
  const x = LEFT + (depthOf(cell) + 0.5) * CELL.width + (1 - rowOf(cell)) * LEAN;
  return { x: side === 0 ? x : STAGE.width - x, y: TOP + (rowOf(cell) + 0.5) * CELL.height };
};

export const sideOf = (uid) => (uid[0] === 'a' ? 0 : 1);
/** Where a unit stands now. Its uid keeps the cell it started in, which Surprise! can change. */
export const unitCentre = (unit) => cellCentre(unit.side, unit.cell);
export const cellName = ({ side, cell }) => `${side === 0 ? 'a' : 'b'}${cell}`;

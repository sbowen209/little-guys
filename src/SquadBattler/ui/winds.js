/**
 * @file ui/winds.js
 * @description Where Garou's tornadoes go, and when. Their drawing is in Twister.jsx.
 */

import { rowOf } from '../rules/grid.js';

/** How large the tornado of the special is, next to one of a sweep. */
export const GREAT = 1.7;
/** How much later a sweep is at every next cell of its path, in seconds at 1x. Keep in step with heroes.css. */
export const SWEEP_STEP = 0.2;

/** The cells of a sweep in the order the tornado goes over them: a row from its front, and a column from above. */
export const sweepOf = (cells) => (rowOf(cells[0]) === rowOf(cells[1]) ? [...cells].reverse() : cells);

/** Where it comes from and goes to on its way over these places: it is there a little before the first, and gone a little after the last. */
export const wayOf = (path) => {
  const past = (end, before) => ({ ...end, x: end.x + (end.x - before.x) * 0.55, y: end.y + (end.y - before.y) * 0.55 });
  return { at: past(path[0], path[1]), to: past(path.at(-1), path.at(-2)) };
};

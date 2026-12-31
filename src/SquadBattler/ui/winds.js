/**
 * @file ui/winds.js
 * @description Where Garou's tornadoes and Renekton's wave go, and when. Their drawing is in Twister.jsx and Sea.jsx.
 */

import { depthOf, rowOf } from '../rules/grid.js';

/** How large the tornado of the special is, next to one of a sweep. */
export const GREAT = 1.7;
/** How much later a sweep is at every next cell of its path, in seconds at 1x. Keep in step with heroes.css. */
export const SWEEP_STEP = 0.2;

/** The cells of a sweep in the order the tornado goes over them: a row from its front, and a column from above. */
export const sweepOf = (cells) => (rowOf(cells[0]) === rowOf(cells[1]) ? [...cells].reverse() : cells);

/** How much later Renekton's wave is at every next line of cells, in seconds at 1x. Keep in step with guys.css. */
export const WAVE_STEP = 0.24;
/** How many cells before the first line it comes up. */
export const BEFORE = 0.95;
/** How many lines the wave has to cross before it is at this cell: 0, 1 or 2. */
export const waveAt = ({ row, depth }, cell) => { const [r, d] = [rowOf(cell), depthOf(cell)]; return row ? (row > 0 ? r : 2 - r) : depth > 0 ? d : 2 - d; };

/** The wave is this much ahead of what it lifts, in seconds at 1x. */
const LIFTS = 0.05;
/**
 * The mines as they are drawn, for every beat of a fight in which that is not simply where the rules have them. Those move them once the wave is over (`Carried by the tide`), but what you see is
 * a wave that takes each of them along from the moment it is there, at its own pace (the friend, 31 December 2026). So from its beat on they are where it leaves them.
 */
export function ridesOf(beats) {
  const rides = new Map();
  beats.forEach((beat, i) => {
    if (beat.type !== 'impact' || !beat.flow || !beat.mines) return;
    let end = i + 1;
    while (end < beats.length && beats[end].type !== 'windup' && beats[end].name !== 'Carried by the tide') end += 1;
    if (beats[end]?.name !== 'Carried by the tide') return;
    const carried = (beats[end].mines ?? []).map((mine) => {
      const from = beat.mines.find(({ id }) => id === mine.id)?.cell ?? mine.cell;
      const far = Math.abs(rowOf(from) - rowOf(mine.cell)) + Math.abs(depthOf(from) - depthOf(mine.cell));
      return { ...mine, ride: { late: Number(((BEFORE + waveAt(beat.flow, from)) * WAVE_STEP - LIFTS).toFixed(3)), long: Number((Math.max(1, far) * WAVE_STEP).toFixed(3)) } };
    });
    for (let k = i; k <= end; k += 1) rides.set(k, carried);
  });
  return rides;
}

/** Where it comes from and goes to on its way over these places: it is there a little before the first, and gone a little after the last. */
export const wayOf = (path) => {
  const past = (end, before) => ({ ...end, x: end.x + (end.x - before.x) * 0.55, y: end.y + (end.y - before.y) * 0.55 });
  return { at: past(path[0], path[1]), to: past(path.at(-1), path.at(-2)) };
};

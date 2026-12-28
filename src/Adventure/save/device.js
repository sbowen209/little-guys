/** What stays on this device: the run in progress, and how fast fights go. A shared save comes in step 8 of docs/swamp/PLAN.md. */

import { HEROES } from '../data/heroes.js';
import { TEMPLE } from '../rules/run.js';

const RUN = 'adventure_run_v1';
const PACE = 'adventure_pace_v1';

const sound = (run) => Boolean(run) && Object.hasOwn(HEROES, run.hero) && Number.isInteger(run.level) && run.level >= 0 && run.level <= TEMPLE
  && [run.power, run.hearts].every(Number.isFinite) && [run.done, run.seen].every(Array.isArray) && Boolean(run.haul) && Boolean(run.cleared);

/** Without storage, as in some private windows, the game still works. It only forgets. */
const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const write = (key, value) => {
  try {
    if (value) localStorage.setItem(key, JSON.stringify(value));
    else localStorage.removeItem(key);
  } catch { /* see above */ }
};

export function loadRun() {
  const run = read(RUN);
  return sound(run) ? run : null;
}
export const storeRun = (run) => write(RUN, run);

export const SPEEDS = [1, 2, 4];
export function loadPace() {
  const pace = read(PACE);
  return { speed: SPEEDS.includes(pace?.speed) ? pace.speed : 1, byHand: Boolean(pace?.byHand) };
}
export const storePace = (pace) => write(PACE, pace);

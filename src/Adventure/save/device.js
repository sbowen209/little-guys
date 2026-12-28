/** The run in progress, on this device only. A shared save comes in step 8 of docs/swamp/PLAN.md. */

import { HEROES } from '../data/heroes.js';
import { TEMPLE } from '../rules/run.js';

const KEY = 'adventure_run_v1';

const sound = (run) => Boolean(run) && Object.hasOwn(HEROES, run.hero) && Number.isInteger(run.level) && run.level >= 0 && run.level <= TEMPLE
  && [run.power, run.hearts].every(Number.isFinite) && [run.done, run.seen].every(Array.isArray) && Boolean(run.haul) && Boolean(run.cleared);

export function loadRun() {
  try {
    const run = JSON.parse(localStorage.getItem(KEY));
    return sound(run) ? run : null;
  } catch { return null; }
}

/** Without storage, as in some private windows, the game still works. It only forgets. */
export function storeRun(run) {
  try {
    if (run) localStorage.setItem(KEY, JSON.stringify(run));
    else localStorage.removeItem(KEY);
  } catch { /* see above */ }
}

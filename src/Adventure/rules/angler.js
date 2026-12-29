/**
 * @file rules/angler.js
 * @description The fishing log, and how the rod grows, after the owner's notes of 29 December 2026 (docs/swamp-redux/DECISIONS.md). A fish that is caught without a
 * single Break is perfect. Every NEW fish makes one of the five rods stronger for good, by 1d4: chance says which. The first perfect one of a kind does the
 * same, and there you choose. Only a perfect one is male or female, because only those go to the farm. Used by the Swamp and by its Redux.
 *
 *   log = { rods: [13, 45, ...], caught: { fish: how many }, perfect: { fish: how many } }
 */
import { ROD } from '../data/fish.js';

export const UPGRADE = 4;
/**
 * Where it stands now, in the friend's own words: caught Goop Guppy, Toxic Trout and Poison Puffer, and only the Guppy perfect. The numbers of the rod are the
 * sheet's, and have those catches in them already.
 */
export const newLog = () => ({ rods: [...ROD], caught: { goop_guppy: 1, toxic_trout: 1, poison_puffer: 1 }, perfect: { goop_guppy: 1 } });

/** Whether this catch was perfect: `on` is how it stood before the last cast, and that one broke nothing either. */
export const isPerfect = ({ breaks }) => breaks === 0;

/** Writes a catch down. Returns { log, isNew, isFirstPerfect }. */
export function writeDown(log, fish, perfect) {
  const more = (tally) => ({ ...tally, [fish]: (tally[fish] ?? 0) + 1 });
  return { log: { ...log, caught: more(log.caught), perfect: perfect ? more(log.perfect) : log.perfect }, isNew: !log.caught[fish], isFirstPerfect: perfect && !log.perfect[fish] };
}
export const strengthen = (log, rod, by) => ({ ...log, rods: log.rods.map((sides, i) => (i === rod ? sides + by : sides)) });

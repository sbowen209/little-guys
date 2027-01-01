/**
 * @file rules/tally.js
 * @description What everybody did in a run, and in all runs together (the owner, 31 December 2026). It only reads a fight that is over, so nothing in the game goes by it. Pure.
 *
 *   tally = { units: { id: { damage, healing, shielding, taken, kos, falls, fights } }, foes: { id: n }, bosses: { id: n }, champions: { type: n } }
 *     units      yours, hero and whoever joined on the way too. What a Grub or a Decoy does counts for whoever called it up, as on the Squad Battler's recap
 *     damage     to enemies, with what their shields took       taken   health lost, whatever took it       shielding   what its shields kept away, from anybody
 *     falls      the fights it did not get out of, those with plants too       fights   the ones it went into, without those
 *     foes       everybody you knocked out       bosses, champions   those you have beaten, which takes a fight that was won
 *   A run has one as `run.tally`, and its row in the book keeps it. All runs together are added up from the rows, so there is only one place where anything is written down.
 */
import { EXPLORES } from '../data/finds.js';
import { BOSSES, LEGENDS, championsOf } from '../data/teams.js';

/** Those that simulate() counts for every unit, by the names it has for them. */
const COUNTED = ['damage', 'healing', 'shielding', 'taken', 'kos'];
/** Everything there can be a boss of: the four at the end of the path, and the three Vex hunts. */
export const BOSS_IDS = [...BOSSES, ...Object.keys(LEGENDS)];

export const newTally = () => ({ units: {}, foes: {}, bosses: {}, champions: {} });
const plus = (into, more) => { const sum = { ...into }; for (const [key, n] of Object.entries(more ?? {})) sum[key] = (sum[key] ?? 0) + n; return sum; };
export const addUp = (a, b) => ({
  units: Object.entries(b?.units ?? {}).reduce((all, [id, did]) => ({ ...all, [id]: plus(all[id], did) }), a.units),
  foes: plus(a.foes, b?.foes), bosses: plus(a.bosses, b?.bosses), champions: plus(a.champions, b?.champions),
});

/** What one fight adds. `here` is what waited in that zone. Plants that spit at you are no fight: that has no rounds. */
export function tallyOf(fight, here) {
  const tally = newTally();
  const isFight = fight.rounds > 0;
  /** Whoever is an egg when it is over hatches after all. */
  const isEgg = (id) => fight.after.some((one) => one.side === 0 && one.id === id && one.egg);
  for (const row of fight.stats) {
    if (row.side === 0) {
      const did = Object.fromEntries(COUNTED.map((key) => [key, Math.round(row[key])]));
      tally.units[row.id] = plus(tally.units[row.id], { ...did, falls: Number(!row.alive && !isEgg(row.id)), fights: Number(isFight) });
    } else if (!row.alive) tally.foes[row.id] = (tally.foes[row.id] ?? 0) + 1;
  }
  // Whoever can be tamed runs off, and is not beaten for good.
  if (isFight && fight.winner === 0 && !EXPLORES[here.id]?.tames) {
    for (const { id } of here.foes) if (BOSS_IDS.includes(id)) tally.bosses[id] = (tally.bosses[id] ?? 0) + 1;
    for (const type of championsOf(here)) tally.champions[type] = (tally.champions[type] ?? 0) + 1;
  }
  return tally;
}
export const counted = (run, fight) => addUp(run.tally ?? newTally(), tallyOf(fight, run.here));

/** All runs there have been, those of this cycle too. `older` is how many are from before anything was counted: of those only the fights they won are known. */
export function careerOf({ rows, past }) {
  const runs = [...past.flatMap((one) => one.rows), ...rows];
  return {
    ...runs.reduce((all, { tally }) => addUp(all, tally), newTally()),
    runs: runs.length, older: runs.filter(({ tally }) => !tally).length, wins: runs.reduce((n, { wins }) => n + wins, 0), clears: clearsOf({ rows, past }),
  };
}
/** How many runs have come all the way to the Temple. */
export const clearsOf = ({ rows, past }) => [...past.flatMap((one) => one.rows), ...rows].filter(({ isClear }) => isClear).length;
export const sumOf = (counts) => Object.values(counts).reduce((n, one) => n + one, 0);
/** Everybody with what they did, whoever did the most damage first. */
export const ranked = ({ units }) => Object.entries(units).map(([id, did]) => ({ id, ...did })).sort((a, b) => b.damage - a.damage || b.kos - a.kos || b.healing - a.healing);
/** Who did the most of this, or null when nobody did any. */
export const bestAt = (tally, key) => { const [best] = ranked(tally).sort((a, b) => b[key] - a[key]); return best?.[key] ? best : null; };

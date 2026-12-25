/**
 * @file rules/circuit.js
 * @description A wager circuit: one to three heats, each with a rival, one of your mounts and a bet.
 *
 *   circuit = {
 *     id, practice,
 *     heats: [{ seed, stake, returns, player: racer, rival: racer }],
 *     results: [{ won, profit, at: [yours, theirs] }]     one for each heat that has been run
 *   }
 *   racer = { look, name, level, racingStats, passives }  what ui and rules/race.js need
 *
 * A heat's seed is chosen before the circuit starts. Leave a heat halfway, and it is the same race
 * when you come back.
 */

import { diceFrom, newSeed, seeded } from './dice.js';
import { runRace } from './race.js';

export const LONGEST = 3;
/** The bookmaker keeps a tenth. */
const HOUSE = 0.9;

const strength = ({ level, won, lost }) => 2 + level * 1.5 + (won + lost > 0 ? won / (won + lost) : 0);

/**
 * What the bookmaker thinks, from levels and records alone: `chance` that `own` wins, and what
 * each dollar pays back. It does not look at Speed, Jump, Turning or abilities.
 */
export const oddsFor = (own, rival) => {
  const [a, b] = [strength(own), strength(rival)];
  const chance = a / (a + b);
  return { chance, pays: (1 / chance) * HOUSE };
};
/** What a winning bet gives back, stake included, in whole dollars. */
export const returnsOf = (stake, { pays }) => Math.round(stake * pays);

const racerOf = ({ look, name, level, speed, jump, turning, passives }) => ({ look, name, level, racingStats: { speed, jump, turning }, passives });

/** `picks` are { mount, rival, stake }, in the order they race. */
export const newCircuit = (picks, practice, { now = Date.now(), seed = newSeed } = {}) => ({
  // The start is the time, which race history reads back.
  id: `${now}${seed().toString(36).padStart(5, '0').slice(-5)}`,
  practice,
  heats: picks.map(({ mount, rival, stake }) => ({
    seed: seed(), stake, returns: returnsOf(stake, oddsFor(mount, rival)),
    mount: mount.id, player: racerOf(mount), rival: racerOf(rival),
  })),
  results: [],
});

/** The heat to run next, or -1 when all have been. */
export const nextHeat = ({ heats, results }) => (results.length < heats.length ? results.length : -1);

export const runHeat = ({ seed, player, rival }) => runRace([player, rival], diceFrom(seeded(seed)));

/** The result of a heat that has been run. You lose your stake, or win what the bookmaker adds to it. */
export const settle = ({ stake, returns }, race) => {
  const won = race.winner === 0;
  return { won, profit: won ? returns - stake : -stake, at: race.racers.map((r) => r.at) };
};

export const profitOf = ({ results }) => results.reduce((n, r) => n + r.profit, 0);

/**
 * A heat from the history as a race to watch again: { race, racers }. `replay` is what this device
 * kept of it. Null when there is nothing, or when it would no longer go the way it did.
 */
export const watchAgain = (heat, replay) => {
  if (!replay || replay.pair[0].look !== heat[0] || replay.pair[1].look !== heat[3]) return null;
  const race = runHeat({ seed: replay.seed, player: replay.pair[0], rival: replay.pair[1] });
  return race.racers[0].at === heat[2] && race.racers[1].at === heat[5] ? { race, racers: replay.pair } : null;
};

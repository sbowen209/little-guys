/**
 * @file rules/heat.js
 * @description Runs one race between two mounts as the pages know them, and puts what a circuit
 * keeps of it together.
 */

import { diceFrom } from './dice.js';
import { runRace } from './race.js';
import { lookOf, profitOf } from './circuit.js';

/** `racers` are both mounts, yours first. The same seed always gives the same race. */
export const raceOf = (racers, seed) => ({ racers, seed, ...runRace({ racers, roll: diceFrom(seed) }) });

/** What a circuit keeps of a heat (save/saveData.js), with what it takes to watch it again. */
export const heatOf = ({ racers: [own, foe], seed, winner, positions }, { wager, pays }) => ({
  mount: own.id, level: own.level, foe: { species: foe.species, skin: foe.skin, level: foe.level },
  won: winner === 0, ends: positions, wager, profit: winner === 0 ? profitOf(wager, pays) : -wager,
  replay: { seed, racers: [own, foe].map(({ stats, passives }) => ({ stats, passives })) },
});

/** A saved heat as a race to watch again, or null when it was not kept on this device. */
export const replayOf = ({ mount, level, foe, replay }, own) => replay && raceOf([
  { ...own[mount], level, ...replay.racers[0] },
  { ...lookOf(foe.species, foe.skin), id: 'foe', level: foe.level, ...replay.racers[1] },
], replay.seed);

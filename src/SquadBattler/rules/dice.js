/**
 * @file rules/dice.js
 * @description The dice of a fight: one for the damage of every hit, and one for the Special charge
 * a unit gains every turn. They work as in the Pet Battler (src/Pets/engine): with advantage you
 * roll twice and keep the higher, with disadvantage twice and keep the lower. Who has either is
 * in data/roles.js. Every roll comes from the fight's own seeded `rng`.
 */

import { TUNING as T } from './tuning.js';

/** Rolls a die with this many sides. `edge` is 1 with advantage and -1 with disadvantage. */
export const roll = (rng, sides, edge = 0) => {
  const rolls = [rng.die(sides)];
  if (edge) rolls.push(rng.die(sides));
  return { rolls, kept: edge < 0 ? Math.min(...rolls) : Math.max(...rolls), sides, edge };
};

/** What a damage roll does to a hit: 1 for normal damage, 1.4 for a 20. */
export const damageShare = (kept) => 1 + (kept - T.DAMAGE_ROLL.EVEN) * T.DAMAGE_ROLL.STEP;

/** What a damage roll does to a hit on average, with or without an edge. */
export const averageShare = (edge = 0) => {
  const { SIDES } = T.DAMAGE_ROLL;
  let sum = 0;
  for (let a = 1; a <= SIDES; a += 1) for (let b = 1; b <= SIDES; b += 1) sum += damageShare(edge > 0 ? Math.max(a, b) : edge < 0 ? Math.min(a, b) : a);
  return sum / SIDES ** 2;
};

/** The chance to roll at least `need`. */
export const chanceOf = (need, sides, edge = 0) => {
  const one = Math.max(0, Math.min(1, (sides - Math.ceil(need) + 1) / sides));
  return edge > 0 ? 1 - (1 - one) ** 2 : edge < 0 ? one ** 2 : one;
};

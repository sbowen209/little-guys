/**
 * @file rules/stagnation.js
 * @description What ends a fight that will not end. After round STAGNATION.AFTER the arena
 * stagnates, a step further every round: healing and shields fade, and hits grow. It does no
 * damage of its own.
 *
 *   stagnationAt(round) -> { level, starts, fade, hits }
 *     level    0 before it begins, then 1, 2, 3 and so on
 *     starts   the round it begins
 *     fade     the share that healing and new shields lose. Shields already up lose it too,
 *              at the end of each round
 *     hits     what the damage of every hit is multiplied by
 *
 * The healing and hits are applied in simulate.js where everything passes through: heal(),
 * shield() and strike(). Every beat of a fight carries this, so the screen and old
 * recordings show the numbers that were really in force.
 */

import { TUNING } from './tuning.js';

const { AFTER, STEP, MOST_FADED } = TUNING.STAGNATION;

export const stagnationAt = (round) => {
  const level = Math.max(0, round - AFTER);
  return { level, starts: AFTER + 1, fade: Math.min(MOST_FADED, level * STEP), hits: 1 + level * STEP };
};

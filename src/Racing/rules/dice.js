/**
 * @file rules/dice.js
 * @description Dice from a seed: the same seed gives the same race, so one can be watched again.
 */

export const newSeed = () => (Math.random() * 0xffffffff) >>> 0;

/** Returns roll(sides), a whole number from 1 to `sides`. */
export const diceFrom = (seed) => {
  let state = seed >>> 0;
  return (sides) => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * sides) + 1;
  };
};

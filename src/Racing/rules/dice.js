/** Dice. `random` returns a number from 0 up to 1, like Math.random. */

export const diceFrom = (random) => (sides) => Math.floor(random() * sides) + 1;

/** The same seed always gives the same rolls, so a race that is left can be run again exactly. */
export const seeded = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const newSeed = () => (Math.random() * 0xffffffff) >>> 0;

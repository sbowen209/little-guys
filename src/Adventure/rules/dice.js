/** Dice. `random` returns a number from 0 up to 1, like Math.random. Every chance in the game is a die, so it can be shown. */

export const diceFrom = (random) => (sides) => Math.floor(random() * sides) + 1;

/** The same seed always gives the same rolls. */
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

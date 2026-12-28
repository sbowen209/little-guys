/**
 * @file data/heroes.js
 * @description The five heroes, from Little Guys 4.0. `power` is their Power at level 1, 2 and so on, as
 * far as they have been rolled for. Their passives are not in the game yet: see docs/swamp/PLAN.md, step 5.
 */

export const HEROES = {
  marinska: { name: 'Marinska', hearts: 5, power: [180, 184, 194, 198] },
  gil: { name: 'Gil', hearts: 5, power: [200, 207, 212, 217, 222, 225, 233, 239, 244] },
  tornado_werewolf: { name: 'Tornado Werewolf', hearts: 5, power: [210, 213, 215, 221, 229] },
  crocagator: { name: 'Crocagator', hearts: 5, power: [190, 194, 201, 211, 218] },
  shiva: { name: 'Shiva', hearts: 5, power: [220, 226, 228, 230, 234, 235, 241] },
};

/** The highest level a hero has a Power for, which is where they are in the sheet. */
export const topLevel = (id) => HEROES[id].power.length;
export const powerAt = (id, level) => HEROES[id].power[level - 1];

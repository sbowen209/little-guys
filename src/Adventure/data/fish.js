/**
 * @file data/fish.js
 * @description The fishing hole. The friend's table has eight kinds of fish on it. **Their names, and what it takes to catch them, are a
 * guess**: the sheet only says Fishing, and that Pole Wax adds 1d4 to a fishing roll. A cast is 1d20 and the wax. With the whole Lure
 * it is two dice, and the higher one counts.
 */

export const CAST = 20;
/** The least that catches each, from small to large. Below the first one it gets away. */
export const FISH = [
  { id: 'fish_mirepan', from: 3 }, { id: 'fish_amber', from: 6 }, { id: 'fish_cod', from: 9 }, { id: 'fish_char', from: 12 },
  { id: 'fish_silver', from: 15 }, { id: 'fish_pike', from: 17 }, { id: 'fish_bog', from: 19 }, { id: 'fish_night', from: 20 },
];
/** More than a die alone can roll: then the great one itself is on the line. */
export const MONSTER_FROM = 21;
export const MONSTER = { name: 'Lake Monster', power: 230, hearts: 5, ability: { id: 'heavy', from: 200 }, drop: { item: 'sigil', n: 2 }, level: 3 };

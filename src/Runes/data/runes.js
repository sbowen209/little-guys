/**
 * @file data/runes.js
 * @description The 33 runes, from the most common to the rarest, and how likely one Sigil roll brings each. In the Swamp they are called Sigils:
 * the two tables are the friend's, and they are only kept in Adventure/data/sigils.js. Zod is in neither, so no roll brings it.
 */
import { COMMON, RARE, SIGIL_DIE } from '../../Adventure/data/sigils.js';

export const RUNES = [...COMMON, ...RARE].map(([, name]) => name).concat('Zod');

const sides = (table) => table.map(([upTo, name], i) => [name, upTo - (table[i - 1]?.[0] ?? 0)]);
const again = SIGIL_DIE - COMMON.at(-1)[0];
/** { El: 0.1, ... }: the chance of one roll, without Averna's Advantage. */
export const CHANCE = Object.fromEntries([
  ...sides(COMMON).map(([name, n]) => [name, n / SIGIL_DIE]),
  ...sides(RARE).map(([name, n]) => [name, (again / SIGIL_DIE) * (n / SIGIL_DIE)]),
  ['Zod', 0],
]);

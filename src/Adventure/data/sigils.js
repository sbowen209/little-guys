/**
 * @file data/sigils.js
 * @description Which Sigil it is, from the friend's notes of 29 December 2026 and the tab Sigils of Little Guys 4.0: a roll of 1d20, and with a 19 or a 20
 * another one, for the rarer half. Each is [the highest roll that still brings it, its name].
 */

export const SIGIL_DIE = 20;
export const COMMON = [[2, 'El'], [4, 'Eld'], [6, 'Tir'], [8, 'Nef'], [10, 'Eth'], [11, 'Ith'], [12, 'Tal'], [13, 'Ral'], [14, 'Ort'], [15, 'Thul'], [16, 'Amn'], [17, 'Sol'], [18, 'Shael']];
export const RARE = [[2, 'Dol'], [3, 'Hel'], [4, 'Io'], [5, 'Lum'], [6, 'Ko'], [7, 'Fal'], [8, 'Lem'], [9, 'Pul'], [10, 'Um'], [11, 'Mal'], [12, 'Ist'], [13, 'Gul'], [14, 'Vex'], [15, 'Ohm'], [16, 'Lo'], [17, 'Sur'], [18, 'Ber'], [19, 'Jah'], [20, 'Cham']];

export const idOf = (name) => `sigil_${name.toLowerCase()}`;
/** { sigil_el: 'El', ... }, from the most common to the rarest. */
export const SIGILS = Object.fromEntries([...COMMON, ...RARE].map(([, name]) => [idOf(name), name]));
/** And Zod, which is in neither table, so no roll brings it. Sigils are the runes of Diablo 2 under another name (the owner), and runewords ask for it. */
export const ALL_SIGILS = { ...SIGILS, [idOf('Zod')]: 'Zod' };

/** { id, rolls }: `rolls` has one or two times what was rolled, and each of them two numbers for whoever has Advantage. The higher one counts. */
export function rollSigil(roll, hasAdvantage = false) {
  const throwOne = () => Array.from({ length: hasAdvantage ? 2 : 1 }, () => roll(SIGIL_DIE));
  const first = throwOne();
  const last = COMMON.at(-1)[0];
  const rolls = Math.max(...first) > last ? [first, throwOne()] : [first];
  const value = Math.max(...rolls.at(-1));
  return { id: idOf((rolls.length > 1 ? RARE : COMMON).find(([upTo]) => value <= upTo)[1]), rolls };
}

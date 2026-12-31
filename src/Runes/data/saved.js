/**
 * @file data/saved.js
 * @description What we own and what we are saving for. This is the file to change when we find a rune or pick another target.
 * The page starts from it. What is changed on the page itself stays in that browser, until SAVED_ON here is changed: then this file counts again.
 */

/** Change this with every change below, or browsers that have their own list will not see it. */
export const SAVED_ON = '2026-12-30';

/** How many we have of each. A rune that is not here is one we do not have. */
export const OWNED = { El: 1, Eld: 1, Nef: 1, Ral: 1, Amn: 1, Dol: 1, Lum: 1, Fal: 1, Ohm: 1, Lo: 1 };

/** The runewords we are saving for, as they are called in runewords.js. */
export const TARGETS = ['Lionheart', 'Wind', "King's Grace"];

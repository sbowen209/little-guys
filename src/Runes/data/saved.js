/**
 * @file data/saved.js
 * @description What we are saving for, and the Sigils we had before the swamp counted them. How many there are now is in the store of the Adventure, and changed on the page itself.
 */

/** Change this with TARGETS below, or browsers that have targets of their own will not see it. */
export const SAVED_ON = '2026-12-30';

/** What we had of each on 30 December 2026. Every save gets these once (withSigils in src/Redux/rules/book.js), so changing them does nothing to one that has them. */
export const OWNED = { El: 1, Eld: 1, Nef: 1, Ral: 1, Amn: 1, Dol: 1, Lum: 1, Fal: 1, Ohm: 1, Lo: 1 };

/** The runewords we are saving for, as they are called in runewords.js. */
export const TARGETS = ['Lionheart', 'Wind', "King's Grace"];

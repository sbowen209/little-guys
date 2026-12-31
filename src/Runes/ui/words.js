import { CHANCE } from '../data/runes.js';

/** Hel, Sur and Thul */
export const listed = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);
export const oddsOf = (rune) => (CHANCE[rune] ? `1 in ${Math.round(1 / CHANCE[rune])} rolls` : 'never rolled');

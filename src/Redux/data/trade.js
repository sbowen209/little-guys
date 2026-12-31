/**
 * @file data/trade.js
 * @description The merchant of the Redux. How he works out an offer is the Swamp's (src/Adventure/data/traders.js), but he only deals in what a treasure chest here can hold: "green flowers
 * don't exist anymore" (the friend, 31 December 2026). What one treasure has of something on average comes from the same dice as the chests (data/finds.js).
 */
import { TRADERS as USUAL, offerFor as offer } from '../../Adventure/data/traders.js';
import { TREASURES } from './finds.js';

/** What a Sigil is worth nobody can say, and EXP is no thing you can hand over. */
const PRICELESS = ['sigil', 'high_sigil', 'exp'];
const LEVELS = [1, 2, 3, 4];
/** A seed is one at a time, from the level on where it first turns up. Below that it is worth as much as if there were fewer of them. */
const SEEDS = [0.5, 1, 1.5, 2.5];
const stacks = [...new Set(LEVELS.flatMap((level) => TREASURES[level].flatMap((does) => does.map(({ loot }) => loot))))].filter((item) => !PRICELESS.includes(item));
export const RATES = Object.fromEntries(stacks.map((item) => {
  const dice = LEVELS.map((level) => TREASURES[level].flat().find(({ loot }) => loot === item)?.d);
  return [item, dice.every(Boolean) ? dice.map((d) => (d + 1) / 2) : SEEDS];
}));

/** Of two hundred merchants so many are of this kind. The first three come as often as in the Swamp, and the last one has "a super low chance" (the friend; that it is 1 in 100 is ours). */
export const TRADERS = {
  basic: { ...USUAL.basic, of: 119 }, advanced: { ...USUAL.advanced, of: 60 }, rare: { ...USUAL.rare, of: 19 },
  great: { name: 'Legendary Trader', of: 2, more: 5, says: 'He must be in love. You will never see a price like this again.', art: 'trader' },
};
export const TRADER_DIE = Object.values(TRADERS).reduce((n, { of }) => n + of, 0);
export const traderOf = (value) => { let left = value; return Object.keys(TRADERS).find((id) => (left -= TRADERS[id].of) <= 0); };
export const offerFor = (haul, who, roll) => offer(haul, who, roll, { rates: RATES, traders: TRADERS });

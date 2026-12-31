/**
 * @file data/traders.js
 * @description Who trades, and what things are worth to them, after the friend's notes of 29 December 2026. A trader picks one stack of yours, works out
 * from which level of Treasure that many would be, and offers something else from a somewhat higher level. In the friend's words: 7 Blue Flowers are "about a
 * level 1.5 blue flower roll", so for Delc he offers what level 2 has on average, about 50.
 *
 *   RATES[item]          how much of it one Treasure has on average, on level 1 to 5. Only what a Treasure can be is traded
 *   levelOf(item, n)     from which level so many are, such as 1.3
 *   amountAt(item, l)    how many there are on average on such a level
 */

/** Of ten traders, so many are of this kind. `more` is by how many levels what he gives is better than what he takes, and `art` his picture: always the same man (the owner, 29 December 2026). */
export const TRADERS = {
  basic: { name: 'Trader', of: 6, more: 0.5, says: 'He offers a fair price.', art: 'trader' },
  advanced: { name: 'Skilled Trader', of: 3, more: 1, says: 'He offers a good price.', art: 'trader' },
  rare: { name: 'Rare Trader', of: 1, more: 1.5, says: 'He offers a price you seldom see.', art: 'trader' },
};
export const TRADER_DIE = 10;
export const traderOf = (value) => { let left = value; return Object.keys(TRADERS).find((id) => { left -= TRADERS[id].of; return left <= 0; }); };

/**
 * The averages of the tables in data/finds.js: 1d10 is 5.5. Where a level has none of it, it follows the others, which go 1, 2, 3, 5, 10 from level 1 to 5.
 * EXP is no thing you can hand over, so it is not here.
 */
export const RATES = {
  red_flower: [5.5, 10.5, 15.5, 25.5, 50.5], blue_flower: [5.5, 10.5, 15.5, 25.5, 50.5],
  yellow_flower: [1.1, 2.2, 3.3, 5.5, 10.5], green_flower: [0.55, 1.1, 1.65, 2.75, 5.5],
  motes: [50.5, 100.5, 150.5, 250.5, 500.5], delc: [25.5, 50.5, 75.5, 125.5, 250.5],
  mount_food: [5.5, 10.5, 15.5, 25.5, 50.5], pet_food: [5.5, 10.5, 15.5, 25.5, 50.5],
  poison_sludge: [2.5, 4.5, 6.5, 8.5, 10.5], toxic_sludge: [2.5, 4.5, 6.5, 8.5, 10.5],
  red_seed: [0.5, 1, 1.5, 2.5, 5], blue_seed: [0.5, 1, 1.5, 2.5, 5], yellow_seed: [0.2, 0.4, 0.6, 1, 2],
};

export function levelOf(item, n, all = RATES) {
  const rates = [0, ...all[item]];
  const at = Math.max(1, rates.findIndex((rate) => n <= rate));
  // More than level 5 has: it goes on as it went from 4 to 5.
  const to = n > rates.at(-1) ? rates.length - 1 : at;
  return to - 1 + (n - rates[to - 1]) / (rates[to] - rates[to - 1]);
}
export function amountAt(item, level, all = RATES) {
  const rates = [0, ...all[item]];
  const to = Math.min(rates.length - 1, Math.max(1, Math.ceil(level)));
  return rates[to - 1] + (level - to + 1) * (rates[to] - rates[to - 1]);
}

/** He would not cut a seed in two: what comes to less than this is not offered. */
const LEAST = 0.75;
/** A little more or less, by a die: between 10% less and 10% more. */
const SWAY = 21;

/** { from, n, to, m, worth, gives }: n of `from` for m of `to`, and the levels of both. Null if you have nothing he deals in. The Redux has its own `rates` and `traders` (src/Redux/data/trade.js). */
export function offerFor(haul, who, roll, { rates = RATES, traders = TRADERS } = {}) {
  const stacks = Object.keys(haul).filter((item) => rates[item] && haul[item] > 0);
  if (!stacks.length) return null;
  const from = stacks[roll(stacks.length) - 1];
  const n = haul[from];
  const worth = levelOf(from, n, rates);
  const gives = worth + traders[who].more;
  const others = Object.keys(rates).filter((item) => item !== from && amountAt(item, gives, rates) >= LEAST);
  const to = others[roll(others.length) - 1];
  const sway = 1 + (roll(SWAY) - (SWAY + 1) / 2) / 100;
  // Never less than what yours is worth, or a very large stack would lose by it.
  return { from, n, to, m: Math.max(1, Math.round(Math.max(amountAt(to, worth, rates), amountAt(to, gives, rates) * sway))), worth, gives };
}

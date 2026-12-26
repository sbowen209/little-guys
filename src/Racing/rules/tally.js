/**
 * @file rules/tally.js
 * @description Circuits added up: heats won and lost, what they paid and cost, for each of your mounts
 * and against each kind of rival.
 *
 *   row = { won, lost, gained, spent, likely, rated }
 *     gained   dollars from heats you won, and `spent` from those you lost. Both are 0 or more
 *     likely   the Umbra chances of the heats that have one, added up, and `rated` how many those are
 */

import { lookOf } from '../data/mounts.js';

const empty = () => ({ won: 0, lost: 0, gained: 0, spent: 0, likely: 0, rated: 0 });
const add = (row, [, , at, , , rivalAt, profit, umbra]) => {
  row[at > rivalAt ? 'won' : 'lost'] += 1;
  row[profit > 0 ? 'gained' : 'spent'] += Math.abs(profit);
  if (umbra !== undefined) { row.likely += umbra / 100; row.rated += 1; }
};

export const heatsIn = ({ won, lost }) => won + lost;
export const netOf = ({ gained, spent }) => gained - spent;
/** A share from 0 to 1, or null when there is nothing to divide. */
export const rateOf = (row) => (heatsIn(row) ? row.won / heatsIn(row) : null);
export const likelyOf = ({ likely, rated }) => (rated ? likely / rated : null);

/** `races` as in save/shared.js. Mounts and rivals come with the most heats first. */
export const tallyOf = (races) => {
  const all = empty();
  const [mounts, rivals] = [new Map(), new Map()];
  const rowOf = (rows, look) => { if (!rows.has(look)) rows.set(look, { look, ...empty() }); return rows.get(look); };
  for (const heat of races.flatMap((race) => race.heats)) {
    add(all, heat);
    add(rowOf(mounts, heat[0]), heat);
    // A rival's skin is only how it looks.
    add(rowOf(rivals, lookOf(heat[3]).mountId), heat);
  }
  const most = (rows) => [...rows.values()].sort((a, b) => heatsIn(b) - heatsIn(a) || netOf(b) - netOf(a));
  return { circuits: races.length, ...all, mounts: most(mounts), rivals: most(rivals) };
};

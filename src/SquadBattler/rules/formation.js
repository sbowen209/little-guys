/**
 * @file rules/formation.js
 * @description Moving pets around a grid. A formation is { cell: petId }.
 */

import { TUNING } from './tuning.js';

export const cellOf = (cells, id) => Number(Object.keys(cells).find((cell) => cells[cell] === id)) || null;
export const sizeOf = (cells) => Object.keys(cells).length;
export const isFull = (cells) => sizeOf(cells) >= TUNING.MAX_SQUAD;

export const without = (cells, id) => Object.fromEntries(Object.entries(cells).filter(([, other]) => other !== id));

/**
 * Puts a pet in a cell. A pet already on the grid swaps with whoever stands there; one from
 * the bench takes their place. Returns null when that would be one pet too many.
 */
export const put = (cells, id, cell) => {
  const from = cellOf(cells, id);
  const there = cells[cell];
  if (!from && !there && isFull(cells)) return null;
  const next = without(cells, id);
  if (from && there && there !== id) next[from] = there;
  next[cell] = id;
  return next;
};

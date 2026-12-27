/**
 * @file tests/seating.mjs
 * @description Seats a team the way somebody who knows the pets would, for every tool that measures them.
 *
 * Nobody writes down where a pet belongs. It is learned from fights (learn.mjs): teams stand in all kinds of layouts, and
 * for every pet it is worked out how many more fights its team wins with it
 *
 *   back, mid, front   in that column
 *   middle             in the middle row, where it has the most neighbours
 *   open               with nobody in front of it, so melee attacks reach it
 *   rear               with nobody behind it, so ranged attacks reach it
 *   beside             for every ally next to it
 *   guarded            for every Tank next to it
 *   pairs              next to one certain other pet, such as Lovey next to Dovey
 *
 * A team then takes the best of all 15,120 ways to stand, without a Healer or Support on an island. Nobody looks at the other squad first.
 */

import { CELLS, adjacentCells, areAdjacent, cellsBehind, cellsInFront, columnOf, rowOf } from '../rules/grid.js';
import { isTank } from '../data/roles.js';
import { unitDef } from '../rules/simulate.js';

export const PLACES = ['back', 'mid', 'front', 'middle', 'open', 'rear', 'beside', 'guarded'];
const SIZE = 5;

/* ── EVERY WAY TO STAND ──────────────────────────────────────────── */

const permutations = (list) => (list.length < 2 ? [list] : list.flatMap((item, i) => permutations([...list.slice(0, i), ...list.slice(i + 1)]).map((rest) => [item, ...rest])));
const choose = (list, k) => (k === 0 ? [[]] : list.flatMap((item, i) => choose(list.slice(i + 1), k - 1).map((rest) => [item, ...rest])));
/** Who stands in the first cell, the second and so on. They are in order, so most of them start like the one before. */
const ORDERS = permutations([...Array(SIZE).keys()]);
/** All of them in one row. */
const FLAT = Uint8Array.from(ORDERS.flat());
/** From where on each order differs from the one before it. */
const CHANGES = ORDERS.map((order, i) => (i ? order.findIndex((who, at) => who !== ORDERS[i - 1][at]) : 0));

/** What a cell is like when these cells are taken. All but `guarded`, which depends on who the neighbours are. */
export const placeOf = (cell, taken) => {
  const has = (list) => list.some((c) => taken.includes(c));
  return {
    [columnOf(cell)]: 1,
    middle: Number(rowOf(cell) === 1),
    open: Number(!has(cellsInFront(cell))),
    rear: Number(!has(cellsBehind(cell))),
    beside: adjacentCells(cell).filter((c) => taken.includes(c)).length,
  };
};
/** The 126 choices of five cells: what each cell is like, and which of the earlier ones it touches. */
const FIVES = choose(CELLS, SIZE).map((cells) => ({
  cells,
  places: cells.map((cell) => { const place = placeOf(cell, cells); return PLACES.map((key) => place[key] ?? 0); }),
  touching: cells.map((cell, at) => cells.flatMap((other, i) => (i < at && areAdjacent(cell, other) ? [i] : []))),
}));

/** No Healer or Support is ever on an island: open to melee attacks with nobody next to it (the owner). Keeping to that costs no wins. */
const [OPEN, BESIDE] = [PLACES.indexOf('open'), PLACES.indexOf('beside')];
const SOFT = ['HEALER', 'SUPPORT'];
const ISLAND = -10;

export const pairKey = (a, b) => (a < b ? `${a}+${b}` : `${b}+${a}`);

/**
 * The best way for these five to stand, as a list of cells. `seats` is what was learned: { pets, pairs }.
 * `doubt` is a function that gives an extra worth to a pet in a cell, for trying things out.
 */
export const bestCells = (ids, seats, { doubt = null, coin = 0 } = {}) => {
  const worth = ids.map((id) => seats.pets[id] ?? {});
  const tanks = ids.map((id) => isTank(unitDef(id).role));
  const soft = ids.map((id) => SOFT.includes(unitDef(id).role));
  const doubts = doubt && ids.map(() => CELLS.map(doubt));
  /** What two of them gain by standing next to each other. */
  const together = ids.map((a, i) => ids.map((b, k) => (i === k ? 0
    : (seats.pairs[pairKey(a, b)] ?? 0) + (tanks[k] ? worth[i].guarded ?? 0 : 0) + (tanks[i] ? worth[k].guarded ?? 0 : 0))));
  const worths = worth.map((of) => PLACES.map((key) => of[key] ?? 0));
  let best = { score: -Infinity };
  const alone = ids.map(() => new Float64Array(SIZE));
  /** What the first so many of an order are worth together. */
  const upTo = new Float64Array(SIZE + 1);
  /** The same table in one row, since it is read many thousands of times. */
  const close = Float64Array.from(together.flat());
  for (const { cells, places, touching } of FIVES) {
    for (let who = 0; who < SIZE; who += 1) {
      for (let at = 0; at < SIZE; at += 1) {
        let sum = doubts ? doubts[who][cells[at] - 1] : 0;
        for (let key = 0; key < PLACES.length; key += 1) sum += places[at][key] * worths[who][key];
        alone[who][at] = soft[who] && places[at][OPEN] && !places[at][BESIDE] ? sum + ISLAND : sum;
      }
    }
    for (let i = 0; i < CHANGES.length; i += 1) {
      const row = i * SIZE;
      for (let at = CHANGES[i]; at < SIZE; at += 1) {
        const who = FLAT[row + at];
        const near = touching[at];
        let sum = upTo[at] + alone[who][at];
        for (let n = 0; n < near.length; n += 1) sum += close[who * SIZE + FLAT[row + near[n]]];
        upTo[at + 1] = sum;
      }
      if (upTo[SIZE] > best.score) best = { score: upTo[SIZE], cells, order: ORDERS[i] };
    }
  }
  const where = [];
  best.order.forEach((who, at) => { where[who] = best.cells[at]; });
  // Upside down is as good, so it is one or the other.
  return coin ? where.map((cell) => cell + 2 - 2 * rowOf(cell)) : where;
};

/* ── LEARNING ────────────────────────────────────────────────────── */

/** How large these are likely to be, in share of fights won: the smaller, the more fights it takes to believe one. */
const LIKELY = { strength: 0.15, place: 0.04, pair: 0.015 };

export const featuresOf = (ids) => {
  const index = new Map();
  const add = (key, likely) => index.set(key, { at: index.size, likely });
  for (const id of ids) { add(id, LIKELY.strength); for (const place of PLACES) add(`${id}:${place}`, LIKELY.place); }
  for (const [a, b] of choose(ids, 2)) add(pairKey(a, b), LIKELY.pair);
  return index;
};

/** One team as a list of [feature, amount]. */
export const describe = (team, index) => {
  const cells = team.map(({ cell }) => cell);
  const list = [];
  const put = (key, amount) => { const found = index.get(key); if (found && amount) list.push([found.at, amount]); };
  team.forEach(({ id, cell }, i) => {
    put(id, 1);
    for (const [key, amount] of Object.entries(placeOf(cell, cells))) put(`${id}:${key}`, amount);
    const next = team.filter((other) => areAdjacent(other.cell, cell));
    put(`${id}:guarded`, next.filter((other) => isTank(unitDef(other.id).role)).length);
    for (const other of team.slice(i + 1)) if (areAdjacent(other.cell, cell)) put(pairKey(id, other.id), 1);
  });
  return list;
};

/** Solves a x = b for a symmetric positive matrix, in place (Cholesky). */
const solve = (a, b) => {
  const n = b.length;
  for (let j = 0; j < n; j += 1) {
    for (let i = j; i < n; i += 1) {
      let sum = a[i * n + j];
      for (let k = 0; k < j; k += 1) sum -= a[i * n + k] * a[j * n + k];
      a[i * n + j] = i === j ? Math.sqrt(sum) : sum / a[j * n + j];
    }
  }
  for (let i = 0; i < n; i += 1) { for (let k = 0; k < i; k += 1) b[i] -= a[i * n + k] * b[k]; b[i] /= a[i * n + i]; }
  for (let i = n - 1; i >= 0; i -= 1) { for (let k = i + 1; k < n; k += 1) b[i] -= a[k * n + i] * b[k]; b[i] /= a[i * n + i]; }
  return b;
};

/** From sums over many fights to what every place is worth. Half a fight won or lost has a variance of 0.25. */
export const learnFrom = (ids, index, square, sums) => {
  const a = Float64Array.from(square);
  for (const { at, likely } of index.values()) a[at * index.size + at] += 0.25 / likely ** 2;
  const found = solve(a, Float64Array.from(sums));
  const worth = (key) => Math.round(found[index.get(key).at] * 1000) / 1000;
  return {
    pets: Object.fromEntries(ids.map((id) => [id, Object.fromEntries(PLACES.map((place) => [place, worth(`${id}:${place}`)]))])),
    pairs: Object.fromEntries(choose(ids, 2).map(([x, y]) => pairKey(x, y)).map((key) => [key, worth(key)]).filter(([, by]) => Math.abs(by) >= 0.003)),
  };
};

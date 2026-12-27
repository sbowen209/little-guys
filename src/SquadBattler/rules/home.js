/**
 * @file rules/home.js
 * @description Home Field Advantage: which three of your nine squares are special in a fight, as
 * { cell: key of GROUND }. You see them before you place your pets. No React, no Math.random.
 */

import { createRng } from '../../Pets/engine/rng.js';
import { GROUND } from '../data/ground.js';
import { CELLS, depthOf } from './grid.js';

/** Good squares, and then bad ones. */
const GOOD = 2;
const BAD = 1;

/** Three squares about three different things, on three different cells. */
export const drawHome = (rng) => {
  const take = (list) => list.splice(Math.floor(rng.float() * list.length), 1)[0];
  const cells = [...CELLS];
  const sorts = [...new Set(Object.values(GROUND).map(({ sort }) => sort))];
  const square = (good) => {
    const sort = take(sorts);
    return [take(cells), Object.keys(GROUND).find((key) => GROUND[key].sort === sort && GROUND[key].good === good)];
  };
  return Object.fromEntries(Array.from({ length: GOOD + BAD }, (_, i) => square(i < GOOD)));
};

/** The same three every time for the same words, for a fight that has no seed of its own yet. */
export const homeFor = (words) => {
  let seed = 7;
  for (const char of words) seed = (Math.imul(seed, 31) + char.charCodeAt(0)) >>> 0;
  return drawHome(createRng(seed));
};

/** Is this a home field this version of the game can play? */
export const isHome = (home) => {
  const squares = Object.entries(home ?? {});
  return squares.length === GOOD + BAD && squares.every(([cell, key]) => CELLS.includes(Number(cell)) && Object.hasOwn(GROUND, key));
};

/** The square a unit stands on right now, if it is a special one. */
export const groundUnder = (home, cell) => GROUND[home?.[cell]] ?? null;
/** Cells you would rather not stand on. */
export const isBadGround = (home, cell) => groundUnder(home, cell)?.good === false;

/** A formation with nobody on bad ground: whoever stands there goes to a free cell in the same column, or else anywhere. */
export const offBadGround = (cells, home) => {
  const bad = CELLS.find((cell) => cells[cell] && isBadGround(home, cell));
  const free = CELLS.filter((cell) => !cells[cell] && !isBadGround(home, cell));
  const to = free.find((cell) => depthOf(cell) === depthOf(bad)) ?? free[0];
  if (!bad || !to) return cells;
  const { [bad]: moved, ...rest } = cells;
  return { ...rest, [to]: moved };
};

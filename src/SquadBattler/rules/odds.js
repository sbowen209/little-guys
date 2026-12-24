/**
 * @file rules/odds.js
 * @description One fight is partly luck. This says how good the line-up itself is: the
 * same two teams fight it out in many Umbra timelines, and it is the share you win.
 */

import { simulate } from './simulate.js';

const TIMELINES = 300;

/** A whole number from 0 to 100. The same line-ups always give the same answer. */
export const umbraOdds = (sides) => {
  let wins = 0;
  for (let i = 0; i < TIMELINES; i += 1) wins += simulate({ ...sides, seed: 7000 + i, record: false }).winner === 0;
  return Math.round((wins / TIMELINES) * 100);
};

/**
 * @file rules/odds.js
 * @description One fight is partly luck. This says how good the line-up itself is: the
 * same two teams fight it out in many Umbra timelines, and it is the share you win.
 * Those fights leave out what Sprinkles likes to give the farm pets (`treats` in data/pets.js),
 * like the tier list (the owner, 2026-12-28). The fight you watch does count it.
 */

import { simulate } from './simulate.js';

const TIMELINES = 300;
/** How long to count before letting the page draw again, in milliseconds. */
const SLICE = 8;

/** The last few answers, so saving a fight does not count again what its result just showed. */
const known = new Map();
const keyOf = ({ teamA, teamB }) => JSON.stringify([teamA, teamB]);
const winsIn = (sides, timeline) => (simulate({ ...sides, seed: 7000 + timeline, record: false, treats: false }).winner === 0 ? 1 : 0);
const settle = (sides, wins) => {
  const odds = Math.round((wins / TIMELINES) * 100);
  known.set(keyOf(sides), odds);
  if (known.size > 20) known.delete(known.keys().next().value);
  return odds;
};

/** A whole number from 0 to 100. The same line-ups always give the same answer. */
export const umbraOdds = (sides) => {
  const before = known.get(keyOf(sides));
  if (before !== undefined) return before;
  let wins = 0;
  for (let i = 0; i < TIMELINES; i += 1) wins += winsIn(sides, i);
  return settle(sides, wins);
};

/** The same answer, counted a little at a time so the page stays smooth. Returns a way to stop. */
export const umbraOddsSoon = (sides, done) => {
  let [timeline, wins, timer] = [0, 0, 0];
  const count = () => {
    const until = performance.now() + SLICE;
    while (timeline < TIMELINES && performance.now() < until) {
      wins += winsIn(sides, timeline);
      timeline += 1;
    }
    if (timeline < TIMELINES) timer = setTimeout(count);
    else done(settle(sides, wins));
  };
  timer = setTimeout(() => { if (known.has(keyOf(sides))) done(known.get(keyOf(sides))); else count(); });
  return () => clearTimeout(timer);
};

/**
 * @file rules/odds.js
 * @description One race is partly luck. This says how good the mounts are for each other: the
 * same two race in many Umbra timelines, and it is the share the first one wins.
 */

import { diceFrom } from './dice.js';
import { runRace } from './race.js';

const TIMELINES = 1000;
/** How long to count before letting the page draw again, in milliseconds. */
const SLICE = 8;

/** Counts a little at a time, so the page stays smooth, then calls `done` with a whole number from 0 to 100. Returns a way to stop. */
export const raceOddsSoon = (racers, done) => {
  let [timeline, wins, timer] = [0, 0, 0];
  const count = () => {
    const until = performance.now() + SLICE;
    while (timeline < TIMELINES && performance.now() < until) {
      if (runRace({ racers, roll: diceFrom(7000 + timeline * 7919), record: false }).winner === 0) wins += 1;
      timeline += 1;
    }
    if (timeline < TIMELINES) timer = setTimeout(count);
    else done(Math.round((wins / TIMELINES) * 100));
  };
  timer = setTimeout(count);
  return () => clearTimeout(timer);
};

/**
 * @file rules/umbra.js
 * @description How often one mount beats another, by racing them many times.
 */

import { diceFrom, seeded } from './dice.js';
import { runRace } from './race.js';

const RACES = 1500;
/** A little at a time, so the page never waits. */
const SLICE = 100;

export const winsOf = (pair, races = RACES, from = 0) => {
  let wins = 0;
  for (let i = from; i < from + races; i += 1) if (runRace(pair, diceFrom(seeded(i * 2654435761 + 17)), { record: false }).winner === 0) wins += 1;
  return wins;
};

/** Works it out between other things, then calls `tell` with a share from 0 to 1. Returns a function that stops it. */
export const oddsSoon = (pair, tell) => {
  let done = 0;
  let wins = 0;
  let timer = setTimeout(function slice() {
    wins += winsOf(pair, SLICE, done);
    done += SLICE;
    if (done < RACES) timer = setTimeout(slice);
    else tell(wins / RACES);
  });
  return () => clearTimeout(timer);
};

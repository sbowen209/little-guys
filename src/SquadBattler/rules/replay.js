/**
 * @file rules/replay.js
 * @description Plays the games of a league match again. The same seed always gives the same fight, so a
 * match only has to keep its seeds.
 */

import { lineup } from './league.js';
import { simulate } from './simulate.js';

/**
 * What simulate() returned for every game that has been played. It is null for a game that ends differently
 * now, because the rules changed while the match was open.
 */
export const replay = (match) => match.games.map(({ won, seed }, i) => {
  const fight = simulate({ ...lineup(match, i), seed });
  return (fight.winner === 0) === won ? fight : null;
});

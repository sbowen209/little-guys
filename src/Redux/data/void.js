/**
 * @file data/void.js
 * @description The Void Level of the swamp (the owner, 1 January 2027): one for every run that has come all the way to the Temple, whoever it was. A run keeps the level it set out at.
 *
 *   always     as many times as the level, somebody on the other side is a level higher, drawn as the fight starts. That is the Emblem of the Void, which stands behind them (data/things.js).
 *              And a few fights fewer are easy
 *   MARKS      what comes on top from a level on, and stays
 */
import { GRADE_DIE } from './teams.js';

/** From which level on: a fight in zone 6 at the latest, a stronger boss twice, one more enemy in every fight, and nothing good goes along to the next fight. */
export const FROM = { due: 1, boss: [2, 4], crowd: 3, fades: 5 };
/** How much more of every stat the boss has for each of the two. */
export const BOSS_LIFT = 0.05;
export const liftOf = (level) => BOSS_LIFT * FROM.boss.filter((from) => level >= from).length;
/** So many sides of GRADE_DIE fewer are easy for every level: 2 in a hundred. "Very slightly" (the owner), and the number is ours. */
export const HARDER = GRADE_DIE / 50;

export const MARKS = [
  [1, 'With no fight in zones 1 to 5 there is one in zone 6, unless an event or a support has decided about it.'],
  [2, 'The boss at the end has 5% more of every stat.'],
  [3, 'One more enemy in every easy, medium and hard fight. Not at the boss.'],
  [4, 'The boss has another 5% more of every stat, so 10% in all.'],
  [5, 'After every fight your buffs, honey and shields are gone.'],
];

/**
 * @file data/difficulty.js
 * @description How the Swamp gets harder, from Little Guys 4.0: "After every Zone 6 clear, increase difficulty by +1". Each step keeps
 * those before it. The sheet has nothing at 4 and 5. Every step can be chosen again later, which is ours.
 */

export const MOST = 6;
/** `sheet` is the sheet's own wording, and a test holds it there. */
export const DIFFICULTY = {
  1: { says: 'The temple opens only after a fight won on level 4 or 5.', sheet: 'Cannot advance to Level 6 without clearing a Fight in either Level 4 or Level 5' },
  2: { says: 'On level 4 and 5 the danger of a zone comes twice.', sheet: 'In Levels 4 and 5, Explore passives are rolled twice' },
  3: { says: 'Every enemy has 10 more Power.', sheet: 'All enemies have +10 Power', power: 10 },
  6: { says: 'And 10 more again.', sheet: 'All enemies have +10 Power', power: 10 },
};
export const steps = (difficulty) => Object.entries(DIFFICULTY).filter(([at]) => difficulty >= Number(at)).map(([, step]) => step);
export const extraPower = (difficulty) => steps(difficulty).reduce((sum, { power = 0 }) => sum + power, 0);
/** What a step adds to those before it, in words. */
export const saysAt = (step) => DIFFICULTY[step]?.says ?? (step ? 'Nothing new at this step.' : 'The Swamp as it is.');
export const needsAFight = (difficulty) => difficulty >= 1;
export const isTwice = (difficulty, level) => difficulty >= 2 && level >= 4;

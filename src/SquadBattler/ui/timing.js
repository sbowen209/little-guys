/**
 * @file ui/timing.js
 * @description How long each beat stays on screen at 1x, in milliseconds. Kept
 * free of React so the balance report can say how long fights last.
 */

export const holdFor = (beat) => {
  switch (beat.type) {
    case 'round': return 750;
    case 'windup': return beat.special ? 1400 : beat.again ? 450 : 750;
    case 'impact': return beat.special ? 1100 : beat.swing > 0 ? 700 : 850;
    case 'assist': return 600;
    case 'hearts': return 900;
    case 'stunned': return 750;
    case 'effect': return beat.shuffle ? 1900 : beat.quick ? 600 : 1100;
    case 'roundEnd': return 1000;
    case 'end': return 1400;
    default: return 600;
  }
};

export const fightSeconds = (beats) => beats.reduce((sum, beat) => sum + holdFor(beat), 0) / 1000;

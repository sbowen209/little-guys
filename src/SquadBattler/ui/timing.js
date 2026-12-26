/**
 * @file ui/timing.js
 * @description How long each beat stays on screen at 1x, in milliseconds. Kept
 * free of React so the balance report can say how long fights last.
 */

export const holdFor = (beat) => {
  switch (beat.type) {
    // Stagnation takes a moment to read, above all the first time.
    case 'round': return !beat.stagnation?.level ? 650 : beat.stagnation.level === 1 ? 2400 : 1250;
    case 'windup': return beat.special ? 1300 : beat.again ? 400 : 620;
    case 'impact': return beat.special ? 1000 : beat.swing > 0 ? 650 : 760;
    case 'assist': return 520;
    case 'hearts': return 780;
    case 'stunned': return 650;
    case 'miss': return 700;
    case 'effect': return beat.shuffle ? 1900 : beat.quick ? 450 : 1000;
    case 'storm': return beat.full ? 1700 : 1250;
    case 'fit': return 1700;
    case 'surrender': return 1900;
    case 'roundEnd': return 850;
    case 'end': return 1400;
    default: return 600;
  }
};

export const fightSeconds = (beats) => beats.reduce((sum, beat) => sum + holdFor(beat), 0) / 1000;

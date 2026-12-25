/**
 * @file ui/timing.js
 * @description How long each beat of a race stays on screen at 1x, in milliseconds.
 */

/** Milliseconds a mount needs for one space. A short move is slower, so it can be seen. */
const paceOf = (spaces) => (spaces < 5 ? 62 * (1 + (5 - spaces) * 0.5) : 62);
export const moveTime = ({ from, to }) => (to - from) * paceOf(to - from);

export const COUNT = 620;
/** How long a roll spins before it lands. */
export const SPIN = 480;

export const holdFor = (beat) => {
  switch (beat.type) {
    case 'start': return COUNT * 4;
    case 'first': return beat.how === 'stat' ? 1500 : 1900;
    // Longer when there is something to read.
    case 'ready': return beat.halved || beat.news.length || beat.throw.twice.length || beat.throw.plus.length ? 1050 : 720;
    case 'roll': return beat.halved || beat.throw.twice.length ? 1450 : 1150;
    case 'move': return moveTime(beat) + 90;
    case 'jump': return 1350;
    case 'over': return beat.how === 'tunnel' ? 1350 : beat.glide ? 1050 : 800;
    case 'fall': return 1450;
    case 'corner': return beat.lost >= 5 ? 1250 : 800;
    case 'finish': return 2600;
    default: return 700;
  }
};
/** How much of a beat a mount spends getting from one place to the next. */
export const travelTime = (beat) => ({ move: moveTime(beat), over: beat.how === 'tunnel' ? 1100 : 620, fall: 620 }[beat.type] ?? 0);

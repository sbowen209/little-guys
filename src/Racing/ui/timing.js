/**
 * @file ui/timing.js
 * @description How long everything in a race takes at 1x, in milliseconds. race.css gets SPIN and COUNT
 * from RaceScreen.jsx, so what you see and what the clock says cannot drift apart.
 *
 * What keeps a race moving, without a dice roll getting lost in it:
 *   - one throw is one movement: the die tumbles, lands, and the mount is off
 *   - turns overlap: the next mount throws while the last one is still coming in, or getting up
 *   - time goes to what is new. The first time an ability matters there is time to read it, after that
 *     it is quick. A throw that could win the race takes longer than one that could not
 */

import { TRACK } from '../rules/track.js';

/** One number of the countdown. */
export const COUNT = 460;
/** From the start of a roll until the dice have landed. Nothing tells the result before that. */
export const SPIN = 320;

/** A run of so many spaces: off the mark, then at a full gallop. */
export const runTime = (spaces) => 180 + 42 * spaces;
const LEAP = 480;
const TUNNEL = 900;
/** How much of a beat a mount spends getting from one place to the next. */
export const travelTime = (beat) => ({ move: runTime(beat.to - beat.from), over: beat.how === 'tunnel' ? TUNNEL : LEAP, fall: 460 }[beat.type] ?? 0);

/** How long before a mount has arrived the next thing begins. Never more than a good third of the run. */
const LEAD = { ready: 260, jump: 90, corner: 110 };
const leadOf = (beat, next) => (next ? Math.min(LEAD[next.type] ?? 0, travelTime(beat) * 0.4) : 0);

/** The most spaces a throw can give. */
export const mostOf = ({ throw: { sides, plus }, halved }) => {
  const most = plus.reduce((n, [, amount]) => n + amount, sides);
  return halved ? Math.max(1, Math.floor(most / 2)) : most;
};
/** Could this throw end the race? The same for one that does and one that does not, so waiting tells nothing. */
const couldWin = (beat) => beat.racers[beat.actor].at + mostOf(beat) >= TRACK.length;

/** What there is to read in a beat, by name, so what was seen before can go faster. */
const newsIn = (beat) => {
  if (beat.type === 'ready') return [...beat.news, ...beat.throw.twice, ...beat.throw.plus.map(([passive]) => passive), beat.halved && 'dazed'].filter(Boolean);
  if (beat.type === 'over') return [beat.how === 'tunnel' && 'tunneling', beat.glide && 'winged'].filter(Boolean);
  if (beat.type === 'fall') return [beat.saved ? 'headstrong' : 'fall'];
  if (beat.type === 'corner') return ['corner'];
  return [];
};

/** The first rounds show how it goes, and are a little calmer. */
const CALM = 2;

/** How long each beat of a race stays, as a list. */
export const scheduleOf = (beats) => {
  const seen = new Set();
  return beats.map((beat, i) => {
    const news = newsIn(beat);
    const fresh = news.some((name) => !seen.has(name));
    news.forEach((name) => seen.add(name));
    const calm = beat.round <= CALM;
    switch (beat.type) {
      case 'start': return COUNT * 4;
      case 'first': return beat.how === 'stat' ? 1100 : beat.tie ? 1150 : 1450;
      case 'ready': return (fresh ? 780 : news.length ? 400 : calm ? 420 : 290) + (couldWin(beat) ? 240 : 0);
      case 'roll': return SPIN + (beat.halved || beat.throw.twice.length ? 460 : calm ? 420 : 310) + (couldWin(beat) ? 150 : 0);
      case 'jump': return SPIN + (beat.need > 10 ? 520 : 400);
      case 'move': return travelTime(beat) - leadOf(beat, beats[i + 1]);
      // It is on its way again at once, or has landed for good and the other one throws.
      case 'over': return travelTime(beat) + (fresh ? 260 : 0);
      case 'fall': return fresh ? 1050 : 680;
      case 'corner': return fresh ? 850 : beat.lost >= 5 ? 520 : 360;
      default: return 2300;
    }
  });
};

export const raceSeconds = (beats) => scheduleOf(beats).reduce((sum, ms) => sum + ms, 0) / 1000;

/** When a movement with this easing, a cubic-bezier(), is so far on its way. Both are shares from 0 to 1. */
export const whenAt = (ease, share) => {
  const [x1, y1, x2, y2] = ease.match(/[\d.]+/g).map(Number);
  const curve = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;
  let [low, high] = [0, 1];
  for (let i = 0; i < 24; i += 1) { const t = (low + high) / 2; if (curve(y1, y2, t) < share) low = t; else high = t; }
  return curve(x1, x2, (low + high) / 2);
};

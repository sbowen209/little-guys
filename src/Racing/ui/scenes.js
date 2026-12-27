/**
 * @file ui/scenes.js
 * @description What is on screen in every beat of a race, worked out before it starts. No React.
 *
 * Turns overlap (timing.js), so what a mount does cannot come from the beat alone: it goes on with its
 * own last move, fall or skid while the other one is already throwing. What has not changed from one
 * scene to the next is the same object, so only what moves is drawn again.
 *
 *   scene = {
 *     mounts: [{ pose, journey, step, statuses, slowed, charged, strides }]   for both
 *       journey   { from, to, time, ease } in steps (course.js), or null
 *       What is on a mount changes once the dice have landed, not while they roll, or it would tell the result
 *     trails      [[trail]]   for both, the way to its next goal, and for a moment the one it has just finished (trail.js)
 *       trail     { key, goal, from, at, step, journey, wait, done, hit }: laid from the space `from`, `wait` milliseconds
 *                 from now, and the mount is on `at`. `done` once it is over, and `hit` when the mount got there
 *     throwing    { key, beat, landed, leaving, racers, trails }, what the bubble shows, or null
 *     since       the roll that a move, a leap or a fall comes from
 *     dice        a key for the dice in the bar: the same for as long as they are the same throw
 *     lasting     [{ key, beat }]   dust and words that may still be in the air
 *   }
 */

import { stepOf } from './course.js';
import { goalOf } from '../rules/track.js';
import { statusesOf } from './describe.js';
import { travelTime } from './timing.js';

/** What a mount's body does in its own beats. A class in race.css. The others leave it as it was. */
const POSES = { ready: () => 'ready', roll: () => 'ready', jump: () => 'gather', corner: () => 'skid', fall: () => 'tumble', move: ({ glide }) => (glide ? 'glide' : 'gallop'), over: ({ how }) => (how === 'tunnel' ? 'tunnel' : 'leap') };

/** Off the mark and to a halt; on from a leap without stopping; and a leap or a fall, at an even pace. */
const EASE = { start: 'cubic-bezier(0.42, 0, 0.5, 1)', on: 'cubic-bezier(0.25, 0.45, 0.5, 1)', even: 'cubic-bezier(0.4, 0.2, 0.6, 0.8)' };

const LASTS = new Set(['over', 'fall', 'corner']);
/** So many beats later nothing of it is left to see. */
const LINGER = 3;
const NONE = [];

const signOf = ({ slowed, charged, resilient, strides }) => `${slowed} ${charged} ${resilient} ${strides}`;

/** The trails of one mount in a scene. `was` is what it had, `now` and `before` the mount itself. */
const trailsOf = (i, beat, side, was, now, before) => {
  const { at, over } = beat.racers[side];
  // Nobody sees where to go before the start, or after the finish.
  const goal = beat.type === 'start' || beat.type === 'finish' ? null : goalOf({ at, over });
  const journey = now.journey !== before?.journey ? now.journey : null;
  const live = was.find((trail) => !trail.done);
  const old = was.filter((trail) => trail.done && i - trail.done < LINGER);
  if (live && goal?.at === live.goal.at) {
    if (at === live.at) return old.length === was.length - 1 ? was : [...old, live];
    return [...old, { ...live, at, step: now.step, journey, wait: 0 }];
  }
  const hit = at >= (live?.goal.at ?? Infinity);
  const next = goal && { key: `${side}-${goal.at}`, goal, from: at, at, step: now.step, journey: null, wait: journey?.time ?? 0, done: 0, hit: false };
  const list = [...old, ...(live ? [{ ...live, journey: journey ?? live.journey, done: i, hit }] : []), ...(next ? [next] : [])];
  return list.length || was.length ? list : was;
};

export const scenesOf = (beats) => {
  const scenes = [];
  let roll;
  let jump;
  let ready = null;
  for (const [i, beat] of beats.entries()) {
    const last = scenes[i - 1];
    const before = beats[Math.max(0, i - 1)];
    const { type, actor } = beat;
    if (type === 'ready') { ready = i; roll = undefined; jump = undefined; }
    if (type === 'roll') roll = beat;
    if (type === 'jump') jump = i;

    const mounts = beat.racers.map((state, side) => {
      const was = last?.mounts[side];
      const step = stepOf(state.at, state.over);
      const mine = side === actor;
      let { pose, journey } = was ?? { pose: 'idle', journey: null };
      if (type === 'finish') { pose = mine ? 'cheer' : 'idle'; journey = null; }
      else if (mine && POSES[type]) {
        pose = POSES[type](beat);
        // A jump is rolled for, and a skid begins, while it is still coming in.
        if (type === 'ready' || type === 'roll') journey = null;
        if (travelTime(beat)) journey = { from: was.step, to: step, time: travelTime(beat), ease: type !== 'move' ? EASE.even : before.type === 'over' ? EASE.on : EASE.start };
      }
      const worn = type === 'roll' || type === 'jump' ? before.racers[side] : state;
      const sign = signOf(worn);
      if (was && was.pose === pose && was.journey === journey && was.sign === sign && was.step === step) return was;
      const { slowed, charged, strides } = worn;
      return { pose, journey, step, sign, statuses: was?.sign === sign ? was.statuses : statusesOf(worn), slowed, charged, strides };
    });

    const trails = [0, 1].map((side) => trailsOf(i, beat, side, last?.trails[side] ?? NONE, mounts[side], last?.mounts[side]));
    const afterRoll = type === 'move' && before.type === 'roll';
    const afterJump = before.type === 'jump' && (type === 'over' || type === 'fall');
    let throwing = null;
    if (type === 'ready' || type === 'roll') throwing = { key: ready, beat, landed: type === 'roll', leaving: false, racers: beat.racers, trails };
    else if (type === 'jump') throwing = { key: i, beat, landed: true, leaving: false, racers: beat.racers, trails };
    else if (afterRoll || afterJump) throwing = { ...last.throwing, leaving: true };

    scenes.push({
      mounts, trails, throwing,
      since: type === 'move' ? roll : afterJump ? beats[jump] : type === 'roll' ? beat : undefined,
      dice: type === 'ready' ? `ready${i}` : type === 'jump' || afterJump ? `jump${jump}` : `roll${ready}`,
      lasting: beats.slice(Math.max(0, i - LINGER), i + 1).map((b, n, list) => ({ key: i - list.length + 1 + n, beat: b })).filter(({ beat: b }) => LASTS.has(b.type)),
    });
  }
  return scenes;
};

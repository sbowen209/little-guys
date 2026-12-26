/**
 * @file ui/scenes.js
 * @description What is on screen in every beat of a race, worked out before it starts. No React.
 *
 * Turns overlap (timing.js), so what a mount does cannot come from the beat alone: it goes on with its
 * own last move, fall or skid while the other one is already throwing. What has not changed from one
 * scene to the next is the same object, so only what moves is drawn again.
 *
 *   scene = {
 *     mounts: [{ pose, journey, step, at, statuses, slowed, charged, strides }]   for both
 *       journey   { from, to, time, ease } in steps (course.js), or null
 *       What is on a mount changes once the dice have landed, not while they roll, or it would tell the result
 *     throwing    { key, beat, landed, leaving, racers }, what the bubble shows, or null
 *     reach       { key, ready, roll, from }, the spaces that are lit, or null
 *     since       the roll that a move, a leap or a fall comes from
 *     dice        a key for the dice in the bar: the same for as long as they are the same throw
 *     lasting     [{ key, beat }]   dust, words and cheers that may still be in the air
 *     roar        the crowd is on its feet
 *   }
 */

import { stepOf } from './course.js';
import { statusesOf } from './describe.js';
import { travelTime } from './timing.js';

/** What a mount's body does in its own beats. A class in race.css. The others leave it as it was. */
const POSES = { ready: () => 'ready', roll: () => 'ready', jump: () => 'gather', corner: () => 'skid', fall: () => 'tumble', move: ({ glide }) => (glide ? 'glide' : 'gallop'), over: ({ how }) => (how === 'tunnel' ? 'tunnel' : 'leap') };

/** Off the mark and to a halt; on from a leap without stopping; and a leap or a fall, at an even pace. */
const EASE = { start: 'cubic-bezier(0.42, 0, 0.5, 1)', on: 'cubic-bezier(0.25, 0.45, 0.5, 1)', even: 'cubic-bezier(0.4, 0.2, 0.6, 0.8)' };

const LASTS = new Set(['over', 'fall', 'corner']);
/** So many beats later nothing of it is left to see. */
const LINGER = 3;
const roars = (beat) => beat.type === 'finish' || beat.type === 'fall' || (beat.type === 'over' && (beat.how === 'tunnel' || beat.at === 100));

const signOf = ({ slowed, charged, resilient, strides }) => `${slowed} ${charged} ${resilient} ${strides}`;

export const scenesOf = (beats) => {
  const scenes = [];
  let roll;
  let jump;
  let from;
  let ready = null;
  for (const [i, beat] of beats.entries()) {
    const last = scenes[i - 1];
    const before = beats[Math.max(0, i - 1)];
    const { type, actor } = beat;
    if (type === 'ready') { ready = i; from = beat.racers[actor]; roll = undefined; jump = undefined; }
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
      return { pose, journey, step, at: state.at, sign, statuses: was?.sign === sign ? was.statuses : statusesOf(worn), slowed, charged, strides };
    });

    const afterRoll = type === 'move' && before.type === 'roll';
    const afterJump = before.type === 'jump' && (type === 'over' || type === 'fall');
    let throwing = null;
    if (type === 'ready' || type === 'roll') throwing = { key: ready, beat, landed: type === 'roll', leaving: false, racers: beat.racers };
    else if (type === 'jump') throwing = { key: i, beat, landed: true, leaving: false, racers: beat.racers };
    else if (afterRoll || afterJump) throwing = { ...last.throwing, leaving: true };

    scenes.push({
      mounts, throwing,
      reach: type === 'ready' ? { key: i, ready: beat, roll: null, from } : type === 'roll' ? { ...last.reach, roll: beat } : afterRoll ? last.reach : null,
      since: type === 'move' ? roll : afterJump ? beats[jump] : type === 'roll' ? beat : undefined,
      dice: type === 'ready' ? `ready${i}` : type === 'jump' || afterJump ? `jump${jump}` : `roll${ready}`,
      lasting: beats.slice(Math.max(0, i - LINGER), i + 1).map((b, n, list) => ({ key: i - list.length + 1 + n, beat: b })).filter(({ beat: b }) => LASTS.has(b.type)),
      roar: roars(beat) || (i > 0 && roars(before)),
    });
  }
  return scenes;
};

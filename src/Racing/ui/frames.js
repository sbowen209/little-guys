/**
 * @file ui/frames.js
 * @description Turns the beats of a race (rules/race.js) into what the screen shows one after
 * another, and how long each stays at 1x. Nothing is decided here.
 *
 *   frame = {
 *     type      gate | lineup | rolloff | roll | run | stop | jump | leap | final | end
 *     beat      the beat it shows
 *     racer     whose doing it is, 0 or 1
 *     roll      the last roll of this turn, which stays in sight while it plays out
 *     states    both racers as they are to be shown
 *     places    where both are drawn at the end of the frame
 *     from      where `racer` is drawn at the start of it
 *   }
 *
 * Where a racer is drawn differs from its space round a jump: it stops just before the hedge to
 * roll, and lands beyond it.
 */

import { SKID } from '../rules/race.js';
import { TRACK, isLastTurn, onLap } from '../rules/track.js';

/** A mount is about this many spaces long from its middle to its nose. */
const NOSE = 3.4;
/** How far it runs on after the finish. */
const RUN_OUT = 5;

export function framesOf(beats) {
  const frames = [];
  let places = [0, 0];
  let states = beats[0].states;
  let roll = null;
  let finalTurn = false;
  const show = (type, beat, { to, told = beat.states, ...more } = {}) => {
    const from = places[beat.racer];
    if (to !== undefined) places = places.map((at, i) => (i === beat.racer ? to : at));
    states = told;
    frames.push({ type, beat, racer: beat.racer ?? null, round: beat.round, roll, states, places, from, ...more });
  };

  for (const [i, beat] of beats.entries()) {
    const next = beats[i + 1];
    if (beat.type === 'roll') {
      roll = beat;
      show('roll', beat);
    } else if (beat.type === 'run') {
      const at = places[beat.racer];
      const to = beat.ends === 'jump' ? Math.max(at, beat.to - NOSE) : beat.ends === 'finish' ? beat.to + RUN_OUT : beat.to;
      show('run', beat, { to });
      if (beat.lost > 0) show('stop', beat, { skid: beat.lost >= SKID });
      if (!finalTurn && isLastTurn(onLap(beat.to))) {
        finalTurn = true;
        show('final', beat);
      }
    } else if (beat.type === 'jump') {
      if (beat.result !== 'tunnel') {
        roll = beat;
        // What comes of it is shown once it has landed.
        show('jump', beat, { told: states });
      }
      const goesOn = next?.type === 'run' && next.racer === beat.racer;
      const cleared = beat.result === 'clear' || beat.result === 'tunnel';
      show('leap', beat, { to: cleared && goesOn ? Math.min(beat.space + NOSE, next.to) : beat.space });
    } else show(beat.type, beat);
  }
  return frames;
}

/** How long a run takes at 1x: longer for more spaces, but never dull. */
export const runTime = ({ from, places, racer }) => Math.min(1500, 300 + Math.abs(places[racer] - from) * 48);

export const holdOf = (frame) => {
  switch (frame.type) {
    case 'gate': return 1000;
    case 'lineup': return 1900;
    case 'rolloff': return 2000;
    case 'roll': return 1080;
    case 'run': return runTime(frame) + (frame.beat.ends === 'jump' ? 60 : 180);
    case 'stop': return frame.skid ? 1050 : 650;
    case 'jump': return 1150;
    case 'leap': return frame.beat.result === 'clear' || frame.beat.result === 'tunnel' ? 720 : 1350;
    case 'final': return 1100;
    default: return 2600;
  }
};

export const raceSeconds = (frames) => frames.reduce((sum, frame) => sum + holdOf(frame), 0) / 1000;

/** Who is ahead and by how much. `leader` is null when they are level. */
export const leadOf = ([a, b]) => ({ leader: a.position === b.position ? null : a.position > b.position ? 0 : 1, by: Math.abs(a.position - b.position) });

/** How much of the race is behind a racer, from 0 to 1. */
export const progress = ({ position }) => Math.min(1, position / TRACK.length);

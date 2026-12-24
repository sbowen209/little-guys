/**
 * @file ui/usePlayback.js
 * @description Plays a list of beats in real time. One animation-frame loop, so a
 * change of speed takes effect at once and nothing keeps running after unmount.
 * A new fight is a new component key, so there is no reset path.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { holdFor } from './timing.js';

export const SPEEDS = [1, 2, 4];

export function usePlayback(beats, { startSpeed = 1 } = {}) {
  const last = beats.length - 1;
  const [index, setIndex] = useState(0);
  const [speed, setSpeed] = useState(startSpeed);
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  const live = useRef({ index: 0, elapsed: 0, speed: startSpeed, paused: false });

  useEffect(() => { live.current.speed = speed; }, [speed]);
  useEffect(() => { live.current.paused = paused; }, [paused]);

  useEffect(() => {
    let frame = 0;
    let then = performance.now();
    const tick = (now) => {
      const state = live.current;
      // Capped, so coming back from a hidden tab does not fast-forward the fight.
      const delta = Math.min(now - then, 200);
      then = now;
      if (!state.paused) {
        state.elapsed += delta * state.speed;
        const before = state.index;
        while (state.index < last && state.elapsed >= holdFor(beats[state.index])) {
          state.elapsed -= holdFor(beats[state.index]);
          state.index += 1;
        }
        if (state.index !== before) setIndex(state.index);
        if (state.index === last && state.elapsed >= holdFor(beats[last])) {
          setFinished(true);
          return;
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [beats, last]);

  const skip = useCallback(() => {
    live.current.index = last;
    live.current.elapsed = 0;
    live.current.paused = false;
    setPaused(false);
    setIndex(last);
  }, [last]);

  return { index, beat: beats[index], speed, setSpeed, paused, setPaused, finished, skip };
}

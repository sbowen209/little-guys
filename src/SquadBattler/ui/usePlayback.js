/**
 * @file ui/usePlayback.js
 * @description Plays a list of beats in real time. It sleeps until the next beat is due, so
 * between beats the page has nothing to do and the browser moves everything by itself. A change
 * of speed takes effect at once, a hidden page waits, and nothing keeps running after unmount.
 * A new fight is a new component key, so there is no reset path.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { holdFor } from './timing.js';

export const SPEEDS = [1, 2, 4];
/** A beat that comes late shortens the next one, but by no more than this many milliseconds. */
const MOST_LATE = 200;

/** `hold(beat)` is how long a beat stays at 1x. It must not change between renders. */
export function usePlayback(beats, { startSpeed = 1, hold = holdFor } = {}) {
  const last = beats.length - 1;
  const [index, setIndex] = useState(0);
  const [speed, setSpeed] = useState(startSpeed);
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  /** The beat on screen, and how much of its time has gone, counted at 1x. */
  const at = useRef({ index: 0, spent: 0 });

  // Runs again for every change of beat, speed or pause. The part of a beat that has gone is kept.
  useEffect(() => {
    let timer = 0;
    let since = 0;
    /** The beat being slept through. Skipping puts a new one in `at`, which this must not touch. */
    let current = at.current;
    const sleep = () => {
      current = at.current;
      since = performance.now();
      timer = setTimeout(wake, Math.max(0, hold(beats[at.current.index]) - at.current.spent) / speed);
    };
    const stop = () => {
      if (!timer) return;
      clearTimeout(timer);
      timer = 0;
      current.spent += (performance.now() - since) * speed;
    };
    const wake = () => {
      stop();
      const now = at.current;
      if (now.index === last) { setFinished(true); return; }
      let left = Math.min(now.spent - hold(beats[now.index]), MOST_LATE * speed);
      now.index += 1;
      while (now.index < last && left >= hold(beats[now.index])) {
        left -= hold(beats[now.index]);
        now.index += 1;
      }
      now.spent = Math.max(0, left);
      setIndex(now.index);
      sleep();
    };
    const look = () => { if (document.hidden) stop(); else if (!timer) sleep(); };
    if (paused || finished) return undefined;
    look();
    document.addEventListener('visibilitychange', look);
    return () => { document.removeEventListener('visibilitychange', look); stop(); };
  }, [beats, last, speed, paused, finished, index, hold]);

  const skip = useCallback(() => {
    at.current = { index: last, spent: 0 };
    setPaused(false);
    setIndex(last);
  }, [last]);

  return { index, beat: beats[index], speed, setSpeed, paused, setPaused, finished, skip };
}

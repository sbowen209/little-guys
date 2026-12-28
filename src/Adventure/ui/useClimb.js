/**
 * @file ui/useClimb.js
 * @description The run on screen. The rules decide what happens at once, and it is stored at once, so a refresh cannot
 * undo a bad roll. What you see waits for the dice: until `moment` is null again, `run` is still the run from before.
 *
 *   moment = null, or { kind: 'rolling' } then { kind: 'landed', what }, or { kind: 'striking' }, or { kind: 'walking' }
 *   last   = { choice, beats, before }     what the last choice did
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { topLevel } from '../data/heroes.js';
import { ZONES } from '../data/swamp.js';
import { diceFrom } from '../rules/dice.js';
import { act, choices, newRun } from '../rules/run.js';
import { loadRun, storeRun } from '../save/device.js';
import { fetchArt, zoneArt } from './art.js';

const roll = diceFrom(Math.random);
const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** What to show before the result, and for how long. */
const momentsFor = (choice, beats) => {
  if (choice === 'roll') return [[{ kind: 'rolling' }, 800], [{ kind: 'landed', what: beats[0].what }, 620]];
  if (choice === 'attack') return [[{ kind: 'striking' }, 560]];
  if (choice === 'home') return [];
  return [[{ kind: 'walking' }, 380]];
};

export function useClimb() {
  const [run, setRun] = useState(loadRun);
  const [last, setLast] = useState(null);
  const [moment, setMoment] = useState(null);
  const timer = useRef(null);
  const busy = useRef(false);
  useEffect(() => () => clearTimeout(timer.current), []);

  /** The next level's three maps, as soon as you can go there. */
  const { clear, level } = run ?? {};
  useEffect(() => {
    if (clear || level === 0) fetchArt(...(level < 5 ? ZONES.map((zone) => zoneArt(`${level + 1}${zone}`)) : [zoneArt('goal')]));
  }, [clear, level]);

  const begin = useCallback((hero) => {
    const fresh = newRun(hero, topLevel(hero));
    storeRun(fresh);
    setLast(null);
    setRun(fresh);
  }, []);

  const leave = useCallback(() => {
    storeRun(null);
    setLast(null);
    setRun(null);
  }, []);

  const choose = useCallback((choice) => {
    if (busy.current || !choices(run).includes(choice)) return;
    busy.current = true;
    const { run: next, beats } = act(run, choice, roll);
    storeRun(next);
    const queue = momentsFor(choice, beats);
    const pace = isStill() ? 0.45 : 1;
    const step = () => {
      const now = queue.shift();
      if (now) {
        setMoment(now[0]);
        timer.current = setTimeout(step, now[1] * pace);
        return;
      }
      busy.current = false;
      setMoment(null);
      setLast({ choice, beats, before: run });
      setRun(next);
    };
    step();
  }, [run]);

  return { run, last, moment, choose, begin, leave };
}

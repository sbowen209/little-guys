/**
 * @file ui/useClimb.js
 * @description The run on screen. The rules decide what happens at once, and it is stored at once, so a refresh cannot
 * undo a bad roll. What you see waits for the dice: until `moment` is null again, `run` is still the run from before.
 *
 *   moment = null, or { kind: 'rolling' } then { kind: 'landed', what }, or { kind: 'scene', scene }, or { kind: 'walking' }
 *            A round of a fight is a list of scenes, see scenes.js
 *   last   = { choice, beats, before }     what the last choice did
 *   log    = every round of this fight so far, as `last`, the newest first
 *   pace   = { speed, byHand }             how fast fights go, and whether you start each round yourself
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { topLevel } from '../data/heroes.js';
import { ZONES } from '../data/swamp.js';
import { diceFrom } from '../rules/dice.js';
import { act, choices, newRun } from '../rules/run.js';
import { loadPace, loadRun, storePace, storeRun } from '../save/device.js';
import { enemyArt, fetchArt } from './art.js';
import { FIGHTS } from '../data/swamp.js';
import { scenesFor } from './scenes.js';

const roll = diceFrom(Math.random);
const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** What to show before the result, and for how long. */
const momentsFor = (choice, beats, run) => {
  if (choice === 'roll') return [[{ kind: 'rolling' }, 800], [{ kind: 'landed', what: beats[0].what }, 620]];
  if (choice === 'attack') return scenesFor(beats, run.fight).map((scene) => [{ kind: 'scene', scene }, scene.ms]);
  if (choice === 'home') return [];
  return [[{ kind: 'walking' }, 380]];
};

export function useClimb() {
  const [run, setRun] = useState(loadRun);
  const [last, setLast] = useState(null);
  const [log, setLog] = useState([]);
  const [moment, setMoment] = useState(null);
  const [pace, setPaceState] = useState(loadPace);
  const speed = useRef(pace.speed);
  const timer = useRef(null);
  /** What is being shown and what comes after it: { next, last }, or null when nothing is. */
  const ahead = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const setPace = useCallback((next) => {
    speed.current = next.speed;
    storePace(next);
    setPaceState(next);
  }, []);

  /** The enemies of the next level, as soon as you can go there. */
  const { clear, level } = run ?? {};
  useEffect(() => {
    if ((clear || level === 0) && level < 5) fetchArt(...ZONES.flatMap((zone) => FIGHTS[`${level + 1}${zone}`].map(({ name }) => enemyArt(name).src)));
  }, [clear, level]);

  const show = useCallback((next, now, rounds) => {
    ahead.current = null;
    setMoment(null);
    setLast(now);
    setLog((before) => (now.choice === 'attack' ? [...rounds, ...before] : []));
    setRun(next);
  }, []);

  const begin = useCallback((hero) => {
    const fresh = newRun(hero, topLevel(hero));
    storeRun(fresh);
    setLast(null);
    setLog([]);
    setRun(fresh);
  }, []);

  const leave = useCallback(() => {
    storeRun(null);
    setLast(null);
    setLog([]);
    setRun(null);
  }, []);

  const choose = useCallback((choice) => {
    if (ahead.current || !choices(run).includes(choice)) return;
    const { run: next, beats } = act(run, choice, roll);
    storeRun(next);
    const now = { choice, beats, before: run };
    ahead.current = { next, now };
    const queue = momentsFor(choice, beats, run);
    const still = isStill() ? 0.45 : 1;
    const step = () => {
      const [shown, ms] = queue.shift() ?? [];
      if (!shown) { show(next, now, [now]); return; }
      setMoment(shown);
      timer.current = setTimeout(step, (ms * still) / (choice === 'attack' ? speed.current : 1));
    };
    step();
  }, [run, show]);

  /** Straight to the end of the fight, and of whatever comes after it. */
  const rush = useCallback(() => {
    clearTimeout(timer.current);
    let { next, now } = ahead.current ?? { next: run, now: null };
    const rounds = now ? [now] : [];
    while (next.fight) {
      const { run: after, beats } = act(next, 'attack', roll);
      now = { choice: 'attack', beats, before: next };
      rounds.unshift(now);
      next = after;
    }
    if (!now) return;
    storeRun(next);
    show(next, now, rounds);
  }, [run, show]);

  return { run, last, log, moment, pace, setPace, choose, rush, begin, leave };
}

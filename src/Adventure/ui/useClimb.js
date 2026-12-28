/**
 * @file ui/useClimb.js
 * @description The run on screen. The rules decide what happens at once, and it is stored at once, so a refresh cannot undo a bad
 * roll. What you see waits for the show: until a moment says `commit`, or all of them are over, `run` is still the run from before.
 *
 *   moment = null, or one of moments.js
 *   last   = { choice, beats, before }     what the last choice did
 *   log    = every round of this fight so far, as `last`, the newest first
 *   pace   = { speed, byHand }             how fast fights go, and whether you start each round yourself
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { topLevel } from '../data/heroes.js';
import { diceFrom } from '../rules/dice.js';
import { act, choices, newRun } from '../rules/run.js';
import { loadKept, loadPace, loadRun, storePace, storeRun } from '../save/device.js';
import { momentsFor } from './moments.js';

const roll = diceFrom(() => Math.random());
const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useClimb() {
  const [run, setRun] = useState(loadRun);
  const [last, setLast] = useState(null);
  const [log, setLog] = useState([]);
  const [moment, setMoment] = useState(null);
  const [pace, setPaceState] = useState(loadPace);
  const speed = useRef(pace.speed);
  const timer = useRef(null);
  /** What is being shown and what comes after it: { next, now, step }, or null when nothing is. */
  const ahead = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  // While building: puts the page in any moment, to look at it.
  useEffect(() => { if (import.meta.env?.DEV) Object.assign(window, { climb: { setRun, setMoment, setLast } }); }, []);

  const setPace = useCallback((next) => {
    speed.current = next.speed;
    storePace(next);
    setPaceState(next);
  }, []);

  const commit = useCallback((next, now, rounds) => {
    setLast(now);
    setLog((before) => (now.choice === 'attack' ? [...rounds, ...before] : []));
    setRun(next);
  }, []);

  /** Plays the moments one after the other. The new run shows from the first that says so, or at the end. */
  const play = useCallback((queue, next, now, rounds, isFight) => {
    const still = isStill() ? 0.45 : 1;
    let shown = false;
    const show = () => { if (!shown) commit(next, now, rounds); shown = true; };
    const step = () => {
      clearTimeout(timer.current);
      const here = queue.shift();
      if (!here) { ahead.current = null; show(); setMoment(null); return; }
      if (here.commit) show();
      const ms = (here.ms * still) / (isFight && here.kind === 'scene' ? speed.current : 1);
      setMoment({ ...here, ms });
      timer.current = setTimeout(step, ms);
    };
    ahead.current = { next, now, step };
    step();
  }, [commit]);

  const begin = useCallback((hero) => {
    const fresh = newRun(hero, topLevel(hero), loadKept());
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
    play(momentsFor(choice, beats, run, next), next, now, [now], choice === 'attack');
  }, [run, play]);

  /** On to the next moment at once. */
  const hurry = useCallback(() => ahead.current?.step(), []);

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
    play(momentsFor('attack', now.beats, now.before, next).filter(({ kind }) => kind !== 'scene'), next, now, rounds, true);
  }, [run, play]);

  return { run, last, log, moment, pace, setPace, choose, hurry, rush, begin, leave };
}

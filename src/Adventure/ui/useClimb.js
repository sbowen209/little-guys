/**
 * @file ui/useClimb.js
 * @description The run on screen. The rules decide what happens at once, and it is stored at once, so a refresh cannot undo a bad
 * roll. What you see waits for the show: until a moment says `commit`, or all of them are over, `run` is still the run from before.
 *
 *   moment = null, or one of moments.js
 *   last   = { choice, beats, before }     what the last choice did
 *   log    = every round of this fight so far, as `last`, the newest first
 *   book   = levels, hauls and cycles, see rules/book.js
 *   pace   = { speed, byHand }             how fast fights go, and whether you start each round yourself
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { chooseDifficulty, during, keptFor, nextCycle, record } from '../rules/book.js';
import { diceFrom } from '../rules/dice.js';
import { act, choices, newRun, offerAllies } from '../rules/run.js';
import { loadBook, loadPace, loadRun, onOtherTab, storeBook, storePace, storeRun } from '../save/device.js';
import { isBlow, momentsFor } from './moments.js';

const roll = diceFrom(() => Math.random());
/** What was rolled is stored before it is shown, so a show that fails must not hold up the game. */
const showOf = (...what) => { try { return momentsFor(...what); } catch (error) { console.error(error); return []; } };
/** One picture of each moment does not need as long as the show of it. */
const STILL = 0.6;
/** Whoever taps to get on taps once too often, and that tap must not choose anything. */
const TOO_SOON = 350;
const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useClimb() {
  const [run, setRun] = useState(loadRun);
  const [book, setBook] = useState(loadBook);
  const [last, setLast] = useState(null);
  const [log, setLog] = useState([]);
  const [moment, setMoment] = useState(null);
  const [pace, setPaceState] = useState(loadPace);
  /** A stored run that nobody can go on with: ui/Net.jsx catches it, and offers to let it go. */
  const [broken, setBroken] = useState(null);
  if (broken) throw broken;
  const speed = useRef(pace.speed);
  const timer = useRef(null);
  /** What is being shown and what comes after it: { next, now, step }, or null when nothing is. */
  const ahead = useRef(null);
  const tapped = useRef(-TOO_SOON);
  useEffect(() => () => clearTimeout(timer.current), []);
  // While building: puts the page in any moment, to look at it.
  useEffect(() => { if (import.meta.env?.DEV) Object.assign(window, { climb: { setRun, setMoment, setLast, setBook } }); }, []);

  useEffect(() => onOtherTab(() => {
    clearTimeout(timer.current);
    ahead.current = null;
    setMoment(null);
    setLast(null);
    setLog([]);
    setRun(loadRun());
    setBook(loadBook());
  }), []);

  const setPace = useCallback((next) => {
    speed.current = next.speed;
    storePace(next);
    setPaceState(next);
  }, []);

  const commit = useCallback((next, now, rounds) => {
    setLast(now);
    setLog((before) => (isBlow(now.choice) ? [...rounds, ...before] : []));
    setRun(next);
  }, []);

  /** Plays the moments one after the other. The new run shows from the first that says so, or at the end. */
  const play = useCallback((queue, next, now, rounds, isFight) => {
    const still = isStill() ? STILL : 1;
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

  /** Stores a run the moment the dice have fallen. One that is over goes in the book in the same breath, so it cannot count twice. */
  const keep = useCallback((next) => {
    let after = during(book, next);
    if (next.end) { const done = record(book, next, roll); after = done.book; next.news = done.news; }
    storeRun(next);
    storeBook(after);
    setBook(after);
  }, [book]);

  const begin = useCallback((hero) => {
    const fresh = offerAllies(newRun(hero, book.heroes[hero].level, keptFor(book, hero)), roll);
    keep(fresh);
    setLast(null);
    setLog([]);
    setRun(fresh);
  }, [book, keep]);

  const turnOver = useCallback(() => {
    const after = nextCycle(book);
    storeBook(after);
    setBook(after);
  }, [book]);

  const setDifficulty = useCallback((step) => {
    const after = chooseDifficulty(book, step);
    storeBook(after);
    setBook(after);
  }, [book]);

  const leave = useCallback(() => {
    storeRun(null);
    setLast(null);
    setLog([]);
    setRun(null);
  }, []);

  const choose = useCallback((choice) => {
    if (ahead.current || performance.now() - tapped.current < TOO_SOON || !choices(run).includes(choice)) return;
    let done;
    try { done = act(run, choice, roll); keep(done.run); } catch (error) { setBroken(error); return; }
    const { run: next, beats } = done;
    const now = { choice, beats, before: run };
    play(showOf(choice, beats, run, next), next, now, [now], isBlow(choice));
  }, [run, play, keep]);

  /** On to the next moment at once. */
  const hurry = useCallback(() => { tapped.current = performance.now(); ahead.current?.step(); }, []);

  /** Straight to the end of the fight, and of whatever comes after it. */
  const rush = useCallback(() => {
    clearTimeout(timer.current);
    let { next, now } = ahead.current ?? { next: run, now: null };
    const rounds = now ? [now] : [];
    try {
      while (next.fight) {
        const { run: after, beats } = act(next, 'attack', roll);
        now = { choice: 'attack', beats, before: next };
        rounds.unshift(now);
        next = after;
      }
      if (!now) return;
      // One that is over already went in the book when its last round was rolled.
      if (!next.news) keep(next);
    } catch (error) { setBroken(error); return; }
    play(showOf('attack', now.beats, now.before, next).filter(({ kind }) => kind !== 'scene'), next, now, rounds, true);
  }, [run, play, keep]);

  return { run, book, turnOver, setDifficulty, last, log, moment, pace, setPace, choose, hurry, rush, begin, leave };
}

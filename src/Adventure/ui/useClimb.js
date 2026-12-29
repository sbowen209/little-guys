/**
 * @file ui/useClimb.js
 * @description The run on screen. The rules decide what happens at once, and it is stored at once, so a refresh cannot undo a bad
 * roll. What you see waits for the show: until a moment says `commit`, or all of them are over, `run` is still the run from before.
 *
 *   moment = null, or one of moments.js
 *   last   = { choice, beats, before, page }     what the last choice did, and what there is still to read of it beside the next question
 *   log    = every round of this fight so far, as `last`, the newest first
 *   book   = levels, hauls and cycles, see rules/book.js
 *   pace   = { speed, byHand }                    how fast fights go, and whether you start each round yourself
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { chooseDifficulty, during, keptFor, nextCycle, pardon, record } from '../rules/book.js';
import { diceFrom } from '../rules/dice.js';
import { act, beginRun, choices } from '../rules/run.js';
import { loadBook, loadPace, loadRun, onOtherTab, storeBook, storePace, storeRun } from '../save/device.js';
import { isBlow, showFor } from './moments.js';
import { STAYS } from './roulette.js';

const roll = diceFrom(() => Math.random());
/** What was rolled is stored before it is shown, so a show that fails must not hold up the game. */
const showOf = (...what) => { try { return showFor(...what); } catch (error) { console.error(error); return { moments: [], page: null }; } };
/** One picture of each moment does not need as long as the show of it. */
const STILL = 0.6;
/** Whoever taps to get on taps once too often, and that tap must not choose anything. */
const TOO_SOON = 350;
/** A tap while the light still goes round puts it where it stays, and so long there is to see where that is. */
const SETTLED = 900;
const GOES_ROUND = ['tokens', 'roulette', 'paths'];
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
  /** What is being shown and what comes after it: { next, now, step, here, began, waits }, or null when nothing is. */
  const ahead = useRef(null);
  const tapped = useRef(-TOO_SOON);
  /** Every moment has a number, so that two of a kind after each other are two on the page as well. */
  const counted = useRef(0);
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

  /** Plays the moments one after the other. The new run shows from the first that says so, or at the end. One that `waits` stays until somebody goes on. */
  const play = useCallback((queue, next, now, rounds) => {
    const still = isStill() ? STILL : 1;
    let shown = false;
    const it = { next, now };
    const show = () => { if (!shown) commit(next, now, rounds); shown = true; };
    it.step = () => {
      clearTimeout(timer.current);
      const here = queue.shift();
      if (!here) { ahead.current = null; show(); setMoment(null); return; }
      if (here.commit) show();
      const ms = (here.ms * still) / (here.kind === 'scene' ? speed.current : 1);
      Object.assign(it, { here, ms, began: performance.now(), waits: Boolean(here.waits), isSettled: false, show });
      counted.current += 1;
      setMoment({ ...here, ms, nth: counted.current });
      if (!here.waits) timer.current = setTimeout(it.step, ms);
    };
    ahead.current = it;
    it.step();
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
    const fresh = beginRun(hero, book.heroes[hero].level, keptFor(book, hero), roll);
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

  const forgive = useCallback((id) => {
    const after = pardon(book, id);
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
    let from = run;
    // While something waits to be read, what it was can be rolled once more.
    if (ahead.current) { if (!ahead.current.waits || !ahead.current.here.again?.includes(choice)) return; from = ahead.current.next; }
    if (performance.now() - tapped.current < TOO_SOON || !choices(from).includes(choice)) return;
    ahead.current?.show();
    ahead.current = null;
    let done;
    try { done = act(from, choice, roll); keep(done.run); } catch (error) { setBroken(error); return; }
    const { run: next, beats } = done;
    const { moments, page } = showOf(choice, beats, from, next);
    const now = { choice, beats, before: from, page };
    play([...moments], next, now, [now]);
  }, [run, play, keep]);

  /** On to the next moment at once. While a light still goes round, first to where it stays. What waits has a button of its own. */
  const hurry = useCallback(() => {
    const it = ahead.current;
    if (!it || it.waits) return;
    tapped.current = performance.now();
    if (GOES_ROUND.includes(it.here.kind) && !it.isSettled && performance.now() - it.began < it.ms * STAYS) {
      it.isSettled = true;
      clearTimeout(timer.current);
      setMoment((here) => here && { ...here, isSettled: true });
      timer.current = setTimeout(it.step, SETTLED);
      return;
    }
    it.step();
  }, []);
  /** The button under what waits. */
  const goOn = useCallback(() => { if (ahead.current?.waits) ahead.current.step(); }, []);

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
    const { moments, page } = showOf('attack', now.beats, now.before, next);
    play(moments.filter(({ kind }) => kind !== 'scene'), next, { ...now, page }, rounds);
  }, [run, play, keep]);

  return { run, book, turnOver, forgive, setDifficulty, last, log, moment, pace, setPace, choose, hurry, goOn, rush, begin, leave };
}

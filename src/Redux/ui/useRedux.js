/**
 * @file ui/useRedux.js
 * @description The book and the run on screen. The rules decide at once, and that is stored at once, so a refresh cannot undo a bad roll. What a choice
 * brought to look at, such as a fight, is handed back to whoever asked. Everything is kept in this browser, apart from the Swamp that is online.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { addExp, addStock, assign, beginCycle, choose, confirmArmies, dealAgain, during, keepHome, letOut, mend, moveTo, newBook, nextCycle, pardon, record, sendOff, setArmies, setExp, setStock, toggleUpgrade } from '../rules/book.js';
import { act, mendRun } from '../rules/run.js';
import { fishOn, leavePond, openPond } from '../rules/pond.js';

const [BOOK, RUN] = ['swamp_redux_book_v1', 'swamp_redux_run_v1'];
export const roll = (n) => 1 + Math.floor(Math.random() * n);
const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const write = (key, value) => { try { if (value) localStorage.setItem(key, JSON.stringify(value)); else localStorage.removeItem(key); } catch { /* Storage can be off; the game still works. */ } };
/** A run from an older version of this beta may have units that are gone. Then it is let go. */
const isSound = (run) => Boolean(run?.army && run.support && [...run.army, ...(run.here?.foes ?? [])].every(({ id }) => unitDef(id)));

export const letRunGo = () => write(RUN, null);

export function useRedux() {
  const [book, setBook] = useState(() => mend(read(BOOK)));
  const [run, setRun] = useState(() => { const old = read(RUN); return isSound(old) ? mendRun(old) : null; });
  // Two answers can come before the page is drawn again, so what counts is here.
  const now = useRef({ book, run });
  const keep = useCallback((next, nextRun = now.current.run) => {
    now.current = { book: next, run: nextRun };
    write(BOOK, next);
    write(RUN, nextRun);
    setBook(next);
    setRun(nextRun);
  }, []);
  // While building: puts the page in any state, to look at it.
  useEffect(() => { if (import.meta.env?.DEV) Object.assign(window, { redux: { keep, now } }); }, [keep]);

  /** Does something in the run. Returns what there is to show. */
  const go = useCallback((what, args) => {
    const { book: before, run: from } = now.current;
    const { run: next, show } = act(from, what, args, roll);
    if (next.phase === 'end' && !next.news) { const { book: after, news } = record(before, next, roll); keep(after, { ...next, news }); } else keep(during(before, next), next);
    return show;
  }, [keep]);

  /** Fishing without a run. What is caught in earnest is stored at once. */
  const fish = useCallback((what, args) => { const { book: after, show } = fishOn(now.current.book, what, args, roll); keep(after); return show; }, [keep]);

  const turn = useCallback((how, ...args) => keep(how(now.current.book, ...args)), [keep]);
  return {
    book, run, go, fish,
    goFishing: (mode, choice) => turn((it) => ({ ...it, pond: openPond(it, mode, choice) })), goBack: () => turn(leavePond),
    begin: () => turn(beginCycle, roll), deal: () => turn(dealAgain, roll), choose: (id) => turn(choose, id), moveTo: (id, at) => turn(moveTo, id, at),
    setArmies: (armies) => turn(setArmies, armies), letOut: (id) => turn(letOut, id),
    /** Returns why not, or who came in its place. */
    keepHome: useCallback((id) => { const { book: after, ...told } = keepHome(now.current.book, id, roll); if (after) keep(after); return told; }, [keep]),
    setStock: (item, n) => turn(setStock, item, n), addStock: (item, by) => turn(addStock, item, by), setExp: (id, n) => turn(setExp, id, n), addExp: (id, by) => turn(addExp, id, by),
    confirm: () => turn(confirmArmies), assign: (id, biome) => turn(assign, id, biome), pardon: (id) => turn(pardon, id), turnOver: () => turn(nextCycle, roll),
    toggle: (id, at) => turn(toggleUpgrade, id, at),
    back: (stage) => turn((it) => ({ ...it, stage })),
    /** The next hero sets out. */
    send: useCallback(() => { const { book: after, run: fresh } = sendOff(now.current.book, roll); keep(after, fresh); }, [keep]),
    leave: useCallback(() => keep(now.current.book, null), [keep]),
    /** The teams of a free battle: `how` makes a new book of the old one. */
    battle: turn,
    startOver: useCallback(() => keep(newBook(), null), [keep]),
  };
}

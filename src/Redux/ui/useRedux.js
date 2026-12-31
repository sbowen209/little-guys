/**
 * @file ui/useRedux.js
 * @description The book and the run on screen. The rules decide at once, and that is stored at once, so a refresh cannot undo a bad roll. What a choice
 * brought to look at, such as a fight, is handed back to whoever asked. Everything is kept in this browser (save/device.js), apart from the Swamp that is online.
 * The canon game goes to the cloud as well: `onKeep` hears about everything that changes (useCanon.js).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { addExp, addStock, assign, beginCycle, choose, confirmArmies, dealAgain, during, keepHome, letOut, moveTo, newBook, nextCycle, pardon, record, sendOff, setArmies, setExp, setStock, toggleUpgrade } from '../rules/book.js';
import { act } from '../rules/run.js';
import { fishOn, leavePond, openPond } from '../rules/pond.js';
import { loadGame, storeGame } from '../save/device.js';

export const roll = (n) => 1 + Math.floor(Math.random() * n);

/** `slot` is which of the two games on this device it is, 'own' or 'canon', and `load` gets it. */
export function useRedux({ slot = 'own', load = () => loadGame(slot), onKeep = null } = {}) {
  const [first] = useState(load);
  const [book, setBook] = useState(first.book);
  const [run, setRun] = useState(first.run);
  // Two answers can come before the page is drawn again, so what counts is here.
  const now = useRef({ book, run });
  /** A page that has made way for a newer game has nothing more to say. */
  const isHere = useRef(true);
  useEffect(() => { isHere.current = true; return () => { isHere.current = false; }; }, []);
  const keep = useCallback((next, nextRun = now.current.run) => {
    if (!isHere.current) return;
    now.current = { book: next, run: nextRun };
    // First that there is something to send, and then what: if the page is closed in between, nothing is forgotten.
    onKeep?.(now.current);
    storeGame(slot, now.current);
    setBook(next);
    setRun(nextRun);
  }, [slot, onKeep]);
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

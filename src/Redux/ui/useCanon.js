/**
 * @file ui/useCanon.js
 * @description Which game is open on this device: its own, or the canon save that everybody shares (save/canon.js). It says which page comes before the game, if any.
 *
 *   page   'looking'   the cloud has not answered yet             'opening'   the same, after somebody asked for the canon game: what comes in goes straight on screen
 *          'warning'   there is a canon save, and this device did not make it
 *          'make'      make this device's game the canon one         'about'   which game this is, and the way to the other      'mine'   the same for this device's own
 *          'watching'  another device has played. In a run some things begin by themselves, so nothing is on screen until somebody says to go on here
 *          'clash'     two devices played at once                     'away'    the cloud does not answer        'old'   this page is older than the save
 *          null        the game itself
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { canonApi, cloudAvailable } from '../../cloud/api.js';
import { newBook } from '../rules/book.js';
import { aboutOf, createCanon } from '../save/canon.js';
import { hasGame, hasRead, loadGame, loadLink, openSlot, readied, setAside, storeGame, storeLink, storeRead, storeSlot } from '../save/device.js';

/** Set in .env.production. Development has none unless .env.local says so, and then there is only the game of this device. */
const CODE = import.meta.env.VITE_CANON_SAVE;
const isThere = Boolean(cloudAvailable && CODE);
/** How often to look whether another device has played, and how long somebody who has not chosen yet waits for an answer, in milliseconds. */
const [EVERY, PATIENCE] = [20_000, 5000];
/** Once the cloud has answered there is nothing to wait for. */
const unlessWaiting = (page) => (page === 'looking' || page === 'opening' ? null : page);
const isVisible = () => document.visibilityState === 'visible';

export function useCanon() {
  const [slot, setSlot] = useState(() => (isThere && openSlot()) || 'own');
  const [page, setPage] = useState(() => (isThere && openSlot() !== 'own' ? 'looking' : null));
  /** What is in the cloud, as far as this device knows: see look() and onState in save/canon.js. */
  const [cloud, setCloud] = useState({ status: null });
  /** One more with every game that comes in, so that the page starts anew with it. */
  const [turn, setTurn] = useState(0);
  const [quiet, setQuiet] = useState(null);
  const [canon] = useState(() => (isThere ? createCanon({
    api: canonApi, code: CODE, link: loadLink(), game: hasGame('canon') ? loadGame('canon') : null, storeLink, setAside, onState: setCloud,
    // At once, so that nobody can press anything on the page of the game before it.
    adopt: (game, seconds) => {
      storeGame('canon', { ...game, book: { ...game.book, battle: loadGame('canon').book.battle } });
      flushSync(() => { setTurn((n) => n + 1); setQuiet(seconds); setPage((now) => (now === 'opening' ? now : 'watching')); });
    },
  }) : null));

  /** Opens the canon save, once whoever is here knows what it is. */
  const open = useCallback(async (byHand = true) => {
    setPage(byHand ? 'opening' : 'looking');
    storeRead();
    await canon.sync(true);
    storeSlot('canon');
    setSlot('canon');
    setPage(unlessWaiting);
  }, [canon]);

  useEffect(() => {
    if (!canon) return undefined;
    let isOn = true;
    const chosen = openSlot();
    const start = async () => {
      if (chosen === 'canon' && (canon.isMaker() || hasRead())) { await open(false); return; }
      const slow = new Promise((done) => { setTimeout(() => done({ status: 'offline' }), PATIENCE); });
      const found = await (chosen ? canon.look() : Promise.race([canon.look(), slow]));
      if (!isOn) return;
      setCloud(found);
      if (chosen === 'own') return;
      // Whoever has the canon save open also reads the warning when the cloud does not answer.
      setPage(found.status === 'there' || chosen === 'canon' ? 'warning' : null);
    };
    start();
    return () => { isOn = false; };
  }, [canon, open]);

  // Another device may have played: now and then, and whenever somebody comes back to this page. Leaving is the last chance to send.
  const isPlaying = slot === 'canon' && !['looking', 'opening', 'warning'].includes(page);
  useEffect(() => {
    if (!isPlaying) return undefined;
    const look = () => canon.sync(isVisible());
    const timer = setInterval(() => { if (isVisible()) canon.sync(true); }, EVERY);
    document.addEventListener('visibilitychange', look);
    window.addEventListener('online', look);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', look); window.removeEventListener('online', look); };
  }, [isPlaying, canon]);

  const changed = useMemo(() => (slot === 'canon' ? (game) => canon.changed(game) : null), [slot, canon]);
  /** The teams of a free battle are this device's own, also in the canon game. */
  const load = () => { const game = slot === 'canon' ? canon.game() : null; return game ? readied({ ...game, book: { ...game.book, battle: loadGame('canon').book.battle } }) : loadGame(slot); };
  const { status } = cloud;
  /** The canon save is open, but there is nothing on this device to go on with. */
  const isAway = slot === 'canon' && !page && !canon.isLinked();
  const shown = slot === 'canon' && (!page || page === 'about' || page === 'watching') && (status === 'clash' || status === 'old') ? status : isAway ? 'away' : page;

  return {
    isThere, slot, turn, cloud, page: shown, changed, load,
    /** The game of this device, for the pages that tell about it. */
    own: () => (hasGame('own') ? aboutOf(loadGame('own')) : null),
    isKnown: () => Boolean(canon?.isLinked()),
    open: () => open(),
    /** Where the canon game of this device is, and how long ago it had been played when it came in. */
    here: () => aboutOf(canon.game()), quiet,
    show: setPage,
    back: () => setPage(null),
    stayOwn: async () => { storeSlot('own'); setSlot('own'); setPage(null); setCloud({ status: null }); setCloud(await canon.look()); },
    /** This device's own game is copied, and stays where it is. Returns whether it is the canon one now. */
    make: async () => {
      const first = loadGame('own');
      if (!await canon.make(first)) { setCloud(await canon.look()); return false; }
      storeGame('canon', first);
      storeSlot('canon');
      setCloud({ status: 'saved' });
      setSlot('canon');
      setPage(null);
      return true;
    },
    /** Erases the game of this device. The canon save never is, and has no button for it. */
    startOver: () => { storeGame('own', { book: newBook(), run: null }); setTurn((n) => n + 1); setPage(null); },
    settle: async (which) => { setCloud({ status: 'saving' }); setPage('opening'); setTurn((n) => n + 1); await canon.settle(which); setPage(unlessWaiting); },
    /** A run that breaks the page is let go, in the game that is open. */
    letRunGo: () => { const game = { ...load(), run: null }; if (slot === 'canon') canon.changed(game, true); storeGame(slot, game); },
  };
}

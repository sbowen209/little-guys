/**
 * @file ui/useSideways.js
 * @description Fights are easier to follow on a phone held sideways, so it is suggested once and
 * then remembered. Where the browser allows it, the screen itself turns and fills up. Where it
 * does not, as on an iPhone or with rotation locked, the fight is drawn on its side instead
 * (is-turned in fight.css) for as long as the phone says it is upright.
 */

import { useCallback, useEffect, useState } from 'react';
import { UPRIGHT_PHONE, useMedia } from './media.js';

const KEY = 'squad_battler_fight_view';
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const write = (view) => { try { localStorage.setItem(KEY, view); } catch { /* Storage can be off; it asks again next time. */ } };

/** Both of these are refused by many browsers, and that is fine. */
const turnScreen = async () => {
  try {
    await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    await window.screen.orientation.lock('landscape');
  } catch { /* The fight turns instead. */ }
};
const turnBack = () => {
  try { window.screen.orientation.unlock(); } catch { /* It was never locked. */ }
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
};

/**
 *   sideways    what you chose
 *   turned      draw the fight on its side
 *   canTurn     this is a phone, so there is a button to switch
 *   undecided   it has never been asked
 *   choose(sideways)
 */
export function useSideways() {
  const upright = useMedia(UPRIGHT_PHONE);
  const [view, setView] = useState(read);
  const [phone, setPhone] = useState(upright);
  if (upright && !phone) setPhone(true);
  const sideways = view === 'sideways';

  // A fight starts with a tap, which is what lets a page fill the screen.
  useEffect(() => {
    if (!phone || !sideways) return undefined;
    turnScreen();
    return turnBack;
  }, [phone, sideways]);

  const choose = useCallback((yes) => {
    const next = yes ? 'sideways' : 'upright';
    write(next);
    setView(next);
  }, []);
  return { sideways, turned: upright && sideways, canTurn: phone, undecided: upright && !view, choose };
}

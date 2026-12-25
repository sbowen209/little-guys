/**
 * @file ui/fullScreen.js
 * @description Full screen on a phone or tablet: the browser's bars go and the screen turns
 * sideways, until you switch it off. It covers the whole game, not only a fight, and is
 * remembered, so the next fight starts that way.
 *
 * Not every browser lets a page do this. An iPhone does not, and turning can be refused too. A
 * fight is then drawn on its side instead (is-turned in fight.css) for as long as the phone
 * says it is upright, which fills the page just the same.
 */

import { useEffect, useSyncExternalStore } from 'react';
import { TOUCH, UPRIGHT_PHONE, useMedia } from './media.js';

const KEY = 'squad_battler_fight_view';
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

/** Can this browser do it at all? */
const allowed = Boolean(globalThis.document?.fullscreenEnabled && document.documentElement.requestFullscreen);

/** `view` is what you chose, 'sideways' or 'upright', or null before you have. `full` is what the screen does now. */
let state = { view: read(), full: Boolean(globalThis.document?.fullscreenElement) };
const listeners = new Set();
const change = (patch) => {
  state = { ...state, ...patch };
  if ('view' in patch) try { localStorage.setItem(KEY, patch.view); } catch { /* Storage can be off; it lasts until the page closes. */ }
  listeners.forEach((tell) => tell());
};

/** Browsers may refuse either step, and only allow them after a tap. */
const enter = async () => {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    await window.screen.orientation.lock('landscape');
  } catch { /* A fight turns itself instead. */ }
};
const leave = () => {
  try { window.screen.orientation.unlock(); } catch { /* It was never locked. */ }
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
};
globalThis.document?.addEventListener('fullscreenchange', () => {
  const full = Boolean(document.fullscreenElement);
  // Leaving with the phone's own Back or a swipe switches it off, like the button.
  change(full || state.view !== 'sideways' ? { full } : { full, view: 'upright' });
});

export const chooseFullScreen = (on) => {
  change({ view: on ? 'sideways' : 'upright' });
  if (on) enter();
  else leave();
};

const listen = (tell) => { listeners.add(tell); return () => listeners.delete(tell); };
const now = () => state;

/**
 *   full       the screen is full right now
 *   sideways   you chose it, so a fight fills the page one way or the other
 *   offered    this is a phone or tablet whose browser can fill the screen with any page
 *   phone      ... or at least with a fight
 *   turned     draw the fight on its side
 *   undecided  a phone that has never been asked
 */
export function useFullScreen() {
  const { view, full } = useSyncExternalStore(listen, now);
  const touch = useMedia(TOUCH);
  const upright = useMedia(UPRIGHT_PHONE);
  return { full, sideways: view === 'sideways', offered: touch && allowed, phone: touch, turned: upright && view === 'sideways', undecided: upright && !view };
}

/** For a fight: goes full screen as it starts, if that is what you chose. The tap that started it allows this. */
export function useFullScreenHere() {
  const touch = useMedia(TOUCH);
  useEffect(() => { if (touch && state.view === 'sideways' && !state.full) enter(); }, [touch]);
}

/**
 * What stays on this device: the run in progress, the book of all cycles, and how fast fights go. Everything goes through here, so
 * that one shared save for two people can take its place later without the game noticing.
 */

import { mendBook, mendRun } from './mend.js';

const RUN = 'adventure_run_v2';
const BOOK = 'adventure_book_v1';
const PACE = 'adventure_pace_v1';
const SOUND = 'adventure_sound_v1';
/** A book that cannot be read at all is put aside here before a new one takes its place. */
const UNREAD = 'adventure_book_unread';

/** Without storage, as in some private windows, the game still works. It only forgets. */
const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const write = (key, value) => {
  try {
    if (value) localStorage.setItem(key, JSON.stringify(value));
    else localStorage.removeItem(key);
  } catch { /* see above */ }
};

export const loadRun = () => mendRun(read(RUN));
export const storeRun = (run) => write(RUN, run);

export function loadBook() {
  const book = read(BOOK);
  if (!book) try { const raw = localStorage.getItem(BOOK); if (raw) localStorage.setItem(UNREAD, raw); } catch { /* see above */ }
  return mendBook(book);
}
export const storeBook = (book) => write(BOOK, book);

/**
 * Tells you when another tab has gone on with the game, and gives back how to stop listening. Without it the older tab could roll
 * again what the other one has rolled already, and write over its book.
 */
export function onOtherTab(tell) {
  const heard = ({ key }) => { if (key === RUN || key === BOOK || key === null) tell(); };
  window.addEventListener('storage', heard);
  return () => window.removeEventListener('storage', heard);
}

export const SPEEDS = [1, 2, 4];
export function loadPace() {
  const pace = read(PACE);
  return { speed: SPEEDS.includes(pace?.speed) ? pace.speed : 1, byHand: Boolean(pace?.byHand) };
}
export const storePace = (pace) => write(PACE, pace);

/** Silent, unless somebody asked for it. */
export const loadSound = () => read(SOUND) === true;
export const storeSound = (isOn) => write(SOUND, isOn);

/**
 * @file save/device.js
 * @description What this browser keeps. There are two games in it, each with a book and a run:
 *
 *   own      this device's game. Its keys are the ones there always were, and nothing about the canon save ever writes to them
 *   canon    this device's copy of the canon save, which everybody shares (canon.js)
 *
 * and beside them: which of the two is open, what this device last agreed on with the cloud, and games that were set aside.
 */
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { mend } from '../rules/book.js';
import { mendRun } from '../rules/run.js';

const KEYS = { own: ['swamp_redux_book_v1', 'swamp_redux_run_v1'], canon: ['swamp_redux_canon_book_v1', 'swamp_redux_canon_run_v1'] };
const [OPEN, LINK, ASIDE, SEEN] = ['swamp_redux_open_v1', 'swamp_redux_canon_link_v1', 'swamp_redux_canon_aside_v1', 'swamp_redux_canon_seen'];
const MOST_ASIDE = 3;

const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const write = (key, value) => { try { if (value) localStorage.setItem(key, JSON.stringify(value)); else localStorage.removeItem(key); } catch { /* Storage can be off; the game still works. */ } };

/** A run from an older version of this beta may have units that are gone. Then it is let go. */
export const isSound = (run) => Boolean(run?.army && run.support && [...run.army, ...(run.here?.foes ?? [])].every(({ id }) => unitDef(id)));

/** A game as it was stored or sent, brought up to date for this version. */
export const readied = ({ book, run }) => ({ book: mend(book), run: isSound(run) ? mendRun(run) : null });
export function loadGame(slot) {
  const [book, run] = KEYS[slot].map(read);
  return readied({ book, run });
}
export function storeGame(slot, { book, run }) {
  const [bookKey, runKey] = KEYS[slot];
  write(bookKey, book);
  write(runKey, run);
}
export const hasGame = (slot) => Boolean(read(KEYS[slot][0]));

/** 'own', 'canon', or null when nobody has chosen on this device yet. */
export const openSlot = () => { const slot = read(OPEN); return KEYS[slot] ? slot : null; };
export const storeSlot = (slot) => write(OPEN, slot);

export const loadLink = () => { const link = read(LINK); return link?.code && Array.isArray(link.sent) ? link : null; };
export const storeLink = (link) => write(LINK, link);

/** A game that had to make way for the other one. The newest few stay, for whoever wants one back. */
export const setAside = (game, why) => write(ASIDE, [{ at: new Date().toISOString(), why, ...game }, ...(read(ASIDE) ?? [])].slice(0, MOST_ASIDE));

/** The warning has been read since this page was opened. A refresh does not ask again. */
export const hasRead = () => { try { return Boolean(sessionStorage.getItem(SEEN)); } catch { return false; } };
export const storeRead = () => { try { sessionStorage.setItem(SEEN, '1'); } catch { /* Then it asks again. */ } };

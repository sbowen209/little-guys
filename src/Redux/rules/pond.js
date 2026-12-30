/**
 * @file rules/pond.js
 * @description Fishing without a run, from the camp (the friend, 30 December 2026; the owner: "its a main menu option", so as often as you like).
 *
 *   practice   you choose the lure and the fish, and nothing of it is written down
 *   canon      four fish, as at the fishing hole. What you catch goes home and in the log, and makes the rods stronger
 *
 *   pond = { mode, hero, here: { fishing }, log, haul, scars, isOver }     what water.js needs of a run
 */
import { FISH, LURE, LURES } from '../../Adventure/data/fish.js';
import { hook } from '../../Adventure/rules/fishing.js';
import * as water from './water.js';
import { orderOf } from './book.js';

/** Every lure there is, also the one nobody has yet: it is only practice. */
export const PRACTICE_LURES = Object.keys(LURES);
/** Nothing is new in practice, so nothing makes a rod stronger. */
const knownAll = Object.fromEntries(FISH.map(({ id }) => [id, 1]));

export function openPond(book, mode, { lure = 'none', fish = null } = {}) {
  const base = { mode, hero: orderOf(book)[0], haul: {}, isOver: false };
  if (mode === 'canon') return { ...base, here: { kind: 'pond', stage: 'asks', fishing: water.begin(null) }, log: book.log, scars: book.scars };
  // The Bramblelure makes one roll of every cast stronger.
  const angler = lure === 'maiev_bramblelure' ? { tries: 0, points: LURE } : null;
  return { ...base, log: { ...book.log, caught: knownAll, perfect: knownAll }, scars: {}, here: { kind: 'pond', stage: 'asks', fishing: { ...water.begin(angler), of: 1, nth: 1, step: 'line', lure, on: hook(fish), last: null } } };
}

const more = (into, haul) => Object.entries(haul).reduce((sum, [item, n]) => ({ ...sum, [item]: (sum[item] ?? 0) + n }), into);
/** Does something at the pond. Returns { book, show }: what is caught in earnest is in the book at once. */
export function fishOn(book, what, args, roll) {
  const { pond } = book;
  if (!pond || pond.isOver || !water.choices(pond.here.fishing).includes(what)) throw new Error(`${what} is not possible now.`);
  const { run, show } = water.act(what, { done: (now, result) => ({ ...now, isOver: true, here: { ...now.here, result } }) })({ ...pond, haul: {} }, args ?? {}, roll);
  if (pond.mode === 'practice') {
    const { landed } = show.water ?? {};
    // Nobody takes it home, so nobody has to know what sex it is.
    return { book: { ...book, pond: { ...run, haul: {} } }, show: landed ? { ...show, water: { ...show.water, landed: { fish: landed.fish, perfect: landed.perfect } } } : show };
  }
  return { book: { ...book, log: run.log, scars: run.scars ?? {}, haul: more(book.haul, run.haul), pond: { ...run, haul: more(pond.haul, run.haul) } }, show };
}
export const leavePond = (book) => ({ ...book, pond: null });

/**
 * @file save/mend.js
 * @description What was stored may be from before a change to the game, or damaged. This makes a run and a book out of it that the pages
 * can show, and keeps all that still makes sense. No storage and no React, so it can be tested.
 */

import { ALLIES, ALLY_IDS } from '../data/allies.js';
import { TAMES } from '../data/asks.js';
import { BADGES } from '../data/badges.js';
import { MOST } from '../data/difficulty.js';
import { HEROES } from '../data/heroes.js';
import { ITEMS } from '../data/items.js';
import { FISH } from '../data/fish.js';
import { newLog } from '../rules/angler.js';
import { HERO_IDS, newBook } from '../rules/book.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { TEMPLE, layBadges, newRun, zoneId } from '../rules/run.js';

const kindOf = (value) => (Array.isArray(value) ? 'list' : value === null ? 'nothing' : typeof value);
const isObject = (value) => kindOf(value) === 'object';
const some = (value, keep) => (isObject(value) ? Object.fromEntries(Object.entries(value).filter(([key, one]) => keep(key, one))) : {});
const isCount = (n) => Number.isFinite(n) && n > 0;
/** The fish had names of our own before the sheet's were found. From small to large they are the same eight. */
const RENAMED = Object.fromEntries(['mirepan', 'amber', 'cod', 'char', 'silver', 'pike', 'bog', 'night'].map((old, i) => [`fish_${old}`, FISH[i].id]));
const renamed = (haul) => { if (!isObject(haul) || !Object.keys(haul).some((id) => RENAMED[id])) return haul; const all = {}; for (const [id, n] of Object.entries(haul)) all[RENAMED[id] ?? id] = (all[RENAMED[id] ?? id] ?? 0) + n; return all; };
/** A haul with nothing in it but what the game knows. */
const things = (haul) => some(renamed(haul), (id, n) => Object.hasOwn(ITEMS, id) && isCount(n));
/** Everything `fresh` has, with what was stored wherever that is of the same kind. Where fresh has nothing, whatever was stored is right. */
const like = (fresh, stored) => ({ ...stored, ...Object.fromEntries(Object.entries(fresh).map(([key, value]) => [key, stored[key] !== undefined && (value === null || kindOf(stored[key]) === kindOf(value)) ? stored[key] : value])) });

const isSound = (run) => isObject(run) && Object.hasOwn(HEROES, run.hero) && Number.isInteger(run.level) && run.level >= 0 && run.level <= TEMPLE && [run.power, run.hearts].every(Number.isFinite)
  && (run.level === 0 || run.level === TEMPLE || ['A', 'B', 'C'].includes(run.zone));

/** Until 29 December 2026 some badges went off as you came in. A run from before that has had the one of its zone, and must not get it twice. */
const spentIn = (stored) => (stored.spent === undefined && BADGES[stored.badges?.[zoneId(stored)]]?.does ? { spent: zoneId(stored) } : {});

/**
 * Until then you chose one of three who came to the clearing. Whoever has that question open gets support by chance, as everybody does now. So does whoever had
 * the Explorer, who is no longer there: at once, or not at all if a fight or a question is going on.
 */
function supportOf({ ask, ally, helpers, fight }) {
  if (ask?.kind === 'ally') return { ask: null, helpers: [...ALLY_IDS] };
  if (ally && !Object.hasOwn(ALLIES, ally)) return { ally: null, helpers: ask || fight ? null : [...ALLY_IDS] };
  return kindOf(helpers) === 'list' ? { helpers: helpers.filter((id) => Object.hasOwn(ALLIES, id)) } : {};
}
/** Questions that changed: a trader who had made no offer yet waits, a fish that was on the line without the others is let go, and nobody has a say in a find any more. */
const GONE = { trader: ({ offer }) => !offer, catch: ({ of, on }) => !of || !on, call_fish: ({ of }) => !of, rod: ({ trip }) => !trip, steer: () => true };
const askOf = ({ ask, slot, done, slots }) => (!GONE[ask?.kind]?.(ask) ? {} : { ask: null, ...(ask.kind !== 'steer' && Number.isInteger(slot) && !done?.includes(slot) && slots?.length ? { slot: null, done: [...(done ?? []), slot] } : { slot: null }) });
/** EXP was part of the haul before the friend's notes of 29 December 2026. Now it is yours, whatever becomes of the haul. */
const expOf = ({ exp, haul }) => ({ exp: (isCount(exp) ? exp : 0) + (isObject(haul) && isCount(haul.exp) ? haul.exp : 0) });
const withoutExp = ({ exp, ...haul }) => { void exp; return haul; };
/** And then the badge of a level was laid when you got there. The others are laid now, and the same ones each time until the run is stored again. */
function badgesOf({ hero, badges, level, seen }) {
  if (!isObject(badges)) return {};
  const known = some(badges, (id, badge) => /^[1-5][ABC]$/.test(id) && Object.hasOwn(BADGES, badge));
  const seed = [...JSON.stringify([hero, known, seen?.[0], level])].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7);
  return { badges: layBadges(diceFrom(seeded(seed)), known) };
}

/** The fishing log. Whatever is wrong with it is as it was at the start: docs/swamp-redux/DECISIONS.md. */
function logOf(stored) {
  const fresh = newLog();
  if (!isObject(stored)) return fresh;
  const known = (tally) => some(tally, (id, n) => FISH.some((one) => one.id === id) && isCount(n));
  const rods = Array.isArray(stored.rods) && stored.rods.length === fresh.rods.length && stored.rods.every((n) => Number.isInteger(n) && n > 0) ? stored.rods : fresh.rods;
  return { rods, caught: { ...fresh.caught, ...known(stored.caught) }, perfect: { ...fresh.perfect, ...known(stored.perfect) } };
}

/** The run, or null if nobody could go on with it. */
export function mendRun(stored) {
  if (!isSound(stored)) return null;
  const run = { ...like(newRun(stored.hero), stored), ...spentIn(stored), ...supportOf(stored), ...askOf(stored), ...expOf(stored), ...badgesOf(stored) };
  // How it was before the last roll, and before the last Treasure, are runs as well.
  // With the same badges, or a reroll would change what lies on the levels to come.
  const same = (it) => { const mended = it && mendRun(it.run); return mended && { ...mended, badges: run.badges }; };
  const [before, found] = [same(run.undo), same(run.found)];
  return { ...run, fishing: logOf(run.fishing), haul: withoutExp(things(run.haul)), lost: run.lost && things(run.lost), stash: run.stash && things(run.stash), undo: before ? { ...run.undo, run: before } : null, found: found ? { ...run.found, run: found } : null };
}

const isHero = (id) => HERO_IDS.includes(id);
const mendRows = (rows) => rows.filter((row) => isObject(row) && isHero(row.hero)).map((row) => ({ top: 0, wins: 0, exp: 0, ...row, haul: things(row.haul), cleared: isObject(row.cleared) ? row.cleared : {} }));
/**
 * Shiva began at level 7 in every book from before the friend's notes of 29 December 2026, and he has her at 5. So she goes back two levels, with the Power they
 * had brought her, and keeps whatever she has learned since. A book that knows what it is made of has had this.
 */
const MADE = 2;
const SHIVA_WAS = { levels: 2, power: 7 };
const younger = (hero) => ({ ...hero, level: Math.max(1, hero.level - SHIVA_WAS.levels), power: Math.max(1, hero.power - SHIVA_WAS.power) });

/** The book. One hero or one row that is broken does not cost you the others. */
export function mendBook(stored) {
  const fresh = newBook();
  if (!isObject(stored)) return fresh;
  const book = like(fresh, stored);
  const isOld = !(stored.made >= MADE);
  const heroes = Object.fromEntries(HERO_IDS.map((id) => {
    const hero = book.heroes[id];
    if (!isObject(hero) || !isCount(hero.level) || !isCount(hero.power) || !Number.isFinite(hero.exp)) return [id, fresh.heroes[id]];
    return [id, isOld && id === 'shiva' ? younger(hero) : hero];
  }));
  const stash = things(book.stash);
  const difficulty = Math.min(MOST, Math.max(0, Math.floor(book.difficulty) || 0));
  return {
    ...book, made: fresh.made, heroes, difficulty,
    chosen: Math.min(difficulty, Math.max(0, Math.floor(book.chosen) || 0)),
    went: some(book.went, (id, how) => isHero(id) && ['home', 'lost', 'temple', 'saved'].includes(how)),
    out: book.out.filter(isHero),
    fishing: logOf(book.fishing),
    supported: some(book.supported, (id, ally) => isHero(id) && Object.hasOwn(ALLIES, ally)),
    rows: mendRows(book.rows),
    haul: things(book.haul),
    taming: some(book.taming, (id, n) => Object.hasOwn(TAMES, id) && isCount(n)),
    tamed: book.tamed.filter((id) => Object.hasOwn(TAMES, id)),
    stash: Object.keys(stash).length ? stash : null,
    past: book.past.filter((cycle) => isObject(cycle) && isObject(cycle.went)).map((cycle) => ({ wins: 0, cleared: 0, ...cycle, haul: things(cycle.haul), ...(Array.isArray(cycle.rows) ? { rows: mendRows(cycle.rows) } : {}) })),
    records: like(fresh.records, isObject(book.records) ? book.records : {}),
  };
}

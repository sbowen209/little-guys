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

/** Until then you chose one of three who came to the clearing. Whoever has that question open gets support by chance, as everybody does now. */
const supportOf = (stored) => (stored.ask?.kind === 'ally' ? { ask: null, helpers: [...ALLY_IDS] } : {});
/** And then the badge of a level was laid when you got there. The others are laid now, and the same ones each time until the run is stored again. */
function badgesOf({ hero, badges, level, seen }) {
  if (!isObject(badges)) return {};
  const known = some(badges, (id, badge) => /^[1-5][ABC]$/.test(id) && Object.hasOwn(BADGES, badge));
  const seed = [...JSON.stringify([hero, known, seen?.[0], level])].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7);
  return { badges: layBadges(diceFrom(seeded(seed)), known) };
}

/** The run, or null if nobody could go on with it. */
export function mendRun(stored) {
  if (!isSound(stored)) return null;
  const run = { ...like(newRun(stored.hero), stored), ...spentIn(stored), ...supportOf(stored), ...badgesOf(stored) };
  // How it was before the last roll, and before the last Treasure, are runs as well.
  // With the same badges, or a reroll would change what lies on the levels to come.
  const same = (it) => { const mended = it && mendRun(it.run); return mended && { ...mended, badges: run.badges }; };
  const [before, found] = [same(run.undo), same(run.found)];
  return { ...run, haul: things(run.haul), lost: run.lost && things(run.lost), stash: run.stash && things(run.stash), undo: before ? { ...run.undo, run: before } : null, found: found ? { ...run.found, run: found } : null };
}

/** The book. One hero or one row that is broken does not cost you the others. */
export function mendBook(stored) {
  const fresh = newBook();
  if (!isObject(stored)) return fresh;
  const book = like(fresh, stored);
  const isHero = (id) => HERO_IDS.includes(id);
  const heroes = Object.fromEntries(HERO_IDS.map((id) => { const hero = book.heroes[id]; return [id, isObject(hero) && isCount(hero.level) && isCount(hero.power) && Number.isFinite(hero.exp) ? hero : fresh.heroes[id]]; }));
  const stash = things(book.stash);
  const difficulty = Math.min(MOST, Math.max(0, Math.floor(book.difficulty) || 0));
  return {
    ...book, heroes, difficulty,
    chosen: Math.min(difficulty, Math.max(0, Math.floor(book.chosen) || 0)),
    went: some(book.went, (id, how) => isHero(id) && ['home', 'lost', 'temple', 'saved'].includes(how)),
    out: book.out.filter(isHero),
    supported: some(book.supported, (id, ally) => isHero(id) && Object.hasOwn(ALLIES, ally)),
    rows: book.rows.filter((row) => isObject(row) && isHero(row.hero)).map((row) => ({ top: 0, wins: 0, ...row, haul: things(row.haul), cleared: isObject(row.cleared) ? row.cleared : {} })),
    haul: things(book.haul),
    taming: some(book.taming, (id, n) => Object.hasOwn(TAMES, id) && isCount(n)),
    tamed: book.tamed.filter((id) => Object.hasOwn(TAMES, id)),
    stash: Object.keys(stash).length ? stash : null,
    past: book.past.filter((cycle) => isObject(cycle) && isObject(cycle.went)).map((cycle) => ({ wins: 0, cleared: 0, haul: {}, ...cycle })),
    records: like(fresh.records, isObject(book.records) ? book.records : {}),
  };
}

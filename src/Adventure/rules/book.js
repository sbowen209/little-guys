/**
 * @file rules/book.js
 * @description What stays between runs: levels, the haul, creatures half tamed, and the cycle. In a cycle every hero gets one run.
 * Whoever is knocked out sits out the next one. No React, and it is plain data like a run.
 *
 *   book = { cycle, went, out, rows, heroes, haul, taming, tamed, stash, bonus, past }
 *     went    who has had their run in this cycle, and how it ended: { gil: 'home' }
 *     out     who sits this cycle out
 *     rows    the haul of this cycle, a row for each run: { hero, end, haul, cleared, wins, top }
 *     heroes  { gil: { level, power, exp } }
 *     haul    everything brought home so far
 *     past    one line for every cycle that is over: { cycle, went, haul, wins, cleared }
 *     bonus   Hearts from a detour, for whoever climbs next
 */

import { HEROES, LEVEL_DIE, expFor, powerAt, topLevel } from '../data/heroes.js';
import { LEVELS } from '../data/swamp.js';

export const HERO_IDS = Object.keys(HEROES);

export const newBook = () => ({
  cycle: 1,
  went: {},
  out: [],
  rows: [],
  heroes: Object.fromEntries(HERO_IDS.map((id) => [id, { level: topLevel(id), power: powerAt(id, topLevel(id)), exp: 0 }])),
  haul: {},
  taming: {},
  tamed: [],
  stash: null,
  bonus: 0,
  past: [],
});

/** 'ready', 'went' or 'out' */
export const standing = (book, id) => (book.out.includes(id) ? 'out' : book.went[id] ? 'went' : 'ready');
export const isCycleOver = (book) => HERO_IDS.every((id) => standing(book, id) !== 'ready');

/** What a new run needs from the book, for newRun. */
export const keptFor = ({ heroes, taming, tamed, stash, bonus }, id) => ({ power: heroes[id].power, taming, tamed, stash, bonus, badges: true });

const add = (into, haul) => { const sum = { ...into }; for (const [item, n] of Object.entries(haul)) sum[item] = (sum[item] ?? 0) + n; return sum; };

/** While a run goes on: what it does not have to bring home to keep. */
export const during = (book, run) => ({ ...book, taming: run.taming, tamed: run.tamed, stash: run.stash, bonus: 0 });

/** A run that is over goes in the book. Returns { book, news } with news = { exp, levels: [{ level, power }] }. */
export function record(before, run, roll) {
  const book = structuredClone(during(before, run));
  book.went[run.hero] = run.end;
  book.bonus = run.bonus ?? 0;
  book.rows.push({ hero: run.hero, end: run.end, haul: run.end === 'lost' ? run.lost ?? {} : run.haul, cleared: run.cleared, wins: run.wins, top: Math.min(LEVELS, run.level) });
  book.haul = add(book.haul, run.haul);
  const news = { exp: run.haul.exp ?? 0, levels: [] };
  const hero = book.heroes[run.hero];
  hero.exp += news.exp;
  while (hero.exp >= expFor(hero.level)) {
    hero.exp -= expFor(hero.level);
    hero.level += 1;
    // The sheet has rolled some levels already. After those a die decides.
    const known = HEROES[run.hero].power[hero.level - 1];
    const more = known ? known - hero.power : roll(LEVEL_DIE);
    hero.power += more;
    news.levels.push({ level: hero.level, power: more });
  }
  return { book, news };
}

/** Everybody has had their turn: on to the next cycle. */
export function nextCycle(before) {
  if (!isCycleOver(before)) throw new Error('Somebody has not climbed yet.');
  const book = structuredClone(before);
  const lost = Object.keys(book.went).filter((id) => book.went[id] === 'lost');
  const home = book.rows.filter(({ end }) => end !== 'lost');
  book.past.push({ cycle: book.cycle, went: book.went, haul: home.reduce((sum, { haul }) => add(sum, haul), {}), wins: book.rows.reduce((sum, { wins }) => sum + wins, 0), cleared: book.rows.reduce((sum, { cleared }) => sum + Object.keys(cleared).length, 0) });
  // If all of them were knocked out, nobody would be left to climb: then nobody sits out.
  Object.assign(book, { cycle: book.cycle + 1, went: {}, rows: [], out: lost.length === HERO_IDS.length ? [] : lost });
  return book;
}

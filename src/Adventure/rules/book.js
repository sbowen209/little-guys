/**
 * @file rules/book.js
 * @description What stays between runs: levels, the haul, creatures half tamed, and the cycle. In a cycle every hero gets one run.
 * Whoever is knocked out sits out the next one. No React, and it is plain data like a run.
 *
 *   book = { cycle, went, out, rows, heroes, haul, taming, tamed, scars, stash, bonus, past }
 *     went    who has had their run in this cycle, and how it ended: { gil: 'home' }, or 'temple', 'lost', and 'saved': knocked out, but carried home
 *     out     who sits this cycle out
 *     supported  who has supported whom in this cycle: { gil: 'belle' }. Nobody does it twice (the friend, 29 December 2026)
 *     rows    the haul of this cycle, a row for each run: { hero, end, haul, exp, cleared, wins, top, isEmpty }. With `isEmpty` that haul is what was lost on the way
 *     heroes  { gil: { level, power, exp } }
 *     haul    everything brought home so far
 *     past    every cycle that is over: { cycle, went, rows, haul, wins, cleared }. Those from before 29 December 2026 have no rows
 *     fishing the fishing log and the five rods, see angler.js. They stay, whatever becomes of a run
 *     difficulty  the highest step that is open. `chosen` is the one you play
 *     records { climbs, temples, lost, wins, cleared, full, beaten: { 'Bog Bug': 3 }, top: { hero: level } }
 *     bonus   Hearts from a detour, for whoever climbs next
 *     made    goes up when stored books have to be changed, see save/mend.js
 */

import { ALLY_IDS } from '../data/allies.js';
import { MOST } from '../data/difficulty.js';
import { HEROES, LEVEL_COST, LEVEL_DIE, levelNow, powerAt } from '../data/heroes.js';
import { LEVELS } from '../data/swamp.js';
import { newLog } from './angler.js';
import { isEmptyHanded } from './run.js';

export const HERO_IDS = Object.keys(HEROES);

export const newBook = () => ({
  made: 2,
  cycle: 1,
  went: {},
  out: [],
  supported: {},
  rows: [],
  heroes: Object.fromEntries(HERO_IDS.map((id) => [id, { level: levelNow(id), power: powerAt(id, levelNow(id)), exp: 0 }])),
  haul: {},
  taming: {},
  tamed: [],
  scars: {},
  stash: null,
  bonus: 0,
  fishing: newLog(),
  past: [],
  difficulty: 0,
  chosen: 0,
  records: { climbs: 0, temples: 0, lost: 0, wins: 0, cleared: 0, full: 0, beaten: {}, top: {} },
});

/** 'ready', 'went' or 'out' */
export const standing = (book, id) => (book.out.includes(id) ? 'out' : book.went[id] ? 'went' : 'ready');
export const isCycleOver = (book) => HERO_IDS.every((id) => standing(book, id) !== 'ready');
/** Whoever sits this cycle out climbs after all, if the story allows it (the friend's notes, 29 December 2026). */
export const pardon = (book, id) => ({ ...book, out: book.out.filter((one) => one !== id) });

/** What a new run needs from the book, for newRun. */
export const keptFor = ({ heroes, taming, tamed, scars, stash, bonus, chosen, supported, fishing }, id) => ({ power: heroes[id].power, fishing, taming, tamed, scars, stash, bonus, helpers: ALLY_IDS.filter((ally) => !Object.values(supported).includes(ally)), difficulty: chosen });

/** Which difficulty the next runs have. Every one that is open can be chosen again. */
export const chooseDifficulty = (book, step) => (Number.isInteger(step) && step >= 0 && step <= book.difficulty ? { ...book, chosen: step } : book);

/** What came home from a run, or from a row of the book: EXP always, and the haul if it was not lost. */
const won = ({ exp = 0, haul, isEmpty }) => ({ ...(isEmpty ? {} : haul), ...(exp ? { exp: exp + ((!isEmpty && haul.exp) || 0) } : {}) });
const add = (into, haul) => { const sum = { ...into }; for (const [item, n] of Object.entries(haul)) sum[item] = (sum[item] ?? 0) + n; return sum; };

/** While a run goes on: what it does not have to bring home to keep. */
export const during = (book, run) => ({ ...book, taming: run.taming, tamed: run.tamed, scars: run.scars, stash: run.stash, fishing: run.fishing, bonus: 0, supported: run.ally ? { ...book.supported, [run.hero]: run.ally } : book.supported });

/** A run that is over goes in the book. Returns { book, news } with news = { exp, levels: [{ level, power }] }. */
export function record(before, run, roll) {
  const book = structuredClone(during(before, run));
  book.went[run.hero] = run.saved ? 'saved' : run.end;
  book.bonus = run.bonus ?? 0;
  book.rows.push({ hero: run.hero, end: run.saved ? 'saved' : run.end, isEmpty: isEmptyHanded(run), haul: isEmptyHanded(run) ? run.lost ?? {} : run.haul, exp: run.exp, cleared: run.cleared, wins: run.wins, top: Math.min(LEVELS, run.level) });
  book.haul = add(book.haul, won(run));
  const { records } = book;
  records.climbs += 1;
  records.wins += run.wins;
  records.cleared += Object.keys(run.cleared).length;
  records.full += Object.values(run.cleared).filter((how) => how === 'full').length;
  records.beaten = add(records.beaten, run.beaten);
  records.top[run.hero] = Math.max(records.top[run.hero] ?? 0, run.level);
  const news = { exp: run.exp, levels: [] };
  if (run.end === 'lost') records.lost += 1;
  if (run.end === 'temple') {
    records.temples += 1;
    // The temple at the hardest step that is open: the next one opens.
    if (run.difficulty === book.difficulty && book.difficulty < MOST) { book.difficulty += 1; book.chosen = book.difficulty; news.difficulty = book.difficulty; }
  }
  const hero = book.heroes[run.hero];
  hero.exp += news.exp;
  while (hero.exp >= LEVEL_COST) {
    hero.exp -= LEVEL_COST;
    hero.level += 1;
    const more = roll(LEVEL_DIE);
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
  book.past.push({ cycle: book.cycle, went: book.went, rows: book.rows, haul: book.rows.reduce((sum, row) => add(sum, won(row)), {}), wins: book.rows.reduce((sum, { wins }) => sum + wins, 0), cleared: book.rows.reduce((sum, { cleared }) => sum + Object.keys(cleared).length, 0) });
  // If all of them were knocked out, nobody would be left to climb: then nobody sits out.
  Object.assign(book, { cycle: book.cycle + 1, went: {}, supported: {}, rows: [], out: lost.length === HERO_IDS.length ? [] : lost });
  return book;
}

/**
 * What everybody has brought home over all cycles: { heroes: { gil: { climbs, haul } }, before }. `before` is what came home before the rows of a cycle were kept,
 * when nobody wrote down who it was.
 */
export function totals(book) {
  const heroes = Object.fromEntries(HERO_IDS.map((id) => [id, { climbs: 0, haul: {} }]));
  const before = { ...book.haul };
  for (const row of [...book.past.flatMap(({ rows }) => rows ?? []), ...book.rows]) {
    const one = heroes[row.hero];
    const home = won(row);
    one.climbs += 1;
    one.haul = add(one.haul, home);
    for (const [item, n] of Object.entries(home)) { before[item] = (before[item] ?? 0) - n; if (!(before[item] > 0)) delete before[item]; }
  }
  return { heroes, before };
}

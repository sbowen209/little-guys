/**
 * @file rules/book.js
 * @description What stays between runs, and where a cycle is. In a cycle every hero who can go has one run, in a random order (the friend).
 *
 *   book = { made, cycle, stage, out, armies, biomes, went, supported, heroes, haul, taming, log, scars, rows, past }
 *     stage     'lobby', then 'armies', 'biomes', 'run', and 'over' when everybody has been
 *     out       heroes who sit this cycle out, because they fell in the last one     went   { hero: 'home', 'lost' or 'saved' }
 *     supported { hero: support }, nobody supports twice in a cycle                  heroes { hero: { level, exp } }
 *     haul      everything that came home     log   the fishing log and the rods, see src/Adventure/rules/angler.js
 *     rows      the runs of this cycle, and past those of the ones before: { hero, end, haul, exp, zone, wins, isLost }
 */
import { newLog } from '../../Adventure/rules/angler.js';
import { HEROES, LEVEL_COST, READY } from '../data/heroes.js';
import { SUPPORT_IDS } from '../data/things.js';
import { dealArmies, whyNot } from './army.js';
import { newRun } from './run.js';

export const newBook = () => ({
  made: 1, cycle: 1, stage: 'lobby', out: [], armies: null, biomes: {}, went: {}, supported: {}, heroes: Object.fromEntries(READY.map((id) => [id, { level: HEROES[id].level, exp: 0 }])),
  haul: {}, taming: {}, log: newLog(), scars: {}, rows: [], past: [],
});

export const beginCycle = (book, roll) => ({ ...book, stage: 'armies', armies: dealArmies(book.out, roll), biomes: {} });
export const dealAgain = beginCycle;
/** Whoever has an army in this cycle and is not sitting it out. A hero who became ready in the middle of a cycle begins with the next one. */
export const goersOf = (book) => READY.filter((id) => !book.out.includes(id) && (!book.armies || book.armies[id]));
/** A book from before, brought up to date: heroes who were not ready then get their page in it. */
export const mend = (book) => { const fresh = newBook(); return { ...fresh, ...book, heroes: { ...fresh.heroes, ...book?.heroes } }; };
export const confirmArmies = (book) => (whyNot(book.armies) ? book : { ...book, stage: 'biomes', biomes: Object.fromEntries(goersOf(book).map((id) => [id, null])) });
export const assign = (book, id, biome) => ({ ...book, biomes: { ...book.biomes, [id]: biome } });
export const isAssigned = (book) => goersOf(book).every((id) => book.biomes[id]);
/** Whoever was knocked out goes after all, if the story allows it (the friend, 29 December 2026). */
export const pardon = (book, id) => (book.stage === 'lobby' ? { ...book, out: book.out.filter((one) => one !== id) } : book);

/** The next hero, at random among those who have not been. Returns { book, run }. */
export function sendOff(book, roll) {
  const left = goersOf(book).filter((id) => !book.went[id]);
  const hero = left[roll(left.length) - 1];
  const helpers = SUPPORT_IDS.filter((id) => !Object.values(book.supported).includes(id));
  const run = { ...newRun({ hero, level: book.heroes[hero].level, cells: book.armies[hero].cells, helpers, taming: book.taming, log: book.log }, roll), scars: book.scars };
  return { book: { ...book, stage: 'run', supported: { ...book.supported, [hero]: run.support } }, run };
}

/** What is safe whatever becomes of the run: the fishing log and the rods, and how tame anything is. */
export const during = (book, run) => ({ ...book, log: run.log, taming: run.taming, scars: run.scars ?? {} });

const add = (into, more) => { const sum = { ...into }; for (const [item, n] of Object.entries(more)) sum[item] = (sum[item] ?? 0) + n; return sum; };
/** A run that is over goes in the book. EXP is never lost. Returns { book, news: { exp, levels } }. */
export function record(before, run) {
  const isLost = run.end === 'lost' && !run.saved;
  const book = during(before, run);
  const hero = { ...book.heroes[run.hero], exp: book.heroes[run.hero].exp + run.exp };
  const levels = [];
  while (hero.exp >= LEVEL_COST) { hero.exp -= LEVEL_COST; hero.level += 1; levels.push(hero.level); }
  const went = { ...book.went, [run.hero]: run.saved ? 'saved' : run.end };
  return {
    book: {
      ...book, went, heroes: { ...book.heroes, [run.hero]: hero }, haul: isLost ? book.haul : add(book.haul, run.haul),
      rows: [...book.rows, { hero: run.hero, end: went[run.hero], haul: run.haul, exp: run.exp, zone: run.zone, wins: run.wins, isLost }],
      stage: goersOf(book).every((id) => went[id]) ? 'over' : 'run',
    },
    news: { exp: run.exp, levels },
  };
}
/** Everybody has been. Whoever fell sits the next one out, unless that would be everybody. */
export function nextCycle(book) {
  const lost = READY.filter((id) => book.went[id] === 'lost');
  return { ...book, cycle: book.cycle + 1, stage: 'lobby', out: lost.length === goersOf(book).length ? [] : lost, armies: null, biomes: {}, went: {}, supported: {}, rows: [], past: [...book.past, { cycle: book.cycle, rows: book.rows }] };
}

/**
 * @file rules/book.js
 * @description What stays between runs, and where a cycle is. In a cycle every hero you send has one run, in the order you put them in (the owner, 30 December 2026).
 *
 *   book = { made, cycle, stage, out, kept, home, order, armies, biomes, went, supported, heroes, haul, taming, log, scars, pity, pond, battle, rows, past }
 *     stage     'lobby', then 'armies', 'biomes', 'run', and 'over' when everybody has been
 *     out       heroes who sit this cycle out, because they fell in the last one     went   { hero: 'home', 'lost' or 'saved' }
 *     kept      { hero: [pets] } for each of those: whoever was drawn for them when they fell sits out with them (the owner, 31 December 2026)
 *     home      heroes you leave at home. They have no army, and can go in any later cycle
 *     order     all heroes, as they stand at the camp: whoever comes first sets out first
 *     supported { hero: support }, nobody supports twice in a cycle                  heroes { hero: { level, exp } }
 *     haul      everything that came home     log   the fishing log and the rods, see src/Adventure/rules/angler.js
 *     pity      how long the rarer Explores have stayed away, from run to run and cycle to cycle (PITY in data/finds.js)     pond   the free fishing, see pond.js
 *     battle    the two teams of a free battle, see battle.js
 *     pets      { pet: { exp, gained } } what each pet has learned here, and how many levels that was. The Squad Battler knows nothing of it (the owner)
 *     upgrades  { support: [true, false, ...] } the circles next to each support, for you to switch on and off. They do nothing yet
 *     rows      the runs of this cycle, and past those of the ones before: { hero, end, haul, exp, zone, wins, isLost, tally }. All records are added up from them (tally.js)
 */
import { newLog } from '../../Adventure/rules/angler.js';
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { PET_IDS } from '../../SquadBattler/data/pets.js';
import { farmId } from '../data/creatures.js';
import { TAMES, isTame } from '../data/finds.js';
import { HEROES, LEVEL_COST, PET_COST, READY } from '../data/heroes.js';
import { SUPPORT_IDS, UPGRADES } from '../data/things.js';
import { boundTo, dealArmies, whyNot, withMate } from './army.js';
import { cleanBattle, newBattle } from './battle.js';
import { newRun } from './run.js';

export const newBook = () => ({
  made: 1, cycle: 1, stage: 'lobby', out: [], kept: {}, home: [], order: READY, armies: null, biomes: {}, went: {}, supported: {}, heroes: Object.fromEntries(READY.map((id) => [id, { level: HEROES[id].level, exp: 0 }])),
  haul: {}, taming: {}, log: newLog(), scars: {}, pity: {}, pond: null, battle: newBattle(), pets: {}, upgrades: {}, rows: [], past: [],
});

/** Every pet you have: the eleven of the farm, and whoever you have tamed. One that needs two cells has no place in an army yet. */
export const farmOf = ({ taming }) => [...PET_IDS, ...Object.keys(TAMES).filter((id) => isTame(taming, id) && !unitDef(id).spans).map(farmId)];
/** The level of a pet here: the one it has anyway, and what it has gained in the swamp. */
export const petLevel = ({ pets }, id) => (unitDef(id).level ?? 1) + (pets?.[id]?.gained ?? 0);
export const isOn = ({ upgrades }, id, at) => Boolean(upgrades?.[id]?.[at]);
export const toggleUpgrade = (book, id, at) => ({ ...book, upgrades: { ...book.upgrades, [id]: Array.from({ length: UPGRADES }, (_, i) => (i === at ? !isOn(book, id, i) : isOn(book, id, i))) } });

/** Who goes, and in which order, is only up to you at the camp. */
const canChoose = ({ stage }) => stage === 'lobby';
/** Everybody in the order they stand in. Whoever the book does not know yet comes last. */
export const orderOf = ({ order }) => [...order.filter((id) => READY.includes(id)), ...READY.filter((id) => !order.includes(id))];
/** Whoever you send in this cycle, the first one first. A hero who became ready in the middle of a cycle begins with the next one. */
export const goersOf = (book) => orderOf(book).filter((id) => !book.out.includes(id) && !book.home.includes(id) && (canChoose(book) || !book.armies || book.armies[id]));
/** Whoever sits the cycle out has an army too, with the two pets who sit it out as well. Whoever you leave at home has none, and all pets are there for the others. */
const armedOf = (book) => orderOf(book).filter((id) => book.out.includes(id) || !book.home.includes(id));
/** Leaves a hero at home, or takes them along after all. */
export const choose = (book, id) => (canChoose(book) && !book.out.includes(id) ? { ...book, home: book.home.includes(id) ? book.home.filter((one) => one !== id) : [...book.home, id] } : book);
/** Puts a hero in this place in the order, counted from 0. */
export const moveTo = (book, id, at) => { const others = orderOf(book).filter((one) => one !== id); return canChoose(book) && at >= 0 && at <= others.length ? { ...book, order: others.toSpliced(at, 0, id) } : book; };

export const dealAgain = (book, roll) => (goersOf(book).length ? { ...book, stage: 'armies', armies: dealArmies(book.out, roll, armedOf(book), book.kept, farmOf(book)), biomes: {} } : book);
/** Armies that were put together before you went back to the camp are still there, as long as the same heroes go. */
export function beginCycle(book, roll) {
  const ids = armedOf(book);
  const isSame = book.armies && Object.keys(book.armies).length === ids.length && ids.every((id) => book.armies[id] && Boolean(book.armies[id].locked) === book.out.includes(id));
  return isSame ? { ...book, stage: 'armies', armies: Object.fromEntries(ids.map((id) => [id, book.armies[id]])), biomes: {} } : dealAgain(book, roll);
}
/**
 * A book from before, brought up to date: heroes who were not ready then get their page in it. Armies from before two pets were drawn for everybody are dealt anew, unless
 * somebody has set out already, and whoever sits out with one Ace still does.
 */
export function mend(book) {
  const fresh = newBook();
  const isOld = book?.armies && book.stage !== 'run' && book.stage !== 'over' && Object.values(book.armies).some(({ fixed }) => !fixed);
  const kept = Object.fromEntries(Object.entries(book?.kept ?? {}).map(([hero, pets]) => [hero, Array.isArray(pets) ? pets : withMate(pets)]));
  return { ...fresh, ...book, kept, heroes: { ...fresh.heroes, ...book?.heroes }, battle: cleanBattle(book?.battle), ...(isOld && { stage: 'lobby', armies: null, biomes: {} }) };
}
export const confirmArmies = (book) => (whyNot(book.armies) ? book : { ...book, stage: 'biomes', biomes: Object.fromEntries(goersOf(book).map((id) => [id, null])) });
export const assign = (book, id, biome) => ({ ...book, biomes: { ...book.biomes, [id]: biome } });
export const isAssigned = (book) => goersOf(book).every((id) => book.biomes[id]);
/** Whoever was knocked out goes after all, if the story allows it (the friend, 29 December 2026), and so can their two pets. */
export const pardon = (book, id) => (canChoose(book) ? { ...book, kept: Object.fromEntries(Object.entries(book.kept).filter(([one]) => one !== id)), out: book.out.filter((one) => one !== id), home: book.home.filter((one) => one !== id) } : book);

/** The next hero in the order. Returns { book, run }. */
export function sendOff(book, roll) {
  const hero = goersOf(book).find((id) => !book.went[id]);
  const helpers = SUPPORT_IDS.filter((id) => !Object.values(book.supported).includes(id));
  const run = { ...newRun({ hero, level: book.heroes[hero].level, cells: book.armies[hero].cells, helpers, taming: book.taming, log: book.log, pity: book.pity, levelOf: (id) => petLevel(book, id) }, roll), scars: book.scars };
  return { book: { ...book, stage: 'run', supported: { ...book.supported, [hero]: run.support } }, run };
}

/** What is safe whatever becomes of the run: the fishing log and the rods, how tame anything is, and how long the rarer Explores have stayed away. */
export const during = (book, run) => ({ ...book, log: run.log, taming: run.taming, scars: run.scars ?? {}, pity: run.pity ?? book.pity ?? {} });

const add = (into, more) => { const sum = { ...into }; for (const [item, n] of Object.entries(more)) sum[item] = (sum[item] ?? 0) + n; return sum; };
/** A run that is over goes in the book. EXP is never lost. Returns { book, news: { exp, levels } }. */
export function record(before, run) {
  const isLost = run.end === 'lost' && !run.saved;
  const book = during(before, run);
  const hero = { ...book.heroes[run.hero], exp: book.heroes[run.hero].exp + run.exp };
  const levels = [];
  while (hero.exp >= LEVEL_COST) { hero.exp -= LEVEL_COST; hero.level += 1; levels.push(hero.level); }
  const pets = { ...book.pets };
  const grown = [];
  for (const [id, exp] of Object.entries(run.learned ?? {})) {
    const pet = { gained: 0, ...pets[id], exp: (pets[id]?.exp ?? 0) + exp };
    while (pet.exp >= PET_COST) { pet.exp -= PET_COST; pet.gained += 1; grown.push({ id, level: (unitDef(id).level ?? 1) + pet.gained }); }
    pets[id] = pet;
  }
  const went = { ...book.went, [run.hero]: run.saved ? 'saved' : run.end };
  return {
    book: {
      ...book, went, pets, heroes: { ...book.heroes, [run.hero]: hero }, haul: isLost ? book.haul : add(book.haul, run.haul),
      rows: [...book.rows, { hero: run.hero, end: went[run.hero], haul: run.haul, exp: run.exp, zone: run.zone, wins: run.wins, isLost, ...(run.tally && { tally: run.tally }), ...(run.isClear && { isClear: true, prize: run.prize }) }],
      stage: goersOf(book).every((id) => went[id]) ? 'over' : 'run',
    },
    news: { exp: run.exp, levels, grown },
  };
}
/** Everybody has been. Whoever fell sits the next one out, unless there would be nobody to go: whoever stayed at home can. */
export function nextCycle(book) {
  const lost = READY.filter((id) => book.went[id] === 'lost');
  const out = READY.every((id) => lost.includes(id) || book.out.includes(id)) ? [] : lost;
  return { ...book, cycle: book.cycle + 1, stage: 'lobby', out, kept: Object.fromEntries(out.map((id) => [id, boundTo(book.armies[id])]).filter(([, pets]) => pets.length)), armies: null, biomes: {}, went: {}, supported: {}, rows: [], past: [...book.past, { cycle: book.cycle, rows: book.rows }] };
}

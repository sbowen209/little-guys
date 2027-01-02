/**
 * @file rules/book.js
 * @description What stays between runs, and where a cycle is. In a cycle every hero you send has one run, in the order you put them in (the owner, 30 December 2026).
 *
 *   book = { made, cycle, stage, out, kept, home, order, armies, biomes, went, supported, heroes, haul, taming, log, scars, pity, pond, battle, rows, past }
 *     made      which kind of book it is. One from before 2 has its heroes set back to where they begin, once (see mend). 3 only says that there are things in a run that a page from before cannot read
 *     stage     'lobby', then 'armies', 'biomes', 'run', and 'over' when everybody has been
 *     out       heroes who sit this cycle out, because they fell in the last one     went   { hero: 'home', 'lost' or 'saved' }
 *     kept      { hero: [pet] } for each of those: one random pet of the squad they fell with sits out with them, and the others can go (the owner, 31 December 2026)
 *     sits      { hero: [pet] } the same for those who fell in this cycle, for the next one. Two when it is Lovey or Dovey, who go together
 *     home      heroes you leave at home. They have no army, and can go in any later cycle
 *     resting   pets you keep at home this cycle: nobody draws them, and the next cycle begins without (the owner, 31 December 2026)
 *     order     all heroes, as they stand at the camp: whoever comes first sets out first
 *     supported { hero: support }, nobody supports twice in a cycle                  heroes { hero: { level, exp } }
 *     haul      everything that came home, and you can change it by hand (setStock)     log   the fishing log and the rods, see src/Adventure/rules/angler.js
 *     sigils    true once the Sigils from before the swamp have been added to the haul, which happens once (withSigils)
 *     pity      how long the rarer Explores have stayed away, from run to run and cycle to cycle (PITY in data/finds.js)     pond   the free fishing, see pond.js
 *     battle    the two teams of a free battle, see battle.js
 *     pets      { pet: { exp, gained } } what each pet has learned here, and how many levels that was. The Squad Battler knows nothing of it (the owner)
 *     deeper    what you have added to the Void Level by hand, or taken off. Without that it is how many runs have come all the way (voidLevelOf)
 *     upgrades  { support: [true, false, ...] } the circles next to each support, for you to switch on and off. They do nothing yet
 *     rows      the runs of this cycle, and past those of the ones before: { hero, end, haul, exp, zone, wins, isLost, tally }. All records are added up from them (tally.js)
 */
import { ALL_SIGILS } from '../../Adventure/data/sigils.js';
import { newLog } from '../../Adventure/rules/angler.js';
import { OWNED } from '../../Runes/data/saved.js';
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { PET_IDS } from '../../SquadBattler/data/pets.js';
import { farmId } from '../data/creatures.js';
import { TAMES, isTame } from '../data/finds.js';
import { HEROES, LEVEL_COST, PET_COST, READY } from '../data/heroes.js';
import { SUPPORT_IDS, UPGRADES } from '../data/things.js';
import { armyOf, dealArmies, draw, sendHome, whyNot, withMate } from './army.js';
import { cleanBattle, newBattle } from './battle.js';
import { newRun } from './run.js';
import { clearsOf } from './tally.js';

export const newBook = () => ({
  made: 3, cycle: 1, stage: 'lobby', out: [], kept: {}, home: [], resting: [], order: READY, armies: null, biomes: {}, went: {}, sits: {}, supported: {}, heroes: Object.fromEntries(READY.map((id) => [id, { level: HEROES[id].level, exp: 0 }])),
  haul: {}, taming: {}, log: newLog(), scars: {}, pity: {}, pond: null, battle: newBattle(), pets: {}, upgrades: {}, deeper: 0, rows: [], past: [],
});

/** Every pet you have: the eleven of the farm, and whoever you have tamed. One that needs two cells has no place in an army yet. */
export const farmOf = ({ taming }) => [...PET_IDS, ...Object.keys(TAMES).filter((id) => isTame(taming, id) && !unitDef(id).spans).map(farmId)];
/** The level of a pet here: the one it has anyway, and what it has gained in the swamp. */
export const petLevel = ({ pets }, id) => (unitDef(id).level ?? 1) + (pets?.[id]?.gained ?? 0);
export const isOn = ({ upgrades }, id, at) => Boolean(upgrades?.[id]?.[at]);
export const toggleUpgrade = (book, id, at) => ({ ...book, upgrades: { ...book.upgrades, [id]: Array.from({ length: UPGRADES }, (_, i) => (i === at ? !isOn(book, id, i) : isOn(book, id, i))) } });

/** The Void Level of the swamp: one for every run that has ever come all the way, in any cycle and whoever it was (the owner, 1 January 2027), and what you changed by hand. */
export const voidLevelOf = (book) => Math.max(0, clearsOf(book) + (book.deeper ?? 0));
const DEEPEST = 99;
export const setVoid = (book, n) => ({ ...book, deeper: Math.max(0, Math.min(DEEPEST, Number(n) || 0)) - clearsOf(book) });

/** Who goes, and in which order, is only up to you at the camp. */
const canChoose = ({ stage }) => stage === 'lobby';
/** Everybody in the order they stand in. Whoever the book does not know yet comes last. */
export const orderOf = ({ order }) => [...order.filter((id) => READY.includes(id)), ...READY.filter((id) => !order.includes(id))];
/** Whoever you send in this cycle, the first one first. A hero who became ready in the middle of a cycle begins with the next one. */
export const goersOf = (book) => orderOf(book).filter((id) => !book.out.includes(id) && !book.home.includes(id) && (canChoose(book) || !book.armies || book.armies[id]));
/** Whoever sits the cycle out has an army too, with the pet who sits it out as well. Whoever you leave at home has none, and all pets are there for the others. */
const armedOf = (book) => orderOf(book).filter((id) => book.out.includes(id) || !book.home.includes(id));
/** Puts a hero in this place in the order, counted from 0. */
export const moveTo = (book, id, at) => { const others = orderOf(book).filter((one) => one !== id); return canChoose(book) && at >= 0 && at <= others.length ? { ...book, order: others.toSpliced(at, 0, id) } : book; };
/** Leaves a hero at home. Whoever is at home goes after all, and sets out last: so pressing one after the other makes the order (the owner, 1 January 2027). */
export function choose(book, id) {
  if (!canChoose(book) || book.out.includes(id)) return book;
  return book.home.includes(id) ? { ...moveTo(book, id, orderOf(book).length - 1), home: book.home.filter((one) => one !== id) } : { ...book, home: [...book.home, id] };
}

export const dealAgain = (book, roll) => (goersOf(book).length ? { ...book, stage: 'armies', armies: dealArmies(book.out, roll, armedOf(book), book.kept, farmOf(book).filter((id) => !restingOf(book).includes(id))), biomes: {} } : book);
/** Whoever you keep at home this cycle. */
export const restingOf = ({ resting }) => resting ?? [];
/** Keeps a pet at home, whoever it was drawn for, or lets it go again. Returns { book, came } with whoever was drawn in its place, or { why }. */
export function keepHome(book, id, roll) {
  const { armies, resting, came, why } = sendHome(book.armies, id, { roll, farm: farmOf(book), resting: restingOf(book) });
  return why ? { why } : { book: { ...book, armies, resting }, came };
}
export const letOut = (book, id) => ({ ...book, resting: restingOf(book).filter((one) => !withMate(id).includes(one)) });
/** New armies, put together by hand. Whoever you put in one does not stay at home after all. */
export const setArmies = (book, armies) => ({ ...book, armies, resting: restingOf(book).filter((id) => !armyOf(armies, id)) });

/** What the next level costs, the level they are at by now, and all the EXP they have earned since the level they began at. For heroes and pets alike. */
export const costOf = (id) => (HEROES[id] ? LEVEL_COST : PET_COST);
export const levelOf = (book, id) => (HEROES[id] ? book.heroes[id].level : petLevel(book, id));
export const expOf = ({ heroes, pets }, id) => (HEROES[id] ? (heroes[id].level - HEROES[id].level) * LEVEL_COST + heroes[id].exp : (pets?.[id]?.gained ?? 0) * PET_COST + (pets?.[id]?.exp ?? 0));
/** Sets that by hand, and the level goes along, up or down (the owner, 31 December 2026). Nobody goes below the level they began at. */
export function setExp(book, id, n) {
  const all = Math.max(0, Math.min(MOST, Math.round(Number(n)) || 0));
  const [gained, exp] = [Math.floor(all / costOf(id)), all % costOf(id)];
  return HEROES[id] ? { ...book, heroes: { ...book.heroes, [id]: { ...book.heroes[id], level: HEROES[id].level + gained, exp } } } : { ...book, pets: { ...book.pets, [id]: { ...book.pets?.[id], gained, exp } } };
}
export const addExp = (book, id, by) => setExp(book, id, expOf(book, id) + by);

/** The most there can be of anything at home. */
const MOST = 999999;
/** Sets how much of something there is at home, by hand (the owner, 31 December 2026), and makes it this much more or less. */
export const setStock = (book, item, n) => { const now = Math.max(0, Math.min(MOST, Math.round(Number(n)) || 0)); const haul = { ...book.haul, [item]: now }; if (!now) delete haul[item]; return { ...book, haul }; };
export const addStock = (book, item, by) => setStock(book, item, (book.haul[item] ?? 0) + by);
/** Armies that were put together before you went back to the camp are still there, as long as the same heroes go. */
export function beginCycle(book, roll) {
  const ids = armedOf(book);
  const isSame = book.armies && Object.keys(book.armies).length === ids.length && ids.every((id) => book.armies[id] && Boolean(book.armies[id].locked) === book.out.includes(id));
  return isSame ? { ...book, stage: 'armies', armies: Object.fromEntries(ids.map((id) => [id, book.armies[id]])), biomes: {} } : dealAgain(book, roll);
}
/** How many of each Sigil are at home, by name: { El: 1, ... }. */
export const sigilsOf = ({ haul }) => Object.fromEntries(Object.entries(ALL_SIGILS).filter(([id]) => haul[id] > 0).map(([id, name]) => [name, haul[id]]));
/**
 * Sigils and runes are one thing (the owner, 2 January 2027), and used to be counted twice: here, and on a list of their own that no run ever added to. Now they are only counted here.
 * So what was on that list is added once, and every Sigil that a run brought home is there, even if somebody took it out of the store to write it down on the other list.
 */
function withSigils(book) {
  const rows = [...(book.past ?? []).flatMap((cycle) => cycle.rows), ...(book.rows ?? [])].filter(({ isLost }) => !isLost);
  const haul = { ...book.haul };
  for (const [id, name] of Object.entries(ALL_SIGILS)) {
    const n = Math.max(haul[id] ?? 0, rows.reduce((sum, row) => sum + (row.haul?.[id] ?? 0), 0)) + (OWNED[name] ?? 0);
    if (n) haul[id] = n;
  }
  return { ...book, haul, sigils: true };
}
/** A book from before this one has its heroes set back. */
const RESET = 2;
/**
 * A book from before, brought up to date: heroes who were not ready then get their page in it. Armies from before two pets were drawn for everybody are dealt anew, unless
 * somebody has set out already, and whoever sits out with one Ace still does. And every hero begins at level 5 again, without any EXP (the owner, 31 December 2026): that happens
 * once, and nothing else in the book changes, but that whoever sat out with a hero besides the first of their pets is free.
 */
export function mend(book) {
  const fresh = newBook();
  const isReset = (book?.made ?? 0) < RESET;
  const had = Object.entries(book?.kept ?? {}).map(([hero, pets]) => [hero, Array.isArray(pets) ? pets : withMate(pets)]);
  const kept = Object.fromEntries(had.map(([hero, pets]) => [hero, isReset ? pets.filter((id) => withMate(pets[0]).includes(id)) : pets]));
  const isOld = book?.armies && book.stage !== 'run' && book.stage !== 'over' && (Object.values(book.armies).some(({ fixed }) => !fixed) || had.some(([hero, pets]) => kept[hero].length < pets.length));
  const now = { ...fresh, ...book, made: fresh.made, kept, heroes: { ...fresh.heroes, ...(!isReset && book.heroes) }, battle: cleanBattle(book?.battle), ...(isOld && { stage: 'lobby', armies: null, biomes: {} }) };
  return now.sigils ? now : withSigils(now);
}
export const confirmArmies = (book) => (whyNot(book.armies) ? book : { ...book, stage: 'biomes', biomes: Object.fromEntries(goersOf(book).map((id) => [id, null])) });
export const assign = (book, id, biome) => ({ ...book, biomes: { ...book.biomes, [id]: biome } });
export const isAssigned = (book) => goersOf(book).every((id) => book.biomes[id]);
/** Whoever was knocked out goes after all, if the story allows it (the friend, 29 December 2026), and so can the pet who sat out with them. */
export const pardon = (book, id) => (canChoose(book) ? { ...book, kept: Object.fromEntries(Object.entries(book.kept).filter(([one]) => one !== id)), out: book.out.filter((one) => one !== id), home: book.home.filter((one) => one !== id) } : book);

/** The next hero in the order. Returns { book, run }. */
export function sendOff(book, roll) {
  const hero = goersOf(book).find((id) => !book.went[id]);
  const helpers = SUPPORT_IDS.filter((id) => !Object.values(book.supported).includes(id));
  const run = { ...newRun({ hero, level: book.heroes[hero].level, cells: book.armies[hero].cells, helpers, taming: book.taming, log: book.log, pity: book.pity, levelOf: (id) => petLevel(book, id), depth: voidLevelOf(book) }, roll), scars: book.scars };
  return { book: { ...book, stage: 'run', supported: { ...book.supported, [hero]: run.support } }, run };
}

/** What is safe whatever becomes of the run: the fishing log and the rods, how tame anything is, and how long the rarer Explores have stayed away. */
export const during = (book, run) => ({ ...book, log: run.log, taming: run.taming, scars: run.scars ?? {}, pity: run.pity ?? book.pity ?? {} });

const add = (into, more) => { const sum = { ...into }; for (const [item, n] of Object.entries(more)) sum[item] = (sum[item] ?? 0) + n; return sum; };
/** One pet of the squad a hero set out with, at random, whoever put it there. Lovey and Dovey only go together, so they also sit out together. */
const whoSits = ({ armies }, hero, roll) => draw(Object.values(armies?.[hero]?.cells ?? {}).filter((id) => id !== hero), 1, roll).flatMap(withMate);
/** A run that is over goes in the book. EXP is never lost. With a `roll` it is drawn at once who sits out with a hero who fell. Returns { book, news: { exp, levels } }. */
export function record(before, run, roll = null) {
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
      ...book, went, pets, ...(isLost && roll && { sits: { ...book.sits, [run.hero]: whoSits(book, run.hero, roll) } }), heroes: { ...book.heroes, [run.hero]: hero }, haul: isLost ? book.haul : add(book.haul, run.haul),
      rows: [...book.rows, { hero: run.hero, end: went[run.hero], haul: run.haul, exp: run.exp, zone: run.zone, wins: run.wins, isLost, ...(run.tally && { tally: run.tally }), ...(run.void && { void: run.void }), ...(run.isClear && { isClear: true, prize: run.prize }) }],
      stage: goersOf(book).every((id) => went[id]) ? 'over' : 'run',
    },
    news: { exp: run.exp, levels, grown },
  };
}
/** Everybody has been. Whoever fell sits the next one out, unless there would be nobody to go: whoever stayed at home can. */
export function nextCycle(book, roll) {
  const lost = READY.filter((id) => book.went[id] === 'lost');
  const out = READY.every((id) => lost.includes(id) || book.out.includes(id)) ? [] : lost;
  return { ...book, cycle: book.cycle + 1, stage: 'lobby', out, kept: Object.fromEntries(out.map((id) => [id, book.sits?.[id] ?? whoSits(book, id, roll)]).filter(([, pets]) => pets.length)), sits: {}, resting: [], armies: null, biomes: {}, went: {}, supported: {}, rows: [], past: [...book.past, { cycle: book.cycle, rows: book.rows }] };
}

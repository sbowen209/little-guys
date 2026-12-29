/**
 * @file tests/heroes.test.mjs
 * @description What each hero can do that the others cannot, their levels, and the cycles. The wording is in docs/swamp/RULES.md.
 *   node --test src/Adventure/tests/heroes.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DIFFICULTY, MOST, extraPower, saysAt } from '../data/difficulty.js';
import { HEROES, LEVEL_COST, LEVEL_DIE, levelNow, powerAt } from '../data/heroes.js';
import { FIGHTS } from '../data/swamp.js';
import { HERO_IDS, chooseDifficulty, isCycleOver, keptFor, newBook, nextCycle, pardon, record, standing, totals } from '../rules/book.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { fightRound, heroPower, startFight } from '../rules/fight.js';
import { act, choices, isShamed, mayAdvance, newRun } from '../rules/run.js';
import { showFor } from '../ui/moments.js';
import { whyNotUp } from '../ui/words.js';
import { script } from './script.mjs';

const step = (run, choice, ...dice) => {
  const roll = script(...dice);
  const next = act(run, choice, roll);
  roll.done();
  return next;
};
const at = (hero, id, more = {}) => ({ ...newRun(hero), level: Number(id[0]), zone: id[1], seen: [id], ...more });
/** One round against this enemy, with Power 200. */
const round = (id, enemy, hero, ...dice) => {
  const fight = startFight({ id, power: 200, hearts: 5, full: 5, ...hero }, { ...enemy, level: 1 });
  const beats = [];
  const roll = script(...dice);
  fightRound(fight, roll, (beat) => beats.push(beat));
  roll.done();
  return { fight, beats };
};
const HOUND = FIGHTS['2A'][2];
const VIRALMANDER = FIGHTS['2C'][0];
const BUG = FIGHTS['1A'][0];

test('Marinska gets a Heart 1 time in 4 when she hits, also past her full number', () => {
  assert.equal(round('marinska', HOUND, { hearts: 3 }, [200, 90], [165, 1], [165, 2], [4, 1]).fight.hero.hearts, 4);
  assert.equal(round('marinska', HOUND, { hearts: 3 }, [200, 90], [165, 1], [165, 2], [4, 2]).fight.hero.hearts, 3);
  assert.equal(round('marinska', HOUND, {}, [200, 90], [165, 1], [165, 2], [4, 1]).fight.hero.hearts, 6);
  assert.equal(round('marinska', HOUND, { hearts: 7 }, [200, 90], [165, 1], [165, 2], [4, 1]).fight.hero.hearts, 8);
  // She takes them along.
  let { run } = step(at('marinska', '1A'), 'roll', [3, 1], [3, 1]);
  for (const dice of [[4, 1], [4, 1]]) ({ run } = step(run, 'attack', [180, 90], [130, 1], dice));
  assert.deepEqual([run.fight, run.hearts], [null, 7]);
  assert.equal(round('marinska', HOUND, { hearts: 3 }, [200, 1], [165, 1], [165, 90]).fight.hero.hearts, 2);
});

test('Marinska can pay a Heart to roll again, but not her last one, and never for a fight', () => {
  let { run } = step(at('marinska', '1B'), 'roll', [3, 3], [6, 1]);
  assert.deepEqual(choices(run), ['roll', 'sacrifice']);
  let beats;
  ({ run, beats } = step(run, 'sacrifice', [3, 3], [6, 6], [50, 44]));
  assert.deepEqual([run.hearts, run.haul, beats[0]], [4, { delc: 44 }, { type: 'reroll', choice: 'roll', cost: 'heart' }]);
  assert.deepEqual(choices(run), ['roll', 'sacrifice']);
  assert.deepEqual(choices(step(at('marinska', '1B', { hearts: 1 }), 'roll', [3, 3], [6, 1]).run), ['roll']);
  assert.deepEqual(choices(step(at('marinska', '1B'), 'roll', [3, 1], [3, 1]).run), ['attack']);
});

test('Gil has 50 more Power at his last Heart', () => {
  const { fight } = round('gil', HOUND, { hearts: 2 }, [200, 1], [165, 1], [165, 90]);
  assert.deepEqual([fight.hero.hearts, heroPower(fight)], [1, 250]);
});

test('Gil: a flower blooms once, in a new zone, and gives a Treasure of it', () => {
  let { run, beats } = step(newRun('gil'), 'advance', [3, 3], [4, 1], [6, 6], [10, 5]);
  assert.deepEqual([run.zone, run.bloomed, run.haul, run.done], ['C', 1, { pet_food: 5 }, []]);
  assert.deepEqual(beats.map(({ type }) => type), ['enter', 'chance', 'gift', 'find', 'loot']);
  ({ run } = step({ ...run, clear: 'clear' }, 'advance', [3, 1]));
  assert.equal(run.level, 2);
  assert.equal(step(newRun('gil'), 'advance', [3, 3], [4, 2]).run.bloomed, 0);
});

test('Gil can draw his blade once, before the first blow', () => {
  let { run } = step(at('gil', '1A'), 'roll', [3, 1], [3, 2]);
  assert.deepEqual(choices(run), ['attack', 'bloom']);
  let beats;
  ({ run, beats } = step(run, 'bloom', [4, 4]));
  assert.deepEqual([run.fight.enemy.hearts, run.fight.round, choices(run)], [2, 0, ['attack']]);
  assert.deepEqual([beats[0].type, beats[0].hits], ['bloom', true]);
  ({ run } = step(at('gil', '1A', { bloomed: 1 }), 'roll', [3, 1], [3, 1]));
  ({ run } = step(run, 'bloom', [4, 3]));
  assert.deepEqual([run.fight, run.done, run.haul, run.used.bloom], [null, [0], { part_small: 1 }, true]);
  ({ run } = step(run, 'roll', [3, 3], [6, 6], [10, 1]));
  assert.equal(run.used.bloom, true);
  assert.equal(step(at('gil', '1A'), 'roll', [3, 1], [3, 2]).run.fight.enemy.hearts, 4);
});

test('Tornado Werewolf: a gale before the first round, and it can end a fight at once', () => {
  // The lightning after it misses here: 1d100 against the roll of the Hound.
  const { fight } = round('tornado_werewolf', HOUND, {}, [4, 1], [100, 9], [165, 9], [200, 90], [165, 1], [165, 2]);
  assert.deepEqual([fight.enemy.hearts, fight.round], [1, 1]);
  const { fight: over, beats } = round('tornado_werewolf', BUG, {}, [4, 1]);
  assert.deepEqual([over.result, over.hero.hearts], ['won', 5]);
  assert.deepEqual(beats.map(({ type }) => type), ['check', 'lose', 'fall']);
  assert.equal(round('tornado_werewolf', HOUND, {}, [4, 2], [100, 9], [165, 9], [200, 90], [165, 1], [165, 2]).fight.enemy.hearts, 3);
});

test('White Lightning: 1d100 for every level of the Swamp against the roll of the enemy, before every fight', () => {
  // Higher costs a Heart, and equal does not.
  const { fight, beats } = round('tornado_werewolf', HOUND, {}, [4, 2], [100, 64], [165, 31], [200, 90], [165, 1], [165, 2]);
  assert.equal(fight.enemy.hearts, 2);
  assert.deepEqual(beats.slice(1, 3), [{ type: 'clash', round: 1, hearts: [5, 4], why: 'lightning', mine: { power: 100, value: 64 }, theirs: { power: 165, value: 31 }, lost: false }, { type: 'lose', round: 1, hearts: [5, 3], who: 'enemy', why: 'lightning', n: 1 }]);
  // The level is where you are, not who comes: on level 5 it is 1d500, and also for what follows a fight.
  for (const level of [1, 2, 3, 4, 5]) assert.equal(round('tornado_werewolf', BUG, { level }, [4, 2], [100 * level, 1], [130, 1], [200, 90], [130, 1]).fight.enemy.hearts, 1);
  let { run } = step(at('tornado_werewolf', '1B'), 'roll', [3, 1], [3, 3]);
  run.fight.enemy.hearts = 1;
  ({ run } = step(run, 'attack', [4, 2], [100, 50], [130, 9], [4, 1], [50, 5], [3, 1], [3, 1]));
  assert.deepEqual([run.fight.enemy.name, run.fight.hero.level, run.wins], ['Bog Bug', 1, 1]);
  assert.equal(step(run, 'attack', [4, 2], [100, 99], [130, 9], [210, 9], [130, 90], [2, 2]).run.fight.enemy.hearts, 1);
  // Once in a fight, and nobody else has it.
  assert.equal(round('gil', BUG, {}, [200, 90], [130, 1]).beats.some(({ why }) => why === 'lightning'), false);
  assert.equal(step(step(at('tornado_werewolf', '4A'), 'roll', [3, 1], [3, 3]).run, 'attack', [4, 2], [400, 1], [220, 9], [210, 9], [220, 5]).run.fight.round, 1);
});

test('Tornado Werewolf: the whirlwind, once a run, over what is left of a zone', () => {
  const before = at('tornado_werewolf', '1A', { done: [2] });
  let { run, beats } = step(before, 'whirl', [2, 1], [2, 2]);
  assert.deepEqual([run.done, run.clear, choices(run)], [[2, 0], null, ['roll']]);
  // One gust over all three, and no light that goes round. What is done turns over, and nothing says so before.
  assert.deepEqual(beats, [{ type: 'whirl', slots: [{ slot: 0, what: 'fight', isDone: true }, { slot: 1, what: 'explore', isDone: false }] }]);
  const { moments } = showFor('whirl', beats, before, run);
  assert.deepEqual([moments.map(({ kind }) => kind), moments[0].tokens.map(({ isGone }) => isGone)], [['whirl'], [false, false, true]]);
  ({ run } = step(before, 'whirl', [2, 1], [2, 1]));
  assert.deepEqual([run.clear, run.haul, run.exp], ['full', {}, 1]);
});

test('Crocagator: nothing outside a fight costs a Heart, and the lake heals', () => {
  const { run, beats } = step(at('crocagator', '1C', { hearts: 2 }), 'roll', [3, 2], [4, 1], [6, 4]);
  assert.deepEqual([run.hearts, beats[2]], [2, { type: 'safe', why: 'skin' }]);
  assert.equal(step(at('crocagator', '3B', { hearts: 1 }), 'roll', [3, 2], [4, 4], [6, 6], [4, 1]).run.hearts, 5);
});

test('Crocagator: the shell takes the first blow, all of it, and may come back', () => {
  const { fight, beats } = round('crocagator', FIGHTS['2A'][0], { shell: true }, [200, 100], [180, 170]);
  assert.deepEqual([fight.hero.hearts, fight.hero.shell, beats.at(-1)], [5, false, { type: 'shell', round: 1, hearts: [5, 3], why: 'heavy', n: 2 }]);
  let { run } = step(at('crocagator', '1A'), 'roll', [3, 1], [3, 2]);
  ({ run } = step(run, 'attack', [190, 1], [145, 90], [145, 2]));
  assert.deepEqual([run.fight.hero.hearts, run.shell], [5, false]);
  const cleared = step(at('crocagator', '1A', { shell: false, done: [2] }), 'roll', [3, 3], [4, 1]);
  assert.deepEqual([cleared.run.shell, cleared.beats.at(-1).what], [true, 'shell']);
  assert.equal(step(at('crocagator', '1A', { done: [2] }), 'roll', [3, 3]).run.shell, true);
});

test('Shiva falls once, and gets up with 3 Hearts and more Power, for two stacks', () => {
  let { run } = step(at('shiva', '1A', { hearts: 1, haul: { motes: 4, delc: 5, pet_food: 6 }, exp: 9 }), 'roll', [3, 1], [3, 2]);
  let beats;
  ({ run, beats } = step(run, 'attack', [220, 1], [145, 90], [145, 2], [3, 1], [2, 2]));
  assert.deepEqual([run.fight.hero.hearts, run.fight.hero.power, run.power, run.haul, run.end], [3, 250, 250, { delc: 5 }, null]);
  assert.deepEqual(beats.map(({ type }) => type), ['attack', 'lose', 'revive', 'lose', 'lose']);
  for (let i = 0; i < 2; i += 1) ({ run } = step(run, 'attack', [250, 1], [145, 90]));
  ({ run } = step(run, 'attack', [250, 1], [145, 90]));
  assert.deepEqual([run.end, run.lost, run.exp], ['lost', { delc: 5 }, 9]);
  // If the enemy falls in the same moment, it is a win after all.
  const both = round('shiva', VIRALMANDER, { hearts: 1 }, [200, 90], [150, 1], [4, 1]);
  assert.equal(both.fight.hero.hearts, 3);
});

test('Shiva goes up only after winning a fight, and is stronger on every level', () => {
  let { run } = step(newRun('shiva'), 'advance', [3, 1]);
  assert.equal(run.power, 230);
  run = { ...run, clear: 'clear' };
  assert.deepEqual([mayAdvance(run), choices(run)], [false, ['across', 'home']]);
  ({ run } = step({ ...run, won: [1] }, 'advance', [3, 1]));
  assert.equal(run.power, 240);
  assert.equal(step({ ...run, clear: 'clear' }, 'across', [2, 1]).run.power, 240);
  // A badge leads her back down, and up again: no level counts twice.
  const back = step(at('shiva', '2B', { power: 240, seen: ['1A', '2A', '2B'], badges: { '1A': 'luck', '2B': 'previous_level' }, won: [1, 2] }), 'roll', [3, 2], [4, 4], [2, 1]);
  assert.deepEqual([back.run.level, back.run.zone, back.run.power], [1, 'B', 240]);
  const up = step({ ...back.run, clear: 'clear' }, 'advance', [1, 1]);
  assert.deepEqual([up.run.level, up.run.zone, up.run.power], [2, 'C', 240]);
});

test('Shiva goes home with nothing where her pride leaves her no way on, and with everything where it does', () => {
  const haul = { motes: 5, sigil: 1 };
  const shiva = (more) => at('shiva', '2A', { clear: 'clear', haul, seen: ['2A', '2B', '2C'], won: [1], ...more });
  // Every zone of the level is known, and no fight won on it.
  assert.deepEqual([choices(shiva()), isShamed(shiva())], [['home'], true]);
  const { run, beats } = step(shiva(), 'home');
  assert.deepEqual([run.end, run.why, run.haul, run.lost, beats.at(-1)], ['home', 'proud', {}, haul, { type: 'end', how: 'home', why: 'proud' }]);
  assert.match(whyNotUp(shiva()), /no other zone here\. That leaves the way home, with nothing\.$/);
  // She is not knocked out, so she climbs in the next cycle, and nothing of it reaches the haul.
  const { book } = record(newBook(), run, () => 1);
  assert.deepEqual([book.went, book.haul, book.heroes.shiva.exp, standing({ ...book, went: {} }, 'shiva')], [{ shiva: 'home' }, {}, 0, 'ready']);
  // With a zone left, or a fight won here, she takes it all home. So does everybody else.
  for (const other of [shiva({ seen: ['2A', '2B'] }), shiva({ won: [1, 2] }), { ...shiva(), hero: 'gil' }]) assert.deepEqual([step(other, 'home').run.haul, step(other, 'home').run.why], [haul, null]);
  // She hears it in the last zone, while there is a fight to win, and not before.
  const enter = (seen, won) => { const before = shiva({ seen, won }); const { run: there, beats: came } = step(before, 'across', [3 - seen.length, 1]); return showFor('across', came, before, there).moments.at(-1).lines.some((line) => line.includes('with nothing')); };
  assert.deepEqual([enter(['2A', '2B'], [1]), enter(['2A'], [1]), enter(['2A', '2B'], [1, 2])], [true, false, false]);
});

test('where everybody stands now, and what a level costs and brings, are those of the notes', () => {
  const notes = readFileSync(new URL('../../../docs/swamp/RULES.md', import.meta.url), 'utf8').split('## Levels and EXP')[1];
  for (const id of HERO_IDS) assert.ok(notes.includes(`${HEROES[id].name} ${levelNow(id)}`), id);
  assert.ok(notes.includes(`A level costs ${LEVEL_COST} EXP, always. It brings 1d${LEVEL_DIE} Power`));
  assert.deepEqual([newBook().heroes.shiva, newBook().heroes.gil], [{ level: 5, power: 234, exp: 0 }, { level: 9, power: 244, exp: 0 }]);
});

test('EXP: 1 for each level of whoever you beat, 1 for each level of a full clear, and nothing can take it', () => {
  const won = (id, enemy, more = {}, ...dice) => { let { run } = step({ ...at('gil', id, more), hero: 'nobody' }, 'roll', [3, 1], [3, enemy]); run.fight.enemy.hearts = 1; ({ run } = step(run, 'attack', [run.fight.hero.power, 90], [run.fight.enemy.power, 1], ...dice)); return run; };
  assert.deepEqual([won('1A', 1).exp, won('3A', 3, {}, [4, 1]).exp], [1, 3]);
  // Whoever it is counts, not where you are: a badge that brings somebody from one level up, a zone that is like level 5, a challenge.
  assert.equal(won('2A', 3, { badges: { '2A': 'more_difficult' } }, [4, 1]).exp, 3);
  assert.equal(won('3A', 1, { as: '5A' }).exp, 5);
  let { run } = step({ ...at('gil', '5A'), hero: 'nobody' }, 'roll', [3, 2], [2, 2], [6, 6]);
  ({ run } = step(run, 'challenge', [5, 2], [3, 2], [3, 3]));
  run.fight.enemy.hearts = 1;
  assert.equal(step(run, 'attack', [200, 90], [220, 1], [100, 5]).run.exp, 2);
  // The last of the three makes it a full clear: 3 for the enemy, and 3 for the zone.
  assert.deepEqual([won('3A', 3, { done: [1, 2] }, [4, 1]).exp, won('3A', 3, { done: [1, 2] }, [4, 1]).clear], [6, 'full']);
  assert.equal(step({ ...at('gil', '3A', { done: [1], exp: 4 }), hero: 'nobody' }, 'roll', [3, 2]).run.exp, 4);
  // Knocked out, swept away or too proud: it comes home.
  const swept = step({ ...at('gil', '5C', { exp: 7, haul: { motes: 5 } }), hero: 'nobody' }, 'roll', [3, 2], [4, 4], [6, 3]).run;
  const fell = step({ ...at('gil', '1A', { exp: 7, hearts: 1, haul: { motes: 5 } }), hero: 'nobody' }, 'roll', [3, 2], [2, 1]).run;
  for (const one of [swept, fell]) { const { book, news } = record(newBook(), { ...one, hero: 'gil' }, () => 1); assert.deepEqual([one.haul, one.exp, book.heroes.gil.exp, news.exp, book.haul, book.rows[0].exp], [{}, 7, 7, 7, { exp: 7 }, 7]); }
  // No find that takes, doubles or hides a stack knows it.
  assert.deepEqual(step({ ...at('gil', '4A', { exp: 7 }), hero: 'nobody' }, 'roll', [3, 2], [2, 2], [6, 2]).run.exp, 7);
});

test('EXP makes levels: 50 for each, and a die for the Power', () => {
  const book = { ...newBook(), heroes: { ...newBook().heroes, marinska: { level: 4, power: 198, exp: 8 } } };
  const run = { ...newRun('marinska'), level: 2, zone: 'A', end: 'home', haul: { motes: 5 }, exp: 93, cleared: { '1A': 'full' }, wins: 2 };
  const roll = script([10, 7], [10, 2]);
  const { book: after, news } = record(book, run, roll);
  roll.done();
  assert.deepEqual(after.heroes.marinska, { level: 6, power: 207, exp: 1 });
  assert.deepEqual(news, { exp: 93, levels: [{ level: 5, power: 7 }, { level: 6, power: 2 }] });
  assert.deepEqual([after.haul, after.went, after.rows.length], [{ exp: 93, motes: 5 }, { marinska: 'home' }, 1]);
  assert.equal(newRun('marinska', 6, keptFor(after, 'marinska')).power, 207);
});

test('a cycle: one run each, and whoever is knocked out sits out the next one', () => {
  let book = newBook();
  assert.deepEqual(HERO_IDS.map((id) => [book.heroes[id].level, book.heroes[id].power]), HERO_IDS.map((id) => [levelNow(id), powerAt(id, levelNow(id))]));
  const end = (id, how, more = {}) => ({ ...newRun(id), level: 1, zone: 'A', end: how, haul: how === 'lost' ? {} : { motes: 10 }, lost: how === 'lost' ? { delc: 3 } : null, ...more });
  const roll = () => 5;
  HERO_IDS.forEach((id, i) => { assert.equal(isCycleOver(book), false); ({ book } = record(book, end(id, i === 1 ? 'lost' : 'home'), roll)); });
  assert.deepEqual([isCycleOver(book), standing(book, HERO_IDS[1])], [true, 'went']);
  assert.throws(() => nextCycle(newBook()));
  book = nextCycle(book);
  assert.deepEqual([book.cycle, book.out, book.rows, book.haul, book.past[0].haul], [2, [HERO_IDS[1]], [], { motes: 40 }, { motes: 40 }]);
  assert.equal(standing(book, HERO_IDS[1]), 'out');
  for (const id of HERO_IDS) if (standing(book, id) === 'ready') ({ book } = record(book, end(id, 'lost'), roll));
  assert.equal(isCycleOver(book), true);
  assert.equal(nextCycle(book).out.length, 4);
  // Everybody down: then somebody has to climb.
  const all = { ...newBook(), went: Object.fromEntries(HERO_IDS.map((id) => [id, 'lost'])) };
  assert.deepEqual(nextCycle(all).out, []);
});

test('whoever was knocked out can climb after all, if the story allows it', () => {
  const over = { ...newBook(), went: Object.fromEntries(HERO_IDS.map((id) => [id, id === 'gil' ? 'lost' : 'home'])) };
  const book = nextCycle(over);
  assert.deepEqual([standing(book, 'gil'), book.out], ['out', ['gil']]);
  const eased = pardon(book, 'gil');
  assert.deepEqual([standing(eased, 'gil'), eased.out, book.out, pardon(eased, 'shiva').out], ['ready', [], ['gil'], []]);
  // Also when all the others have been: then the cycle is not over yet.
  const late = { ...book, went: Object.fromEntries(HERO_IDS.filter((id) => id !== 'gil').map((id) => [id, 'home'])) };
  assert.deepEqual([isCycleOver(late), isCycleOver(pardon(late, 'gil'))], [true, false]);
});

test('past cycles keep a row for everybody, and what each has brought home adds up over all of them', () => {
  let book = newBook();
  const end = (id, how, haul, exp) => ({ ...newRun(id), level: 2, zone: 'A', end: how, haul: how === 'lost' ? {} : haul, lost: how === 'lost' ? haul : null, exp });
  for (const cycle of [1, 2]) {
    for (const id of HERO_IDS) if (standing(book, id) === 'ready') ({ book } = record(book, end(id, id === 'shiva' ? 'lost' : 'home', { motes: 10 * cycle, delc: 1 }, 3), () => 1));
    book = nextCycle(book);
  }
  assert.deepEqual([book.past.map(({ rows }) => rows.length), book.past[0].rows[0].haul, book.past[1].rows.some(({ hero }) => hero === 'shiva')], [[5, 4], { motes: 10, delc: 1 }, false]);
  const { heroes, before } = totals(book);
  // Shiva was knocked out: what she lost is not hers, but what she learned is.
  assert.deepEqual([heroes.gil, heroes.shiva, before], [{ climbs: 2, haul: { motes: 30, delc: 2, exp: 6 } }, { climbs: 1, haul: { exp: 3 } }, {}]);
  assert.deepEqual(book.haul, { motes: 120, delc: 8, exp: 27 });
  // What came home before the rows were kept is there too, and nobody's.
  const old = { ...book, haul: { ...book.haul, motes: 1000, sigil: 2 }, past: [{ cycle: 0, went: {}, haul: {}, wins: 0, cleared: 0 }, ...book.past] };
  assert.deepEqual(totals(old).before, { motes: 880, sigil: 2 });
});

test('what lies hidden and half tamed stays, and a detour helps the next one', () => {
  const book = newBook();
  const run = { ...newRun('gil'), level: 4, zone: 'A', end: 'home', bonus: 3, taming: { sap_sipper: 4 }, tamed: [], stash: { motes: 9 } };
  const { book: after } = record(book, run, () => 1);
  assert.deepEqual([after.taming, after.stash, after.bonus], [{ sap_sipper: 4 }, { motes: 9 }, 3]);
  assert.equal(newRun('shiva', 5, keptFor(after, 'shiva')).hearts, HEROES.shiva.hearts + 3);
});

test('difficulty: each step is one of the sheet, and does what it says', () => {
  const sheet = readFileSync(new URL('../../../docs/swamp/RULES.md', import.meta.url), 'utf8');
  const lines = [...sheet.slice(sheet.indexOf('## Difficulty'), sheet.indexOf('## Fights of no zone')).matchAll(/^(\d)\. (.+)$/gm)].map(([, at, text]) => [at, text.trim()]);
  assert.deepEqual(Object.entries(DIFFICULTY).map(([at, { sheet: words }]) => [at, words]), lines);
  assert.deepEqual([0, 1, 2, 3, 5, 6].map(extraPower), [0, 0, 0, 10, 10, 20]);
  const nobody = (more) => ({ ...newRun('gil'), hero: 'nobody', level: 5, zone: 'A', seen: ['5A', '5B', '5C'], ...more });
  assert.deepEqual(choices(nobody({ clear: 'clear', difficulty: 1, won: [3] })), ['home']);
  assert.deepEqual(choices(nobody({ clear: 'clear', difficulty: 1, won: [4] })), ['advance', 'home']);
  assert.deepEqual(choices(nobody({ clear: 'clear', difficulty: 0 })), ['advance', 'home']);
  assert.equal(step(nobody({ zone: 'B', difficulty: 2 }), 'roll', [3, 2], [4, 4], [4, 4], [6, 2]).beats.at(-1).type, 'stuck');
  assert.equal(step(nobody({ difficulty: 6 }), 'roll', [3, 1], [3, 1]).run.fight.enemy.power, 230);
});

test('the record book counts, and the temple opens the next step', () => {
  const end = (more) => ({ ...newRun('gil', 9), level: 6, zone: null, end: 'temple', cleared: { '1A': 'full', '2B': 'clear' }, wins: 3, beaten: { 'Bog Bug': 2, Poacher: 1 }, ...more });
  let { book, news } = record(newBook(), end({}), () => 1);
  assert.deepEqual([book.difficulty, book.chosen, news.difficulty], [1, 1, 1]);
  assert.deepEqual(book.records, { climbs: 1, temples: 1, lost: 0, wins: 3, cleared: 2, full: 1, beaten: { 'Bog Bug': 2, Poacher: 1 }, top: { gil: 6 } });
  // An easier one does not open anything.
  ({ book } = record(book, end({ hero: 'shiva', difficulty: 0 }), () => 1));
  assert.deepEqual([book.difficulty, book.records.beaten['Bog Bug']], [1, 4]);
  ({ book } = record({ ...book, difficulty: 6 }, end({ hero: 'marinska', difficulty: 6 }), () => 1));
  assert.equal(book.difficulty, 6);
  assert.equal(newRun('gil', 9, keptFor({ ...book, chosen: 4 }, 'gil')).difficulty, 4);
});

test('you choose a difficulty among those that are open', () => {
  const book = { ...newBook(), difficulty: 2, chosen: 2 };
  assert.deepEqual([0, 1, 2, 3, -1, 1.5].map((step) => chooseDifficulty(book, step).chosen), [0, 1, 2, 2, 2, 2]);
  assert.equal(chooseDifficulty(book, 1).difficulty, 2);
  // Every step says something, also those the sheet leaves empty.
  for (let step = 0; step <= MOST; step += 1) assert.ok(saysAt(step).length > 10, step);
});

test('thousands of runs with every hero end, and never break a rule', () => {
  const random = seeded(17);
  const roll = diceFrom(random);
  const seen = new Set();
  for (let i = 0; i < 2500; i += 1) {
    let run = { ...newRun(HERO_IDS[i % 5], 4), difficulty: i % 7 };
    for (let steps = 0; !run.end; steps += 1) {
      assert.ok(steps < 2000, `${run.hero} does not end`);
      const open = choices(run);
      assert.ok(open.length > 0, `${run.hero} is stuck`);
      const pool = open.length > 1 && random() < 0.8 ? open.filter((choice) => choice !== 'home') : open;
      const choice = pool[Math.floor(random() * pool.length)];
      seen.add(choice);
      const { run: next, beats } = act(run, choice, roll);
      if (run.hero === 'crocagator') assert.ok(!beats.some(({ type }) => type === 'hurt'));
      if (run.hero === 'shiva' && next.level > run.level && run.level > 0 && next.level < 6 && !beats.some(({ type }) => type === 'find')) assert.ok(run.won.includes(run.level), `${choice} ${run.level}`);
      assert.ok(next.hearts >= 0 && next.power >= 1);
      run = next;
    }
    assert.deepEqual(JSON.parse(JSON.stringify(run)), run);
  }
  for (const choice of ['bloom', 'whirl', 'sacrifice', 'reroll']) assert.ok(seen.has(choice), choice);
});

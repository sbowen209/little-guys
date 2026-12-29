/**
 * @file tests/heroes.test.mjs
 * @description What each hero can do that the others cannot, their levels, and the cycles. The wording is in docs/swamp/RULES.md.
 *   node --test src/Adventure/tests/heroes.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DIFFICULTY, MOST, extraPower, saysAt } from '../data/difficulty.js';
import { HEROES, expFor, powerAt, topLevel } from '../data/heroes.js';
import { FIGHTS } from '../data/swamp.js';
import { HERO_IDS, chooseDifficulty, isCycleOver, keptFor, newBook, nextCycle, record, standing } from '../rules/book.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { fightRound, heroPower, startFight } from '../rules/fight.js';
import { act, choices, mayAdvance, newRun } from '../rules/run.js';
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

test('Marinska gets a Heart back 1 time in 4 when she hits, up to her full number', () => {
  assert.equal(round('marinska', HOUND, { hearts: 3 }, [200, 90], [165, 1], [165, 2], [4, 1]).fight.hero.hearts, 4);
  assert.equal(round('marinska', HOUND, { hearts: 3 }, [200, 90], [165, 1], [165, 2], [4, 2]).fight.hero.hearts, 3);
  assert.equal(round('marinska', HOUND, {}, [200, 90], [165, 1], [165, 2]).fight.hero.hearts, 5);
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
  const { fight } = round('tornado_werewolf', HOUND, {}, [4, 1], [200, 90], [165, 1], [165, 2]);
  assert.deepEqual([fight.enemy.hearts, fight.round], [1, 1]);
  const { fight: over, beats } = round('tornado_werewolf', BUG, {}, [4, 1]);
  assert.deepEqual([over.result, over.hero.hearts], ['won', 5]);
  assert.deepEqual(beats.map(({ type }) => type), ['check', 'lose', 'fall']);
  assert.equal(round('tornado_werewolf', HOUND, {}, [4, 2], [200, 90], [165, 1], [165, 2]).fight.enemy.hearts, 3);
});

test('Tornado Werewolf: the whirlwind, once a run, over what is left of a zone', () => {
  let { run } = step(at('tornado_werewolf', '1A', { done: [2] }), 'whirl', [2, 1], [2, 2]);
  assert.deepEqual([run.done, run.clear, choices(run)], [[2, 0], null, ['roll']]);
  ({ run } = step(at('tornado_werewolf', '1A', { done: [2] }), 'whirl', [2, 1], [2, 1]));
  assert.deepEqual([run.clear, run.haul], ['full', {}]);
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
  let { run } = step(at('shiva', '1A', { hearts: 1, haul: { motes: 4, delc: 5, exp: 6 } }), 'roll', [3, 1], [3, 2]);
  let beats;
  ({ run, beats } = step(run, 'attack', [220, 1], [145, 90], [145, 2], [3, 1], [2, 2]));
  assert.deepEqual([run.fight.hero.hearts, run.fight.hero.power, run.power, run.haul, run.end], [3, 250, 250, { delc: 5 }, null]);
  assert.deepEqual(beats.map(({ type }) => type), ['attack', 'lose', 'revive', 'lose', 'lose']);
  for (let i = 0; i < 2; i += 1) ({ run } = step(run, 'attack', [250, 1], [145, 90]));
  ({ run } = step(run, 'attack', [250, 1], [145, 90]));
  assert.deepEqual([run.end, run.lost], ['lost', { delc: 5 }]);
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
  const back = step(at('shiva', '2A', { clear: 'clear', power: 240, seen: ['1A', '2A'], badges: { '1A': 'luck', '2B': 'previous_level' }, won: [1, 2] }), 'across', [2, 1], [2, 1]);
  assert.deepEqual([back.run.level, back.run.zone, back.run.power], [1, 'B', 240]);
  const up = step({ ...back.run, clear: 'clear' }, 'advance', [1, 1]);
  assert.deepEqual([up.run.level, up.run.zone, up.run.power], [2, 'C', 240]);
});

test('EXP makes levels: first the Power the sheet has, then a die', () => {
  const book = { ...newBook(), heroes: { ...newBook().heroes, marinska: { level: 3, power: 194, exp: 8 } } };
  const run = { ...newRun('marinska'), level: 2, zone: 'A', end: 'home', haul: { exp: 13, motes: 5 }, cleared: { '1A': 'full' }, wins: 2 };
  const roll = script([10, 7]);
  const { book: after, news } = record(book, run, roll);
  roll.done();
  assert.deepEqual(after.heroes.marinska, { level: 5, power: 205, exp: 1 });
  assert.deepEqual(news, { exp: 13, levels: [{ level: 4, power: 4 }, { level: 5, power: 7 }] });
  assert.deepEqual([after.haul, after.went, after.rows.length], [{ exp: 13, motes: 5 }, { marinska: 'home' }, 1]);
  assert.equal(newRun('marinska', 5, keptFor(after, 'marinska')).power, 205);
  for (let level = 1; level < 14; level += 1) assert.ok(expFor(level + 1) >= expFor(level));
});

test('a cycle: one run each, and whoever is knocked out sits out the next one', () => {
  let book = newBook();
  assert.deepEqual(HERO_IDS.map((id) => [book.heroes[id].level, book.heroes[id].power]), HERO_IDS.map((id) => [topLevel(id), powerAt(id, topLevel(id))]));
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

test('what lies hidden and half tamed stays, and a detour helps the next one', () => {
  const book = newBook();
  const run = { ...newRun('gil'), level: 4, zone: 'A', end: 'home', bonus: 3, taming: { sap_sipper: 4 }, tamed: [], stash: { motes: 9 } };
  const { book: after } = record(book, run, () => 1);
  assert.deepEqual([after.taming, after.stash, after.bonus], [{ sap_sipper: 4 }, { motes: 9 }, 3]);
  assert.equal(newRun('shiva', 7, keptFor(after, 'shiva')).hearts, HEROES.shiva.hearts + 3);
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

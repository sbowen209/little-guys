/**
 * @file tests/run.test.mjs
 * @description The climb: zones, clearing, moving on and going home.
 *   node --test src/Adventure/tests/run.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../data/items.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { KINDS, TEMPLE, act, choices, newRun } from '../rules/run.js';
import { script } from './script.mjs';

/** Somebody with Gil's Power and nobody's passives, so that only the climb itself rolls dice. The heroes' own are in heroes.test.mjs. */
const nobody = (level = 1) => ({ ...newRun('gil', level), hero: 'nobody' });
/** Does one thing with these dice, and fails if other dice are rolled. */
const step = (run, choice, ...dice) => {
  const roll = script(...dice);
  const next = act(run, choice, roll);
  roll.done();
  return next;
};
/** In zone 1A, with nothing done yet. */
const inZone = () => step(nobody(), 'advance', [3, 1]).run;

test('a run begins in the clearing, and the first zone is random', () => {
  const start = nobody(9);
  assert.deepEqual([start.level, start.power, start.hearts], [0, 244, 5]);
  assert.deepEqual(choices(start), ['advance']);
  const { run, beats } = step(start, 'advance', [3, 3]);
  assert.deepEqual([run.level, run.zone], [1, 'C']);
  assert.deepEqual(beats, [{ type: 'enter', level: 1, zone: 'C', slots: KINDS, as: null }]);
});

test('acting leaves the old run as it was', () => {
  const before = inZone();
  const copy = structuredClone(before);
  step(before, 'roll', [3, 2], [2, 2], [6, 4]);
  assert.deepEqual(before, copy);
});

test('something you already had makes the zone clear', () => {
  let { run } = step(inZone(), 'roll', [3, 2], [2, 2], [6, 4]);
  assert.deepEqual([run.done, run.clear], [[1], null]);
  assert.deepEqual(choices(run), ['roll']);
  ({ run } = step(run, 'roll', [3, 2]));
  assert.deepEqual([run.done, run.clear], [[1], 'clear']);
  assert.deepEqual(choices(run), ['across', 'advance', 'home']);
});

test('all three make it a full clear, without another roll', () => {
  let { run } = step(inZone(), 'roll', [3, 2], [2, 2], [6, 1]);
  ({ run } = step(run, 'roll', [3, 3], [6, 6], [10, 8]));
  ({ run } = step(run, 'roll', [3, 1], [3, 1]));
  assert.equal(run.fight.enemy.name, 'Bog Bug');
  assert.deepEqual(choices(run), ['attack']);
  ({ run } = step(run, 'attack', [200, 90], [130, 1]));
  ({ run } = step(run, 'attack', [200, 90], [130, 1]));
  assert.deepEqual([run.clear, run.wins, run.haul, run.fight], ['full', 1, { mount_food: 16, part_small: 1 }, null]);
});

test('Hearts and Power lost in a fight stay lost, and a drop goes in the haul', () => {
  let { run } = step(inZone(), 'roll', [3, 1], [3, 3]);
  ({ run } = step(run, 'attack', [200, 1], [120, 90]));
  for (let i = 0; i < 2; i += 1) ({ run } = step(run, 'attack', [190, 90], [120, 1]));
  ({ run } = step(run, 'attack', [190, 90], [120, 1], [10, 7]));
  assert.deepEqual([run.hearts, run.power, run.haul, run.done], [4, 190, { blue_flower: 7 }, [0]]);
});

test('a fight that calls another goes straight on, and only then is the zone\'s Fight done', () => {
  let { run } = step(nobody(), 'advance', [3, 2]);
  ({ run } = step(run, 'roll', [3, 1], [3, 3]));
  for (let i = 0; i < 2; i += 1) ({ run } = step(run, 'attack', [200, 90], [130, 1]));
  let beats;
  ({ run, beats } = step(run, 'attack', [200, 90], [130, 1], [4, 1], [50, 20], [3, 1], [3, 1]));
  assert.deepEqual(beats.at(-1), { type: 'meet', enemy: 'Bog Bug', follows: true });
  assert.deepEqual([run.done, run.haul, choices(run)], [[], { delc: 20 }, ['attack']]);
});

test('knocked out: the run is over and the haul is gone', () => {
  let run = { ...inZone(), hearts: 1, haul: { motes: 50 } };
  ({ run } = step(run, 'roll', [3, 1], [3, 1]));
  ({ run } = step(run, 'attack', [200, 1], [130, 90]));
  assert.deepEqual([run.end, run.haul, run.lost, run.hearts, choices(run)], ['lost', {}, { motes: 50 }, 0, []]);
});

test('going home keeps the haul', () => {
  const { run } = step({ ...inZone(), clear: 'clear', haul: { motes: 50 } }, 'home');
  assert.deepEqual([run.end, run.haul, choices(run)], ['home', { motes: 50 }, []]);
});

test('across goes to a zone you have not seen, and is gone when you have seen all three', () => {
  let run = { ...inZone(), clear: 'clear' };
  ({ run } = step(run, 'across', [2, 2]));
  assert.deepEqual([run.level, run.zone, run.done, run.clear], [1, 'C', [], null]);
  ({ run } = step({ ...run, clear: 'clear' }, 'across', [1, 1]));
  assert.equal(run.zone, 'B');
  assert.deepEqual(choices({ ...run, clear: 'full' }), ['advance', 'home']);
});

test('Explore sets off the zone first, and what you find comes after', () => {
  const { run, beats } = step(inZone(), 'roll', [3, 2], [2, 1], [6, 4]);
  assert.deepEqual([run.hearts, run.power], [4, 190]);
  assert.deepEqual(beats.map(({ type }) => type), ['land', 'chance', 'hurt', 'find', 'power']);
  const woods = { ...inZone(), zone: 'B', hearts: 3 };
  assert.equal(step(woods, 'roll', [3, 2], [4, 1], [6, 3]).run.hearts, 5);
  assert.equal(step({ ...woods, hearts: 5 }, 'roll', [3, 2], [4, 1], [6, 3]).run.hearts, 5);
});

test('Vulnerable makes the next harm outside a fight 1 Heart worse, once', () => {
  const { run } = step({ ...inZone(), vulnerable: true }, 'roll', [3, 3], [6, 1], [2, 1]);
  assert.deepEqual([run.hearts, run.vulnerable], [3, false]);
  assert.equal(step({ ...inZone(), vulnerable: true }, 'roll', [3, 3], [6, 1], [2, 2]).run.vulnerable, true);
});

test('the swamp itself can knock you out', () => {
  const { run, beats } = step({ ...inZone(), zone: 'C', hearts: 2, haul: { motes: 9 } }, 'roll', [3, 2], [4, 1]);
  assert.deepEqual([run.hearts, run.end, run.haul], [0, 'lost', {}]);
  assert.equal(beats.at(-1).type, 'end');
});

test('what a zone came to is kept for the board', () => {
  let { run } = step({ ...inZone(), done: [2] }, 'roll', [3, 3]);
  assert.deepEqual(run.cleared, { '1A': 'clear' });
  ({ run } = step(run, 'advance', [3, 1]));
  assert.deepEqual([run.clear, run.cleared], [null, { '1A': 'clear' }]);
});

test('after level 5 comes the temple', () => {
  const { run } = step({ ...inZone(), level: 5, clear: 'clear' }, 'advance', [20, 14], [50, 20], [500, 300], [1000, 700], [6, 5]);
  assert.deepEqual([run.level, run.end], [TEMPLE, 'temple']);
  assert.deepEqual([run.haul, run.exp], [{ black_flower: 1, sigil_ort: 1, delc: 300, motes: 700, maiev_statue: 1 }, 20]);
});

test('you can only choose what is on offer', () => {
  assert.throws(() => act(nobody(), 'home', () => 1), /cannot choose/);
  assert.throws(() => act(inZone(), 'advance', () => 1), /cannot choose/);
});

test('3,000 runs with random choices all end, and never break a rule', () => {
  const random = seeded(3);
  const roll = diceFrom(random);
  const ends = {};
  for (let i = 0; i < 3000; i += 1) {
    let run = newRun(['marinska', 'gil', 'tornado_werewolf', 'crocagator', 'shiva'][i % 5], 3);
    for (let steps = 0; !run.end; steps += 1) {
      assert.ok(steps < 2000, 'a run that does not end');
      const open = choices(run);
      // Going home is less likely, so that runs get to see the higher levels.
      const pool = open.length > 1 && random() < 0.85 ? open.filter((choice) => choice !== 'home') : open;
      // In a fight the run learns of its Hearts at the end.
      const heartsOf = ({ fight, hearts }) => fight?.hero.hearts ?? hearts;
      const before = heartsOf(run);
      ({ run } = act(run, pool[Math.floor(random() * pool.length)], roll));
      assert.ok(heartsOf(run) >= 0 && heartsOf(run) <= Math.max(5, before + 1) && run.power >= 1, `${before} ${heartsOf(run)}`);
      assert.equal(new Set(run.seen).size, run.seen.length);
      assert.equal(new Set(run.done).size, run.done.length);
      assert.ok(run.done.every((slot) => slot >= 0 && slot < 3) && run.slots.length === 3);
      assert.equal(run.clear === 'full', run.done.length === KINDS.length);
      for (const [item, n] of Object.entries(run.haul)) assert.ok(ITEMS[item] && n > 0);
    }
    assert.equal(run.end === 'lost', run.hearts === 0);
    assert.deepEqual(JSON.parse(JSON.stringify(run)), run);
    assert.equal(run.ask ?? run.fight, null);
    ends[run.end] = (ends[run.end] ?? 0) + 1;
  }
  assert.ok(ends.home && ends.lost && ends.temple, JSON.stringify(ends));
});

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

/** Does one thing with these dice, and fails if other dice are rolled. */
const step = (run, choice, ...dice) => {
  const roll = script(...dice);
  const next = act(run, choice, roll);
  roll.done();
  return next;
};
/** In zone 1A, with nothing done yet. */
const inZone = () => step(newRun('gil'), 'advance', [3, 1]).run;

test('a run begins in the clearing, and the first zone is random', () => {
  const start = newRun('gil', 9);
  assert.deepEqual([start.level, start.power, start.hearts], [0, 244, 5]);
  assert.deepEqual(choices(start), ['advance']);
  const { run, beats } = step(start, 'advance', [3, 3]);
  assert.deepEqual([run.level, run.zone], [1, 'C']);
  assert.deepEqual(beats, [{ type: 'enter', level: 1, zone: 'C' }]);
});

test('acting leaves the old run as it was', () => {
  const before = inZone();
  const copy = structuredClone(before);
  step(before, 'roll', [3, 2], [6, 4]);
  assert.deepEqual(before, copy);
});

test('something you already had makes the zone clear', () => {
  let { run } = step(inZone(), 'roll', [3, 2], [6, 4]);
  assert.deepEqual([run.done, run.clear], [['explore'], null]);
  assert.deepEqual(choices(run), ['roll']);
  ({ run } = step(run, 'roll', [3, 2]));
  assert.deepEqual([run.done, run.clear], [['explore'], 'clear']);
  assert.deepEqual(choices(run), ['across', 'advance', 'home']);
});

test('all three make it a full clear, without another roll', () => {
  let { run } = step(inZone(), 'roll', [3, 2], [6, 1]);
  ({ run } = step(run, 'roll', [3, 3], [6, 1]));
  ({ run } = step(run, 'roll', [3, 1], [3, 1]));
  assert.equal(run.fight.enemy.name, 'Bog Bug');
  assert.deepEqual(choices(run), ['attack']);
  ({ run } = step(run, 'attack', [200, 90], [130, 1]));
  ({ run } = step(run, 'attack', [200, 90], [130, 1]));
  assert.deepEqual([run.clear, run.wins, run.haul, run.fight], ['full', 1, { part_small: 1 }, null]);
});

test('Hearts and Power lost in a fight stay lost, and a drop goes in the haul', () => {
  let { run } = step(inZone(), 'roll', [3, 1], [3, 3]);
  ({ run } = step(run, 'attack', [200, 1], [120, 90]));
  for (let i = 0; i < 2; i += 1) ({ run } = step(run, 'attack', [190, 90], [120, 1]));
  ({ run } = step(run, 'attack', [190, 90], [120, 1], [10, 7]));
  assert.deepEqual([run.hearts, run.power, run.haul, run.done], [4, 190, { blue_flower: 7 }, ['fight']]);
});

test('a fight that calls another goes straight on, and only then is the zone\'s Fight done', () => {
  let { run } = step(newRun('gil'), 'advance', [3, 2]);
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
  assert.deepEqual([run.end, run.haul, run.hearts, choices(run)], ['lost', {}, 0, []]);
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

test('after level 5 comes the temple', () => {
  const { run } = step({ ...inZone(), level: 5, clear: 'clear' }, 'advance');
  assert.deepEqual([run.level, run.end], [TEMPLE, 'temple']);
});

test('you can only choose what is on offer', () => {
  assert.throws(() => act(newRun('gil'), 'home', () => 1), /cannot choose/);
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
      const before = run.hearts;
      ({ run } = act(run, pool[Math.floor(random() * pool.length)], roll));
      assert.ok(run.hearts >= 0 && run.hearts <= before && run.power >= 1);
      assert.equal(new Set(run.seen).size, run.seen.length);
      assert.equal(new Set(run.done).size, run.done.length);
      assert.equal(run.clear === 'full', run.done.length === KINDS.length);
      for (const [item, n] of Object.entries(run.haul)) assert.ok(ITEMS[item] && n > 0);
    }
    assert.equal(run.end === 'lost', run.hearts === 0);
    assert.deepEqual(JSON.parse(JSON.stringify(run)), run);
    ends[run.end] = (ends[run.end] ?? 0) + 1;
  }
  assert.ok(ends.home && ends.lost && ends.temple, JSON.stringify(ends));
});

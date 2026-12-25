/**
 * @file tests/race.test.mjs
 * @description The rules of a race, one at a time. same-rules.test.mjs has the proof that they did not change.
 *   node --test src/Racing/tests/race.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { runRace } from '../rules/race.js';
import { diceFrom } from '../rules/dice.js';
import { TRACK } from '../rules/track.js';

const make = (stats, passives = []) => ({ stats: { speed: 20, jump: 15, turning: 15, ...stats }, passives });
const pair = (a, b) => [{ ...a, id: 'A', name: 'A' }, { ...b, id: 'B', name: 'B' }];

/* ── The rules, one at a time ────────────────────────────────────── */

/** Dice that fall as written. The last number repeats. */
const loaded = (...numbers) => { let i = 0; return () => numbers[Math.min(i++, numbers.length - 1)]; };
const only = (racers, ...numbers) => runRace({ racers, roll: loaded(...numbers) }).beats;
const mine = (beats, type, racer = 0) => beats.filter((b) => b.type === type && b.racer === racer);

test('the higher Jump goes first, and equals roll for it', () => {
  const [, begins] = only(pair(make({ jump: 10 }), make({ jump: 11 })), 12);
  assert.deepEqual([begins.type, begins.racer, begins.jumps], ['lineup', 1, [10, 11]]);
  const tied = only(pair(make({}), make({})), 5, 5, 3, 8, 9).filter((b) => b.type === 'rolloff');
  assert.deepEqual(tied.map((b) => [b.rolls, b.racer]), [[[5, 5], null], [[3, 8], 1]]);
});

test('two Jumps of 1 can still start a race', () => {
  const { beats } = runRace({ racers: pair(make({ jump: 1 }), make({ jump: 1 })), roll: diceFrom(3) });
  assert.ok(beats.some((b) => b.type === 'rolloff' && b.racer !== null));
});

test('a round is one turn each, whoever goes first', () => {
  for (const jump of [1, 40]) {
    const rolls = only(pair(make({ jump }), make({})), 12).filter((b) => b.type === 'roll');
    assert.deepEqual(rolls.slice(0, 6).map((b) => b.round), [1, 1, 2, 2, 3, 3]);
  }
});

test('a fall ends the move and halves the next roll', () => {
  const beats = only(pair(make({ jump: 20 }), make({ jump: 1 })), 20, 1, 15, 4, 1, 9);
  const [fall] = mine(beats, 'jump');
  assert.deepEqual([fall.space, fall.need, fall.best, fall.result, fall.lost, fall.states[0].dazed], [25, 10, 4, 'fall', 10, true]);
  const next = mine(beats, 'roll')[2];
  assert.deepEqual([next.best, next.halved, next.move, next.states[0].dazed], [9, true, 4, false]);
});

test('everyone stops on the first space of a turn, but nobody at its end', () => {
  const { beats } = runRace({ racers: pair(make({ speed: 40, turning: 40, jump: 16 }), make({})), roll: loaded(20) });
  const runs = mine(beats, 'run');
  assert.ok(runs.some((b) => b.to === 50 && b.ends === 'turn' && b.lost > 0));
  assert.ok(runs.some((b) => b.from === 50 && b.to > 69));
  assert.ok(runs.some((b) => b.to === TRACK.turns[1].start && b.ends === 'turn'));
});

test('what is on a racer is told with every beat', () => {
  const beats = only(pair(make({}, ['strider']), make({ jump: 1 }, ['resilient'])), 8);
  assert.deepEqual(mine(beats, 'roll').slice(0, 3).map((b) => b.bonuses), [[], [{ id: 'strider', amount: 1 }], [{ id: 'strider', amount: 2 }]]);
  assert.deepEqual(mine(beats, 'roll', 1)[0].bonuses, [{ id: 'resilient', amount: 1 }]);
});

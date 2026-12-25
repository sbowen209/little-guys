/**
 * @file tests/same-rules.test.mjs
 * @description Proof that a race follows the rules the game always had: the engine from before
 * and the one now play the same races on the same dice.
 *   node --test src/Racing/tests/same-rules.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { AVAILABLE_PASSIVES, MOUNTS } from '../../data/mounts.js';
import { diceFrom } from '../rules/dice.js';
import { SKID, runRace } from '../rules/race.js';
import { runOriginal } from './original.mjs';

const PASSIVE_IDS = AVAILABLE_PASSIVES.map((p) => p.id);
const make = (stats, passives = [], name = 'A') => ({ id: name, name, stats: { speed: 20, jump: 15, turning: 15, ...stats }, passives });
const pair = (a, b) => [{ ...a, id: 'A', name: 'A' }, { ...b, id: 'B', name: 'B' }];

const NAMES = { headstrong: 'headstrong', cornerDemon: 'corner_demon', jumper: 'jumper', tunneling: 'tunneling' };
const flags = (s) => ({ ...s, used: [...s.used].sort() });

/** What the original flashed on screen for the same beat. */
const flashOf = (beat) => {
  const shown = (stat) => ({ type: 'roll', value: beat.move ?? beat.best, rolls: beat.rolls, stat, maxVal: beat.sides + beat.bonuses.reduce((n, b) => n + b.amount, 0) });
  if (beat.type === 'roll') return [{ ...shown(beat.stat === 'turning' ? 'Turn' : 'Speed'), penaltyApplied: beat.halved }];
  if (beat.type === 'jump') {
    if (beat.result === 'tunnel') return [{ type: 'jump_success', value: 'AUTO' }];
    return [shown('Jump'), { type: beat.result === 'clear' ? 'jump_success' : 'crash', value: beat.best }];
  }
  if (beat.type === 'run' && beat.lost >= SKID) return [{ type: 'hard_brake', value: beat.lost }];
  if (beat.type === 'rolloff') return [{ type: 'initiative', rolls: beat.rolls }];
  return [];
};
const plain = ({ type, value, rolls, stat, maxVal, penaltyApplied }) => JSON.stringify({ type, value, rolls, stat, ...(type === 'roll' && { maxVal, halved: Boolean(penaltyApplied) }) });

/** Runs both engines on the same dice and compares everything: dice asked for, both racers after every turn, and what was shown. */
async function compare(racers, seed, laps, label) {
  const asked = [[], []];
  const listen = (i) => { const roll = diceFrom(seed); return (sides) => { asked[i].push(sides); return roll(sides); }; };
  const before = await runOriginal({ racers, roll: listen(0), laps });
  const after = runRace({ racers, roll: listen(1), laps });

  assert.deepEqual(asked[1], asked[0], `${label}: the same dice in the same order`);
  assert.equal(after.winner, before.winner, `${label}: the same winner`);
  const first = after.beats.find((b) => b.type === 'roll');
  assert.equal(first.racer, before.began, `${label}: the same racer begins`);
  // The last beat before the next roll is how a turn ended.
  const ends = after.beats.filter((b, i, all) => i && all[i + 1] && ['roll', 'end'].includes(all[i + 1].type) && !['gate', 'lineup', 'rolloff'].includes(b.type));
  assert.deepEqual(ends.map((b) => b.states.map(flags)), before.turns.map((t) => t.map((s) => flags({ ...s, used: s.used.map((k) => NAMES[k]) }))), `${label}: both racers after every turn`);
  const shown = before.flashes.filter((f) => !(f.type === 'initiative' && f.rolls[0] === 0));
  assert.deepEqual(after.beats.flatMap(flashOf).map(plain), shown.map(plain), `${label}: the same things shown`);
}

test('every mount against every other races exactly as before', async () => {
  const mounts = Object.values(MOUNTS);
  let seed = 1;
  for (const a of mounts) {
    for (const b of mounts) {
      const racers = pair(make(a.baseStats), make(b.baseStats));
      for (let i = 0; i < 6; i += 1) { seed += 1; await compare(racers, seed, 1, `${a.id} against ${b.id}, seed ${seed}`); }
    }
  }
});

test('3000 races with any stats and any passives go exactly as before', async () => {
  const pick = diceFrom(2026);
  const anyone = () => make({ speed: pick(40), jump: pick(40), turning: pick(40) }, PASSIVE_IDS.filter(() => pick(3) === 1));
  for (let i = 0; i < 3000; i += 1) {
    const racers = pair(anyone(), anyone());
    if (i % 4 === 0 || racers.every((r) => r.stats.jump === 1)) racers[0].stats.jump = racers[1].stats.jump = 1 + pick(39); // Roll-offs. Two Jumps of 1 never started before.
    await compare(racers, i, i % 5 === 0 ? 2 : 1, `race ${i}: ${JSON.stringify(racers)}`);
  }
});

test('the same seed gives the same race', () => {
  const racers = pair(make({}, ['strider', 'winged']), make({ speed: 24 }, ['soar']));
  const run = (seed) => runRace({ racers, roll: diceFrom(seed) });
  assert.deepEqual(run(7), run(7));
  assert.notDeepEqual(run(7), run(8));
  assert.deepEqual(runRace({ racers, roll: diceFrom(7), record: false }).winner, run(7).winner);
});


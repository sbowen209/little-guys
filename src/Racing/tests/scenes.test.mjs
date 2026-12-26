/**
 * @file tests/scenes.test.mjs
 * @description The pace of a race and what is on screen in it: turns overlap, but nobody is ever put
 * somewhere else in the middle of a run, and nothing tells a roll before it has landed.
 *   node --test src/Racing/tests/scenes.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { runRace } from '../rules/race.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { PLAYER_PRESETS, MOUNTS } from '../data/mounts.js';
import { PASSIVE_IDS } from '../data/passives.js';
import { scenesOf } from '../ui/scenes.js';
import { SPIN, raceSeconds, runTime, scheduleOf, travelTime } from '../ui/timing.js';

const entrant = ({ speed, jump, turning }, passives = []) => ({ racingStats: { speed, jump, turning }, passives });
/** Any numbers and any abilities. */
const WILD = Array.from({ length: 200 }, (_, seed) => {
  const random = seeded(seed + 500);
  const die = (n) => Math.floor(random() * n) + 1;
  const one = () => entrant({ speed: 3 + die(37), jump: die(24), turning: 2 + die(38) }, PASSIVE_IDS.filter(() => random() < 0.35));
  return runRace([one(), one()], diceFrom(random)).beats;
});
/** The mounts everyone starts with, against each mount as it comes. */
const USUAL = PLAYER_PRESETS.flatMap((mine) => Object.values(MOUNTS).flatMap(({ baseStats }, i) => Array.from({ length: 12 }, (_, n) => runRace([entrant(mine, mine.passives), entrant(baseStats)], diceFrom(seeded(i * 100 + n + 1))).beats)));

test('a usual race takes about a minute at 1x, and none drags on', () => {
  const seconds = USUAL.map(raceSeconds).sort((a, b) => a - b);
  const average = seconds.reduce((n, s) => n + s, 0) / seconds.length;
  assert.ok(average > 55 && average < 75, `${average.toFixed(1)} seconds on average`);
  assert.ok(seconds.at(-1) < 100, `the longest is ${seconds.at(-1).toFixed(1)}`);
});

test('there is time to see every roll after it has landed', () => {
  for (const beats of [...WILD, ...USUAL]) {
    const times = scheduleOf(beats);
    assert.equal(times.length, beats.length);
    for (const [i, beat] of beats.entries()) {
      assert.ok(times[i] >= 80, `${beat.type} stays ${times[i]}`);
      if (beat.type === 'roll' || beat.type === 'jump') assert.ok(times[i] - SPIN >= 300, `${beat.type} is seen for ${times[i] - SPIN}`);
    }
  }
});

test('waiting longer never tells that a roll is going to win', () => {
  // Two throws that could both win take the same time, whatever they come to.
  const [won, not] = [[], []];
  for (const beats of WILD) {
    const times = scheduleOf(beats);
    for (const [i, beat] of beats.entries()) {
      if (beat.type !== 'roll' || beat.halved || beat.throw.twice.length || beat.round <= 2) continue;
      if (beat.racers[beat.actor].at + beat.throw.sides < 150) continue;
      (beats[i + 1].type === 'move' && beats[i + 1].to === 150 ? won : not).push(times[i]);
    }
  }
  assert.ok(won.length > 20 && not.length > 20);
  assert.deepEqual([...new Set(won)], [...new Set(not)]);
});

test('a mount is where it was going before it does anything else, and never jumps from place to place', () => {
  for (const beats of [...WILD, ...USUAL]) {
    const times = scheduleOf(beats);
    const scenes = scenesOf(beats);
    let clock = 0;
    const arrives = [0, 0];
    for (const [i, beat] of beats.entries()) {
      for (const side of [0, 1]) {
        const [was, now] = [scenes[i - 1]?.mounts[side], scenes[i].mounts[side]];
        if (!was || now.journey === was.journey) { if (was) assert.equal(now.step, was.step, `${beat.type}: moved without a journey`); continue; }
        assert.ok(clock >= arrives[side] - 1, `${beat.type}: ${(arrives[side] - clock).toFixed(0)} too early for mount ${side}`);
        if (!now.journey) { assert.equal(now.step, was.step, `${beat.type}: put somewhere else`); continue; }
        assert.deepEqual([now.journey.from, now.journey.to], [was.step, now.step]);
        arrives[side] = clock + now.journey.time;
      }
      clock += times[i];
    }
  }
});

test('the other mount throws while this one is still coming in', () => {
  const [beats] = USUAL;
  const times = scheduleOf(beats);
  const handed = beats.map((beat, i) => [beat, beats[i + 1], times[i]]).filter(([beat, next]) => beat.type === 'move' && next.type === 'ready');
  assert.ok(handed.length > 10);
  for (const [beat, , time] of handed) assert.ok(time < travelTime(beat) && time >= travelTime(beat) * 0.6 - 1);
  const scenes = scenesOf(beats);
  const i = beats.findIndex((beat, n) => beat.type === 'ready' && beats[n - 1].type === 'move');
  const { actor } = beats[i];
  assert.equal(scenes[i].mounts[1 - actor], scenes[i - 1].mounts[1 - actor], 'it goes on as it was, and is not drawn again');
  assert.equal(scenes[i].mounts[1 - actor].pose, 'gallop');
});

test('a longer run is faster for each space', () => {
  for (let n = 2; n <= 40; n += 1) assert.ok(runTime(n) > runTime(n - 1) && runTime(n) / n < runTime(n - 1) / (n - 1));
});

test('nothing on a mount changes until the dice have landed', () => {
  let charged = 0;
  for (const beats of WILD) {
    const scenes = scenesOf(beats);
    for (const [i, beat] of beats.entries()) {
      if (beat.type !== 'roll' && beat.type !== 'jump') continue;
      for (const side of [0, 1]) assert.equal(scenes[i].mounts[side].statuses, scenes[i - 1].mounts[side].statuses);
      if (beat.charged) { charged += 1; assert.ok(scenes[i + 1].mounts[beat.actor].charged); }
    }
  }
  assert.ok(charged > 20);
});

test('one bubble for a throw, from taking the die until the mount is off', () => {
  for (const beats of WILD) {
    const scenes = scenesOf(beats);
    for (const [i, beat] of beats.entries()) {
      const { throwing, reach, since } = scenes[i];
      if (beat.type === 'roll') assert.deepEqual([throwing.key, throwing.landed, reach.key, reach.roll], [scenes[i - 1].throwing.key, true, i - 1, beat]);
      if (beat.type === 'move') { assert.equal(since.type, 'roll'); assert.equal(Boolean(throwing), beats[i - 1].type === 'roll'); }
      if (beat.type === 'fall') assert.deepEqual([since.type, throwing.leaving], ['jump', true]);
      if (throwing?.leaving) assert.equal(throwing.key, scenes[i - 1].throwing.key);
    }
    assert.equal(scenes.at(-1).mounts.filter(({ pose }) => pose === 'cheer').length, 1);
  }
});

test('a race without a record ends the same', () => {
  for (let seed = 1; seed <= 300; seed += 1) {
    const pair = [entrant(PLAYER_PRESETS[seed % 3], PASSIVE_IDS.filter((_, i) => (seed >> (i % 5)) & 1)), entrant(MOUNTS.tauros.baseStats, ['resilient', 'winged'])];
    const [full, quick] = [{}, { record: false }].map((options) => runRace(pair, diceFrom(seeded(seed)), options));
    assert.deepEqual({ ...quick, beats: null }, { ...full, beats: null });
    assert.equal(quick.beats.length, 0);
  }
});

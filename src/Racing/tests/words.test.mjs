/**
 * @file tests/words.test.mjs
 * @description What a race says, on thousands of real beats: every one has words, and they are true.
 *   node --test src/Racing/tests/words.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { runRace } from '../rules/race.js';
import { MARKS, markNear } from '../rules/track.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { FEATURES } from '../ui/course.js';
import { FEATURE_TEXT, chanceOf, comingTo, diceOf, leadText, money, nextJump, popOf, sayBeat, sayBefore, signed, statusesOf, turnsIn } from '../ui/describe.js';
import { recapOf, recapRows } from '../ui/recap.js';
import { PASSIVE_IDS } from '../data/passives.js';

const RACES = Array.from({ length: 250 }, (_, seed) => {
  const random = seeded(seed + 1);
  const die = (n) => Math.floor(random() * n) + 1;
  const racers = ['Plum', 'Tauros'].map((name) => ({ name, racingStats: { speed: 8 + die(20), jump: 4 + die(18), turning: 6 + die(20) }, passives: PASSIVE_IDS.filter(() => random() < 0.4) }));
  return { racers, race: runRace(racers, diceFrom(random)) };
});
const words = (list) => list.map(([text]) => text).join(' ');
const broken = /undefined|NaN|null|\[object/;

test('every beat has a title and clean words', () => {
  const seen = new Set();
  for (const { race, racers } of RACES) {
    let since = null;
    for (const beat of race.beats) {
      if (beat.type === 'roll') since = beat;
      const { title, notes } = sayBeat(beat, racers, since);
      const all = `${title} ${words(notes)} ${words(popOf(beat) ?? [])}`;
      assert.ok(title && !broken.test(all), `${beat.type}: ${all}`);
      const before = sayBefore(beat);
      assert.ok(before === null ? !['roll', 'jump'].includes(beat.type) : !/\d/.test(before), `${beat.type} says ${before} before the dice land`);
      for (const [side, racer] of racers.entries()) {
        assert.ok(!broken.test(JSON.stringify(statusesOf(beat.racers[side])).replaceAll('null', '')));
        const jump = nextJump(racer, beat.racers[side]);
        assert.ok(jump === null ? beat.racers[side].at >= 115 : jump.chance >= 0 && jump.chance <= 1 && jump.away > 0);
      }
      seen.add(beat.type);
    }
  }
  assert.deepEqual([...seen].sort(), ['corner', 'fall', 'finish', 'first', 'jump', 'move', 'over', 'ready', 'roll', 'start']);
});

test('the dice and what is added to them add up to the spaces moved', () => {
  let [twice, halved] = [0, 0];
  for (const { race, racers } of RACES) {
    for (const [i, beat] of race.beats.entries()) {
      if (!['roll', 'jump', 'ready'].includes(beat.type)) continue;
      const { values, kept, sides } = diceOf(beat);
      if (beat.type === 'ready') { assert.deepEqual([values.every((n) => n === null), values.length], [true, diceOf(race.beats[i + 1]).values.length]); continue; }
      assert.ok(values.every((n) => n >= 1 && n <= sides) && values[kept] === Math.max(...values), `${values} on ${sides}`);
      const text = words(sayBeat(beat, racers).notes);
      const plus = [...text.matchAll(/\+(\d+)/g)].reduce((n, [, amount]) => n + Number(amount), 0);
      assert.equal(values[kept] + plus, beat.value, text);
      const half = text.match(/(\d+) halved to (\d+)/);
      if (half) assert.deepEqual([Number(half[1]), Number(half[2])], [beat.value, beat.spaces]);
      else if (beat.type === 'roll') assert.equal(beat.value, beat.spaces);
      twice += values.length - 1;
      halved += half ? 1 : 0;
    }
  }
  assert.ok(twice > 300 && halved > 100);
});

test('the chance to clear a jump is the share of rolls that do', () => {
  const count = (sides, bonus, twice, need) => {
    let good = 0;
    let all = 0;
    for (let a = 1; a <= sides; a += 1) for (let b = 1; b <= (twice ? sides : 1); b += 1) { all += 1; if (Math.max(a, twice ? b : a) + bonus >= need) good += 1; }
    return good / all;
  };
  for (const [sides, bonus, twice, need] of [[12, 0, false, 10], [12, 1, true, 10], [8, 0, false, 10], [20, 1, false, 15], [6, 1, true, 15], [10, 1, false, 10]]) {
    assert.ok(Math.abs(chanceOf({ sides, bonus, twice }, need) - count(sides, bonus, twice, need)) < 1e-9, `${sides} ${bonus} ${twice} ${need}`);
  }
});

test('the log has every turn, and the last one wins', () => {
  for (const { race, racers } of RACES) {
    const turns = turnsIn(race.beats, race.beats.length - 1);
    assert.equal(turns.length, race.racers[0].turns + race.racers[1].turns);
    assert.ok(turns.every((t) => t.lines.length && !broken.test(words(t.lines))));
    assert.deepEqual([turns.at(-1).actor, turns.at(-1).lines.at(-1)[0]], [race.winner, 'Won the race']);
    assert.match(leadText(racers, race.racers), new RegExp(`^${racers[race.winner].name} leads by \\d+$`));
  }
});

test('the numbers after a race agree with the race', () => {
  for (const { race } of RACES) {
    const [a, b] = recapOf(race);
    assert.equal(race.beats.filter((beat) => beat.type === 'fall').length, a.falls + b.falls);
    assert.ok([a, b][race.winner].cleared + [a, b][race.winner].falls === 4, 'the winner met all four jumps');
    for (const row of recapRows(race)) assert.ok(row.best === null || row.values[0] !== row.values[1]);
  }
});

test('places on the track, and money', () => {
  for (const feature of FEATURES) assert.ok(!broken.test(Object.values(FEATURE_TEXT[feature.kind](feature)).join(' ')));
  assert.deepEqual([money(1500), money(-40), signed(40), signed(0), signed(-40)], ['$1,500', '−$40', '+$40', '$0', '−$40']);
});

test('a turn, its end and the finish are announced on the last spaces before them, and only then', () => {
  const said = (at) => { const next = comingTo(at); return next && `${next.words} ${next.away}`; };
  assert.deepEqual([37, 38, 49, 50, 62, 63, 74, 75].map(said), [null, 'Turn in 12', 'Turn in 1', null, null, 'Straight in 12', 'Straight in 1', null]);
  assert.deepEqual([114, 115, 124, 125, 137, 138, 149, 150].map(said), [null, 'Turn in 10', 'Turn in 1', null, null, 'Finish in 12', 'Finish in 1', null]);
  // A jump comes first, and has its own words.
  assert.equal(said(20), null);
  // A flag stays up while its mount stands at the post.
  assert.deepEqual([37, 38, 50, 51, 63, 75, 76, 115, 125, 140].map(markNear), [null, 50, 50, null, 75, 75, null, 125, 125, null]);
  assert.deepEqual(MARKS.map(({ kind, at }) => [kind, at]), [['turn', 50], ['straight', 75], ['turn', 125]]);
  for (const { kind, ...feature } of FEATURES) assert.ok(FEATURE_TEXT[kind](feature).text, kind);
});

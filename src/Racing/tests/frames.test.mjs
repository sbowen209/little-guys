/**
 * @file tests/frames.test.mjs
 * @description What the race screen shows follows what happened, and every moment has its words.
 *   node --test src/Racing/tests/frames.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { AVAILABLE_PASSIVES, MOUNTS } from '../../data/mounts.js';
import { diceFrom } from '../rules/dice.js';
import { runRace } from '../rules/race.js';
import { framesOf, holdOf, raceSeconds } from '../ui/frames.js';
import { ABILITIES, logOf, popFor, spaceText, wordsFor } from '../ui/describe.js';

const pick = diceFrom(11);
const mounts = Object.values(MOUNTS);
const anyone = (name) => ({ id: name, name, stats: mounts[pick(mounts.length) - 1].baseStats, passives: AVAILABLE_PASSIVES.map((p) => p.id).filter(() => pick(3) === 1) });
const RACES = Array.from({ length: 300 }, (_, i) => {
  const racers = [anyone('Plum'), anyone('Beefcake')];
  return { racers, ...runRace({ racers, roll: diceFrom(i) }) };
});

test('racers are only ever drawn forwards, and end up near their own space', () => {
  for (const { beats } of RACES) {
    let before = [0, 0];
    for (const frame of framesOf(beats)) {
      frame.places.forEach((place, lane) => {
        assert.ok(place >= before[lane], 'never backwards');
        const { position } = frame.states[lane];
        assert.ok(Math.abs(place - position) <= 5, `drawn on ${place}, standing on ${position}`);
      });
      if (frame.type === 'run') assert.equal(frame.from, before[frame.racer]);
      before = frame.places;
    }
  }
});

test('every moment has a title, something to say and a time', () => {
  const seen = new Set();
  for (const { beats } of RACES) {
    for (const frame of framesOf(beats)) {
      seen.add(frame.type === 'leap' ? frame.beat.result : frame.type);
      const { title, say, more = '' } = wordsFor(frame, ['Plum', 'Beefcake']);
      assert.ok(title && say, frame.type);
      assert.ok(!/undefined|NaN|null/.test(`${title}${say}${more}`), `${title} ${say} ${more}`);
      assert.ok(popFor(frame) === null || popFor(frame).text);
      assert.ok(holdOf(frame) >= 300);
    }
  }
  assert.deepEqual([...seen].sort(), ['clear', 'end', 'fall', 'final', 'gate', 'jump', 'lineup', 'roll', 'rolloff', 'run', 'steady', 'stop', 'tunnel']);
});

test('what a jump leads to is not given away before the die has landed', () => {
  for (const { beats } of RACES) {
    const frames = framesOf(beats);
    frames.forEach((frame, i) => { if (frame.type === 'jump') assert.deepEqual(frame.states, frames[i - 1].states); });
  }
});

test('the log tells the whole race in plain words', () => {
  for (const { beats, winner } of RACES.slice(0, 60)) {
    const turns = logOf(beats, ['Plum', 'Beefcake']);
    assert.equal(turns.filter((t) => t.lines[0].startsWith('Rolls')).length, beats.filter((b) => b.type === 'roll').length);
    assert.equal(turns.at(-1).lines[0], `${['Plum', 'Beefcake'][winner]} wins.`);
    assert.ok(!/undefined|NaN|null/.test(JSON.stringify(turns.map((t) => t.lines))));
  }
});

test('a race lasts between one and two and a half minutes at normal speed', () => {
  const times = RACES.map(({ beats }) => raceSeconds(framesOf(beats))).sort((a, b) => a - b);
  assert.ok(times[150] > 55 && times[150] < 120, `the middle one lasts ${times[150].toFixed(0)} seconds`);
});

test('every space and every ability is explained', () => {
  for (let space = 1; space <= 150; space += 1) assert.ok(spaceText(space).text);
  for (const { id } of AVAILABLE_PASSIVES) assert.ok(ABILITIES[id].name && ABILITIES[id].text);
});

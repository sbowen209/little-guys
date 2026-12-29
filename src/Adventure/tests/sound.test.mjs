/**
 * @file tests/sound.test.mjs
 * @description Every moment has its sound, at a time when the moment is still there, and made of voices that exist.
 *   node --test src/Adventure/tests/sound.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { HERO_IDS, keptFor, newBook } from '../rules/book.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { act, beginRun, choices } from '../rules/run.js';
import { momentsFor } from '../ui/moments.js';
import { VOICES, soundsOf } from '../ui/sound.js';
import { STAYS } from '../ui/roulette.js';

test('nothing happens without a sound, and none comes after its moment is over', () => {
  const random = seeded(23);
  const roll = diceFrom(random);
  const heard = new Set();
  const used = new Set(['drip']);
  for (let i = 0; i < 900; i += 1) {
    const id = HERO_IDS[i % 5];
    let run = { ...beginRun(id, 5, keptFor(newBook(), id), roll), ...(i % 2 ? { power: 420 } : {}) };
    while (!run.end) {
      const open = choices(run);
      const pool = open.length > 1 && random() < 0.9 ? open.filter((choice) => choice !== 'home') : open;
      const choice = pool[Math.floor(random() * pool.length)];
      const { run: next, beats } = act(run, choice, roll);
      for (const moment of momentsFor(choice, beats, run, next)) {
        if (moment.waits) { assert.deepEqual(soundsOf(moment), []); continue; }
        const name = moment.step ? `${moment.kind} ${moment.step}` : moment.beat ? `event ${moment.beat.type}` : moment.scene ? `scene ${moment.scene.type}` : moment.kind;
        const sounds = soundsOf(moment);
        assert.ok(sounds.length, `${name} is silent`);
        for (const [at, voice] of sounds) { assert.ok(at >= 0 && at < moment.ms && VOICES[voice], `${name} ${voice} ${at}`); used.add(voice); }
        heard.add(name);
      }
      run = next;
    }
  }
  assert.ok(heard.size > 35, `${heard.size} kinds of moments`);
  assert.deepEqual(Object.keys(VOICES).filter((voice) => !used.has(voice)), [], 'voices nobody hears');
});

test('the light is heard to slow down, and what it means only once it stays', () => {
  for (const isHit of [true, false]) {
    const sounds = soundsOf({ kind: 'roulette', ms: 2900, wheel: { rows: [{ tokens: [1, 2, 3, 4], pick: 2 }], isHit, isGood: false } });
    const ticks = sounds.filter(([, voice]) => voice === 'tick').map(([at]) => at);
    assert.ok(ticks.length > 4);
    for (let i = 2; i < ticks.length; i += 1) assert.ok(ticks[i] - ticks[i - 1] >= ticks[i - 1] - ticks[i - 2] - 1e-6);
    const after = sounds.filter(([, voice]) => voice !== 'tick');
    assert.ok(after.every(([at]) => at >= 2900 * STAYS));
    assert.equal(after.length, isHit ? 2 : 1);
  }
});

test('silent, until somebody turns it on', async () => {
  const kept = new Map();
  globalThis.localStorage = { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value), removeItem: (key) => kept.delete(key) };
  const { loadSound, storeSound } = await import('../save/device.js');
  assert.equal(loadSound(), false);
  storeSound(true);
  assert.equal(loadSound(), true);
  storeSound(false);
  assert.equal(loadSound(), false);
  delete globalThis.localStorage;
});

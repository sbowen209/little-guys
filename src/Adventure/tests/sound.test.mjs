/**
 * @file tests/sound.test.mjs
 * @description Every moment has its sound, at a time when the moment is still there, and made of voices that exist.
 *   node --test src/Adventure/tests/sound.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { HERO_IDS, keptFor, newBook } from '../rules/book.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { act, choices, newRun, offerAllies } from '../rules/run.js';
import { momentsFor } from '../ui/moments.js';
import { VOICES, soundsOf } from '../ui/sound.js';
import { LANDS_AT, THROW_MS } from '../ui/stage/throw.js';

test('nothing happens without a sound, and none comes after its moment is over', () => {
  const random = seeded(23);
  const roll = diceFrom(random);
  const heard = new Set();
  const used = new Set(['drip']);
  for (let i = 0; i < 900; i += 1) {
    const id = HERO_IDS[i % 5];
    let run = { ...offerAllies(newRun(id, 5, keptFor(newBook(), id)), roll), ...(i % 2 ? { power: 420 } : {}) };
    while (!run.end) {
      const open = choices(run);
      const pool = open.length > 1 && random() < 0.9 ? open.filter((choice) => choice !== 'home') : open;
      const choice = pool[Math.floor(random() * pool.length)];
      const { run: next, beats } = act(run, choice, roll);
      for (const moment of momentsFor(choice, beats, run, next)) {
        const name = moment.beat ? `event ${moment.beat.type}` : moment.scene ? `scene ${moment.scene.type}` : moment.kind;
        const sounds = soundsOf(moment);
        assert.ok(sounds.length, `${name} is silent`);
        for (const [at, voice] of sounds) { assert.ok(at >= 0 && at < moment.ms && VOICES[voice], `${name} ${voice} ${at}`); used.add(voice); }
        heard.add(name);
      }
      run = next;
    }
  }
  assert.ok(heard.size > 50, `${heard.size} kinds of moments`);
  assert.deepEqual(Object.keys(VOICES).filter((voice) => !used.has(voice)), [], 'voices nobody hears');
});

test('the coin is heard to slow down, and slams when it lands', () => {
  const sounds = soundsOf({ kind: 'throw', ms: THROW_MS });
  const turns = sounds.filter(([, voice]) => voice === 'turn').map(([at]) => at);
  assert.equal(turns.length, 5);
  for (let i = 2; i < turns.length; i += 1) assert.ok(turns[i] - turns[i - 1] >= turns[i - 1] - turns[i - 2]);
  assert.deepEqual(sounds.at(-1).slice(0, 2), [LANDS_AT, 'slam']);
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

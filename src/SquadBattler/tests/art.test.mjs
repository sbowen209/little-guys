/**
 * @file tests/art.test.mjs
 * @description Every picture has an up to date small copy, and each is used where it belongs.
 * node --test src/SquadBattler/tests/art.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { ART, fileOf, madeFrom, versionOf } from '../tools/small-art.mjs';
import { SMALL_SIDE, artFor, smallArt } from '../ui/art.js';

test('every picture has a small copy, made from the picture as it is now', () => {
  const made = madeFrom();
  for (const art of ART) {
    assert.ok(existsSync(fileOf(art)), `${art} is missing`);
    assert.ok(existsSync(fileOf(smallArt(art))) && made[art] === versionOf(art), `${art} changed: run node src/SquadBattler/tools/small-art.mjs`);
    assert.ok(statSync(fileOf(smallArt(art))).size < 70_000, `${smallArt(art)} is not small`);
  }
  assert.deepEqual(Object.keys(made).sort(), ART);
});

test('a picture is only used in full where a small one would look soft', () => {
  const screen = (density, shown) => { globalThis.devicePixelRatio = density; return artFor('/images/pets/Balto.webp', shown); };
  const [full, small] = ['/images/pets/Balto.webp', '/images/small/pets/Balto.webp'];
  assert.equal(screen(1, 96), small);
  assert.equal(screen(3, 96), small, 'a face on a phone');
  assert.equal(screen(1, SMALL_SIDE), small);
  assert.equal(screen(3, 208), full, 'the portrait in the unit guide');
  assert.equal(screen(2, 400), full);
  delete globalThis.devicePixelRatio;
});

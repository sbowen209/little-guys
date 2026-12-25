/**
 * @file tests/art.test.mjs
 * @description Every mount has a picture, and an up to date small copy of it.
 *   node --test src/Racing/tests/art.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { fileOf, versionOf } from '../../SquadBattler/tools/small-art.mjs';
import { smallArt } from '../../SquadBattler/ui/art.js';
import { ART, madeFrom } from '../tools/small-art.mjs';

test('every picture has a small copy, made from the picture as it is now', () => {
  const made = madeFrom();
  for (const art of ART) {
    assert.ok(existsSync(fileOf(art)), `${art} is missing`);
    assert.ok(existsSync(fileOf(smallArt(art))) && made[art] === versionOf(art), `${art} changed: run node src/Racing/tools/small-art.mjs`);
    assert.ok(statSync(fileOf(smallArt(art))).size < 70_000, `${smallArt(art)} is not small`);
  }
  assert.deepEqual(Object.keys(made).sort(), ART);
});

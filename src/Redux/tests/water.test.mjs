/** Fishing: the log, the rods and perfect fish, after the owner's notes of 29 December 2026 (docs/swamp-redux/DECISIONS.md). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROD } from '../../Adventure/data/fish.js';
import { newLog, strengthen, writeDown } from '../../Adventure/rules/angler.js';
import { createRng } from '../../Pets/engine/rng.js';
import { act, newRun } from '../rules/run.js';
import { rollFrom } from '../tools/bot.mjs';

const atTheWater = (support) => {
  const run = newRun({ hero: 'shiva', level: 5, cells: { 8: 'shiva' }, helpers: [support], taming: {}, log: newLog() }, () => 1);
  return { ...run, zone: 5, next: 6, phase: 'zone', here: { kind: 'explore', id: 'fishing_hole', stage: 'asks', ground: 'poison', fishing: { step: 'lure', of: support === 'cherry' ? 6 : 4, nth: 0, lure: null, prev: null, on: null, got: [], angler: support === 'cherry' ? { points: 10 } : null } } };
};

test('the log begins where the owner said, and the rods are those of the sheet', () => {
  assert.deepEqual(newLog(), { rods: ROD, caught: { goop_guppy: 1, toxic_trout: 1, poison_puffer: 1 }, perfect: { goop_guppy: 1 } });
});

test('new, perfect, and both', () => {
  const log = newLog();
  assert.deepEqual((({ isNew, isFirstPerfect }) => [isNew, isFirstPerfect])(writeDown(log, 'goop_guppy', true)), [false, false]);
  assert.deepEqual((({ isNew, isFirstPerfect }) => [isNew, isFirstPerfect])(writeDown(log, 'toxic_trout', true)), [false, true]);
  assert.deepEqual((({ isNew, isFirstPerfect }) => [isNew, isFirstPerfect])(writeDown(log, 'kankerous_koi', false)), [true, false]);
  assert.deepEqual((({ isNew, isFirstPerfect }) => [isNew, isFirstPerfect])(writeDown(log, 'kankerous_koi', true)), [true, true]);
  assert.deepEqual(strengthen(log, 1, 4).rods, [13, 49, 66, 101, 101]);
});

test('whole visits: every new fish and every first perfect one adds 1 to 4 to one rod, and only perfect ones have a sex', () => {
  const seen = { upgrades: 0, chosen: 0, sexes: 0, plain: 0 };
  for (let seed = 1; seed < 300; seed += 1) {
    const roll = rollFrom(createRng(seed));
    let run = atTheWater(seed % 2 ? 'cherry' : 'belle');
    run = act(run, 'lure', { id: seed % 3 ? 'seres_sapphire' : 'none' }, roll).run;
    let grown = 0;
    let expected = 0;
    let last = null;
    for (let step = 0; step < 500 && run.here.stage !== 'done'; step += 1) {
      const { fishing } = run.here;
      const what = { line: 'cast', rod: 'rod', landed: 'reel', fish: 'fish' }[fishing.step];
      if (what === 'cast' && fishing.on !== last?.on && seed % 3 && fishing.prev) assert.notEqual(fishing.on.fish, last === null ? null : undefined);
      const { run: next, show } = act(run, what, what === 'rod' ? { at: 0 } : { id: 'poison_puffer' }, roll);
      const { landed, upgrade } = show.water ?? {};
      if (landed) {
        assert.equal(Boolean(landed.sex), landed.perfect);
        if (landed.sex) seen.sexes += 1; else seen.plain += 1;
        if (landed.isNew) { expected += 1; grown += landed.upgrade.by; seen.upgrades += 1; }
        if (landed.isFirstPerfect) { expected += 1; assert.equal(next.here.fishing.step, 'rod'); }
      }
      if (upgrade) { assert.equal(upgrade.rod, 0); assert.ok(upgrade.by >= 1 && upgrade.by <= 4); grown += upgrade.by; seen.chosen += 1; }
      last = fishing;
      run = next;
    }
    assert.equal(run.here.stage, 'done');
    assert.equal(run.here.fishing.nth, run.here.fishing.of);
    assert.equal(run.log.rods.reduce((a, b) => a + b, 0) - ROD.reduce((a, b) => a + b, 0), grown);
    assert.ok(grown >= expected && grown <= expected * 4);
  }
  for (const [what, n] of Object.entries(seen)) assert.ok(n > 5, what);
});

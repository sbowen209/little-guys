/**
 * The tier list and the unit guide of the home screen, and that the Squad Battler's own list is what it was. The marks are from before the third guide, and whoever is newer has
 * none: the owner does not want it measured now (31 December 2026).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MEASURED } from '../../SquadBattler/data/measured.js';
import { PET_STATS } from '../../SquadBattler/data/stats.js';
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { CREATURES, LEGENDS } from '../data/creatures.js';
import { PLACEMENTS } from '../data/placements.js';
import { MARKED, PLANNED, RATED, WILD_ONE, listOf } from '../data/rated.js';
import { TIERS, tierOf } from '../data/tierlines.js';
import { TIERS_MEASURED } from '../data/tiers.js';
import { FIGHT_IDS, kindOf } from '../rules/battle.js';

test('everybody of the swamp, those that can be tamed and the five heroes can be rated, and no pet of the Squad Battler is', () => {
  const here = FIGHT_IDS.filter((id) => ['hero', 'swamp', 'poacher', 'tame'].includes(kindOf({ id })));
  // Those Vex hunts are the same as three others, only stronger.
  assert.deepEqual(new Set([...RATED, ...LEGENDS]), new Set(here));
  assert.equal(new Set(RATED).size, RATED.length);
  for (const id of RATED) { assert.equal(listOf(id), kindOf({ id })); assert.ok(!PET_STATS[id] && !MEASURED.pets[id], id); }
  assert.ok(MARKED.length >= 28 && MARKED.every((id) => TIERS_MEASURED.units[id] && PLACEMENTS[id]));
  assert.deepEqual(Object.keys(TIERS_MEASURED.units).filter((id) => !RATED.includes(id)), []);
});

test('a tame one is its wild one, but for the stuns', () => {
  for (const [id, wild] of Object.entries(WILD_ONE)) {
    assert.deepEqual(CREATURES[id].passives, [...CREATURES[wild].passives, 'immune_to_stun']);
    for (const key of ['hp', 'atk', 'physDef', 'affDef', 'spc', 'special']) assert.deepEqual(CREATURES[id][key], CREATURES[wild][key], id);
  }
});

test('every mark comes from enough fights, on the scale of the pets', () => {
  for (const [id, { power, wins, fights }] of Object.entries(TIERS_MEASURED.units)) {
    // The scale of the pets: a point is 4% more wins.
    assert.ok(Math.abs(TIERS_MEASURED.average + (wins - 50) / 4 - power) < 0.12, id);
    assert.ok(fights >= 3000, id);
  }
});

test('the tiers begin where they do on the list of the Squad Battler', () => {
  const page = readFileSync(new URL('../../SquadBattler/ui/TierScreen.jsx', import.meta.url), 'utf8');
  for (const { name, from, colour } of TIERS) assert.ok(page.includes(`{ name: '${name}', from: ${from}, colour: '${colour}' }`), name);
  assert.equal(tierOf(9).name, 'S');
  assert.equal(tierOf(8.9).name, 'A');
  assert.equal(tierOf(-6).name, 'D');
});

test('everybody with a mark has words of their own, without numbers that are measured', () => {
  for (const id of MARKED) {
    const { why, good, bad, tip, who } = PLACEMENTS[id] ?? {};
    for (const text of [why, good, bad, tip]) { assert.ok(text?.endsWith('.'), id); assert.ok(!/wins|\btier\b/i.test(text.replace('He wins by', '')), `${id}: ${text}`); }
    assert.equal(Boolean(who), listOf(id) === 'hero', id);
  }
  assert.deepEqual(Object.keys(PLACEMENTS).filter((id) => !RATED.includes(id)), []);
  for (const id of Object.keys(PLANNED)) assert.ok(RATED.includes(id) && unitDef(id), id);
});

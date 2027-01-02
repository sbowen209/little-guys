/** One tier list and one unit guide for everybody. node --test src/Units/tests/units.test.mjs */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PLAYABLE_IDS, PETS_OF_LORDS } from './who.mjs';
import { MEASURED } from '../../SquadBattler/data/measured.js';
import { MARKED, isListed } from '../../Redux/data/rated.js';
import { TIERS_MEASURED } from '../../Redux/data/tiers.js';
import { EVERYBODY, GROUPS, METRICS, PETS, RANKED, UNIT, UNMARKED, amongPets, inGroup, matchupsOf, rankOf } from '../data/everybody.js';
import { guideLink, isUnits, placeOf, tiersLink, unitLink } from '../routes.js';

test('everybody is there once, in one group', () => {
  assert.equal(new Set(EVERYBODY.map(({ id }) => id)).size, EVERYBODY.length);
  for (const { id, label } of GROUPS) assert.ok(inGroup(id).length, label);
  for (const id of [...PLAYABLE_IDS, ...PETS_OF_LORDS]) assert.ok(UNIT[id], id);
  for (const { id, def } of EVERYBODY) assert.equal(def.id, id);
});
test('everybody who was on one of the two tier lists is on this one, with the same mark', () => {
  const marks = { ...MEASURED.pets, ...Object.fromEntries(MARKED.filter(isListed).map((id) => [id, TIERS_MEASURED.units[id]])) };
  assert.deepEqual(new Set(RANKED.map(({ id }) => id)), new Set(Object.keys(marks)));
  for (const { id, mark } of RANKED) for (const key of ['power', 'wins', 'dealt']) assert.equal(mark[key], marks[id][key], id);
  assert.deepEqual(UNMARKED.map(({ id }) => id), ['beast_master']);
});
test('a rank is among those they belong with, so nobody from the swamp moves a pet', () => {
  const byWins = Object.entries(MEASURED.pets).filter(([id]) => UNIT[id].group !== 'variant').sort(([, a], [, b]) => b.wins - a.wins).map(([id]) => id);
  assert.deepEqual(PETS.map(({ id }) => id), byWins);
  assert.equal(rankOf(UNIT[byWins[0]]), `#1 of ${byWins.length} pets`);
  assert.match(rankOf(UNIT.garou), /^#1 of \d+ in the Adventure$/);
  assert.match(rankOf(UNIT.hellberus), /^#1 of 10 variants$/);
  for (const unit of RANKED) { assert.match(rankOf(unit), /^#[1-9]/); assert.match(amongPets(unit), /^#[1-9]/); }
});
test('whoever somebody is compared with has a page too, and every bar stays in its box', () => {
  for (const unit of RANKED) {
    for (const { other } of matchupsOf(unit)) assert.ok(UNIT[other.id], unit.id);
    for (const { key, most, placeOf: place } of METRICS) { assert.ok(unit.mark[key] <= most); assert.ok(place(unit.mark[key]) <= RANKED.length); }
  }
  assert.deepEqual([UNIT.lovey, UNIT.dovey].map((unit) => matchupsOf(unit)[0].other.id), ['dovey', 'lovey']);
});
test('every address leads to what it says', () => {
  for (const { id } of GROUPS) { assert.deepEqual(placeOf(tiersLink(id)), { view: 'tiers', group: id, id: null }); assert.deepEqual(placeOf(guideLink(id)), { view: 'units', group: id, id: null }); }
  for (const { id } of EVERYBODY) assert.deepEqual(placeOf(unitLink(id)), { view: 'units', group: null, id });
  assert.deepEqual(placeOf(guideLink('compare')).group, 'compare');
  assert.deepEqual(placeOf('#tiers-nobody'), { view: 'tiers', group: null, id: null });
  for (const hash of ['', '#', '#gil', '#unitsy', '#squad-battler-units']) assert.ok(!isUnits(hash), hash);
});

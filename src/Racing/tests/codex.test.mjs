/**
 * @file tests/codex.test.mjs
 * @description The Codex: circuits added up, the archive of August 2026 and earlier, and the Umbra chance
 * kept with every heat.
 *   node --test src/Racing/tests/codex.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { ARCHIVE, ARCHIVED_UNTIL } from '../data/archive.js';
import { heatsIn, likelyOf, netOf, rateOf, tallyOf } from '../rules/tally.js';
import { readSaved, takeIn, toShared, writeSaved } from '../save/device.js';
import { cleanRace, cleanShared, isArchived, joinRaces, mergeShared, sizeOf, startedAt } from '../save/shared.js';

const NOW = 1_798_000_000_000;
const id = (n) => `${NOW + n * 1000}abcde`;
const win = (profit, rival = 'tauros.yoked', ...umbra) => ['buoffolaunt.plum', 5, 150, rival, 4, 131, profit, ...umbra];
const loss = (stake, rival = 'tauros', ...umbra) => ['mudsdale.fudgedale', 4, 120, rival, 4, 150, -stake, ...umbra];
const fresh = () => readSaved(() => null);
const reopened = (saved) => { const kept = writeSaved(saved); return readSaved((key) => kept[key] ?? null); };

test('circuits are added up, for each mount and against each kind of rival', () => {
  const tally = tallyOf([{ id: id(1), heats: [win(80, 'tauros.yoked', 60), loss(100, 'tauros', 40)] }, { id: id(2), heats: [win(50, 'harehorse')] }]);
  assert.deepEqual([tally.circuits, tally.won, tally.lost, tally.gained, tally.spent, netOf(tally)], [2, 2, 1, 130, 100, 30]);
  assert.equal(rateOf(tally), 2 / 3);
  assert.equal(likelyOf(tally), 0.5, 'only heats that have a chance count towards it');
  assert.deepEqual(tally.mounts.map((r) => [r.look, r.won, r.lost]), [['buoffolaunt.plum', 2, 0], ['mudsdale.fudgedale', 0, 1]]);
  assert.deepEqual(tally.rivals.map((r) => [r.look, r.won, r.lost, netOf(r)]), [['tauros', 1, 1, -20], ['harehorse', 1, 0, 50]], 'skins are one kind of rival');
  assert.deepEqual([rateOf(tallyOf([])), likelyOf(tallyOf([]))], [null, null]);
});

test('the archive is whole: nothing in it is damaged, twice there, or from after August', () => {
  assert.equal(ARCHIVED_UNTIL, Date.parse('2026-09-01T00:00:00Z'));
  assert.equal(new Set(ARCHIVE.map((r) => r.id)).size, ARCHIVE.length);
  for (const race of ARCHIVE) {
    assert.deepEqual(cleanRace(race), race);
    assert.ok(isArchived(race.id), new Date(startedAt(race.id)).toISOString());
  }
  const tally = tallyOf(ARCHIVE);
  assert.deepEqual([tally.circuits, heatsIn(tally), tally.won, tally.gained, tally.spent], [10, 30, 18, 2204, 1600]);
});

test('every device has the archive, and it takes no room in the shared save', () => {
  const saved = fresh();
  assert.deepEqual([saved.races, saved.archived], [[], ARCHIVE]);
  const full = cleanShared({ ...toShared(saved), races: [...ARCHIVE, { id: id(1), heats: [win(80)] }] });
  assert.deepEqual(full.races.map((r) => r.id), [id(1)]);
  assert.equal(sizeOf(cleanShared({ ...toShared(saved), races: ARCHIVE })), sizeOf(toShared(saved)));
});

test('an older circuit that only this device has goes into its archive and stays there', () => {
  const older = { id: '1780000000000abcde', heats: [win(70)] };
  const saved = reopened({ ...fresh(), races: [older, { id: id(1), heats: [loss(100)] }] });
  assert.deepEqual([saved.races.map((r) => r.id), saved.archived.length], [[id(1)], ARCHIVE.length + 1]);
  // Clearing what is new, here or on another device, does not touch it.
  const cleared = reopened(takeIn({ ...saved, races: [] }, { ...toShared(saved), races: [], cleared: NOW + 5000 }));
  assert.deepEqual([cleared.races.length, cleared.archived.map((r) => r.id)], [0, saved.archived.map((r) => r.id)]);
  assert.deepEqual(reopened(cleared), cleared);
});

test('records keep counting what is archived, so the odds do not change', () => {
  const mounts = { plum: { ...fresh().mounts.plum, raced: { won: 8, lost: 6, earned: -130 } } };
  const merged = mergeShared(null, toShared(fresh()), { mounts, races: ARCHIVE });
  assert.deepEqual(merged.mounts.plum.raced, { won: 8, lost: 6, earned: -130 });
  assert.deepEqual(merged.races, []);
});

test('the Umbra chance of a heat is kept, and a copy without it does not take it away', () => {
  const known = { id: id(1), heats: [win(80, 'tauros', 62)] };
  const bare = { id: id(1), heats: [win(80, 'tauros')] };
  const saved = reopened({ ...fresh(), races: [known] });
  assert.equal(saved.races[0].heats[0][7], 62);
  for (const order of [[known, bare], [bare, known]]) assert.deepEqual(joinRaces(order), [known]);
  const save = (race) => ({ ...toShared(fresh()), races: [race] });
  assert.deepEqual(mergeShared(save(bare), save(known), save(bare)).races, [known]);
  // One more heat is still worth more than knowing a chance.
  const longer = { id: id(1), heats: [win(80, 'tauros'), loss(100)] };
  assert.deepEqual(joinRaces([known, longer]), [longer]);
  assert.deepEqual(cleanRace({ id: id(1), heats: [win(80, 'tauros', 'x')] }), bare);
});

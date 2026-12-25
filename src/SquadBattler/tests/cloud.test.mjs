/**
 * @file tests/cloud.test.mjs
 * @description Cloud saves against a pretend cloud: merging, lost connections and bad data.
 *   node --test src/SquadBattler/tests/cloud.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanSave, mergeSaves, sameSave } from '../cloud/saveData.js';
import { createCloudSync } from '../cloud/sync.js';
import { PET_IDS } from '../data/pets.js';
import { LORDS, LORD_TEAMS } from '../data/lords.js';

const [PET_A, PET_B, PET_C] = PET_IDS;
const [T1, T2] = LORD_TEAMS.map((t) => t.id);
const make = ({ squad = {}, teamId = T1, record = {}, league = {} } = {}) => cleanSave({ squad, teamId, record, league });
const wins = (won, fought = won) => ({ [T1]: { won, fought } });

const CODE = 'SHARED';

/** The same rules as supabase/migrations, in memory, holding the one shared save. */
const pretendCloud = (save = make()) => {
  const cloud = {
    row: { save, revision: 1 }, down: false, loseAnswer: false,
    load: async (code) => { cloud.check(); return code === CODE && cloud.row ? { ...cloud.row } : null; },
    write: async (code, revision, next) => {
      cloud.check();
      if (code !== CODE || !cloud.row) return null;
      if (cloud.row.revision !== revision) return { ok: false, ...cloud.row };
      cloud.row = { save: next, revision: revision + 1 };
      if (cloud.loseAnswer) { cloud.loseAnswer = false; throw new Error('lost'); }
      return { ok: true, revision: revision + 1 };
    },
    check: () => { if (cloud.down) throw new Error('down'); },
  };
  return cloud;
};

/** One player's browser. `reopen` is the same browser loading the page again. */
const device = (api, local = make(), link = null) => {
  const d = { save: local, link, status: null };
  d.sync = createCloudSync({ api, code: CODE, link, local, storeLink: (l) => { d.link = l; }, adopt: (s) => { d.save = s; }, onStatus: (s) => { d.status = s; } });
  d.play = (save) => { d.save = save; d.sync.changed(save); };
  d.reopen = () => { d.sync.stop(); return device(api, d.save, d.link); };
  return d;
};

test('a save from outside is reduced to what the game understands', () => {
  assert.deepEqual(cleanSave(null), { squad: {}, teamId: T1, record: {}, league: {} });
  assert.deepEqual(cleanSave({ squad: 'x', teamId: 'nope', record: [1] }).squad, {});
  const dirty = cleanSave({ squad: { 1: PET_A, 2: PET_A, 3: 'constructor', 12: PET_B }, teamId: T2, record: { [T1]: { won: '<b>', fought: -4 } } });
  assert.deepEqual(dirty, { squad: { 1: PET_A }, teamId: T2, record: {}, league: {} });
});

test('the order of keys does not count as a change', () => {
  assert.ok(sameSave({ record: { [T1]: { won: 1, fought: 2 }, [T2]: { won: 0, fought: 1 } } }, { record: { [T2]: { fought: 1, won: 0 }, [T1]: { fought: 2, won: 1 } } }));
});

test('merging adds up fights from both devices and keeps the squad that changed', () => {
  const merged = mergeSaves(
    make({ squad: { 1: PET_A }, record: wins(3, 5) }),
    make({ squad: { 1: PET_A }, record: wins(4, 7) }),
    make({ squad: { 1: PET_B }, teamId: T2, record: wins(5, 8) }),
  );
  assert.deepEqual(merged, make({ squad: { 1: PET_B }, teamId: T2, record: wins(6, 10) }));
});

test('two friends open the game and share one save, with nothing to type in', async () => {
  const cloud = pretendCloud();
  const me = device(cloud, make({ squad: { 1: PET_A }, record: wins(2, 3) }));
  await me.sync.syncNow(true);
  const friend = device(cloud, make({ squad: { 5: PET_C }, record: wins(1, 1) }));
  await friend.sync.syncNow(true);
  assert.deepEqual(friend.save, make({ squad: { 1: PET_A }, record: wins(3, 4) }), 'the shared squad, and wins from both');
  assert.deepEqual(cloud.row.save, friend.save);
});

test('opening the page again does not add the same wins twice', async () => {
  const cloud = pretendCloud();
  let me = device(cloud, make({ record: wins(2) }));
  for (let i = 0; i < 3; i += 1) { await me.sync.syncNow(true); me = me.reopen(); }
  await me.sync.syncNow(true);
  assert.deepEqual(cloud.row.save.record, wins(2));
});

test('playing at the same time adds up wins and never moves the other player\'s pets', async () => {
  const cloud = pretendCloud(make({ squad: { 1: PET_A } }));
  const [me, friend] = [device(cloud), device(cloud)];
  await Promise.all([me.sync.syncNow(true), friend.sync.syncNow(true)]);
  friend.play(make({ squad: { 1: PET_B }, record: wins(1) }));
  await friend.sync.syncNow();
  me.play(make({ squad: { 1: PET_A }, record: wins(1) }));
  await me.sync.syncNow();
  await friend.sync.syncNow(true);
  assert.deepEqual([me.save.record, friend.save.record], [wins(2), wins(2)]);
  assert.deepEqual([me.save.squad, friend.save.squad], [{ 1: PET_A }, { 1: PET_B }]);
  me.sync.stop();
  friend.sync.stop();
});

test('nothing is lost while the cloud is down', async () => {
  const cloud = pretendCloud();
  const me = device(cloud);
  await me.sync.syncNow(true);
  cloud.down = true;
  me.play(make({ record: wins(1) }));
  await me.sync.syncNow();
  assert.equal(me.status, 'offline');
  assert.deepEqual(me.save.record, wins(1));
  cloud.down = false;
  await me.sync.syncNow(true);
  assert.equal(me.status, 'saved');
  assert.deepEqual(cloud.row.save.record, wins(1));
});

test('a write whose answer got lost is not counted twice', async () => {
  const cloud = pretendCloud();
  const me = device(cloud);
  await me.sync.syncNow(true);
  cloud.loseAnswer = true;
  me.play(make({ record: wins(1) }));
  await me.sync.syncNow();
  assert.equal(me.status, 'offline');
  me.play(make({ record: wins(2) }));
  await me.sync.syncNow();
  assert.deepEqual(me.save.record, wins(2));
  assert.deepEqual(cloud.row.save.record, wins(2));
});

test('a missing shared save leaves the device\'s own save alone', async () => {
  const cloud = pretendCloud();
  cloud.row = null;
  const me = device(cloud, make({ record: wins(4) }));
  await me.sync.syncNow(true);
  assert.equal(me.status, 'missing');
  assert.deepEqual(me.save.record, wins(4));
});

/* ── League matches ──────────────────────────────────────────────── */

const [LORD] = LORDS.map((l) => l.id);
const matches = (won, fought = won) => ({ [LORD]: { won, fought } });

test('league matches from two friends are added together', async () => {
  const cloud = pretendCloud();
  const me = device(cloud, make({ league: matches(2, 3) }));
  await me.sync.syncNow(true);
  const friend = device(cloud, make({ squad: { 5: PET_C }, league: matches(1, 1) }));
  await friend.sync.syncNow(true);
  await me.sync.syncNow(true);
  assert.deepEqual([me.save.league, friend.save.league, cloud.row.save.league], [matches(3, 4), matches(3, 4), matches(3, 4)]);
});

test('an old page that saves without the league does not erase it', async () => {
  const cloud = pretendCloud();
  const [me, friend] = [device(cloud), device(cloud)];
  me.play(make({ league: matches(5, 6) }));
  await me.sync.syncNow(true);
  await friend.sync.syncNow(true);
  const { league: _, ...old } = make({ record: wins(1) });
  cloud.row = { save: old, revision: cloud.row.revision + 1 };
  // Both notice at the same moment, and the wins must come back once, not twice.
  await Promise.all([me.sync.syncNow(true), friend.sync.syncNow(true)]);
  await me.sync.syncNow(true);
  assert.deepEqual([me.save.league, friend.save.league, cloud.row.save.league], [matches(5, 6), matches(5, 6), matches(5, 6)]);
  assert.deepEqual(cloud.row.save.record, wins(1));
});

test('a reset clears the shared wins for both friends, and keeps a match played meanwhile', async () => {
  const cloud = pretendCloud();
  const [me, friend] = [device(cloud), device(cloud)];
  me.play(make({ record: wins(4, 9), league: matches(5, 6) }));
  await me.sync.syncNow(true);
  await friend.sync.syncNow(true);
  me.play(make());
  await me.sync.syncNow();
  friend.play(make({ record: wins(4, 9), league: matches(6, 7) }));
  await friend.sync.syncNow();
  await me.sync.syncNow(true);
  for (const save of [me.save, friend.save, cloud.row.save]) assert.deepEqual([save.record, save.league], [{}, matches(1)]);
  const reopened = friend.reopen();
  await reopened.sync.syncNow(true);
  assert.deepEqual([reopened.save.record, cloud.row.save.league], [{}, matches(1)], 'nothing comes back');
});

test('a full save fits in the database', () => {
  // Single fights were against five other teams once, and a save keeps those results.
  const OLD_TEAMS = ['hidden_hex', 'stampede', 'storm_line', 'the_howling', 'the_pack'].map((id) => ({ id }));
  const everyone = (list) => Object.fromEntries(list.map(({ id }) => [id, { won: 99999, fought: 99999 }]));
  const full = make({ squad: Object.fromEntries(PET_IDS.slice(0, 5).map((id, i) => [i + 1, id])), record: everyone([...LORD_TEAMS, ...OLD_TEAMS]), league: everyone(LORDS) });
  assert.ok(JSON.stringify(full).length < 4096 / 1.5, String(JSON.stringify(full).length));
});

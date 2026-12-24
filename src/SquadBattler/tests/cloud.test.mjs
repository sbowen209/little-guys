/**
 * @file tests/cloud.test.mjs
 * @description Cloud saves against a pretend cloud: merging, lost connections and bad data.
 *   node --test src/SquadBattler/tests/cloud.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanSave, mergeSaves, sameSave, tidyCode } from '../cloud/saveData.js';
import { createCloudSync } from '../cloud/sync.js';
import { PET_IDS } from '../data/pets.js';
import { TEAMS } from '../data/enemies.js';

const [PET_A, PET_B, PET_C] = PET_IDS;
const [T1, T2] = TEAMS.map((t) => t.id);
const make = ({ squad = {}, teamId = T1, record = {} } = {}) => cleanSave({ squad, teamId, record });
const wins = (won, fought = won) => ({ [T1]: { won, fought } });

/** The same rules as supabase/migrations, in memory. */
const pretendCloud = () => {
  const rows = new Map();
  const cloud = {
    rows, down: false, loseAnswer: false,
    create: async (save) => { cloud.check(); const code = `CODE-${rows.size}`; rows.set(code, { save, revision: 1 }); return { code, revision: 1 }; },
    load: async (code) => { cloud.check(); return rows.has(code) ? { ...rows.get(code) } : null; },
    write: async (code, revision, save) => {
      cloud.check();
      const row = rows.get(code);
      if (!row) return null;
      if (row.revision !== revision) return { ok: false, ...row };
      rows.set(code, { save, revision: revision + 1 });
      if (cloud.loseAnswer) { cloud.loseAnswer = false; throw new Error('lost'); }
      return { ok: true, revision: revision + 1 };
    },
    check: () => { if (cloud.down) throw new Error('down'); },
  };
  return cloud;
};

const device = (api, local = make()) => {
  const d = { save: local, link: null, state: null };
  d.sync = createCloudSync({ api, link: null, local, storeLink: (l) => { d.link = l; }, adopt: (s) => { d.save = s; }, onState: (s) => { d.state = s; } });
  d.play = (save) => { d.save = save; d.sync.changed(save); };
  return d;
};

test('a save from outside is reduced to what the game understands', () => {
  assert.deepEqual(cleanSave(null), { squad: {}, teamId: T1, record: {} });
  assert.deepEqual(cleanSave({ squad: 'x', teamId: 'nope', record: [1] }).squad, {});
  const dirty = cleanSave({ squad: { 1: PET_A, 2: PET_A, 3: 'constructor', 12: PET_B }, teamId: T2, record: { [T1]: { won: '<b>', fought: -4 } } });
  assert.deepEqual(dirty, { squad: { 1: PET_A }, teamId: T2, record: wins(0) });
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

test('codes can be typed loosely', () => {
  assert.equal(tidyCode(' abcd efgh-jkmo '), 'ABCD-EFGH-JKM0');
  assert.equal(tidyCode('ABCD-EFGH'), null);
  assert.equal(tidyCode('ABCD-EFGH-JKMU'), null);
});

test('two devices share one save', async () => {
  const cloud = pretendCloud();
  const a = device(cloud, make({ squad: { 1: PET_A }, record: wins(2) }));
  await a.sync.create();
  const b = device(cloud, make({ squad: { 5: PET_C }, record: wins(9) }));
  assert.equal(await b.sync.open('CODE-9'), false);
  assert.deepEqual(b.save.record, wins(9), 'a wrong code changes nothing');
  assert.equal(await b.sync.open(a.link.code), true);
  assert.deepEqual(b.save, a.save);

  a.play(make({ squad: { 1: PET_A }, record: wins(3) }));
  b.play(make({ squad: { 1: PET_B }, record: wins(4) }));
  await a.sync.syncNow();
  await b.sync.syncNow();
  await a.sync.syncNow(true);
  assert.deepEqual(a.save, make({ squad: { 1: PET_B }, record: wins(5) }));
  assert.deepEqual(b.save, a.save);
});

test('nothing is lost while the cloud is down', async () => {
  const cloud = pretendCloud();
  const a = device(cloud);
  await a.sync.create();
  cloud.down = true;
  a.play(make({ record: wins(1) }));
  await a.sync.syncNow();
  assert.equal(a.state.status, 'offline');
  assert.deepEqual(a.save.record, wins(1));
  cloud.down = false;
  await a.sync.syncNow(true);
  assert.equal(a.state.status, 'saved');
  assert.deepEqual(cloud.rows.get(a.link.code).save.record, wins(1));
});

test('a write whose answer got lost is not counted twice', async () => {
  const cloud = pretendCloud();
  const a = device(cloud);
  await a.sync.create();
  cloud.loseAnswer = true;
  a.play(make({ record: wins(1) }));
  await a.sync.syncNow();
  assert.equal(a.state.status, 'offline');
  a.play(make({ record: wins(2) }));
  await a.sync.syncNow();
  assert.deepEqual(a.save.record, wins(2));
  assert.deepEqual(cloud.rows.get(a.link.code).save.record, wins(2));
});

test('a deleted save is reported, and leaving forgets the code', async () => {
  const cloud = pretendCloud();
  const a = device(cloud);
  await a.sync.create();
  cloud.rows.clear();
  await a.sync.syncNow(true);
  assert.equal(a.state.status, 'missing');
  a.sync.leave();
  assert.deepEqual([a.link, a.state.code], [null, null]);
});

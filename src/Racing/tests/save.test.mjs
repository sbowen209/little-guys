/**
 * @file tests/save.test.mjs
 * @description Racing's save against a pretend cloud: merging, lost connections, bad data, and
 * what the first version of racing left on a device.
 *   node --test src/Racing/tests/save.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { AVAILABLE_PASSIVES, PLAYER_PRESETS } from '../../data/mounts.js';
import { DEVICE_RACES, addHeat, adoptShared, carryOver, cleanDevice, clearCircuits, editMount, removeCircuit, sharedOf } from '../save/deviceSave.js';
import { SHARED_RACES, cleanShared, forDatabase, mergeShared, ownMount, raceId, recordOf, sameShared, timeOf } from '../save/saveData.js';
import { createRacingSync } from '../save/sync.js';

const CODE = 'RACING';
const NOW = 1_798_000_000_000;
const idAt = (n) => raceId(NOW + n * 60_000, 'abc');
const heat = (won = true, more = {}) => ({ mount: 'plum', level: 5, foe: { species: 'tauros', skin: 'yoked', level: 5 }, won, ends: won ? [150, 121] : [121, 150], wager: 100, profit: won ? 88 : -100, ...more });
const fresh = () => cleanDevice(null);
const raced = (device, ...times) => times.reduce((d, n) => addHeat(d, idAt(n), heat()), device);

/* ── A pretend cloud and a few browsers ──────────────────────────── */

/** The same rules as supabase/migrations, in memory. What goes in comes out as text would, with its keys in another order. */
const pretendCloud = (save = {}) => {
  const stored = (value) => JSON.parse(JSON.stringify(value), (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).reverse()) : v));
  const cloud = {
    row: { save, revision: 1 }, down: false, loseAnswer: false, writes: 0,
    check: () => { if (cloud.down) throw new Error('down'); },
    load: async (code) => { cloud.check(); return code === CODE && cloud.row ? structuredClone(cloud.row) : null; },
    write: async (code, revision, next) => {
      cloud.check();
      if (code !== CODE || !cloud.row) return null;
      if (cloud.row.revision !== revision) return { ok: false, ...structuredClone(cloud.row) };
      cloud.row = { save: stored(next), revision: revision + 1 };
      cloud.writes += 1;
      if (cloud.loseAnswer) { cloud.loseAnswer = false; throw new Error('lost'); }
      return { ok: true, revision: revision + 1 };
    },
  };
  return cloud;
};

/** One browser, wired up as Racing.jsx does it. `reopen` is the same browser loading the page again. */
const browser = (api, save = fresh(), link = null) => {
  const b = { save, link, status: null };
  b.sync = createRacingSync({ api, code: CODE, link, local: sharedOf(save), storeLink: (l) => { b.link = structuredClone(l); }, adopt: (next) => { b.save = adoptShared(b.save, next); b.sync.changed(sharedOf(b.save)); }, onStatus: (s) => { b.status = s; } });
  b.do = (change) => { b.save = change(b.save); b.sync.changed(sharedOf(b.save)); };
  b.sync2 = async () => { await b.sync.syncNow(true); b.sync.stop(); };
  b.reopen = () => { b.sync.stop(); return browser(api, cleanDevice(structuredClone(b.save)), b.link); };
  return b;
};
const inCloud = (cloud) => cleanShared(cloud.row.save);

/* ── Two devices ─────────────────────────────────────────────────── */

test('races from two devices are added together, and both show all of them', async () => {
  const cloud = pretendCloud();
  const [pc, phone] = [browser(cloud), browser(cloud)];
  await Promise.all([pc.sync2(), phone.sync2()]);
  pc.do((d) => raced(d, 1, 2));
  phone.do((d) => addHeat(d, idAt(3), heat(false, { mount: 'beefcake' })));
  await pc.sync2();
  await phone.sync2();
  await pc.sync2();
  for (const { save } of [pc, phone]) {
    assert.deepEqual(save.tally.plum, { won: 2, lost: 0, earned: 176 });
    assert.deepEqual(save.tally.beefcake, { won: 0, lost: 1, earned: -100 });
    assert.deepEqual(save.races.map((c) => c.id), [idAt(3), idAt(2), idAt(1)]);
  }
  assert.deepEqual(recordOf(pc.save, 'plum'), { won: 6, lost: 2 }, 'with the 4 and 2 it began with, once');
});

test('a mount changed on one device follows to the other, one number at a time', async () => {
  const cloud = pretendCloud();
  const [pc, phone] = [browser(cloud), browser(cloud)];
  await pc.sync2();
  await phone.sync2();
  pc.do((d) => editMount(d, 'plum', { level: 6, speed: 25 }));
  phone.do((d) => editMount(d, 'plum', { passives: ['winged', 'headstrong'] }));
  await pc.sync2();
  await phone.sync2();
  await pc.sync2();
  for (const { save } of [pc, phone]) {
    const { level, stats, passives } = ownMount(save, 'plum');
    assert.deepEqual([level, stats.speed, passives], [6, 25, ['headstrong', 'winged']]);
  }
});

test('a circuit is saved heat by heat, and the longer copy counts', async () => {
  const cloud = pretendCloud();
  const [pc, phone] = [browser(cloud), browser(cloud)];
  pc.do((d) => addHeat(d, idAt(1), heat()));
  await pc.sync2();
  await phone.sync2();
  pc.do((d) => addHeat(d, idAt(1), heat(false)));
  await pc.sync2();
  await phone.sync2();
  assert.deepEqual(phone.save.races.map((c) => c.heats.length), [2]);
  assert.deepEqual(phone.save.tally.plum, { won: 1, lost: 1, earned: -12 });
});

test('opening the page again does not count anything twice', async () => {
  const cloud = pretendCloud();
  let pc = browser(cloud, raced(fresh(), 1, 2));
  for (let i = 0; i < 3; i += 1) { await pc.sync2(); pc = pc.reopen(); }
  await pc.sync2();
  assert.deepEqual(inCloud(cloud).tally.plum, { won: 2, lost: 0, earned: 176 });
  assert.equal(cloud.writes, 1, 'and nothing is written when nothing changed');
});

/* ── The first time a device meets the shared save ───────────────── */

test('the mounts you changed are kept, whichever device is online first', async () => {
  for (const order of ['pc first', 'phone first']) {
    const cloud = pretendCloud();
    const pc = browser(cloud, raced(editMount(fresh(), 'fudgedale', { level: 7, record: { won: 9, lost: 3 } }), 1));
    const phone = browser(cloud);
    for (const device of order === 'pc first' ? [pc, phone, pc] : [phone, pc, phone]) await device.sync2();
    for (const { save } of [pc, phone]) {
      assert.equal(save.mounts.fudgedale.level, 7, order);
      assert.deepEqual(recordOf(save, 'fudgedale'), { won: 9, lost: 3 }, order);
      assert.equal(save.races.length, 1, order);
    }
  }
});

/* ── Lost connections ────────────────────────────────────────────── */

test('nothing is lost while the cloud is down', async () => {
  const cloud = pretendCloud();
  const pc = browser(cloud);
  await pc.sync2();
  cloud.down = true;
  pc.do((d) => raced(d, 1));
  await pc.sync2();
  assert.equal(pc.status, 'offline');
  const later = pc.reopen();
  assert.equal(later.save.races.length, 1);
  cloud.down = false;
  await later.sync2();
  assert.equal(later.status, 'saved');
  assert.deepEqual(inCloud(cloud).tally.plum, { won: 1, lost: 0, earned: 88 });
});

test('a write whose answer got lost is not counted twice', async () => {
  const cloud = pretendCloud();
  const pc = browser(cloud);
  await pc.sync2();
  cloud.loseAnswer = true;
  pc.do((d) => raced(d, 1));
  await pc.sync2();
  assert.equal(pc.status, 'offline');
  pc.do((d) => raced(d, 2));
  await pc.sync2();
  assert.deepEqual(inCloud(cloud).tally.plum, { won: 2, lost: 0, earned: 176 });
  assert.equal(pc.save.races.length, 2);
});

test('a missing shared save leaves the device\'s own alone', async () => {
  const cloud = pretendCloud();
  cloud.row = null;
  const pc = browser(cloud, raced(fresh(), 1));
  await pc.sync2();
  assert.equal(pc.status, 'missing');
  assert.equal(pc.save.races.length, 1);
});

/* ── The history ─────────────────────────────────────────────────── */

test('a circuit removed on one device goes from the other, and its results stay', async () => {
  const cloud = pretendCloud();
  const [pc, phone] = [browser(cloud, raced(fresh(), 1, 2, 3)), browser(cloud)];
  await pc.sync2();
  await phone.sync2();
  phone.do((d) => removeCircuit(d, idAt(2)));
  await phone.sync2();
  await pc.sync2();
  assert.deepEqual(pc.save.races.map((c) => c.id), [idAt(3), idAt(1)]);
  assert.equal(pc.save.tally.plum.won, 3);
});

test('older circuits stay on the device that ran them when newer ones take their place', async () => {
  const cloud = pretendCloud();
  const times = Array.from({ length: SHARED_RACES + 5 }, (_, i) => i + 1);
  const [pc, phone] = [browser(cloud, raced(fresh(), ...times.slice(0, SHARED_RACES))), browser(cloud)];
  await pc.sync2();
  await phone.sync2();
  phone.do((d) => raced(d, ...times.slice(SHARED_RACES)));
  await phone.sync2();
  await pc.sync2();
  assert.equal(inCloud(cloud).recent.length, SHARED_RACES);
  assert.equal(pc.save.races.length, times.length, 'none is lost');
  assert.equal(pc.save.tally.plum.won, times.length);
  assert.ok(raced(fresh(), ...Array.from({ length: DEVICE_RACES + 9 }, (_, i) => i)).races.length === DEVICE_RACES);
});

test('clearing the list clears it everywhere, for good, and leaves the records', async () => {
  const cloud = pretendCloud();
  const many = Array.from({ length: SHARED_RACES + 6 }, (_, i) => i + 1);
  const [pc, phone] = [browser(cloud, raced(fresh(), ...many)), browser(cloud)];
  await pc.sync2();
  await phone.sync2();
  phone.do((d) => clearCircuits(d, NOW + 3_600_000));
  await phone.sync2();
  await pc.sync2();
  await phone.sync2();
  for (const { save } of [pc, phone]) assert.deepEqual([save.races.length, save.tally.plum.won], [0, many.length]);
  pc.do((d) => raced(d, 61));
  await pc.sync2();
  await phone.sync2();
  assert.equal(phone.save.races.length, 1, 'a new one shows again');
});

/* ── Bad data and size ───────────────────────────────────────────── */

test('a save from outside is reduced to what the game understands', () => {
  const start = cleanShared(null);
  for (const bad of [undefined, 7, 'x', [], [1], { mounts: 'x', tally: [], recent: {}, cleared: 'soon' }, { mounts: { plum: null, constructor: { level: 3 } }, recent: [null, 1, ['x'], [idAt(1)], [idAt(1), ['nobody', 1, 'tauros']], { id: '<b>', heats: [heat()] }] }]) assert.deepEqual(cleanShared(bad), start);
  const odd = cleanShared({ mounts: { plum: { speed: 9999, jump: '<b>', turning: -3, level: 2.4, passives: ['winged', 'winged', 'flying', 7] } }, tally: { plum: { won: -4, lost: 1e12, earned: NaN } } });
  assert.deepEqual([odd.mounts.plum.speed, odd.mounts.plum.jump, odd.mounts.plum.turning, odd.mounts.plum.level, odd.mounts.plum.passives], [40, 12, 1, 2, ['winged']]);
  assert.deepEqual(odd.tally.plum, { won: 0, lost: 999999, earned: 0 });
  assert.ok(cleanDevice({ races: [{ id: idAt(1), heats: [{ ...heat(), replay: { seed: 1, racers: [{}, {}] } }] }] }).races[0].heats[0].replay === undefined, 'a broken replay is left out');
});

test('what is written reads back the same', () => {
  const save = sharedOf(raced(editMount(fresh(), 'beefcake', { passives: ['soar'] }), 1, 2));
  assert.deepEqual(cleanShared(JSON.parse(JSON.stringify(forDatabase(save)))), save);
  assert.ok(sameShared(forDatabase(save), save));
});

/** Postgres writes jsonb with a space after every comma and colon, and that text is what it measures. */
const sizeInDatabase = (value) => Buffer.byteLength(JSON.stringify(value, null, 1).replace(/\n\s*/g, ' '));

test('the largest save there can be fits in the database', () => {
  const longest = heat(false, { mount: 'fudgedale', level: 99, foe: { species: 'tunnel_viper', skin: 'default', level: 99 }, ends: [149, 150], wager: 100000, profit: -100000 });
  let device = fresh();
  for (let n = 0; n < SHARED_RACES; n += 1) for (let i = 0; i < 3; i += 1) device = addHeat(device, idAt(n), longest);
  for (const { id } of PLAYER_PRESETS) {
    device = editMount(device, id, { speed: 40, jump: 40, turning: 40, level: 99, passives: AVAILABLE_PASSIVES.map((p) => p.id), record: { won: 999999, lost: 999999 } });
    device.tally[id] = { won: 999999, lost: 999999, earned: -99999999 };
  }
  const size = sizeInDatabase(forDatabase(sharedOf(clearCircuits(device, 1))));
  const full = sizeInDatabase(forDatabase(sharedOf(device)));
  assert.ok(full < 3700 && size < full, `${full} bytes at the very most, of 4096`);
  const usual = sizeInDatabase(forDatabase(sharedOf(Array.from({ length: SHARED_RACES * 3 }, (_, i) => Math.floor(i / 3)).reduce((d, n) => addHeat(d, idAt(n), heat()), fresh()))));
  assert.ok(usual < 2800, `${usual} bytes after a lot of racing`);
});

/* ── What the first version left ─────────────────────────────────── */

const profiles = (change = {}) => PLAYER_PRESETS.map((p) => ({ ...structuredClone(p), ...change[p.id] }));
const oldEntry = (time, heats, id = `${time}k3j9x`) => ({
  id, date: new Date(time).toLocaleString(), totalProfit: 0,
  heats: heats.map(([won, profit], i) => ({
    heatIndex: i + 1, profit, maxPos: 150, winnerId: won ? `player_heat_${i}` : 'opp_1_ab',
    player: { id: `player_heat_${i}`, name: 'Plum', imagePath: '/images/mounts/Buoffolaunt_Gil.webp', level: 5, position: won ? 150 : 120, isPlayer: true },
    opp: { id: 'opp_1_ab', name: 'Tauros (AI)', imagePath: '/images/mounts/Tauros_Yoked.webp', level: 5, position: won ? 120 : 150, isPlayer: false },
  })),
});

test('everything the first version kept is carried over', () => {
  const old = profiles({ plum: { wins: 6, losses: 3, level: 6, speed: 25 }, beefcake: { passives: undefined, passive: 'jumper' } });
  const device = carryOver(null, old, [oldEntry(NOW + 5000, [[true, 88.4], [false, -100]]), oldEntry(NOW, [[true, 70.2]]), { ...oldEntry(NOW - 9, [[true, 207]]), id: 'dummy-circuit-2' }]);
  assert.deepEqual(recordOf(device, 'plum'), { won: 6, lost: 3 }, 'the record reads the same as before');
  assert.deepEqual(device.tally.plum, { won: 2, lost: 1, earned: 58 }, 'and says which part was raced');
  assert.deepEqual([device.mounts.plum.level, device.mounts.plum.speed, device.mounts.beefcake.passives], [6, 25, ['jumper']]);
  assert.deepEqual(device.races.map((c) => [timeOf(c.id), c.heats.length]), [[NOW + 5000, 2], [NOW, 1]], 'without the invented circuits');
  assert.deepEqual(device.races[0].heats[0].foe, { species: 'tauros', skin: 'yoked', level: 5 });
});

test('it is carried over once, and circuits the old page runs later are added', () => {
  const first = carryOver(null, profiles({ plum: { wins: 5 } }), [oldEntry(NOW, [[true, 88]])]);
  const again = carryOver(JSON.parse(JSON.stringify(first)), profiles({ plum: { wins: 5 } }), [oldEntry(NOW, [[true, 88]])]);
  assert.deepEqual(again, first);
  const later = carryOver(first, profiles({ plum: { wins: 6 } }), [oldEntry(NOW + 9000, [[true, 50]]), oldEntry(NOW, [[true, 88]])]);
  assert.deepEqual([recordOf(later, 'plum').won, later.races.length], [6, 2]);
  assert.equal(carryOver(removeCircuit(later, later.races[0].id), null, [oldEntry(NOW + 9000, [[true, 50]])]).races.length, 1, 'a removed one does not come back');
});

test('a device with nothing, or with rubbish, starts as the game ships', () => {
  const start = fresh();
  for (const [p, h] of [[null, null], ['x', 7], [{}, {}], [[null, 3, { id: 'nobody' }], [null, {}, { id: 'x', heats: 'y' }, { id: `${NOW}abc` }, { id: `${NOW}abc`, heats: [{}] }]]]) assert.deepEqual(carryOver(null, p, h), start);
  assert.deepEqual(recordOf(start, 'plum'), { won: 4, lost: 2 });
});

test('merging gives the same result whichever way round, and with itself changes nothing', () => {
  const base = sharedOf(raced(fresh(), 1));
  const [a, b] = [sharedOf(raced(fresh(), 1, 2)), sharedOf(raced(fresh(), 1, 3))];
  assert.deepEqual(mergeShared(base, a, b), mergeShared(base, b, a));
  assert.deepEqual(mergeShared(a, a, a), a);
  assert.deepEqual(mergeShared(a, a, b).tally.plum.won, 2);
});

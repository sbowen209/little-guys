/**
 * @file tests/save.test.mjs
 * @description What racing keeps: on the device, in the cloud, merged between two devices, with the
 * connection lost and with bad data. The pretend cloud follows the same rules as supabase/migrations.
 *   node --test src/Racing/tests/save.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { createCloudSync } from '../../cloud/sync.js';
import { LORD_TEAMS } from '../../SquadBattler/data/lords.js';
import { PASSIVE_IDS } from '../data/passives.js';
import { readOpen, readReplays, readSaved, takeIn, toShared, writeSaved } from '../save/device.js';
import { ROOM, RULES, STARTERS, cleanShared, fromRecord, mergeShared, sameShared, sizeOf, withRecord } from '../save/shared.js';
import { addHeat } from '../save/addHeat.js';
import { newCircuit, runHeat, settle, watchAgain } from '../rules/circuit.js';
import { generateOpponent, newRivals } from '../data/mounts.js';

const NOW = 1_798_000_000_000;
const raceId = (n) => `${NOW + n * 1000}abcde`;
const heat = (profit = 80) => ['buoffolaunt.plum', 5, profit > 0 ? 150 : 120, 'tauros.yoked', 5, profit > 0 ? 131 : 150, profit];
const race = (n, ...profits) => ({ id: raceId(n), heats: (profits.length ? profits : [80]).map(heat) });
/** A save where Plum has raced this much. `card` is what was set by hand. */
const make = ({ won = 0, lost = 0, earned = 0, card = {}, races = [], gone = [], cleared = 0 } = {}) => cleanShared({
  mounts: { plum: { ...STARTERS.plum, ...card, raced: { won, lost, earned } } }, races, gone, cleared,
});
const plum = (save) => Object.values(save.mounts.plum.raced);
/** Its record as a page shows it. */
const record = (save) => { const { won, lost } = withRecord(save.mounts.plum); return `${won}-${lost}`; };
const ids = (save) => save.races.map((r) => r.id);

/* ── A PRETEND CLOUD ─────────────────────────────────────────────── */

const CODE = 'RACING';
const pretendCloud = (save = {}) => {
  const cloud = {
    row: { save, revision: 1 }, down: false, loseAnswer: false, writes: 0,
    load: async (code) => { cloud.check(); return code === CODE && cloud.row ? structuredClone(cloud.row) : null; },
    write: async (code, revision, next) => {
      cloud.check();
      if (code !== CODE || !cloud.row) return null;
      if (cloud.row.revision !== revision) return { ok: false, ...structuredClone(cloud.row) };
      assert.ok(sizeOf(next) <= 4096, 'the database would refuse it');
      cloud.row = { save: structuredClone(next), revision: revision + 1 };
      cloud.writes += 1;
      if (cloud.loseAnswer) { cloud.loseAnswer = false; throw new Error('lost'); }
      return { ok: true, revision: revision + 1 };
    },
    check: () => { if (cloud.down) throw new Error('down'); },
  };
  return cloud;
};
/** One browser, with its whole storage: what is saved goes through the old form and back. */
const device = (api, saved = readSaved(() => null), link = null) => {
  const d = { saved, link, status: null };
  d.sync = createCloudSync({
    api, code: CODE, rules: RULES, link, local: toShared(saved),
    storeLink: (l) => { d.link = l; }, adopt: (news) => { d.saved = takeIn(d.saved, news); }, onStatus: (s) => { d.status = s; },
  });
  d.change = (edit) => { d.saved = { ...d.saved, ...edit(d.saved) }; d.sync.changed(toShared(d.saved)); };
  d.play = (n, profit = 80) => d.change(({ mounts, races }) => ({
    mounts: { ...mounts, plum: { ...mounts.plum, raced: { won: mounts.plum.raced.won + (profit > 0 ? 1 : 0), lost: mounts.plum.raced.lost + (profit > 0 ? 0 : 1), earned: mounts.plum.raced.earned + profit } } },
    races: [race(n, profit), ...races],
  }));
  d.reopen = () => { d.sync.stop(); const kept = writeSaved(d.saved); return device(api, readSaved((key) => kept[key] ?? null), d.link && JSON.parse(JSON.stringify(d.link))); };
  return d;
};
const settleAll = async (...devices) => { for (let i = 0; i < 2; i += 1) for (const d of devices) await d.sync.syncNow(true); devices.forEach((d) => d.sync.stop()); };

/* ── TWO DEVICES ─────────────────────────────────────────────────── */

test('the record every mount starts with is not a result, so it is never added twice', async () => {
  const cloud = pretendCloud();
  const [laptop, phone, tablet] = [device(cloud), device(cloud), device(cloud)];
  await settleAll(laptop, phone, tablet);
  for (const d of [laptop, phone, tablet]) assert.deepEqual(toShared(d.saved).mounts, STARTERS);
});

test('races on two devices are added together, and both see all of them', async () => {
  const cloud = pretendCloud();
  const [laptop, phone] = [device(cloud), device(cloud)];
  laptop.play(1, 80);
  phone.play(2, -100);
  phone.play(3, 50);
  await settleAll(laptop, phone);
  for (const save of [toShared(laptop.saved), toShared(phone.saved), cleanShared(cloud.row.save)]) {
    assert.deepEqual(plum(save), [2, 1, 30]);
    assert.deepEqual(ids(save), [raceId(3), raceId(2), raceId(1)]);
  }
});

test('opening the page again does not add the same races twice, and writes nothing', async () => {
  const cloud = pretendCloud();
  let laptop = device(cloud);
  laptop.play(1);
  await settleAll(laptop);
  const { writes } = cloud;
  for (let i = 0; i < 3; i += 1) { laptop = laptop.reopen(); await laptop.sync.syncNow(true); }
  assert.deepEqual([plum(cloud.row.save), cloud.writes], [[1, 0, 80], writes]);
});

test('nothing is lost while the connection is down', async () => {
  const cloud = pretendCloud();
  let phone = device(cloud);
  await phone.sync.syncNow(true);
  cloud.down = true;
  phone.play(1);
  await phone.sync.syncNow();
  assert.equal(phone.status, 'offline');
  phone = phone.reopen();
  phone.play(2, -40);
  await phone.sync.syncNow(true);
  assert.deepEqual(plum(toShared(phone.saved)), [1, 1, 40]);
  cloud.down = false;
  await settleAll(phone);
  assert.equal(phone.status, 'saved');
  assert.deepEqual([plum(cloud.row.save), ids(cloud.row.save)], [[1, 1, 40], [raceId(2), raceId(1)]]);
});

test('a write whose answer got lost is not counted twice', async () => {
  const cloud = pretendCloud();
  const phone = device(cloud);
  await phone.sync.syncNow(true);
  cloud.loseAnswer = true;
  phone.play(1);
  await phone.sync.syncNow();
  assert.equal(phone.status, 'offline');
  phone.play(2);
  await settleAll(phone);
  assert.deepEqual(plum(cloud.row.save), [2, 0, 160]);
});

test('two devices writing at the same moment both count', async () => {
  const cloud = pretendCloud();
  const [a, b] = [device(cloud), device(cloud)];
  await settleAll(a, b);
  a.play(1);
  b.play(2);
  await Promise.all([a.sync.syncNow(), b.sync.syncNow()]);
  await settleAll(a, b);
  assert.deepEqual([plum(cloud.row.save), plum(toShared(a.saved))], [[2, 0, 160], [2, 0, 160]]);
});

test('a circuit that grew on one device is one circuit on the other', async () => {
  const cloud = pretendCloud();
  const [a, b] = [device(cloud), device(cloud)];
  a.change(() => ({ races: [race(1, 80)] }));
  await settleAll(a, b);
  a.change(() => ({ races: [race(1, 80, -100, 60)] }));
  await settleAll(a, b);
  assert.deepEqual(b.saved.races.map((r) => r.heats.length), [3]);
});

test('a race removed on one device goes from the other, and does not come back', async () => {
  const cloud = pretendCloud();
  const [a, b] = [device(cloud), device(cloud)];
  a.play(1); a.play(2);
  await settleAll(a, b);
  a.change((old) => ({ races: old.races.filter((r) => r.id !== raceId(1)), gone: [raceId(1), ...old.gone] }));
  await settleAll(a, b);
  assert.deepEqual([ids(b.saved), ids(cloud.row.save)], [[raceId(2)], [raceId(2)]]);
  b.change(() => ({ races: [], gone: [], cleared: NOW + 2000 }));
  a.play(3);
  await settleAll(a, b);
  assert.deepEqual([ids(a.saved), ids(b.saved)], [[raceId(3)], [raceId(3)]], 'cleared, and the race run meanwhile stays');
  assert.deepEqual(plum(cloud.row.save), [3, 0, 240], 'the record stays');
});

test('a level gained on one device reaches the other, next to a win there', async () => {
  const cloud = pretendCloud();
  const [a, b] = [device(cloud), device(cloud)];
  await settleAll(a, b);
  a.change(({ mounts }) => ({ mounts: { ...mounts, plum: { ...mounts.plum, level: 6, speed: 25 } } }));
  b.play(1);
  await settleAll(a, b);
  for (const d of [a, b]) assert.deepEqual([d.saved.mounts.plum.level, d.saved.mounts.plum.speed, plum(toShared(d.saved))[0]], [6, 25, 1]);
});

test('the first time on a device, the mount with the higher level is the one that counts', async () => {
  for (const [inCloud, here, expected] of [[5, 6, 6], [6, 5, 6], [7, 6, 7], [6, 7, 7]]) {
    const cloud = pretendCloud(make({ won: 2, card: { level: inCloud, speed: inCloud * 4 + 4 } }));
    const phone = device(cloud, readSaved((key) => writeSaved({ ...make({ won: 1, card: { level: here, speed: here * 4 + 4 } }), examples: [] })[key]));
    await settleAll(phone);
    const { level, speed, raced } = phone.saved.mounts.plum;
    assert.deepEqual([level, speed, raced.won], [expected, expected * 4 + 4, 3], `${inCloud} in the cloud, ${here} here`);
  }
});

test('a missing save leaves the device alone', async () => {
  const cloud = pretendCloud();
  cloud.row = null;
  const phone = device(cloud);
  phone.play(1);
  await phone.sync.syncNow(true);
  phone.sync.stop();
  assert.equal(phone.status, 'missing');
  assert.deepEqual(ids(phone.saved), [raceId(1)]);
});

test('the same record typed in on two devices stays one record', async () => {
  const cloud = pretendCloud();
  const typed = { won: 7, lost: 3 };
  const saved = () => readSaved((key) => writeSaved({ ...make({ card: { before: typed } }), examples: [] })[key]);
  const [laptop, phone] = [device(cloud, saved()), device(cloud, saved())];
  await settleAll(laptop, phone);
  assert.deepEqual([record(laptop.saved), record(phone.saved), record(cleanShared(cloud.row.save))], ['7-3', '7-3', '7-3']);
  // Different ones: the longer is the later. And races on both still count.
  const tablet = device(cloud, readSaved((key) => writeSaved({ ...make({ card: { before: { won: 9, lost: 4 } } }), examples: [] })[key]));
  phone.play(1);
  tablet.play(2, -50);
  await settleAll(phone, tablet, laptop);
  for (const d of [laptop, phone, tablet]) assert.equal(record(d.saved), '10-5');
});

test('correcting a record on one device does not undo a race on another', async () => {
  const cloud = pretendCloud();
  const [laptop, phone] = [device(cloud), device(cloud)];
  await settleAll(laptop, phone);
  phone.play(1);
  laptop.change(({ mounts }) => ({ mounts: { ...mounts, plum: fromRecord({ ...withRecord(mounts.plum), won: 10, lost: 5 }) } }));
  await settleAll(laptop, phone);
  for (const d of [laptop, phone]) assert.deepEqual([record(d.saved), d.saved.mounts.plum.raced.won], ['11-5', 1]);
});

/* ── ROOM ────────────────────────────────────────────────────────── */

test('a full save fits in the database, and the device keeps what the cloud has no room for', async () => {
  const cloud = pretendCloud();
  const [a, b] = [device(cloud), device(cloud)];
  const big = { before: { won: 99999, lost: 99999 }, raced: { won: 99999, lost: 99999, earned: -9_999_999 }, passives: PASSIVE_IDS, name: 'Ångström the Long 20', level: 20 };
  a.change(({ mounts }) => ({
    mounts: Object.fromEntries(Object.entries(mounts).map(([id, m]) => [id, { ...m, ...big }])),
    races: Array.from({ length: 60 }, (_, i) => race(60 - i, 12345, -12345, 12345)),
    gone: Array.from({ length: 12 }, (_, i) => raceId(100 + i)),
  }));
  await settleAll(a, b);
  assert.ok(sizeOf(cloud.row.save) <= ROOM);
  const fits = cloud.row.save.races.length;
  assert.ok(fits >= 8, `${fits} circuits`);
  assert.deepEqual([a.saved.races.length, b.saved.races.length], [60, fits]);
  b.play(200);
  await settleAll(b, a);
  assert.equal(a.saved.races.length, 61);
  assert.equal(a.saved.races[0].id, raceId(200));
  const ordinary = cleanShared({ ...make(), races: Array.from({ length: 40 }, (_, i) => race(i, 80, -100, 60)) });
  assert.ok(ordinary.races.length >= 12, `${ordinary.races.length} circuits on an ordinary save`);
});

test('the size is counted the way the database counts it', () => {
  // As PostgreSQL prints jsonb: a space after every comma and colon.
  assert.equal(sizeOf({ a: [1, 'x,y:"z"'], b: 'é' }), new TextEncoder().encode('{"a": [1, "x,y:\\"z\\""], "b": "é"}').length);
});

/* ── BAD DATA ────────────────────────────────────────────────────── */

test('a save from outside is reduced to what the game understands', () => {
  const empty = { mounts: STARTERS, races: [], gone: [], cleared: 0 };
  for (const bad of [null, 7, 'x', [], {}, { mounts: 'x', races: {}, gone: 4, cleared: 'soon' }, { mounts: { plum: null, fudgedale: [], beefcake: { look: 'constructor' } } }]) {
    const { mounts, ...rest } = cleanShared(bad);
    assert.deepEqual(rest, { races: [], gone: [], cleared: 0 });
    assert.ok(mounts.plum, JSON.stringify(bad));
  }
  assert.deepEqual(cleanShared({}), empty);
  const dirty = cleanShared({
    mounts: { plum: { ...STARTERS.plum, level: 1e9, speed: '<b>', before: 'x', raced: { won: '9', lost: null }, passives: ['soar', 'soar', 'toString'], name: ' '.repeat(9) }, '__proto__ x': STARTERS.plum, dragon: { look: 'dragon' } },
    races: [race(1), race(1), { id: 'x', heats: [heat()] }, { id: raceId(2), heats: [] }, { id: raceId(3), heats: [['dragon', 1, 150, 'tauros', 1, 2, 3]] }, { id: raceId(4), heats: [['tauros', 1, 150, 'tauros', 1, 150, 3]] }],
    gone: [raceId(9), 5, 'dummy'],
  });
  assert.deepEqual(Object.keys(dirty.mounts), ['plum', 'fudgedale', 'beefcake']);
  assert.deepEqual([dirty.mounts.plum.level, dirty.mounts.plum.speed, record(dirty), dirty.mounts.plum.passives, dirty.mounts.plum.name], [20, 15, '4-2', ['soar'], 'Plum']);
  assert.deepEqual([ids(dirty), dirty.gone], [[raceId(1)], [raceId(9)]]);
});

test('the order of keys does not count as a change', () => {
  const turn = (value) => (Array.isArray(value) ? value.map(turn) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).reverse().map(([k, v]) => [k, turn(v)])) : value);
  const save = make({ won: 3, races: [race(1), race(2)] });
  assert.ok(sameShared(save, turn(save)));
  assert.ok(!sameShared(save, make({ won: 4, races: [race(1), race(2)] })));
});

test('merging with nothing changed changes nothing', () => {
  const save = make({ won: 3, lost: 1, earned: -20, races: [race(1), race(2)], gone: [raceId(5)] });
  assert.deepEqual(mergeShared(save, save, save), save);
});

/* ── WHAT WAS ON THE DEVICE BEFORE ───────────────────────────────── */

/** Storage exactly as the first version of the game wrote it. */
const oldStorage = {
  playerProfiles: JSON.stringify([
    { id: 'plum', mountId: 'buoffolaunt', skinId: 'plum', label: 'Plum (Lvl 5)', speed: 25, jump: 12, turning: 15, level: 6, wins: 7, losses: 3, passives: ['headstrong', 'soar'] },
    { id: 'fudgedale', mountId: 'mudsdale', skinId: 'fudgedale', label: 'Fudgedale (Lvl 4)', speed: 19, jump: 8, turning: 26, level: 4, wins: 2, losses: 1, passive: 'corner_demon' },
    { id: 'beefcake', mountId: 'bolt_bison', skinId: 'beefcake', label: 'Beefcake (Lvl 1)', speed: 25, jump: 16, turning: 13, level: 1, wins: 0, losses: 1, passives: ['super_charged'] },
  ]),
  raceHistory: JSON.stringify([
    {
      id: '1784700000000k3f9a', date: '7/22/2026, 9:00:00 AM', totalProfit: -21.234, heats: [
        { heatIndex: 1, profit: 78.766, maxPos: 150, winnerId: 'player_heat_0', player: { id: 'player_heat_0', name: 'Plum', imagePath: '/images/mounts/Buoffolaunt_Gil.webp', level: 5, position: 150, isPlayer: true }, opp: { id: 'opp_0_x', name: 'Tauros (AI)', imagePath: '/images/mounts/Tauros_Yoked.webp', level: 5, position: 131, isPlayer: false } },
        { heatIndex: 2, profit: -100, maxPos: 150, winnerId: 'opp_1_x', player: { id: 'player_heat_1', name: 'Beefcake', imagePath: '/images/mounts/BoltBison_Gil.webp', level: 1, position: 90, isPlayer: true }, opp: { id: 'opp_1_x', name: 'Harehorse (AI)', imagePath: '/images/mounts/HareHorse.webp', level: 3, position: 150, isPlayer: false } },
      ],
    },
    { id: 'dummy-circuit-1', date: '7/21/2026, 9:00:00 AM', totalProfit: 79, heats: [{ heatIndex: 1, maxPos: 150, winnerId: 'p1', profit: 79, player: { id: 'p1', name: 'Fudgedale', imagePath: '/images/mounts/Mudsdale_Gil.webp', level: 4, position: 150, isPlayer: true }, opp: { id: 'opp_1', name: 'Goraffe (AI)', imagePath: '/images/mounts/Goraffe.webp', level: 3, position: 125, isPlayer: false } }] },
  ]),
};

test('mounts and races from the first version of the game are all carried over', async () => {
  const saved = readSaved((key) => oldStorage[key] ?? null);
  const { plum: p, fudgedale, beefcake } = Object.fromEntries(Object.entries(saved.mounts).map(([id, m]) => [id, withRecord(m)]));
  assert.deepEqual([saved.mounts.plum.before, saved.mounts.plum.raced], [{ won: 6, lost: 3 }, { won: 1, lost: 0, earned: 79 }], 'the race in its history was raced, and the rest was typed in');
  assert.deepEqual([p.name, p.level, p.speed, p.won, p.lost, p.passives, p.earned], ['Plum', 6, 25, 7, 3, ['headstrong', 'soar'], 79]);
  assert.deepEqual([fudgedale.passives, fudgedale.earned, beefcake.earned], [['corner_demon'], 0, -100], 'the invented circuit is not counted');
  assert.deepEqual([saved.races.length, saved.archived.find((r) => r.id === '1784700000000k3f9a').heats.length, saved.examples.length], [0, 2, 1], 'it is from July, so it is in the archive');

  const cloud = pretendCloud();
  const [laptop, phone] = [device(cloud, saved), device(cloud)];
  await settleAll(laptop, phone);
  assert.deepEqual(toShared(phone.saved), toShared(laptop.saved));
  assert.equal(record(phone.saved), '7-3');
  assert.deepEqual([laptop.saved.examples.length, phone.saved.examples.length], [1, 0]);
});

test('what is stored can still be read by the first version, and reading it back changes nothing', () => {
  const saved = readSaved((key) => oldStorage[key] ?? null);
  const kept = writeSaved(saved);
  assert.deepEqual(readSaved((key) => kept[key] ?? null), saved);
  const [profile] = JSON.parse(kept.playerProfiles);
  assert.deepEqual([profile.label, profile.wins, profile.mountId, profile.skinId], ['Plum (Lvl 6)', 7, 'buoffolaunt', 'plum']);
  const [first] = JSON.parse(kept.raceHistory);
  assert.equal(first.date, '7/22/2026, 9:00:00 AM');
  for (const h of first.heats) assert.equal(h.winnerId, h.player.position === 150 ? h.player.id : h.opp.id);
  assert.equal(first.totalProfit, -21);
});

test('a race run in the first version after moving over is counted once', () => {
  const kept = writeSaved(readSaved((key) => oldStorage[key] ?? null));
  // The first version adds to the front of the same list and leaves the rest as it is.
  const history = JSON.parse(kept.raceHistory);
  kept.raceHistory = JSON.stringify([{ ...JSON.parse(oldStorage.raceHistory)[0], id: '1784800000000zzzzz' }, ...history]);
  const again = readSaved((key) => kept[key] ?? null);
  assert.equal(again.mounts.plum.raced.earned, 158);
  const later = writeSaved(again);
  assert.equal(readSaved((key) => later[key] ?? null).mounts.plum.raced.earned, 158);
});

test('storage that is broken or half written opens as a fresh game', () => {
  for (const text of ['', '{', 'null', '[]', '{}', '"x"', '[null, 3, {}]', '[{"id":"plum"}]']) {
    const saved = readSaved(() => text);
    assert.deepEqual([Object.keys(saved.mounts), saved.races, saved.examples], [['plum', 'fudgedale', 'beefcake'], [], []], text);
  }
});

test('a circuit left halfway comes back with the same races, or not at all', () => {
  const mount = { id: 'plum', ...withRecord(STARTERS.plum) };
  // Two abilities in an order of their own, as a Perseus has them.
  const picks = newRivals(3).map((rival) => ({ mount, rival: { ...rival, passives: ['winged', 'jumper'] }, stake: 100 }));
  const circuit = newCircuit(picks, false);
  circuit.results = [settle(circuit.heats[0], runHeat(circuit.heats[0]))];
  const back = readOpen(JSON.parse(JSON.stringify(circuit)));
  assert.deepEqual(back, circuit);
  assert.deepEqual(runHeat(back.heats[1]), runHeat(circuit.heats[1]));
  for (const bad of [null, {}, { ...circuit, heats: [] }, { ...circuit, heats: [{ ...circuit.heats[0], rival: { look: 'dragon' } }] }]) assert.equal(readOpen(bad), null);
});

test('racing data never fits the Squad Battler, and the other way round', () => {
  assert.ok(!Object.hasOwn(make(), 'squad') && LORD_TEAMS.length > 0);
  assert.deepEqual(cleanShared({ squad: { 1: 'fluffy' }, teamId: 'x', record: {} }), cleanShared({}));
});

/* ── OTHER VERSIONS OF THE GAME ──────────────────────────────────── */

test('a record kept as one number, as in the first days of the new racing, is read as what was raced since the start', () => {
  const { before: _, raced: __, ...card } = STARTERS.plum;
  const old = cleanShared({ mounts: { plum: { ...card, won: 6, lost: 3, earned: 40 } } });
  assert.deepEqual([record(old), old.mounts.plum.raced], ['6-3', { won: 2, lost: 1, earned: 40 }]);
  const kept = JSON.stringify([{ id: 'plum', mountId: 'buoffolaunt', skinId: 'plum', label: 'Plum (Lvl 5)', speed: 24, jump: 12, turning: 15, level: 5, wins: 6, losses: 3, passives: ['headstrong'], earned: 40 }]);
  assert.deepEqual(readSaved((key) => (key === 'playerProfiles' ? kept : null)).mounts.plum, old.mounts.plum);
});

test('a race in an old copy of the game counts, though that copy knows one number only', () => {
  const kept = writeSaved({ ...make({ won: 2, earned: 90, card: { before: { won: 7, lost: 3 } } }), examples: [] });
  const profiles = JSON.parse(kept.playerProfiles);
  profiles[0].wins += 1;
  const again = readSaved((key) => (key === 'playerProfiles' ? JSON.stringify(profiles) : kept[key] ?? null));
  assert.deepEqual([record(again), again.mounts.plum.raced.won, again.mounts.plum.before], ['10-3', 3, { won: 7, lost: 3 }]);
});

/* ── WATCHING AGAIN ──────────────────────────────────────────────── */

test('a heat from the history can be watched again, and goes the same way', () => {
  const mount = { id: 'plum', ...withRecord(STARTERS.plum) };
  for (let i = 0; i < 60; i += 1) {
    const circuit = newCircuit([{ mount, rival: generateOpponent(0, i % 2 === 0), stake: 100 }], false);
    const race = runHeat(circuit.heats[0]);
    const [{ heats: [heat] }] = addHeat({ mounts: STARTERS, races: [], examples: [], gone: [], cleared: 0 }, circuit, settle(circuit.heats[0], race)).races;
    const stored = readReplays(JSON.parse(JSON.stringify({ [circuit.id]: [{ seed: circuit.heats[0].seed, pair: [circuit.heats[0].player, circuit.heats[0].rival] }] })));
    const again = watchAgain(heat, stored[circuit.id][0]);
    assert.deepEqual(again.race, race);
    // Nothing kept, somebody else's race, or rules that have changed since: nothing to watch.
    assert.equal(watchAgain(heat, undefined), null);
    assert.equal(watchAgain([...heat.slice(0, 5), (heat[5] + 1) % 150, heat[6]], stored[circuit.id][0]), null);
  }
});

test('what is kept to watch again is limited, and bad data is dropped', () => {
  const pair = [{ look: 'tauros', name: 'Tauros', level: 1, racingStats: { speed: 20, jump: 15, turning: 15 }, passives: [] }, { look: 'perseus', name: 'Perseus', level: 1, racingStats: { speed: 17, jump: 18, turning: 17 }, passives: ['winged'] }];
  const many = readReplays(Object.fromEntries(Array.from({ length: 70 }, (_, i) => [raceId(i), [{ seed: i, pair }]])));
  assert.deepEqual([Object.keys(many).length, many[raceId(69)].length, many[raceId(0)]], [40, 1, undefined]);
  for (const bad of [null, [], 'x', { a: null }, { a: [{ seed: 'x', pair }] }, { a: [{ seed: 1, pair: [pair[0]] }] }, { a: [{ seed: 1, pair: [pair[0], { look: 'dragon' }] }] }]) assert.deepEqual(readReplays(bad), {});
});

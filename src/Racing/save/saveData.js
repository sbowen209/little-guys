/**
 * @file save/saveData.js
 * @description What racing keeps, and how two copies of it become one. No React, no network.
 *
 *   shared = {
 *     mounts: { id: { speed, jump, turning, level, passives, before } }   set by hand
 *     tally:  { id: { won, lost, earned } }                               from circuits
 *     recent: [circuit]                                                   the newest few
 *     cleared                                                             no circuit from before this shows
 *   }
 *   circuit = { id, heats: [{ mount, level, foe: { species, skin, level }, won, ends: [own, foe], wager, profit }] }
 *
 * `before` is the part of a record that did not come from circuits here: what you typed in, less
 * what was raced. So the record on the page is `before` and the tally together, and two devices
 * only ever add up races.
 *
 * The id of a circuit is when it was run and three random letters. The database refuses a save
 * over 4096 bytes, so circuits are packed into lists (packed) and only the newest are shared.
 * A device keeps many more (deviceSave.js).
 */

import { AVAILABLE_PASSIVES, MOUNTS, PLAYER_PRESETS } from '../../data/mounts.js';
import { OWN, OWN_IDS } from '../rules/circuit.js';

/** How many circuits everyone shares. */
export const SHARED_RACES = 10;
export const STAT = { least: 1, most: 40 };
export const LEVEL = { least: 1, most: 99 };
const MOST = 999_999;

const object = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {});
const list = (value) => (Array.isArray(value) ? value : []);
const whole = (value, low, high, usual) => (Number.isFinite(value) ? Math.min(high, Math.max(low, Math.round(value))) : usual);
const PASSIVE_IDS = AVAILABLE_PASSIVES.map((p) => p.id);

/* ── MOUNTS AND RESULTS ──────────────────────────────────────────── */

const STARTS = Object.fromEntries(PLAYER_PRESETS.map(({ id, speed, jump, turning, level, passives, wins, losses }) => [id, { speed, jump, turning, level, passives, before: { won: wins, lost: losses } }]));

export const cleanMount = (raw, id) => {
  const [start, given] = [STARTS[id], object(raw)];
  const stat = (key) => whole(given[key], STAT.least, STAT.most, start[key]);
  return {
    speed: stat('speed'), jump: stat('jump'), turning: stat('turning'),
    level: whole(given.level, LEVEL.least, LEVEL.most, start.level),
    // In one order, so the order you chose them in does not count as a change.
    passives: Array.isArray(given.passives) ? PASSIVE_IDS.filter((p) => given.passives.includes(p)) : start.passives,
    before: { won: whole(object(given.before).won, -MOST, MOST, start.before.won), lost: whole(object(given.before).lost, -MOST, MOST, start.before.lost) },
  };
};

const cleanTally = (raw) => ({
  won: whole(object(raw).won, 0, MOST, 0), lost: whole(object(raw).lost, 0, MOST, 0), earned: whole(object(raw).earned, -MOST * 100, MOST * 100, 0),
});

/* ── CIRCUITS ────────────────────────────────────────────────────── */

const ID = /^[0-9a-z]{8}[0-9a-z]{3}$/;
export const raceId = (at = Date.now(), tail = Math.random().toString(36).slice(2, 5)) => `${at.toString(36).padStart(8, '0')}${tail.replace(/[^0-9a-z]/g, '').slice(0, 3).padEnd(3, '0')}`;
export const timeOf = (id) => parseInt(id.slice(0, 8), 36);

const cleanHeat = (raw) => {
  const { mount, level, foe, won, ends, wager, profit } = object(raw);
  const { species, skin, level: foeLevel } = object(foe);
  if (!Object.hasOwn(OWN, mount) || !Object.hasOwn(MOUNTS, species)) return null;
  return {
    mount, level: whole(level, 1, 99, 1),
    foe: { species, skin: MOUNTS[species].skins.some((s) => s.id === skin) ? skin : 'default', level: whole(foeLevel, 1, 99, 1) },
    won: won === true, ends: [0, 1].map((i) => whole(list(ends)[i], 0, 150, 0)),
    wager: whole(wager, 0, MOST, 0), profit: whole(profit, -MOST, MOST, 0),
  };
};
export const cleanCircuit = (raw) => {
  const { id, heats } = object(raw);
  const kept = list(heats).slice(0, 3).map(cleanHeat).filter(Boolean);
  return typeof id === 'string' && ID.test(id) && kept.length ? { id, heats: kept } : null;
};
/** Newest first, each once. Of two copies the one with more heats counts: a circuit is saved heat by heat. */
export const cleanCircuits = (raw) => {
  const byId = new Map();
  for (const circuit of list(raw).map(cleanCircuit).filter(Boolean)) {
    if ((byId.get(circuit.id)?.heats.length ?? 0) < circuit.heats.length) byId.set(circuit.id, circuit);
  }
  return [...byId.values()].sort((a, b) => (a.id < b.id ? 1 : -1));
};

/* ── ONE SAVE ────────────────────────────────────────────────────── */

/** Keeps only what this version of the game understands. Saves come from storage and the network, so trust nothing. */
export const cleanShared = (raw) => {
  const { mounts, tally, recent, cleared } = object(raw);
  const since = whole(cleared, 0, Number.MAX_SAFE_INTEGER, 0);
  return {
    mounts: Object.fromEntries(OWN_IDS.map((id) => [id, cleanMount(object(mounts)[id], id)])),
    tally: Object.fromEntries(OWN_IDS.map((id) => [id, cleanTally(object(tally)[id])])),
    recent: cleanCircuits(list(recent).map(unpacked)).filter((c) => timeOf(c.id) > since).slice(0, SHARED_RACES),
    cleared: since,
  };
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const sameShared = (a, b) => same(cleanShared(a), cleanShared(b));

/** A circuit as short lists, for the database. Both ways round are fine to read. */
const packed = ({ id, heats }) => [id, ...heats.map((h) => [h.mount, h.level, h.foe.species, h.foe.skin, h.foe.level, h.won ? 1 : 0, ...h.ends, h.wager, h.profit])];
const unpacked = (raw) => {
  if (!Array.isArray(raw)) return raw;
  const [id, ...heats] = raw;
  return { id, heats: heats.map((heat) => { const [mount, level, species, skin, foeLevel, won, own, foe, wager, profit] = list(heat); return { mount, level, foe: { species, skin, level: foeLevel }, won: won === 1, ends: [own, foe], wager, profit }; }) };
};
export const forDatabase = (save) => ({ ...save, recent: save.recent.map(packed) });

/** Something set by hand: this device's if it changed it, and otherwise the other's. */
const chosen = (base, local, remote) => (same(local, base) ? remote : local);

/**
 * Two devices changed the same save. `base` is the last copy they agreed on. Races from both
 * count. What you set by hand is this device's where it changed it, one number at a time.
 */
export const mergeShared = (base, local, remote) => {
  const [b, l, r] = [base, local, remote].map(cleanShared);
  const ids = (save) => new Set(save.recent.map((c) => c.id));
  const [inBase, inLocal, inRemote] = [b, l, r].map(ids);
  // A circuit both knew is gone when either has let go of it.
  const recent = [...l.recent, ...r.recent].filter(({ id }) => !inBase.has(id) || (inLocal.has(id) && inRemote.has(id)));
  return cleanShared({
    mounts: Object.fromEntries(OWN_IDS.map((id) => [id, Object.fromEntries(Object.keys(l.mounts[id]).map((key) => [key, chosen(b.mounts[id][key], l.mounts[id][key], r.mounts[id][key])]))])),
    tally: Object.fromEntries(OWN_IDS.map((id) => [id, Object.fromEntries(['won', 'lost', 'earned'].map((key) => [key, l.tally[id][key] + r.tally[id][key] - b.tally[id][key]]))])),
    recent,
    cleared: Math.max(l.cleared, r.cleared),
  });
};

/**
 * The first time a device meets the shared save, both began from the mounts as the game ships
 * them. What the shared save has changed counts there, and what only this device has changed is
 * kept. All races from both are added up.
 */
export const firstBase = (remote, local) => {
  const [start, l, r] = [cleanShared(null), cleanShared(local), cleanShared(remote)];
  return {
    ...start,
    mounts: Object.fromEntries(OWN_IDS.map((id) => [id, Object.fromEntries(Object.entries(start.mounts[id]).map(([key, value]) => [key, same(r.mounts[id][key], value) ? value : l.mounts[id][key]]))])),
  };
};

/* ── WHAT THE PAGES READ ─────────────────────────────────────────── */

export const recordOf = ({ mounts, tally }, id) => ({ won: Math.max(0, mounts[id].before.won + tally[id].won), lost: Math.max(0, mounts[id].before.lost + tally[id].lost) });

/** One of your mounts as it is now, ready to race. */
export const ownMount = (save, id) => {
  const { speed, jump, turning, level, passives } = save.mounts[id];
  return { ...OWN[id], level, stats: { speed, jump, turning }, passives, record: recordOf(save, id), earned: save.tally[id].earned };
};

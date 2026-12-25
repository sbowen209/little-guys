/**
 * @file save/deviceSave.js
 * @description What this device keeps: the shared save, a longer list of circuits with what it
 * takes to watch them again, and everything carried over from the first version of racing.
 *
 *   device = { mounts, tally, cleared, races: [circuit], oldSeen }
 *
 * A heat on the device may carry `replay`: { seed, racers: [{ stats, passives }] }.
 *
 * The first version kept `playerProfiles` and `raceHistory`. They are read and never written, so
 * they are still there, and circuits it runs later on the same device are picked up too.
 */

import { AVAILABLE_PASSIVES, MOUNTS } from '../../data/mounts.js';
import { OWN, OWN_IDS } from '../rules/circuit.js';
import { SHARED_RACES, cleanCircuits, cleanMount, cleanShared, raceId, recordOf, timeOf } from './saveData.js';

export const DEVICE_RACES = 60;
const DAY = 86_400_000;

const object = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {});
const list = (value) => (Array.isArray(value) ? value : []);

/* ── ON THE DEVICE ───────────────────────────────────────────────── */

const PASSIVE_IDS = AVAILABLE_PASSIVES.map((p) => p.id);
const cleanReplay = (raw) => {
  const { seed, racers } = object(raw);
  if (!Number.isInteger(seed) || list(racers).length !== 2) return null;
  const clean = racers.map((r) => ({ stats: Object.fromEntries(['speed', 'jump', 'turning'].map((key) => [key, object(object(r).stats)[key]])), passives: list(object(r).passives).filter((id) => PASSIVE_IDS.includes(id)) }));
  return clean.every(({ stats }) => Object.values(stats).every((n) => Number.isInteger(n) && n > 0 && n <= 99)) ? { seed, racers: clean } : null;
};
/** The same circuits, with their replays where they are sound. */
const withReplays = (raw) => {
  const given = new Map(list(raw).map((c) => [object(c).id, object(c)]));
  return cleanCircuits(raw).map((circuit) => {
    const heats = list(given.get(circuit.id).heats);
    return { ...circuit, heats: circuit.heats.map((heat, i) => { const replay = heats.length === circuit.heats.length ? cleanReplay(object(heats[i]).replay) : null; return replay ? { ...heat, replay } : heat; }) };
  });
};

export const cleanDevice = (raw) => {
  const { races, oldSeen } = object(raw);
  const { mounts, tally, cleared } = cleanShared(raw);
  return { mounts, tally, cleared, races: withReplays(races).filter((c) => timeOf(c.id) > cleared).slice(0, DEVICE_RACES), oldSeen: Number.isFinite(oldSeen) && oldSeen > 0 ? oldSeen : 0 };
};

/** The part of it that everyone shares. */
export const sharedOf = ({ mounts, tally, cleared, races }) => cleanShared({ mounts, tally, cleared, recent: races });

/** Takes in what came from the cloud. A circuit that left the shared list was removed, unless it only made way for newer ones. */
export const adoptShared = (device, next) => {
  const known = new Set(next.recent.map((c) => c.id));
  const oldest = next.recent.at(-1)?.id;
  const full = next.recent.length === SHARED_RACES;
  const removed = new Set(sharedOf(device).recent.map((c) => c.id).filter((id) => !known.has(id) && !(full && id < oldest)));
  const own = new Map(device.races.map((c) => [c.id, c]));
  const races = [
    ...device.races.filter((c) => !removed.has(c.id) && !known.has(c.id)),
    // This device's copy may have the replay.
    ...next.recent.map((c) => (own.get(c.id)?.heats.length >= c.heats.length ? own.get(c.id) : c)),
  ];
  return cleanDevice({ ...device, mounts: next.mounts, tally: next.tally, cleared: next.cleared, races });
};

/* ── WHAT HAPPENS TO IT ──────────────────────────────────────────── */

/** One more heat, saved as soon as it is run. The circuit it belongs to is begun with its first. */
export const addHeat = (device, id, heat) => {
  const { mount, won, profit } = heat;
  const old = device.tally[mount];
  const circuit = device.races.find((c) => c.id === id) ?? { id, heats: [] };
  return cleanDevice({
    ...device,
    tally: { ...device.tally, [mount]: { won: old.won + (won ? 1 : 0), lost: old.lost + (won ? 0 : 1), earned: old.earned + profit } },
    races: [{ ...circuit, heats: [...circuit.heats, heat] }, ...device.races.filter((c) => c.id !== id)],
  });
};

export const removeCircuit = (device, id) => cleanDevice({ ...device, races: device.races.filter((c) => c.id !== id) });
export const clearCircuits = (device, now = Date.now()) => cleanDevice({ ...device, races: [], cleared: now });

/** `change` may hold stats, a level, passives, and a record as it should read. */
export const editMount = (device, id, { record, ...change }) => {
  const tally = device.tally[id];
  const before = record && { won: record.won - tally.won, lost: record.lost - tally.lost };
  return cleanDevice({ ...device, mounts: { ...device.mounts, [id]: { ...device.mounts[id], ...change, ...(before && { before }) } } });
};

/* ── FROM THE FIRST VERSION ──────────────────────────────────────── */

const BY_ART = Object.fromEntries(Object.values(MOUNTS).flatMap((m) => m.skins.map((s) => [s.imagePath, { species: m.id, skin: s.id }])));
const OWN_BY_NAME = Object.fromEntries(OWN_IDS.map((id) => [OWN[id].name, id]));

/** That version showed five invented circuits until you had run your own. They never happened, so they are not results. */
const invented = ({ id }) => String(id).startsWith('dummy-circuit-');

/** Its ids began with the time in milliseconds. */
const oldTime = ({ id, date }) => {
  const time = Number(String(id).slice(0, 13));
  if (Number.isFinite(time) && time > 1e12) return time;
  const written = Date.parse(date);
  return Number.isFinite(written) ? written : null;
};

const oldCircuit = (entry) => {
  const time = oldTime(entry);
  if (time === null) return null;
  const heats = list(entry.heats).map((raw) => {
    const { player, opp, winnerId, profit } = object(raw);
    const [own, foe] = [object(player), object(opp)];
    const look = BY_ART[foe.imagePath];
    const mount = OWN_BY_NAME[own.name];
    if (!mount || !look) return null;
    const won = winnerId === own.id;
    // It did not write down the wager. A lost one is what it cost.
    return { mount, level: own.level, foe: { ...look, level: foe.level }, won, ends: [own.position, foe.position], wager: won ? 0 : Math.max(0, -profit), profit };
  });
  return heats.length && heats.every(Boolean) ? { id: raceId(time, String(entry.id).slice(13)), heats } : null;
};

const addUp = (circuits) => {
  const tally = Object.fromEntries(OWN_IDS.map((id) => [id, { won: 0, lost: 0, earned: 0 }]));
  for (const { heats } of circuits) {
    for (const { mount, won, profit } of heats) {
      tally[mount][won ? 'won' : 'lost'] += 1;
      tally[mount].earned += profit;
    }
  }
  return tally;
};

/**
 * Everything the first version kept, in the new shape. The first time on a device that is its
 * mounts, records and circuits. After that, only circuits it has run since.
 */
export const carryOver = (saved, oldProfiles, oldHistory, now = Date.now()) => {
  const device = cleanDevice(saved);
  const entries = list(oldHistory).filter((e) => e && typeof e === 'object' && !invented(e));
  const circuits = cleanCircuits(entries.map(oldCircuit)).filter((c) => timeOf(c.id) > device.oldSeen && timeOf(c.id) < now + DAY);
  const oldSeen = Math.max(device.oldSeen, ...circuits.map((c) => timeOf(c.id)));
  const ran = addUp(circuits);
  const tally = Object.fromEntries(OWN_IDS.map((id) => [id, Object.fromEntries(Object.entries(ran[id]).map(([key, n]) => [key, device.tally[id][key] + n]))]));
  const next = { ...device, tally, oldSeen, races: [...device.races, ...circuits] };
  if (saved) return cleanDevice(next);

  // A record there was one number: what was typed in and what was raced since. The races are in the tally now.
  const mounts = Object.fromEntries(OWN_IDS.map((id) => {
    const old = list(oldProfiles).find((p) => object(p).id === id);
    if (!old) return [id, device.mounts[id]];
    const passives = Array.isArray(old.passives) ? old.passives : old.passive && old.passive !== 'none' ? [old.passive] : [];
    const count = (n, start) => (Number.isFinite(n) ? n : start);
    const start = recordOf(device, id);
    return [id, cleanMount({ ...old, passives, before: { won: count(old.wins, start.won) - ran[id].won, lost: count(old.losses, start.lost) - ran[id].lost } }, id)];
  }));
  return cleanDevice({ ...next, mounts });
};

/**
 * @file save/shared.js
 * @description What goes into the shared save in the cloud, and how two copies of it become one.
 * No React, no network. src/cloud/sync.js does the talking and calls the rules at the end.
 *
 *   shared = {
 *     mounts: { id: { look, name, level, speed, jump, turning, passives, before, raced } },
 *     races: [{ id, heats: [[look, level, space, rival's look, level, space, profit, umbra?]] }],   newest first
 *                                 umbra: in how many of 100 Umbra timelines this heat is won. Older heats have none
 *     gone: [id], cleared: ms     races taken out of the history, one by one or all before a moment
 *   }
 *   before = { won, lost }          the part of a record no circuit here made: what it began with, or what you typed in
 *   raced = { won, lost, earned }   from circuits
 *
 * The record on a page is both together (withRecord). Two devices only ever add up `raced`, so the
 * same record typed in on a laptop and on a phone stays one record.
 *
 * The database refuses a save over 4096 bytes. Mounts always fit; races do as far as there is
 * room, about a dozen circuits. Each device keeps all of its own (device.js). Circuits from August 2026
 * and earlier are archived: they come with the game (data/archive.js) and take no room here.
 */

import { TRACK } from '../rules/track.js';
import { LONGEST } from '../rules/circuit.js';
import { PLAYER_PRESETS, lookId, lookOf } from '../data/mounts.js';
import { PASSIVES } from '../data/passives.js';
import { ARCHIVED_UNTIL } from '../data/archive.js';

/** A little under what the database takes. */
export const ROOM = 3900;
const MOST_MOUNTS = 8;
const MOST_GONE = 12;
/** A circuit's id starts with the moment it began, in milliseconds. */
const CIRCUIT_ID = /^\d{13}[0-9a-z]{0,8}$/;
export const startedAt = (id) => Number(id.slice(0, 13));
export const isArchived = (id) => startedAt(id) < ARCHIVED_UNTIL;

const object = (value) => (value && typeof value === 'object' ? value : {});
const list = (value) => (Array.isArray(value) ? value : []);
const whole = (value, low, high, otherwise) => (Number.isFinite(value) ? Math.min(high, Math.max(low, Math.round(value))) : otherwise);
const MOST = 999_999;
const count = (value, otherwise) => whole(value, -MOST, MOST, otherwise);
const byId = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const newestFirst = (a, b) => byId(b, a);

/* ── MOUNTS ──────────────────────────────────────────────────────── */

const MOUNT_ID = /^[a-z0-9_-]{1,24}$/i;
const CARD = ['look', 'name', 'level', 'speed', 'jump', 'turning', 'passives'];

const sum = (a, b) => Object.fromEntries(Object.keys(a).map((key) => [key, a[key] + b[key]]));
const NONE = { won: 0, lost: 0, earned: 0 };

/** `otherwise` fills in what is missing. Null when there is nothing to draw. */
export const cleanMount = (raw, otherwise = { before: NONE }) => {
  const given = object(raw);
  const from = { ...otherwise, ...given };
  if (!lookOf(from.look)) return null;
  const stat = (key) => whole(from[key], 1, 60, 15);
  // The first days of the new racing kept one number for a record. What is over its start was raced.
  const single = !given.raced && 'won' in given;
  const start = otherwise.before;
  const before = single ? start : object(from.before);
  const raced = single ? { won: count(given.won, start.won) - start.won, lost: count(given.lost, start.lost) - start.lost, earned: given.earned } : object(from.raced);
  return {
    look: from.look,
    name: (typeof from.name === 'string' && from.name.trim().slice(0, 20)) || lookOf(from.look).name,
    level: whole(from.level, 1, 20, 1),
    speed: stat('speed'), jump: stat('jump'), turning: stat('turning'),
    passives: Object.keys(PASSIVES).filter((id) => list(from.passives).includes(id)),
    before: { won: count(before.won, start.won), lost: count(before.lost, start.lost) },
    raced: { won: count(raced.won, 0), lost: count(raced.lost, 0), earned: whole(raced.earned, -9_999_999, 9_999_999, 0) },
  };
};

/** The three mounts everyone starts with, in the order they are shown. */
export const STARTERS = Object.fromEntries(PLAYER_PRESETS.map((p) => [p.id, cleanMount({
  ...p, look: lookId(p.mountId, p.skinId), name: p.label.split(' (')[0], before: { won: p.wins, lost: p.losses }, raced: NONE,
})]));

/** A mount with its whole record on it, the way the pages and the bookmaker see it: { ..., won, lost, earned }. */
export const withRecord = (mount) => {
  const { won, lost } = sum(mount.before, mount.raced);
  return { ...mount, won: Math.max(0, won), lost: Math.max(0, lost), earned: mount.raced.earned };
};
/** The other way round, after it was edited: a record you type in is not one you raced. */
export const fromRecord = ({ won, lost, earned, ...mount }) => ({
  ...mount, before: { won: won - mount.raced.won, lost: lost - mount.raced.lost }, raced: { ...mount.raced, earned },
});

const cleanMounts = (raw) => {
  const ids = [...new Set([...Object.keys(STARTERS), ...Object.keys(object(raw)).sort()])].filter((id) => MOUNT_ID.test(id));
  return Object.fromEntries(ids.map((id) => [id, cleanMount(object(raw)[id], STARTERS[id])]).filter(([, mount]) => mount).slice(0, MOST_MOUNTS));
};

/* ── RACES ───────────────────────────────────────────────────────── */

const cleanHeat = (raw) => {
  const [look, level, at, rival, rivalLevel, rivalAt, profit, umbra] = list(raw);
  const space = (value) => whole(value, 0, TRACK.length, 0);
  // Exactly one of them reached the finish.
  if (!lookOf(look) || !lookOf(rival) || (space(at) === TRACK.length) === (space(rivalAt) === TRACK.length)) return null;
  return [look, whole(level, 1, 20, 1), space(at), rival, whole(rivalLevel, 1, 20, 1), space(rivalAt), whole(profit, -9_999_999, 9_999_999, 0), ...(Number.isFinite(umbra) ? [whole(umbra, 0, 100)] : [])];
};
export const cleanRace = (raw) => {
  const { id, heats } = object(raw);
  if (typeof id !== 'string' || !CIRCUIT_ID.test(id)) return null;
  const run = list(heats).slice(0, LONGEST).map(cleanHeat);
  return run.length && run.every(Boolean) ? { id, heats: run } : null;
};

/** How much a copy of a circuit knows: its heats, and then their Umbra chances. */
const knows = ({ heats }) => heats.length * 10 + heats.filter((heat) => heat.length > 7).length;
/** The same circuit twice is one circuit: the copy that knows more is the later one. */
export const joinRaces = (...lists) => {
  const found = new Map();
  for (const race of lists.flat()) if (!found.has(race.id) || knows(found.get(race.id)) < knows(race)) found.set(race.id, race);
  return [...found.values()].sort((a, b) => newestFirst(a.id, b.id));
};
export const isRemoved = ({ gone, cleared }, id) => gone.includes(id) || startedAt(id) <= cleared;

/** How long the database finds this. It writes a space after every comma and colon. */
export const sizeOf = (save) => {
  const text = JSON.stringify(save);
  return new TextEncoder().encode(text).length + (text.replace(/"(?:[^"\\]|\\.)*"/g, '').match(/[,:]/g)?.length ?? 0);
};

/* ── THE WHOLE SAVE ──────────────────────────────────────────────── */

/** Keeps only what this version of the game understands, in one fixed order. Saves come from storage and the network, so trust nothing. */
export const cleanShared = (raw) => {
  const from = object(raw);
  const save = {
    mounts: cleanMounts(from.mounts),
    races: [],
    gone: [...new Set(list(from.gone).filter((id) => typeof id === 'string' && CIRCUIT_ID.test(id)))].sort(newestFirst).slice(0, MOST_GONE),
    cleared: whole(from.cleared, 0, 9_999_999_999_999, 0),
  };
  const races = joinRaces(list(from.races).map(cleanRace).filter((race) => race && !isArchived(race.id) && !isRemoved(save, race.id)));
  let left = ROOM - sizeOf(save);
  for (const race of races) {
    left -= sizeOf(race) + 2;
    if (left < 0) break;
    save.races.push(race);
  }
  return save;
};

const alike = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const sameShared = (a, b) => alike(cleanShared(a), cleanShared(b));

/**
 * Two devices changed the same save. `base` is the last copy they agreed on. What was raced on both is
 * added up. A mount's level, numbers, abilities and typed in record are this device's where it changed
 * them. Races from both are kept, less the ones either has removed.
 */
export const mergeShared = (base, local, remote) => {
  const [b, l, r] = [base, local, remote].map(cleanShared);
  const mountOf = (id) => {
    const [was, mine, theirs] = [b, l, r].map((save) => save.mounts[id]);
    if (!mine || !theirs) return mine ?? theirs;
    const card = Object.fromEntries([...CARD, 'before'].map((key) => [key, was && alike(mine[key], was[key]) ? theirs[key] : mine[key]]));
    const once = was?.raced ?? NONE;
    return { ...card, raced: { won: theirs.raced.won + mine.raced.won - once.won, lost: theirs.raced.lost + mine.raced.lost - once.lost, earned: theirs.raced.earned + mine.raced.earned - once.earned } };
  };
  const ids = [...new Set([...Object.keys(l.mounts), ...Object.keys(r.mounts)])];
  return cleanShared({
    mounts: Object.fromEntries(ids.map((id) => [id, mountOf(id)])),
    races: joinRaces(r.races, l.races),
    gone: [...l.gone, ...r.gone],
    cleared: Math.max(l.cleared, r.cleared),
  });
};

const cardOf = (mount) => mount && Object.fromEntries(CARD.map((key) => [key, mount[key]]));

/**
 * What to compare with the first time on this device: everything raced here counts. Where a mount was
 * changed both here and in the cloud, the higher level is the later one, and so is the longer record.
 */
export const firstShared = (remote, local) => {
  const [l, r] = [local, remote].map(cleanShared);
  const shared = Object.keys(l.mounts).filter((id) => r.mounts[id]);
  const races = ({ won, lost }) => won + lost;
  return { mounts: Object.fromEntries(shared.map((id) => {
    const [mine, theirs, start] = [l.mounts[id], r.mounts[id], STARTERS[id]];
    const untouched = (mount) => alike(cardOf(mount), cardOf(start));
    const keepMine = untouched(theirs) || (!untouched(mine) && mine.level > theirs.level);
    const typedHere = !alike(mine.before, start?.before) && (alike(theirs.before, start?.before) || races(mine.before) > races(theirs.before));
    // Whatever differs from this counts as changed here.
    return [id, { ...cardOf(keepMine ? theirs : mine), before: (typedHere ? theirs : mine).before, raced: NONE }];
  })) };
};

/** What src/cloud/sync.js needs to know about this save. A race runs on a copy of its mounts, so news from another device can come in at any time. */
export const RULES = { clean: cleanShared, same: sameShared, merge: mergeShared, firstBase: firstShared };

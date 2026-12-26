/**
 * @file save/device.js
 * @description What this device keeps, which is everything. It stays under the names and in the form
 * the first version of the game used, so an old copy of the game can still read it, and what it has
 * raced since is picked up.
 *
 *   saved = {
 *     mounts: { id: mount }                 as in shared.js
 *     races: [{ id, heats, when? }]         newest first, as in shared.js, without a limit
 *     archived: [{ id, heats, when? }]      those from August 2026 and earlier: what the game brings, and what this device had
 *     examples: [{ id, heats, when }]       the invented circuits the first version filled an empty history with
 *     gone, cleared                         as in shared.js
 *   }
 */

import { TRACK } from '../rules/track.js';
import { LONGEST } from '../rules/circuit.js';
import { lookByArt, lookId, lookOf } from '../data/mounts.js';
import { ARCHIVE } from '../data/archive.js';
import { STARTERS, cleanMount, cleanRace, cleanShared, isArchived, isRemoved, joinRaces, startedAt, withRecord } from './shared.js';

const MOUNTS_KEY = 'playerProfiles';
const RACES_KEY = 'raceHistory';
const REMOVED_KEY = 'racing_removed_v1';
const OPEN_KEY = 'racing_open_v1';
const COPY_KEY = 'racing_before_sharing_v1';
const isExample = (id) => String(id).startsWith('dummy-');

/* ── THE OLD FORM ────────────────────────────────────────────────── */

const readMount = (p) => cleanMount({
  ...p,
  look: lookId(p.mountId, p.skinId),
  name: typeof p.label === 'string' ? p.label.replace(/ \(Lvl.*$/, '') : undefined,
  passives: p.passives ?? (p.passive ? [p.passive] : []),
  // Without these two, the whole record is one number (cleanMount).
  ...(p.raced ? {} : { won: p.wins, lost: p.losses }),
}, STARTERS[p.id]);
const writeMount = ([id, mount]) => {
  const { look, name, level, speed, jump, turning, passives, before, raced } = mount;
  const { won, lost } = withRecord(mount);
  const { mountId, skinId } = lookOf(look);
  return { id, mountId, skinId, label: `${name} (Lvl ${level})`, speed, jump, turning, level, wins: won, losses: lost, passives, before, raced };
};

const readHeat = ({ player, opp, profit, umbra }) => [lookByArt(player.imagePath), player.level, Math.min(player.position, TRACK.length), lookByArt(opp.imagePath), opp.level, Math.min(opp.position, TRACK.length), profit, umbra];
const writeRace = ({ id, heats, when }) => {
  const side = (heat, look, level, position, isPlayer) => ({ id: `${isPlayer ? 'player' : 'opp'}_heat_${heat}`, name: `${lookOf(look).name}${isPlayer ? '' : ' (AI)'}`, imagePath: lookOf(look).art, level, position, isPlayer });
  return {
    id, date: when ?? new Date(startedAt(id)).toLocaleString(), counted: true,
    totalProfit: heats.reduce((n, heat) => n + heat[6], 0),
    heats: heats.map(([look, level, at, rival, rivalLevel, rivalAt, profit, umbra], i) => ({
      heatIndex: i + 1, profit, umbra, maxPos: TRACK.length, winnerId: `${at === TRACK.length ? 'player' : 'opp'}_heat_${i}`,
      player: side(i, look, level, at, true), opp: side(i, rival, rivalLevel, rivalAt, false),
    })),
  };
};

const parse = (text) => { try { return JSON.parse(text); } catch { return null; } };
const each = (value, read) => (Array.isArray(value) ? value : []).map((item) => { try { return read(item); } catch { return null; } }).filter(Boolean);

/** `get(key)` returns what is stored under it, as text. */
export const readSaved = (get) => {
  const { gone, cleared } = cleanShared(parse(get(REMOVED_KEY)));
  const mounts = Object.fromEntries(each(parse(get(MOUNTS_KEY)), (p) => { const mount = readMount(p); return mount && [p.id, mount]; }));
  const saved = { ...cleanShared({ mounts, gone, cleared }), races: [], archived: [], examples: [] };

  const stored = each(parse(get(RACES_KEY)), (r) => ({ id: String(r.id), when: r.date, counted: r.counted === true, heats: r.heats.map(readHeat) }));
  // Checked one by one, so none is lost for want of room.
  const checked = stored.map(({ id, when, counted, heats }) => {
    const example = isExample(id);
    const race = cleanRace({ id: example ? '1000000000000' : id, heats });
    return race && { id, heats: race.heats, when, counted: counted || example, example };
  }).filter(Boolean);
  saved.examples = checked.filter((r) => r.example).map(({ id, heats, when }) => ({ id, heats, when }));
  // Clearing the history leaves the archive alone.
  const real = checked.filter((r) => !r.example && !(isArchived(r.id) ? gone.includes(r.id) : isRemoved(saved, r.id)));
  const plain = (list) => list.map(({ id, heats, when }) => ({ id, heats, when }));
  saved.races = joinRaces(plain(real.filter((r) => !isArchived(r.id))));
  saved.archived = joinRaces(plain(real.filter((r) => isArchived(r.id))), ARCHIVE);

  // Circuits run in the first version that nobody has added up yet. Its record of a mount was one
  // number, which they are already in, so what they won is taken out of the rest.
  const profiles = new Map(each(parse(get(MOUNTS_KEY)), (p) => [p.id, p]));
  for (const [id, mount] of Object.entries(saved.mounts)) {
    const ran = { won: 0, lost: 0, earned: 0 };
    for (const [look, , at, , , rivalAt, profit] of real.filter((r) => !r.counted).flatMap((r) => r.heats)) {
      if (look !== mount.look) continue;
      ran[at > rivalAt ? 'won' : 'lost'] += 1;
      ran.earned += profit;
    }
    const p = profiles.get(id);
    // Kept by the first version until now: { wins, losses } and nothing more.
    if (p && !p.raced && p.earned === undefined) {
      mount.before = { won: mount.before.won + mount.raced.won - ran.won, lost: mount.before.lost + mount.raced.lost - ran.lost };
      mount.raced = ran;
      continue;
    }
    // Kept by this one, and the first version has raced it since.
    const shown = withRecord(mount);
    if (p?.raced) mount.raced = { won: mount.raced.won + (p.wins > shown.won ? p.wins - shown.won : 0), lost: mount.raced.lost + (p.losses > shown.lost ? p.losses - shown.lost : 0), earned: mount.raced.earned };
    mount.raced.earned += ran.earned;
  }
  return saved;
};

/** Everything to store, as { key: text }. Archived circuits that only the game brought are not stored again. */
export const writeSaved = ({ mounts, races, archived = [], examples, gone, cleared }) => ({
  [MOUNTS_KEY]: JSON.stringify(Object.entries(mounts).map(writeMount)),
  [RACES_KEY]: JSON.stringify([...races, ...archived.filter((race) => !ARCHIVE.includes(race)), ...examples].map(writeRace)),
  [REMOVED_KEY]: JSON.stringify({ gone, cleared }),
});

/* ── TO AND FROM THE CLOUD ───────────────────────────────────────── */

export const toShared = ({ mounts, races, gone, cleared }) => cleanShared({ mounts, races, gone, cleared });

/** Takes in what came from the cloud. Older races that did not fit there stay here. */
export const takeIn = (saved, { mounts, races, gone, cleared }) => ({
  ...saved, mounts, gone, cleared,
  races: joinRaces(saved.races, races).filter((race) => !isRemoved({ gone, cleared }, race.id)),
});

/* ── THIS BROWSER ────────────────────────────────────────────────── */

const get = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const set = (key, text) => { try { localStorage.setItem(key, text); } catch { /* Storage can be off; the game still works. */ } };

export const loadSaved = () => readSaved(get);
export const storeSaved = (saved) => Object.entries(writeSaved(saved)).forEach(([key, text]) => set(key, text));

/** Before the cloud changes anything here for the first time: a copy of what there was, which nothing reads or removes. */
export const keepCopy = () => { if (!get(COPY_KEY)) set(COPY_KEY, JSON.stringify({ [MOUNTS_KEY]: get(MOUNTS_KEY), [RACES_KEY]: get(RACES_KEY) })); };

/** The speed races were last watched at, for the next one. */
const SPEED_KEY = 'racing_speed_v1';
export const loadSpeed = (speeds) => { const speed = Number(get(SPEED_KEY)); return speeds.includes(speed) ? speed : speeds[0]; };
export const storeSpeed = (speed) => set(SPEED_KEY, String(speed));

/** One side of a race, checked. Its abilities stay in the order they were in. */
function readRacer({ look, name, level, racingStats: { speed, jump, turning }, passives }) {
  const mount = cleanMount({ look, name, level, speed, jump, turning, passives });
  return { look: mount.look, name: mount.name, level: mount.level, racingStats: { speed: mount.speed, jump: mount.jump, turning: mount.turning }, passives: passives.filter((id) => mount.passives.includes(id)) };
}

/* ── WATCHING AGAIN ──────────────────────────────────────────────── */

/** So many circuits can be watched again. */
const REPLAYS = 40;
const REPLAYS_KEY = 'racing_replays_v1';

/** What each circuit's heats need to be raced again, exactly: { id: [{ seed, pair: [racer, racer] }] }. Only on this device. */
export const readReplays = (raw) => {
  const from = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return Object.fromEntries(Object.entries(from).sort(([a], [b]) => (a < b ? 1 : -1)).slice(0, REPLAYS).map(([id, heats]) => {
    const kept = each(heats, ({ seed, pair }) => Number.isInteger(seed) && pair.length === 2 && { seed, pair: pair.map(readRacer) });
    return [id, kept.length === heats?.length ? kept : []];
  }).filter(([, heats]) => heats.length));
};
export const loadReplays = () => readReplays(parse(get(REPLAYS_KEY)));
export const storeReplays = (replays) => set(REPLAYS_KEY, JSON.stringify(replays));

/* ── WHAT YOU ARE PLANNING ───────────────────────────────────────── */

/**
 * The circuit you are choosing mounts and bets for, so it is the same after a refresh. It is not shared.
 *   { practice, count, drawn: [rival], picks: [{ mount, stake }] }   drawn and picks are always for the longest circuit
 */
const PLAN_KEY = 'racing_plan_v1';
export const MOST_BET = 100_000;
const readRival = ({ id, look, name, level, speed, jump, turning, passives, won, lost, isAce }) => {
  const racer = readRacer({ look, name, level, racingStats: { speed, jump, turning }, passives });
  if (![won, lost].every((n) => Number.isInteger(n) && n >= 0)) throw new Error('record');
  return { look: racer.look, id: String(id), name: racer.name, level: racer.level, ...racer.racingStats, won, lost, passives: racer.passives, isAce: isAce === true };
};
/** Null unless every part still fits this version of the game. */
export const readPlan = (raw) => {
  try {
    const { practice, count, picks } = raw;
    const drawn = raw.drawn.map(readRival);
    const kept = picks.map(({ mount, stake }) => ({ mount: String(mount), stake: Math.min(MOST_BET, Math.max(0, Math.round(stake))) }));
    if (!Number.isInteger(count) || count < 1 || count > LONGEST || drawn.length !== LONGEST || kept.length !== LONGEST) return null;
    if (drawn.filter((rival) => rival.isAce).length !== 1 || !kept.every(({ stake }) => Number.isFinite(stake))) return null;
    return { practice: practice === true, count, drawn, picks: kept };
  } catch {
    return null;
  }
};
export const loadPlan = () => readPlan(parse(get(PLAN_KEY)));
export const storePlan = (plan) => set(PLAN_KEY, JSON.stringify(plan));

/** The circuit you are in the middle of. It is not shared. */
export const loadOpen = () => readOpen(parse(get(OPEN_KEY)));
export const storeOpen = (circuit) => { if (circuit) set(OPEN_KEY, JSON.stringify(circuit)); else try { localStorage.removeItem(OPEN_KEY); } catch { /* As above. */ } };

/** Null unless every part still fits this version of the game. */
export const readOpen = (raw) => {
  try {
    const { id, practice, heats, results } = raw;
    if (!/^\d{13}/.test(id) || !heats.length || results.length > heats.length) return null;
    return {
      id: String(id), practice: practice === true,
      heats: heats.map((h) => ({ seed: Number(h.seed) >>> 0, stake: Math.round(h.stake), returns: Math.round(h.returns), mount: String(h.mount), player: readRacer(h.player), rival: readRacer(h.rival) })),
      results: results.map((r) => ({ won: r.won === true, profit: Math.round(r.profit), at: [Number(r.at[0]), Number(r.at[1])] })),
    };
  } catch {
    return null;
  }
};

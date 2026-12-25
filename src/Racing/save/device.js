/**
 * @file save/device.js
 * @description What this device keeps, which is everything. It stays under the names and in the form
 * the first version of the game used, because that version is still on the site at another address
 * and reads the same storage: both see the same mounts and races.
 *
 *   saved = {
 *     mounts: { id: mount }                 as in shared.js
 *     races: [{ id, heats, when? }]         newest first, as in shared.js, without a limit
 *     examples: [{ id, heats, when }]       the invented circuits the first version filled an empty history with
 *     gone, cleared                         as in shared.js
 *   }
 */

import { TRACK } from '../rules/track.js';
import { lookByArt, lookId, lookOf } from '../data/mounts.js';
import { cleanMount, cleanShared, isRemoved, joinRaces, startedAt } from './shared.js';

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
  won: p.wins, lost: p.losses,
});
const writeMount = ([id, m]) => ({
  id, mountId: lookOf(m.look).mountId, skinId: lookOf(m.look).skinId, label: `${m.name} (Lvl ${m.level})`,
  speed: m.speed, jump: m.jump, turning: m.turning, level: m.level, wins: m.won, losses: m.lost, passives: m.passives, earned: m.earned,
});

const readHeat = ({ player, opp, profit }) => [lookByArt(player.imagePath), player.level, Math.min(player.position, TRACK.length), lookByArt(opp.imagePath), opp.level, Math.min(opp.position, TRACK.length), profit];
const writeRace = ({ id, heats, when }) => {
  const side = (heat, look, level, position, isPlayer) => ({ id: `${isPlayer ? 'player' : 'opp'}_heat_${heat}`, name: `${lookOf(look).name}${isPlayer ? '' : ' (AI)'}`, imagePath: lookOf(look).art, level, position, isPlayer });
  return {
    id, date: when ?? new Date(startedAt(id)).toLocaleString(), counted: true,
    totalProfit: heats.reduce((n, heat) => n + heat[6], 0),
    heats: heats.map(([look, level, at, rival, rivalLevel, rivalAt, profit], i) => ({
      heatIndex: i + 1, profit, maxPos: TRACK.length, winnerId: `${at === TRACK.length ? 'player' : 'opp'}_heat_${i}`,
      player: side(i, look, level, at, true), opp: side(i, rival, rivalLevel, rivalAt, false),
    })),
  };
};

const parse = (text) => { try { return JSON.parse(text); } catch { return null; } };
const each = (value, read) => (Array.isArray(value) ? value : []).map((item) => { try { return read(item); } catch { return null; } }).filter(Boolean);

/** \`get(key)\` returns what is stored under it, as text. */
export const readSaved = (get) => {
  const { gone, cleared } = cleanShared(parse(get(REMOVED_KEY)));
  const mounts = Object.fromEntries(each(parse(get(MOUNTS_KEY)), (p) => { const mount = readMount(p); return mount && [p.id, mount]; }));
  const saved = { ...cleanShared({ mounts, gone, cleared }), races: [], examples: [] };

  const stored = each(parse(get(RACES_KEY)), (r) => ({ id: String(r.id), when: r.date, counted: r.counted === true, heats: r.heats.map(readHeat) }));
  // Checked one by one, so none is lost for want of room.
  const checked = stored.map(({ id, when, counted, heats }) => {
    const example = isExample(id);
    const [race] = cleanShared({ races: [{ id: example ? '1000000000000' : id, heats }] }).races;
    return race && { id, heats: race.heats, when, counted: counted || example, example };
  }).filter(Boolean);
  saved.examples = checked.filter((r) => r.example).map(({ id, heats, when }) => ({ id, heats, when }));
  const real = checked.filter((r) => !r.example && !isRemoved(saved, r.id));
  saved.races = joinRaces(real.map(({ id, heats, when }) => ({ id, heats, when })));

  // Circuits run in the first version, whose winnings nobody has added up yet.
  for (const { heats } of real.filter((r) => !r.counted)) {
    for (const [look, , , , , , profit] of heats) {
      const mount = Object.values(saved.mounts).find((m) => m.look === look);
      if (mount) mount.earned += profit;
    }
  }
  return saved;
};

/** Everything to store, as { key: text }. */
export const writeSaved = ({ mounts, races, examples, gone, cleared }) => ({
  [MOUNTS_KEY]: JSON.stringify(Object.entries(mounts).map(writeMount)),
  [RACES_KEY]: JSON.stringify([...races, ...examples].map(writeRace)),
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

/** The circuit you are in the middle of. It is not shared. */
export const loadOpen = () => readOpen(parse(get(OPEN_KEY)));
export const storeOpen = (circuit) => { if (circuit) set(OPEN_KEY, JSON.stringify(circuit)); else try { localStorage.removeItem(OPEN_KEY); } catch { /* As above. */ } };

/** Null unless every part still fits this version of the game. */
export const readOpen = (raw) => {
  try {
    const racer = ({ look, name, level, racingStats: { speed, jump, turning }, passives }) => {
      const mount = cleanMount({ look, name, level, speed, jump, turning, passives });
      return { look: mount.look, name: mount.name, level: mount.level, racingStats: { speed: mount.speed, jump: mount.jump, turning: mount.turning }, passives: mount.passives };
    };
    const { id, practice, heats, results } = raw;
    if (!/^\d{13}/.test(id) || !heats.length || results.length > heats.length) return null;
    return {
      id: String(id), practice: practice === true,
      heats: heats.map((h) => ({ seed: Number(h.seed) >>> 0, stake: Math.round(h.stake), returns: Math.round(h.returns), mount: String(h.mount), player: racer(h.player), rival: racer(h.rival) })),
      results: results.map((r) => ({ won: r.won === true, profit: Math.round(r.profit), at: [Number(r.at[0]), Number(r.at[1])] })),
    };
  } catch {
    return null;
  }
};

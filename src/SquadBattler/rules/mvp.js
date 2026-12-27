/**
 * @file rules/mvp.js
 * @description The most valuable pet of a league match, from either side. No React, no storage.
 *
 *   matchMvp(match, fights) -> { ranking: [row, row, row], own }, or null when there is no game to go by
 *     ranking   the MVP and the two behind it
 *     own       your own best pet, when none of those three is yours
 *     row       { id, side, ace, games, uids, points, parts, did, led }
 *       games    the games it played, as indexes, and `uids` who it was in each: a lord can have several of one pet
 *       points   its score. An average pet gets AVERAGE for a game
 *       parts    where those points come from, by the keys of PARTS. They add up to `points`
 *       did      what it really did, over all its games: { damage, kos, helped, turns, taken }
 *       led      the ones of those nobody in the match did more of
 *
 * Everything a pet does is counted in one coin: damage. What is not damage is worth a share of an
 * average action, which is all the damage of the fight divided by all its actions. So a stunner that
 * costs the enemy a turn earns what that turn would have done. Then:
 *
 *   1. A pet's points for a game are its worth next to the average of all ten, which is 100. So a
 *      long fight counts for no more than a short one.
 *   2. Its best game counts in full, and a second one for SECOND_GAME of it.
 *   3. Everyone on the side that won the match gets WIN points.
 *
 * It only reads a finished fight, its recap and its recording, so it changes nothing about fights. The
 * weights were chosen so that pets score about as well as they are strong. tests/mvp.mjs measures that.
 */

import { ROLE } from '../../Pets/data/constants.js';
import { STATUSES } from '../data/statuses.js';
import { wonMatch } from './league.js';
import { replay } from './replay.js';
import { unitDef } from './simulate.js';

export const MVP = {
  /** What an average pet gets for a game. */
  AVERAGE: 100,
  /** Points for winning the match, and the share of its worse game a pet that played twice gets. */
  WIN: 15,
  SECOND_GAME: 0.1,

  /** What a point of healing, or of a shield that held, is worth next to a point of damage. The same for a point of damage taken. */
  HEALED: 0.5,
  TAKEN: 1.2,

  /* Everything below is in average actions. */
  KNOCKOUT: 2.5,
  /** A turn the enemy lost, by what cost it. */
  LOST: { banished: 1.1, stun: 1.1, petrify: 1.1, frozen: 1.1, paralyzed: 1.1, shunt: 1.5, blind: 0.9, distracted: 0.7 },
  /** Each stack of these on an enemy. What does damage, like Burn, is counted as damage already. */
  HINDERS: { taunt: 0.4, marked: 0.2, torn: 0.9, weaken: 0.4, sticky: 0.4, vulnerable: 0.4, rend: 0.9, curse: 0.5, cackled: 2.2, mortal: 0.4, slow: 0.1, disoriented: 0.1, quills: 0.05, damp: 0.15, distracted: 0.05 },
  /** Each stack of these on an ally. On itself they show in its own damage. */
  HELPS: { block: 0.8, strength: 0.7, energized: 0.5, zaptap: 0.35, knighted: 2, sweet: 0.5 },
  /** Other things done for an ally. */
  FAVOURS: { cleansed: 0.5, charged: 0.5 },
  /** What a Support's action charges its squad. */
  SUPPORT_ACTION: 0.3,
  /** Keeping harm away, from itself or from an ally. */
  SAVES: { dodged: 0.7, sidestepped: 0.7, stepped_in: 1.2, sheltered: 0.12, too_cute: 0.3, softened: 0.24, doused: 0.12 },
  OWN_BLOCK: 0.36,
  /** More stacks than this at once are rarely all used. */
  MOST_STACKS: 5,
};

/**
 * Where points come from, in the order they are shown: damage, knockouts, what it did to weaken the enemy,
 * what it did for its allies, the damage it took or kept away, and winning the match.
 */
export const PARTS = ['damage', 'kos', 'hindered', 'helped', 'held', 'won'];

const sum = (list, value) => list.reduce((n, item) => n + value(item), 0);

/**
 * Goes through a recording and says what every pet did that the recap does not: { uid: { turns, hindered,
 * helped, held } }, all in average actions but `turns`, the number of turns it cost the enemy.
 */
const deedsIn = (beats, uids) => {
  const deeds = Object.fromEntries(uids.map((uid) => [uid, { turns: 0, hindered: 0, helped: 0, held: 0 }]));
  /** What a decoy or a minion does counts for whoever summoned it. */
  const owners = {};
  const creditOf = (uid) => owners[uid] ?? uid;
  const credit = (uid, key, worth) => { if (deeds[creditOf(uid)]) deeds[creditOf(uid)][key] += worth; };

  /** Who is to blame for what can cost a unit its turn: { uid: { status: [uid, ...] } }. */
  const blame = {};
  const blameFor = (uid) => (blame[uid] ??= { counter: [] });
  const lostTurn = (uid, status) => {
    const givers = blameFor(uid)[status] ?? [];
    for (const giver of givers) {
      credit(giver, 'turns', 1 / givers.length);
      credit(giver, 'hindered', MVP.LOST[status] / givers.length);
    }
  };

  let before = {};
  for (const { type, actor, target, hits, units, ...beat } of beats) {
    const now = Object.fromEntries(units.map((u) => [u.uid, u]));
    const sideOf = (uid) => now[uid]?.side;
    for (const { uid, statuses } of hits) if (statuses.includes('summoned') || statuses.includes('joined')) owners[uid] = creditOf(actor);

    // Someone who cannot see misses all by itself.
    if (type === 'miss' && !beat.feel) lostTurn(actor, beat.blind ? 'blind' : 'distracted');
    if (type === 'stunned') {
      const status = beat.petrified ? 'petrify' : beat.frozen ? 'frozen' : beat.shunted ? 'shunt' : beat.paralyzed ? 'paralyzed' : 'stun';
      lostTurn(actor, status);
      // A turn lost to a stun takes the Stun Counters along.
      if (status === 'stun') blameFor(actor).counter = [];
    }

    /** Whoever a debuff on this unit comes from. On the one who is acting, it is from whoever it hit. */
    const enemyOf = (uid) => [actor, target, ...hits.map((h) => h.uid)].find((other) => other && sideOf(other) === 1 - sideOf(uid));
    for (const { uid, statuses } of hits) {
      const stacks = (status) => Math.min(MVP.MOST_STACKS, Math.max(1, (now[uid].status[status] ?? 0) - (before[uid]?.status[status] ?? 0)));
      for (const word of statuses) {
        // Sent off the board before it could act: that is a turn gone.
        if (word === 'banished' && !before[uid].acted) { credit(actor, 'turns', 1); credit(actor, 'hindered', MVP.LOST.banished); }
        if (word in MVP.SAVES) credit(uid, 'held', MVP.SAVES[word]);
        if (!actor) continue;
        if (word in MVP.FAVOURS && sideOf(actor) === sideOf(uid)) credit(actor, 'helped', MVP.FAVOURS[word]);
        if (!STATUSES[word]) continue;
        if (STATUSES[word].good) {
          // A buff that lands during an enemy's turn is its own doing.
          const own = sideOf(actor) !== sideOf(uid) || creditOf(actor) === uid;
          if (!own && MVP.HELPS[word]) credit(actor, 'helped', MVP.HELPS[word] * stacks(word));
          if (own && word === 'block') credit(uid, 'held', MVP.OWN_BLOCK * stacks(word));
          continue;
        }
        // Poison among friends earns nothing.
        // Distracted by its own attack: that is from whoever dodged it, and not from whoever it was meant for.
        const dodger = word === 'distracted' && uid === actor && hits.find((h) => h.statuses.includes('dodged') && sideOf(h.uid) !== sideOf(uid));
        // What Sprinkles hands itself at its own party is nobody's work.
        const giver = dodger ? dodger.uid : sideOf(actor) === sideOf(uid) && (actor !== uid || beat.name === 'Surprise Party') ? null : enemyOf(uid);
        if (!giver) continue;
        if (MVP.HINDERS[word]) credit(giver, 'hindered', MVP.HINDERS[word] * stacks(word));
        const blamed = blameFor(uid);
        if (word === 'counter') blamed.counter.push(giver);
        else if (word === 'stun' || word === 'petrify') {
          // Counters that filled up are gone, and everyone who gave one has a part in the stun, or the stone.
          const filled = blamed.counter.length > 0 && !now[uid].status.counter;
          blamed[word] = filled ? [...blamed.counter, giver] : [giver];
          if (filled) blamed.counter = [];
        } else if (word in MVP.LOST) blamed[word] = [giver];
      }
    }
    before = now;
  }
  return deeds;
};

/** One row for every pet in a fight: { uid, id, side, ace, points, parts, did }, all without WIN. A fight is what simulate() returns. */
export const gamePoints = ({ stats, beats, actions }) => {
  const deeds = deedsIn(beats, stats.map((s) => s.uid));
  const action = sum(stats, (s) => s.damage) / Math.max(1, actions);
  const rows = stats.map((s) => {
    const { turns, hindered, helped, held } = deeds[s.uid];
    const charged = unitDef(s.id).role === ROLE.SUPPORT ? s.actions * MVP.SUPPORT_ACTION : 0;
    const [healed, taken] = [s.healing + s.shielding, s.taken + s.blocked];
    return {
      uid: s.uid, id: s.id, side: s.side, ace: s.ace,
      worth: {
        damage: s.damage,
        kos: s.kos * MVP.KNOCKOUT * action,
        hindered: hindered * action,
        helped: healed * MVP.HEALED + (helped + charged) * action,
        held: taken * MVP.TAKEN + held * action,
      },
      did: { damage: s.damage, kos: s.kos, helped: healed, turns, taken },
    };
  });
  const average = sum(rows, ({ worth }) => sum(Object.values(worth), (n) => n)) / rows.length;
  return rows.map(({ worth, ...row }) => {
    const parts = Object.fromEntries(Object.entries(worth).map(([key, n]) => [key, (n / average) * MVP.AVERAGE]));
    return { ...row, parts, points: sum(Object.values(parts), (n) => n) };
  });
};

/** For a match that is over. `fights` are its games, played again. */
export const matchMvp = (match, fights = replay(match)) => {
  const winner = wonMatch(match) ? 0 : 1;
  /** Every pet's games. Several of one pet in a team are told apart: the Ace is the first, and then by where they started. */
  const played = new Map();
  fights.forEach((fight, game) => {
    const rows = fight ? gamePoints(fight).sort((a, b) => b.ace - a.ace || (a.uid < b.uid ? -1 : 1)) : [];
    for (const [i, row] of rows.entries()) {
      const twins = rows.slice(0, i).filter(({ id, side }) => id === row.id && side === row.side).length;
      const key = `${row.side}${row.id}${twins}`;
      played.set(key, [...(played.get(key) ?? []), { ...row, game }]);
    }
  });
  if (!played.size) return null;

  const rows = [...played.values()].map((games) => {
    const [best, ...rest] = [...games].sort((a, b) => b.points - a.points);
    // Rounded before they are added up, so the points on screen are exactly the sum of their parts.
    const over = (key) => Math.round(best.parts[key] + sum(rest, (g) => g.parts[key]) * MVP.SECOND_GAME);
    const parts = Object.fromEntries(PARTS.map((key) => [key, key === 'won' ? (best.side === winner ? MVP.WIN : 0) : over(key)]));
    return {
      id: best.id, side: best.side, ace: games.some((g) => g.ace), games: games.map((g) => g.game), uids: games.map((g) => g.uid),
      points: sum(Object.values(parts), (n) => n), parts,
      did: Object.fromEntries(Object.keys(best.did).map((key) => [key, Math.round(sum(games, (g) => g.did[key]))])),
    };
  });
  const most = (key) => Math.max(...rows.map(({ did }) => did[key]));
  const ranked = rows
    .map((row) => ({ ...row, led: Object.keys(row.did).filter((key) => row.did[key] > 0 && row.did[key] === most(key)) }))
    // With the same score, whoever did more damage.
    .sort((a, b) => b.points - a.points || b.did.damage - a.did.damage);
  const ranking = ranked.slice(0, 3);
  return { ranking, own: ranking.some(({ side }) => side === 0) ? null : ranked.find(({ side }) => side === 0) };
};

/** Which unit of a game was the MVP of its match, by uid. Matches saved on the first day do not say, and have no twins. */
export const mvpIn = (mvp, game, stats) => {
  const { id, side, games, uids } = mvp?.ranking[0] ?? {};
  if (!mvp || !stats || !games.includes(game)) return null;
  return uids?.[games.indexOf(game)] ?? stats.find((row) => row.id === id && row.side === side)?.uid ?? null;
};

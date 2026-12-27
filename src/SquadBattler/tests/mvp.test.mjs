/**
 * @file tests/mvp.test.mjs
 * @description The most valuable pet of a match: who gets the credit, and how points add up.
 *   node --test src/SquadBattler/tests/mvp.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { MVP, PARTS, gamePoints, matchMvp, mvpIn } from '../rules/mvp.js';
import { replay } from '../rules/replay.js';
import { fillSquads, isOver, lineup, newMatch, recordGame, wonMatch } from '../rules/league.js';
import { simulate } from '../rules/simulate.js';
import { cleanEntries, matchEntry, mvpAwards } from '../codex/entries.js';
import { LORDS } from '../data/lords.js';
import { ALL, mixer } from './mixed.mjs';

const played = (lord, seed) => {
  let match = newMatch(lord, seed);
  for (let i = 0; !isOver(match); i += 1) {
    match = fillSquads(match);
    match = recordGame(match, { won: simulate({ ...lineup(match, i), seed: seed + i, record: false }).winner === 0, seed: seed + i });
  }
  return match;
};
const MATCHES = LORDS.flatMap(({ id }, i) => [played(id, 40 + i * 31), played(id, 900 + i * 17)]);
const MVPS = MATCHES.map((match) => matchMvp(match));
const total = (list, value) => list.reduce((n, item) => n + value(item), 0);
/** A fight between these pets, each { id, cell }. */
const fight = (teamA, teamB, seed) => simulate({ teamA: teamA.map((u) => ({ level: 1, ...u })), teamB: teamB.map((u) => ({ level: 1, ...u })), seed });
const FOES = [{ id: 'balto', cell: 8 }, { id: 'emboar', cell: 7 }, { id: 'watthog', cell: 1 }, { id: 'mosstiff', cell: 2 }];

test('every match has an MVP and two behind it, and the points on screen are the sum of their parts', () => {
  for (const [i, { ranking, own }] of MVPS.entries()) {
    assert.equal(ranking.length, 3);
    for (const row of [...ranking, ...(own ? [own] : [])]) {
      assert.deepEqual(Object.keys(row.parts), PARTS);
      assert.equal(row.parts.won, (row.side === 0) === wonMatch(MATCHES[i]) ? MVP.WIN : 0);
      assert.equal(total(Object.values(row.parts), (n) => n), row.points);
      for (const game of row.games) {
        const { teamA, teamB } = lineup(MATCHES[i], game);
        assert.ok((row.side === 0 ? teamA : teamB).some(({ id }) => id === row.id), `${row.id} did not play game ${game + 1}`);
      }
    }
    assert.ok(ranking[0].points >= ranking[1].points && ranking[1].points >= ranking[2].points);
    assert.equal(Boolean(own), ranking.every(({ side }) => side === 1), 'your best pet is only named when you do not see one of yours');
    if (own) assert.ok(own.side === 0 && own.points <= ranking[2].points);
  }
});

test('an average pet gets 100 points for a game, whoever plays', () => {
  for (const match of MATCHES) {
    for (const game of replay(match)) {
      const rows = gamePoints(game);
      assert.equal(rows.length, 10);
      assert.ok(Math.abs(total(rows, (r) => r.points) / 10 - MVP.AVERAGE) < 1e-6);
      for (const row of rows) assert.ok(Object.values(row.parts).every((n) => Number.isFinite(n) && n >= 0), `${row.id}: ${JSON.stringify(row.parts)}`);
    }
  }
});

test('most MVPs are from the side that won the match', () => {
  // About 85 in 100 are, so this takes more matches than the rest.
  const more = [...MATCHES, ...LORDS.flatMap(({ id }, i) => [1, 2, 3, 4].map((n) => played(id, n * 5000 + i * 23)))];
  const fromWinner = more.filter((match) => (matchMvp(match).ranking[0].side === 0) === wonMatch(match)).length;
  assert.ok(fromWinner / more.length >= 0.7, `${fromWinner} of ${more.length}`);
});

test('every turn lost to a pet is credited once, to whoever cost it', () => {
  const { seed, shuffled, stand } = mixer(11);
  const [plain, partied] = [{ lost: 0, credited: 0 }, { lost: 0, credited: 0 }];
  let sent = 0;
  for (let i = 0; i < 80; i += 1) {
    const ids = shuffled(ALL).slice(0, 10);
    const game = simulate({ teamA: stand(ids.slice(0, 5)), teamB: stand(ids.slice(5)), seed: seed() });
    // Sprinkles gives her own squad debuffs too, and nobody earns anything for a turn lost to one of those.
    const count = ids.includes('birthday_phoenix') ? partied : plain;
    count.lost += game.beats.filter(({ type, feel }) => type === 'stunned' || (type === 'miss' && !feel)).length;
    // Whoever is sent to Perdition before its turn loses that one too.
    const away = total(game.beats.map(({ hits }, k) => hits.filter(({ uid, statuses }) => statuses.includes('banished') && !game.beats[k - 1].units.find((u) => u.uid === uid).acted).length), (n) => n);
    sent += away;
    count.lost += away;
    count.credited += total(gamePoints(game), (r) => r.did.turns);
  }
  assert.ok(plain.lost > 200 && partied.lost > 50 && sent > 0, JSON.stringify([plain, partied, sent]));
  assert.ok(Math.abs(plain.credited - plain.lost) < 0.01 * plain.lost, JSON.stringify(plain));
  assert.ok(partied.credited < partied.lost && partied.credited > partied.lost * 0.7, JSON.stringify(partied));
});

test('what a Red Herring and the Goose Goons do counts for whoever brought them', () => {
  let [strayed, hers] = [0, 0];
  for (let seed = 1; seed <= 25; seed += 1) {
    const game = fight([{ id: 'felightning', cell: 1 }, { id: 'fuzzy', cell: 8 }, { id: 'fluffy', cell: 2 }], FOES, seed);
    strayed += game.beats.filter(({ type, units, actor }) => type === 'miss' && units.find((u) => u.uid === actor).side === 1).length;
    hers += gamePoints(game).find(({ id }) => id === 'felightning').did.turns;
    assert.equal(gamePoints(game).length, 7, 'only pets are in it');
  }
  assert.ok(strayed > 5);
  assert.equal(Math.round(hers), strayed);
  const grouse = fight([{ id: 'royal_grouse', cell: 1 }, { id: 'fuzzy', cell: 8 }], FOES, 3);
  assert.deepEqual(gamePoints(grouse).map(({ id }) => id).sort(), ['balto', 'emboar', 'fuzzy', 'mosstiff', 'royal_grouse', 'watthog']);
});

test('a pet that played twice gets its better game, and a little of the other', () => {
  const twice = MATCHES.flatMap((match, i) => MVPS[i].ranking.filter(({ games }) => games.length === 2).map((row) => ({ row, fights: replay(match) })));
  assert.ok(twice.length > 0);
  for (const { row, fights } of twice) {
    const points = row.games.map((g, i) => gamePoints(fights[g]).find((r) => r.uid === row.uids[i]).points).sort((a, b) => b - a);
    assert.ok(Math.abs(row.points - row.parts.won - (points[0] + points[1] * MVP.SECOND_GAME)) <= PARTS.length / 2);
  }
});

test('several of one pet in a team are told apart, and the recap marks the right one', () => {
  let twins = 0;
  for (const [i, match] of MATCHES.entries()) {
    const fights = replay(match);
    const [best] = MVPS[i].ranking;
    fights.forEach((fight, game) => {
      const uid = mvpIn(MVPS[i], game, fight.stats);
      assert.equal(Boolean(uid), best.games.includes(game));
      if (!uid) return;
      const row = fight.stats.find((s) => s.uid === uid);
      assert.deepEqual([row.id, row.side], [best.id, best.side]);
      twins += fight.stats.some((s) => s !== row && s.id === row.id && s.side === row.side);
    });
    for (const row of MVPS[i].ranking) assert.equal(new Set(row.games).size, row.games.length, 'nobody plays a game twice');
    // One saved before there were twins has no uids.
    const old = { ranking: [{ ...best, uids: undefined }] };
    assert.equal(fights[best.games[0]].stats.find((s) => s.uid === mvpIn(old, best.games[0], fights[best.games[0]].stats)).id, best.id);
  }
  assert.ok(twins > 0, 'none of these matches was won by one of several');
  assert.equal(mvpIn(undefined, 0, []), null);
});

test('a game that ends differently now is left out, and without any there is no MVP', () => {
  const match = MATCHES[0];
  const wrong = { ...match, games: match.games.map((g, i) => (i ? g : { ...g, won: !g.won })) };
  const fights = replay(wrong);
  assert.equal(fights[0], null);
  assert.ok(matchMvp(wrong, fights).ranking.every(({ games }) => !games.includes(0)));
  assert.equal(matchMvp(match, [null, null]), null);
});

test('the Codex keeps the MVP of a match, and counts how often each of your own pets was one', () => {
  // Two are enough: an entry also counts Umbra timelines, which takes a while.
  for (const i of [0, 7]) {
    const { entry } = matchEntry(MATCHES[i]);
    assert.deepEqual(entry.mvp, MVPS[i]);
    assert.equal(cleanEntries([entry]).length, 1);
    assert.equal(cleanEntries([{ ...entry, mvp: { ranking: [{ id: 'gone' }] } }]).length, 0);
  }
  const awards = mvpAwards([...MVPS.map((mvp) => ({ mvp })), { mvp: undefined }]);
  assert.equal(total(awards, ([, times]) => times), MVPS.filter(({ ranking }) => ranking[0].side === 0).length);
  assert.ok(awards.every(([, times], i) => !i || times <= awards[i - 1][1]));
});

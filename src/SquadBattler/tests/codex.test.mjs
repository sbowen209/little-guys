/**
 * @file tests/codex.test.mjs
 * @description Saved fights: what an entry holds, and recordings that play back unchanged.
 *   node --test src/SquadBattler/tests/codex.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanEntries, fromOldLog, matchEntry, scoreOfEntry, singleEntry } from '../codex/entries.js';
import { pack, unpack } from '../codex/recording.js';
import { fillSquads, lineup, newMatch, nextChallenge, recordGame, isOver } from '../rules/league.js';
import { simulate } from '../rules/simulate.js';
import { umbraOdds } from '../rules/odds.js';
import { SUGGESTED } from '../data/pets.js';
import { teamSlots } from '../data/enemies.js';
import { TEAMS } from './teams.mjs';
import { LORDS } from '../data/lords.js';

const played = (lord, seed) => {
  let match = newMatch(lord, seed);
  for (let i = 0; !isOver(match); i += 1) {
    match = fillSquads(match);
    const { winner } = simulate({ ...lineup(match, i), seed: seed + i });
    match = recordGame(match, { won: winner === 0, seed: seed + i });
  }
  return match;
};
const single = (seed) => {
  const sides = { teamA: teamSlots({ cells: SUGGESTED }), teamB: teamSlots(TEAMS[0]) };
  return { ...simulate({ ...sides, seed }), sides, team: TEAMS[0] };
};

test('a recording plays back beat for beat, and is small', async () => {
  for (const seed of [1, 2, 3]) {
    const { beats } = single(seed);
    const text = await pack(beats);
    assert.ok(text.length < 30_000, `${text.length} characters`);
    assert.deepEqual(await unpack(text), JSON.parse(JSON.stringify(beats)));
  }
});

test('a recording that is damaged, or shows something no longer in the game, is refused', async () => {
  const { beats } = single(1);
  const edited = (change) => { const copy = JSON.parse(JSON.stringify(beats)); change(copy[3]); return pack(copy); };
  for (const text of [null, '', 'nonsense', await pack([]), await pack({}), await edited((b) => { b.units[0].id = 'gone'; }), await edited((b) => { b.units[0].status = { gone: 1 }; })]) {
    assert.equal(await unpack(text), null);
  }
});

test('a saved match has a recap and a recording for every game, matching what happened', () => {
  for (const [i, lord] of LORDS.entries()) {
    const match = played(lord.id, 100 + i * 13);
    const { entry, beats } = matchEntry(match);
    assert.equal(entry.name, lord.name);
    assert.deepEqual(entry.games.map((g) => g.won), match.games.map((g) => g.won));
    assert.equal(beats.length, match.games.length);
    entry.games.forEach((game, n) => {
      assert.equal(beats[n].at(-1).winner === 0, game.won);
      assert.equal(game.stats.length, 10);
      assert.ok(game.odds >= 0 && game.odds <= 100);
      for (const row of game.stats) assert.ok(row.alive ? row.fellIn === 0 : row.fellIn >= 1 && row.fellIn <= game.rounds, 'turns survived');
    });
    const { own, lost } = scoreOfEntry(entry);
    assert.equal(Math.max(own, lost), 2);
    assert.deepEqual(cleanEntries(JSON.parse(JSON.stringify([entry]))), JSON.parse(JSON.stringify([entry])));
  }
});

test('a single fight can be saved too', () => {
  const fight = single(4);
  const { entry, beats } = singleEntry(fight, SUGGESTED);
  assert.equal(entry.kind, 'single');
  assert.equal(entry.games[0].odds, umbraOdds(fight.sides));
  assert.equal(beats[0], fight.beats);
});

test('the Umbra timelines leave out what Sprinkles likes to give the farm pets', () => {
  const sides = {
    teamA: teamSlots({ cells: { 2: 'birthday_phoenix', 8: 'peanut', 1: 'fluffy', 7: 'fruit_punch', 9: 'celery' }, level: 1 }),
    // One that wins often enough: against a team that hardly ever does, both shares can round to the same number.
    teamB: teamSlots(TEAMS[1]),
  };
  const share = (treats) => {
    let wins = 0;
    for (let i = 0; i < 300; i += 1) wins += simulate({ ...sides, seed: 7000 + i, record: false, treats }).winner === 0;
    return Math.round(wins / 3);
  };
  const [plain, liked] = [share(false), share(true)];
  assert.notEqual(plain, liked, 'they matter to this squad, or this proves nothing');
  assert.equal(umbraOdds(sides), plain);
});

test('matches from before the Codex are kept, and damaged entries are not', () => {
  const old = { at: 5, lord: 'crumb', name: 'Lord Barnaby Crumb', games: [{ won: true, squad: { cells: SUGGESTED, ace: 'fuzzy' }, foe: { name: 'x', level: 1, cells: LORDS[0].teams[0].cells, ace: 'scruffy' } }] };
  const kept = cleanEntries(fromOldLog([old]));
  assert.equal(kept.length, 1);
  assert.equal(kept[0].kind, 'league');
  for (const bad of [null, 'x', [null], [{}], [{ ...kept[0], games: [] }], [{ ...kept[0], games: [{ squad: { cells: { 1: 'gone' } }, foe: { cells: {} } }] }]]) assert.deepEqual(cleanEntries(bad), []);
});

test('the next challenge is a match you have begun, or the weakest lord you have not beaten', () => {
  const [first, second, third] = LORDS;
  assert.equal(nextChallenge({}, {}).lord, first);
  assert.equal(nextChallenge({}, { [first.id]: { won: 1, fought: 2 }, [second.id]: { won: 0, fought: 3 } }).lord, second);
  const match = newMatch(third.id, 1);
  assert.deepEqual(nextChallenge({ [third.id]: match }, {}), { lord: third, match });
  assert.equal(nextChallenge({}, Object.fromEntries(LORDS.map(({ id }) => [id, { won: 1, fought: 1 }]))).lord, LORDS.at(-1));
});

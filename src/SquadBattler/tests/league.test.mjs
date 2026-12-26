/**
 * @file tests/league.test.mjs
 * @description The league: every lord's stable, the draw, moving pets between squads, and
 * how a match is won.   node --test src/SquadBattler/tests/league.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { CELLS } from '../rules/grid.js';
import { cellOf, sizeOf } from '../rules/formation.js';
import {
  benchPet, fillSquads, isMatch, isOver, lineup, newMatch, nextGame, placePet, readMatch, recordGame, scoreOf, shortSquads, swapOpponents, wonMatch,
} from '../rules/league.js';
import { simulate, unitDef } from '../rules/simulate.js';
import { statsAt } from '../rules/levels.js';
import { TUNING } from '../rules/tuning.js';
import { PETS, PET_IDS } from '../data/pets.js';
import { ENEMIES, VARIANT_IDS, WILD_IDS, levelIn, teamSlots } from '../data/enemies.js';
import { PET_STATS } from '../data/stats.js';
import { LADDER, LORDS, LORD_TEAMS, recordOf, stableOf } from '../data/lords.js';
import { STANDINGS } from '../data/standings.js';
import { seasonFingerprint } from './fingerprint.mjs';
import { REGIONS, regionOf } from '../data/regions.js';

const LORD = LORDS[0].id;
const SEEDS = Array.from({ length: 300 }, (_, i) => i * 7919);
const ids = (squad) => Object.values(squad.cells);
/** Plays on with these results, filling squads as it goes. */
const playOut = (match, results) => results.reduce((m, won, i) => recordGame(fillSquads(m), { won, seed: i }), match);

test('there are ten lords, each with ten wild pets in two teams of five', () => {
  assert.equal(LORDS.length, 10);
  assert.equal(new Set(LORDS.map((l) => l.id)).size, 10);
  assert.equal(new Set(LORDS.map((l) => l.name)).size, 10);
  for (const lord of LORDS) {
    const stable = stableOf(lord);
    assert.equal(stable.length, 10, lord.name);
    assert.ok(stable.every((id) => ENEMIES[id]), `${lord.name} has an unknown pet`);
    for (const team of lord.teams) {
      assert.equal(sizeOf(team.cells), 5, `${lord.name}, ${team.name}`);
      // An Ace is found by its pet, so two of a kind in one team would both be Aces.
      assert.equal(new Set(Object.values(team.cells)).size, 5, `${lord.name}, ${team.name} has a pet twice`);
      assert.ok(Object.keys(team.cells).every((c) => CELLS.includes(Number(c))));
      assert.ok(Object.values(team.cells).includes(team.ace), `${lord.name}, ${team.name} needs its Ace on the field`);
      assert.equal(team.level, lord.level);
    }
  }
});

test('every lord is from Konga and keeps ten different Kongan pets, all of them in play', () => {
  for (const id of [...PET_IDS, ...Object.keys(ENEMIES)]) assert.ok(REGIONS.includes(regionOf(id)), `${id} has no region`);
  for (const lord of LORDS) {
    const stable = stableOf(lord);
    assert.equal(lord.region, 'Konga', lord.name);
    assert.equal(new Set(stable).size, 10, lord.name);
    for (const id of stable) assert.ok(regionOf(id) === 'Konga' && !ENEMIES[id].shelved, `${lord.name}, ${id}`);
  }
  // Nobody in play is left out.
  const kept = new Set(LORDS.flatMap(stableOf));
  assert.deepEqual([...WILD_IDS, ...VARIANT_IDS].filter((id) => !kept.has(id)), []);
});

test('the first lords have the pets from the bottom of the tier list, and it climbs from there', () => {
  const strength = LORDS.map((lord) => stableOf(lord).reduce((n, id) => n + PET_STATS[id].power, 0) / 10);
  const third = (from, to) => strength.slice(from, to).reduce((n, x) => n + x, 0) / (to - from);
  assert.equal(Math.min(...strength), strength[0]);
  assert.equal(Math.max(...strength), strength.at(-1));
  assert.ok(third(0, 3) < third(3, 6) && third(3, 6) < third(6, 10), strength.join(' '));
  // Lord Crumb has nobody from tier B or above, and tier A waits for the second half.
  assert.ok(stableOf(LORDS[0]).every((id) => PET_STATS[id].power < 5));
  for (const lord of LORDS.slice(0, 5)) assert.ok(stableOf(lord).every((id) => PET_STATS[id].power < 7), lord.name);
});

test('Caracalamity belongs to one lord, and is an Ace', () => {
  const owners = LORDS.filter((lord) => stableOf(lord).includes('madcap'));
  assert.deepEqual(owners.map(({ id }) => id), ['hollow']);
  for (const team of owners[0].teams) if (Object.values(team.cells).includes('madcap')) assert.equal(team.ace, 'madcap');
});

test('Hellberus belongs to the champion alone, and is his Ace', () => {
  const owners = LORDS.filter((lord) => lord.teams.some((team) => Object.values(team.cells).includes('hellberus')));
  assert.deepEqual(owners, [LORDS.at(-1)]);
  assert.equal(owners[0].region, regionOf('hellberus'));
  for (const team of owners[0].teams) if (Object.values(team.cells).includes('hellberus')) assert.equal(team.ace, 'hellberus');
  assert.ok(ENEMIES[ENEMIES.hellberus.variantOf]);
});

test('the lowest four lords average about level 3, nobody is above the champion, and the farm pets fight at their own', () => {
  const averages = LORDS.map((lord) => stableOf(lord).reduce((n, id) => n + levelIn(lord, id), 0) / 10);
  for (const average of averages.slice(0, 4)) assert.ok(average >= 2.5 && average <= 3.5, String(averages));
  assert.equal(Math.max(...averages), averages.at(-1));
  assert.deepEqual(PET_IDS.filter((id) => PETS[id].level !== 1).map((id) => [id, PETS[id].level]).sort(), [['fluffy', 2], ['fuzzy', 2]]);
  const [own] = simulate({ teamA: [{ id: 'fuzzy', cell: 8 }], teamB: [{ id: 'balto', cell: 8 }], seed: 1 }).stats;
  assert.equal(own.maxHp, statsAt(unitDef('fuzzy'), 2).hp);
});

test('a few pets can be better trained than the rest of their stable, and fight at that level', () => {
  for (const lord of LORDS) {
    for (const [id, level] of Object.entries(lord.raised)) assert.ok(stableOf(lord).includes(id) && level > lord.level, `${lord.name}, ${id}`);
  }
  const [team] = LORDS[0].teams;
  const levels = Object.fromEntries(teamSlots(team).map(({ id, level }) => [id, level]));
  assert.deepEqual([levels.scruffy, levels.punchadillo], [LORDS[0].raised.scruffy, LORDS[0].level]);
});

test('every Ace but Lord Crumb\'s is better trained than the lord\'s usual pet', () => {
  for (const lord of LORDS.slice(1)) for (const team of lord.teams) assert.ok(levelIn(team, team.ace) > lord.level, `${lord.name}, ${team.ace}`);
});

test('the tiebreaker team takes five of the stable, from both teams', () => {
  for (const lord of LORDS) {
    const [first, second, decider] = lord.teams.map((t) => Object.values(t.cells));
    assert.ok(decider.every((id) => stableOf(lord).includes(id)), lord.name);
    for (const team of [first, second]) assert.ok(!decider.every((id) => team.includes(id)), `${lord.name} takes everyone from one team`);
  }
});

test('single fights offer every team of every lord, just as it is in the league', () => {
  assert.equal(LORD_TEAMS.length, 30);
  for (const key of ['id', 'name']) assert.equal(new Set(LORD_TEAMS.map((team) => team[key])).size, 30, key);
  LORD_TEAMS.forEach((team, i) => assert.deepEqual(teamSlots(team), teamSlots(LORDS[Math.floor(i / 3)].teams[i % 3])));
});

test('the lords\' season is every lord against every other lord twice, and is up to date', () => {
  assert.equal(STANDINGS.fingerprint, seasonFingerprint(), 'a lord or a pet changed: run node src/SquadBattler/tests/lords.mjs --season');
  assert.equal(STANDINGS.matches, (LORDS.length - 1) * 2);
  const records = LADDER.map(recordOf);
  assert.deepEqual(LADDER.map(({ id }) => id).sort(), LORDS.map(({ id }) => id).sort());
  for (const { won, lost } of records) assert.equal(won + lost, STANDINGS.matches);
  assert.equal(records.reduce((n, { won }) => n + won, 0), (LORDS.length * STANDINGS.matches) / 2, 'one lord wins each match');
  records.slice(1).forEach(({ won }, i) => assert.ok(won <= records[i].won, 'best first'));
});

test('an Ace has 15% more Health and Attack, and only the Ace does', () => {
  const def = unitDef('fuzzy');
  const [plain, ace] = [statsAt(def), statsAt(def, 1, true)];
  assert.equal(ace.hp, Math.round(plain.hp * 1.15));
  assert.equal(ace.atk, Math.round(plain.atk * 1.15));
  assert.deepEqual([ace.physDef, ace.affDef, ace.spc], [plain.physDef, plain.affDef, plain.spc]);
  const match = fillSquads(newMatch(LORD, 5));
  const fight = simulate({ ...lineup(match, 0), seed: 1 });
  for (const side of [0, 1]) {
    const aces = fight.stats.filter((s) => s.side === side && s.ace);
    assert.equal(aces.length, 1);
    const { hp } = statsAt(unitDef(aces[0].id), side ? levelIn(LORDS[0].teams[0], aces[0].id) : unitDef(aces[0].id).level, true);
    assert.equal(aces[0].maxHp, hp);
  }
});

test('the draw gives each squad two pets that are already placed, one of them its Ace', () => {
  const aces = new Set();
  for (const seed of SEEDS) {
    const { squads } = newMatch(LORD, seed);
    assert.equal(squads.length, 2);
    assert.equal(new Set(squads.flatMap((s) => s.fixed)).size, 4, 'nobody is drawn twice');
    for (const squad of squads) {
      assert.deepEqual([...ids(squad)].sort(), [...squad.fixed].sort());
      assert.ok(squad.fixed.includes(squad.ace));
      aces.add(squad.ace);
    }
  }
  assert.equal(aces.size, PET_IDS.length, 'anyone can be drawn as an Ace');
  assert.deepEqual(newMatch(LORD, 9), newMatch(LORD, 9), 'the same seed draws the same pets');
});

test('drawn pets can move but not leave, and no pet is ever in both squads', () => {
  for (const seed of SEEDS) {
    let match = newMatch(LORD, seed);
    for (let step = 0; step < 40; step += 1) {
      const n = seed + step * 31;
      const index = n % 2;
      const id = PET_IDS[(n * 7 + step) % PET_IDS.length];
      const result = step % 5 === 4 ? benchPet(match, index, id) : placePet(match, index, id, CELLS[(n * 3 + step * 5) % 9]);
      assert.ok(Boolean(result.match) !== Boolean(result.notice), 'either it happens or it says why not');
      match = result.match ?? match;
      const all = match.squads.flatMap(ids);
      assert.equal(new Set(all).size, all.length, 'a pet is in two places');
      for (const squad of match.squads) {
        assert.ok(squad.fixed.every((f) => cellOf(squad.cells, f)), 'a drawn pet left');
        assert.ok(sizeOf(squad.cells) <= TUNING.MAX_SQUAD);
      }
      assert.ok(isMatch(match));
    }
  }
});

test('a pet from the other full squad swaps with whoever stands in the cell', () => {
  const match = fillSquads(newMatch(LORD, 3));
  const [mine, theirs] = match.squads.map((s) => ids(s).find((id) => !s.fixed.includes(id)));
  const cell = cellOf(match.squads[0].cells, mine);
  const from = cellOf(match.squads[1].cells, theirs);
  const { match: after } = placePet(match, 0, theirs, cell);
  assert.equal(after.squads[0].cells[cell], theirs);
  assert.equal(after.squads[1].cells[from], mine);
  assert.match(placePet(match, 0, match.squads[1].ace, cell).notice, /drawn for squad 2/);
  assert.match(placePet(match, 0, theirs, cellOf(match.squads[0].cells, match.squads[0].ace)).notice, /has to play/);
});

test('filling uses all ten pets, five in each squad', () => {
  const match = newMatch(LORD, 12);
  assert.deepEqual(shortSquads(match).map((s) => s.short), [3, 3]);
  const full = fillSquads(match);
  assert.deepEqual(shortSquads(full), []);
  assert.deepEqual(full.squads.flatMap(ids).sort(), [...PET_IDS].sort());
});

test('you choose which team each squad meets, until the first game', () => {
  const match = newMatch(LORD, 1);
  const swapped = swapOpponents(match);
  assert.deepEqual(swapped.squads.map((s) => s.team), [1, 0]);
  assert.deepEqual(new Set(lineup(swapped, 0).teamB.map((u) => u.id)), new Set(Object.values(LORDS[0].teams[1].cells)));
  const begun = playOut(swapped, [true]);
  assert.deepEqual(swapOpponents(begun), begun);
});

test('two wins end the match, and 1-1 brings a tiebreaker with a newly drawn Ace', () => {
  for (const [results, won] of [[[true, true], true], [[false, false], false]]) {
    const match = playOut(newMatch(LORD, 2), results);
    assert.ok(isOver(match));
    assert.equal(wonMatch(match), won);
    assert.equal(match.squads.length, 2, 'no tiebreaker');
  }
  for (const results of [[true, false], [false, true]]) {
    const tied = playOut(newMatch(LORD, 2), results);
    assert.ok(!isOver(tied));
    assert.equal(nextGame(tied), 2);
    assert.deepEqual(tied.squads[2].fixed, [tied.squads[2].ace], 'only the Ace is drawn');
    assert.deepEqual(ids(tied.squads[2]), [tied.squads[2].ace], 'and it is already placed');
    assert.deepEqual(shortSquads(tied), [{ index: 2, short: 4 }]);
    assert.deepEqual(new Set(lineup(tied, 2).teamB.map((u) => u.id)), new Set(Object.values(LORDS[0].teams[2].cells)));
    const free = PET_IDS.find((id) => !cellOf(tied.squads[2].cells, id));
    assert.ok(placePet(tied, 2, free, 9).match, 'any pet can join, whichever squad it played in');
    for (const last of [true, false]) {
      const done = playOut(tied, [last]);
      assert.ok(isOver(done));
      assert.equal(wonMatch(done), last);
      assert.deepEqual(Object.values(scoreOf(done)).sort(), [1, 2]);
    }
  }
});

test('in the tiebreaker everyone but the Ace is free to come and go, and any pet can be the Ace', () => {
  const aces = new Set();
  for (const seed of SEEDS) {
    const match = fillSquads(recordGame(recordGame(fillSquads(newMatch(LORD, seed)), { won: true, seed }), { won: false, seed: seed + 1 }));
    const squad = match.squads[2];
    aces.add(squad.ace);
    assert.equal(sizeOf(squad.cells), TUNING.MAX_SQUAD);
    for (const id of ids(squad)) {
      const { match: after, notice } = benchPet(match, 2, id);
      if (id === squad.ace) assert.match(notice, /has to play/);
      else assert.equal(cellOf(after.squads[2].cells, id), null);
    }
    // Everyone left out can take the place of anyone but the Ace.
    const cell = cellOf(squad.cells, ids(squad).find((id) => id !== squad.ace));
    for (const id of PET_IDS.filter((x) => !ids(squad).includes(x))) {
      assert.equal(placePet(match, 2, id, cell).match.squads[2].cells[cell], id);
      assert.match(placePet(match, 2, id, cellOf(squad.cells, squad.ace)).notice, /has to play/);
    }
  }
  assert.equal(aces.size, PET_IDS.length);
});

test('a squad that has played cannot change', () => {
  const match = playOut(newMatch(LORD, 4), [true]);
  assert.match(placePet(match, 0, match.squads[0].ace, 9).notice, /has been played/);
  assert.match(benchPet(match, 0, match.squads[0].ace).notice, /has been played/);
  const spent = ids(match.squads[0]).find((id) => !match.squads[0].fixed.includes(id));
  assert.match(placePet(match, 1, spent, 9).notice, /already played|has to play/);
});

test('a stored match is kept only if it still makes sense', () => {
  const match = newMatch(LORD, 8);
  assert.ok(isMatch(JSON.parse(JSON.stringify(match))));
  assert.ok(isMatch(playOut(match, [true, false])));
  for (const finished of [[true, true], [false, true, false]]) assert.ok(isMatch(playOut(match, finished)), 'it waits to be saved or discarded');
  const broken = [
    null, {}, 'x', { ...match, lord: 'nobody' }, { ...match, games: null }, { ...match, squads: [match.squads[0]] },
    { ...match, squads: [match.squads[0], match.squads[0]] }, { ...playOut(match, [true, false]), squads: match.squads },
    { ...match, squads: [{ ...match.squads[0], cells: {} }, match.squads[1]] },
    { ...match, squads: [{ ...match.squads[0], cells: { ...match.squads[0].cells, 9: 'constructor' } }, match.squads[1]] },
  ];
  for (const bad of broken) {
    assert.equal(isMatch(bad), false, JSON.stringify(bad));
    assert.equal(readMatch(bad), null, JSON.stringify(bad));
  }
  assert.deepEqual(readMatch(match), match);
});

test('a tiebreaker left open from when two pets were drawn for it still works, with only the Ace fixed', () => {
  const tied = playOut(newMatch(LORD, 8), [true, false]);
  const { ace, cells } = tied.squads[2];
  const second = PET_IDS.find((id) => id !== ace);
  const old = { ...tied, squads: [...tied.squads.slice(0, 2), { ...tied.squads[2], cells: { ...cells, [cellOf(cells, ace) === 5 ? 6 : 5]: second }, fixed: [ace, second] }] };
  const match = readMatch(JSON.parse(JSON.stringify(old)));
  assert.ok(isMatch(match));
  assert.deepEqual(match.squads[2].fixed, [ace]);
  assert.deepEqual(match.squads[2].cells, old.squads[2].cells, 'both pets keep their places');
  assert.ok(benchPet(match, 2, second).match, 'and the second may now leave');
  assert.ok(isOver(playOut(match, [true])));
});

test('every pet can be played as an Ace by either side', () => {
  for (const id of [...Object.keys(PETS), ...Object.keys(ENEMIES)]) {
    const fight = simulate({ teamA: [{ id, cell: 8, ace: true }], teamB: [{ id, cell: 8, ace: true }], seed: 3, record: false });
    assert.ok([0, 1].includes(fight.winner), id);
  }
});

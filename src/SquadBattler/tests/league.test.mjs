/**
 * @file tests/league.test.mjs
 * @description The league: every lord's stable, the draw, moving pets between squads, and
 * how a match is won.   node --test src/SquadBattler/tests/league.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { CELLS, adjacentCells, cellsInFront, reachableCells, rowOf } from '../rules/grid.js';
import { aceCellOf, cellOf, sizeOf } from '../rules/formation.js';
import { adviceFor } from '../rules/builder.js';
import {
  benchPet, fillSquads, isMatch, isOver, lineup, newMatch, nextGame, placePet, readMatch, recordGame, scoreOf, shortSquads, swapOpponents, wonMatch,
} from '../rules/league.js';
import { simulate, unitDef } from '../rules/simulate.js';
import { statsAt } from '../rules/levels.js';
import { TUNING } from '../rules/tuning.js';
import { PETS, PET_IDS } from '../data/pets.js';
import { ENEMIES, VARIANT_IDS, WILD_IDS, levelIn, teamSlots } from '../data/enemies.js';
import { PET_STATS } from '../data/stats.js';
import { LADDER, LORDS, LORD_TEAMS, faceOf, recordOf, stableOf } from '../data/lords.js';
import { STANDINGS } from '../data/standings.js';
import { seasonFingerprint } from './fingerprint.mjs';
import { REGIONS, regionOf } from '../data/regions.js';

const LORD = LORDS[0].id;
const SEEDS = Array.from({ length: 300 }, (_, i) => i * 7919);
const ids = (squad) => Object.values(squad.cells);
/** Plays on with these results, filling squads as it goes. */
const playOut = (match, results) => results.reduce((m, won, i) => recordGame(fillSquads(m), { won, seed: i }), match);

test('there are ten lords, each with ten wild pets in two teams of five, and one Ace in each', () => {
  assert.equal(LORDS.length, 10);
  assert.equal(new Set(LORDS.map((l) => l.id)).size, 10);
  assert.equal(new Set(LORDS.map((l) => l.name)).size, 10);
  for (const lord of LORDS) {
    const stable = stableOf(lord);
    assert.equal(stable.length, 10, lord.name);
    assert.ok(stable.every((id) => ENEMIES[id]), `${lord.name} has an unknown pet`);
    for (const team of lord.teams) {
      assert.equal(sizeOf(team.cells), 5, `${lord.name}, ${team.name}`);
      assert.ok(Object.keys(team.cells).every((c) => CELLS.includes(Number(c))));
      assert.ok(Object.values(team.cells).includes(team.ace), `${lord.name}, ${team.name} needs its Ace on the field`);
      assert.equal(teamSlots(team).filter(({ ace }) => ace).length, 1, `${lord.name}, ${team.name}: one Ace, also with several of that pet`);
      assert.equal(team.level, lord.level);
    }
  }
});

test('all ten are a Lord or a Lady, and each goes by one name', () => {
  for (const { name } of LORDS) assert.match(name, /^(Lord|Lady) [A-Z][a-z]+$/);
  assert.equal(LORDS.at(-1).name, 'Lord Arshfec');
});

test('every lord is from Konga and keeps Kongan pets, all of them in play', () => {
  for (const id of [...PET_IDS, ...Object.keys(ENEMIES)]) assert.ok(REGIONS.includes(regionOf(id)), `${id} has no region`);
  for (const lord of LORDS) {
    const stable = stableOf(lord);
    assert.equal(lord.region, 'Konga', lord.name);
    for (const id of stable) assert.ok(regionOf(id) === 'Konga' && !ENEMIES[id].shelved, `${lord.name}, ${id}`);
  }
  // Nobody in play is left out, but for one variant: there are ten of those, and one lord has Cockatrice instead.
  const kept = new Set(LORDS.flatMap(stableOf));
  assert.deepEqual([...WILD_IDS, ...VARIANT_IDS].filter((id) => !kept.has(id)), ['punchadillo_creed']);
  // Cockatrice is kept for the two at the top. The other three of the newest are easy to come across.
  for (const id of ['jackalope', 'clay_pigeon', 'stellar_peacock']) assert.ok(LORDS.filter((lord) => stableOf(lord).includes(id)).length >= 3, id);
});

test('the first lords have the pets from the bottom of the tier list, and it climbs from there', () => {
  // Every lord has one pet of tier A, their own, so that one does not count here.
  const others = LORDS.map((lord) => stableOf(lord).filter((id) => !ENEMIES[id].variantOf));
  const strength = others.map((ids) => ids.reduce((n, id) => n + PET_STATS[id].power, 0) / ids.length);
  const third = (from, to) => strength.slice(from, to).reduce((n, x) => n + x, 0) / (to - from);
  assert.equal(Math.max(...strength), strength.at(-1));
  assert.ok(third(0, 3) < third(3, 6) && third(3, 6) < third(6, 10), strength.join(' '));
  // Crumb has nobody else from tier B or above, and no other pet of tier A is met in the first half.
  assert.ok(others[0].every((id) => PET_STATS[id].power < 5));
  for (const ids of others.slice(0, 6)) assert.ok(ids.every((id) => PET_STATS[id].power < 7));
  const low = others.map((ids) => ids.filter((id) => PET_STATS[id].power < 5).length);
  assert.ok(low.slice(0, 3).every((n) => n >= 7) && low.slice(6).every((n) => n <= 5), low.join(' '));
});

const inTeam = (team, id) => Object.values(team.cells).filter((other) => other === id).length;
/** Teams that do without a Tank because of what they are: nothing but cats, nothing but hogs, and three hounds with five heads between them. */
const NO_TANK = ['hollow-2', 'cinder-2', 'graves-3'];

test('the second team is built round the lord\'s variant, and the tiebreaker is the best of both', () => {
  const leads = LORDS.map(({ teams }) => teams[1].ace);
  assert.equal(new Set(leads).size, 10, 'nobody shares one');
  assert.deepEqual(leads.filter((id) => !ENEMIES[id].variantOf), ['cockatrice'], 'one lord has Cockatrice instead');
  for (const { name, teams: [first, second, decider] } of LORDS) {
    assert.ok(Object.values(first.cells).every((id) => !ENEMIES[id].variantOf && id !== second.ace), `${name}: the variant waits for the second team`);
    assert.equal(Object.values(second.cells).filter((id) => ENEMIES[id].variantOf || id === second.ace).length, 1, name);
    assert.equal(decider.ace, second.ace, name);
    assert.ok(inTeam(decider, first.ace) >= 1, `${name}: the first team's Ace is in the tiebreaker`);
  }
});

test('every banner shows the lord\'s own pet, in a colour of its own', () => {
  assert.deepEqual(LORDS.map(faceOf), LORDS.map(({ teams }) => teams[1].ace));
  const rgb = LORDS.map(({ colour }) => [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16)));
  rgb.forEach((a, i) => rgb.slice(i + 1).forEach((b, k) => assert.ok(Math.hypot(...a.map((x, n) => x - b[n])) > 60, `${LORDS[i].name} and ${LORDS[i + 1 + k].name} look alike`)));
  // An edited lord can have the variant in another team, or none.
  const [lord] = LORDS;
  assert.equal(faceOf({ teams: [lord.teams[1], lord.teams[0], lord.teams[0]] }), 'darkwing_duck');
  assert.equal(faceOf({ teams: [lord.teams[0], { ace: 'balto' }, lord.teams[0]] }), 'balto');
});

test('every team stands the same on both sides of the middle row, with its Tanks where they cover the frail', () => {
  for (const lord of LORDS) {
    lord.teams.forEach((team, i) => {
      const cells = Object.keys(team.cells).map(Number);
      for (const cell of cells) assert.ok(cells.includes(cell + 2 - 2 * rowOf(cell)), `${lord.name}, ${team.name}: nobody faces cell ${cell}`);
      const expected = NO_TANK.includes(`${lord.id}-${i + 1}`) ? ['No Tank, so nobody covers the others.'] : [];
      assert.deepEqual(adviceFor(team).slice(0, 1), expected, `${lord.name}, ${team.name}`);
      // No Healer or Support is on an island (the owner): in the open with nobody next to it.
      for (const cell of cells.filter((c) => ['HEALER', 'SUPPORT'].includes(unitDef(team.cells[c]).role) && !unitDef(team.cells[c]).variantOf)) {
        const shielded = cellsInFront(cell).some((c) => team.cells[c]) || adjacentCells(cell).some((c) => team.cells[c]);
        assert.ok(shielded, `${lord.name}, ${team.name}: ${team.cells[cell]}`);
      }
    });
  }
});

test('the teams the owner asked for are there, and a pet is only twice in a team where the owner likes it', () => {
  const pigs = ['bone_boar', 'emboar', 'watthog', 'cream_hog'];
  assert.ok(LORDS.some(({ teams }) => pigs.every((id) => inTeam(teams[1], id) === 1) && teams[1].ace === 'man_boar_pig'), 'every hog there is, with Man Boar Pig');
  assert.equal(inTeam(LORDS.find(({ id }) => id === 'bristle').teams[0], 'ironback_badger'), 3);
  assert.equal(inTeam(LORDS.find(({ id }) => id === 'hollow').teams[1], 'wild_cat'), 4);
  const doubled = LORDS.filter(({ teams }) => teams.slice(0, 2).some(({ cells }) => new Set(Object.values(cells)).size < 5)).map(({ id }) => id);
  assert.deepEqual(doubled, ['crumb', 'bristle', 'hollow', 'graves']);
  const champion = LORDS.at(-1).teams;
  assert.deepEqual(champion.map((team) => ['hellberus', 'cerberus'].map((id) => inTeam(team, id))), [[0, 2], [1, 0], [1, 2]]);
  for (const id of ['royal_grouse', 'cockatrice']) assert.equal(inTeam(champion[2], id), 1);
});

test('with several of one pet, the Ace is the one furthest in front, and then nearest the middle', () => {
  const trio = { 7: 'balto', 8: 'balto', 9: 'balto', 5: 'balto', 2: 'scruffy' };
  assert.equal(aceCellOf({ cells: trio, ace: 'balto' }), 8);
  assert.equal(aceCellOf({ cells: { 5: 'balto', 7: 'balto', 9: 'balto' }, ace: 'balto' }), 7);
  assert.equal(aceCellOf({ cells: trio, ace: 'scruffy' }), 2);
  for (const ace of [undefined, null, 'emboar']) assert.equal(aceCellOf({ cells: trio, ace }), null);
  assert.deepEqual(teamSlots({ cells: trio, ace: 'balto', level: 2 }).filter((u) => u.ace).map((u) => u.cell), [8]);
});

test('in The Sett no attack that picks a target can pick Jackalope while the badgers stand', () => {
  const { cells } = LORDS.find(({ id }) => id === 'bristle').teams[0];
  const teamB = teamSlots({ cells, level: 2, ace: 'ironback_badger' });
  const taken = new Set(Object.keys(cells).map(Number));
  const badgers_ = [...taken].filter((c) => cells[c] === 'ironback_badger');
  for (const reach of ['melee', 'ranged', 'hybrid']) {
    const reached = reachableCells(reach, taken);
    for (const cell of reached.filter((c) => cells[c] === 'jackalope')) assert.ok(adjacentCells(cell).some((c) => badgers_.includes(c) && reached.includes(c)), `${reach}, ${cell}`);
  }
  let aimed = 0;
  for (let seed = 0; seed < 40; seed += 1) {
    const { beats } = simulate({ teamA: ['fluffy', 'fuzzy', 'lovey', 'syrup', 'dovey'].map((id, i) => ({ id, cell: [4, 8, 9, 1, 2][i], level: 3 })), teamB, seed });
    for (const { type, special, target, units, actor, astray } of beats) {
      const badgers = units.filter((u) => u.id === 'ironback_badger' && u.alive && !u.away && u.cell === Number(u.uid[1]));
      if (type !== 'windup' || special || astray || actor[0] !== 'a' || badgers.length < 3 || units.some((u) => u.side === 1 && (!u.alive || u.away || u.cell !== Number(u.uid[1])))) continue;
      const goal = units.find((u) => u.uid === target);
      if (goal.id === 'jackalope' && goal.cell === Number(goal.uid[1])) assert.fail(`${actor} went for ${target} with seed ${seed}`);
      aimed += 1;
    }
  }
  assert.ok(aimed > 200, `${aimed}`);
});

test('Cupig leads Cream Supreme, and it is not the lord with the pigs who has it', () => {
  const owners = LORDS.filter((lord) => lord.teams.some((team) => inTeam(team, 'cupig')));
  assert.deepEqual(owners.map(({ id }) => id), ['applewhite']);
  assert.deepEqual([owners[0].teams[1].name, owners[0].teams[1].ace], ['Cream Supreme', 'cupig']);
});

test('the lowest four lords average about level 2, nobody is above the champion, and the farm pets fight at their own', () => {
  const averages = LORDS.map((lord) => stableOf(lord).reduce((n, id) => n + levelIn(lord, id), 0) / 10);
  for (const average of averages.slice(0, 4)) assert.ok(average >= 1.7 && average <= 2.3, String(averages));
  assert.equal(Math.max(...averages), averages.at(-1));
  assert.deepEqual(PET_IDS.filter((id) => PETS[id].level !== 1).map((id) => [id, PETS[id].level]).sort(), [['fluffy', 2], ['fuzzy', 2]]);
  const [own] = simulate({ teamA: [{ id: 'fuzzy', cell: 8 }], teamB: [{ id: 'balto', cell: 8 }], seed: 1 }).stats;
  assert.equal(own.maxHp, statsAt(unitDef('fuzzy'), 2).hp);
});

test('a few pets can be better trained than the rest of their stable, and fight at that level', () => {
  for (const lord of LORDS) {
    for (const [id, level] of Object.entries(lord.raised)) assert.ok(stableOf(lord).includes(id) && level > lord.level, `${lord.name}, ${id}`);
  }
  const [, team] = LORDS[0].teams;
  const levels = Object.fromEntries(teamSlots(team).map(({ id, level }) => [id, level]));
  assert.deepEqual([levels.mega_chicken, levels.bellybummer], [LORDS[0].raised.mega_chicken, LORDS[0].level]);
});

test('every Ace is better trained than the lord\'s usual pet', () => {
  for (const lord of LORDS) for (const team of lord.teams) assert.ok(levelIn(team, team.ace) > lord.level, `${lord.name}, ${team.ace}`);
});

test('the tiebreaker team takes five of the stable, from both teams', () => {
  for (const lord of LORDS) {
    const [first, second, decider] = lord.teams.map((t) => Object.values(t.cells));
    const spare = stableOf(lord);
    for (const id of decider) assert.ok(spare.includes(id) && spare.splice(spare.indexOf(id), 1), `${lord.name} has no ${id} left`);
    const enough = (team) => decider.every((id) => decider.filter((x) => x === id).length <= team.filter((x) => x === id).length);
    for (const team of [first, second]) assert.ok(!enough(team), `${lord.name} takes everyone from one team`);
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
    // As the fight begins: honey can raise it later.
    const aces = fight.beats[0].units.filter((s) => s.side === side && s.ace);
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

test('filling makes two squads of five, and one of the eleven farm pets sits it out', () => {
  const match = newMatch(LORD, 12);
  assert.deepEqual(shortSquads(match).map((s) => s.short), [3, 3]);
  const full = fillSquads(match);
  assert.deepEqual(shortSquads(full), []);
  assert.equal(new Set(full.squads.flatMap(ids)).size, 10);
  assert.equal(PET_IDS.length, 11);
  for (const seed of SEEDS.slice(0, 60)) assert.ok(fillSquads(newMatch(LORD, seed)).squads.flatMap(ids).includes('fruit_punch'), 'and never the strongest');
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

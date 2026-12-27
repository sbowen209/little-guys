/**
 * @file tests/home.test.mjs
 * @description Home Field Advantage: which squares are special, and that each does what it says, for whoever
 * stands on it and nobody else.   node --test src/SquadBattler/tests/home.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../../Pets/engine/rng.js';
import { GROUND } from '../data/ground.js';
import { drawHome, groundUnder, homeFor, isBadGround, isHome, offBadGround } from '../rules/home.js';
import { fillSquads, isMatch, lineup, newMatch, readMatch, recordGame } from '../rules/league.js';
import { simulate } from '../rules/simulate.js';
import { statsAt } from '../rules/levels.js';
import { sizeOf } from '../rules/formation.js';
import { PETS, SUGGESTED } from '../data/pets.js';
import { LORDS, LORD_TEAMS } from '../data/lords.js';
import { teamSlots } from '../data/enemies.js';

const HOMES = Array.from({ length: 400 }, (_, seed) => drawHome(createRng(seed)));
const LORD = LORDS[0].id;
/** Not Balto: that one always strikes first. */
const FOES = teamSlots({ cells: { 8: 'bone_boar', 7: 'emboar', 1: 'watthog', 2: 'mosstiff' }, level: 1 });
const SQUAD = { 8: 'fuzzy', 9: 'fruit_punch', 1: 'fluffy', 3: 'syrup' };
/** The same squad with one kind of square under everybody, so its pets cannot leave it. */
const everywhere = (key) => Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map((cell) => [cell, key]));
const fights = (key, count = 60) => Array.from({ length: count }, (_, seed) => simulate({ teamA: teamSlots({ cells: SQUAD, level: 1, ...(key && { home: everywhere(key) }) }), teamB: FOES, seed }));
const sum = (list, value) => list.reduce((n, item) => n + value(item), 0);
const PLAIN = fights(null);

test('three squares are special: two good and one bad, about three different things', () => {
  for (const home of HOMES) {
    const squares = Object.values(home).map((key) => GROUND[key]);
    assert.equal(squares.length, 3);
    assert.equal(squares.filter(({ good }) => good).length, 2);
    assert.equal(new Set(squares.map(({ sort }) => sort)).size, 3);
    assert.ok(isHome(home));
  }
  const all = new Set(HOMES.flatMap((home) => Object.entries(home).map(([cell, key]) => `${cell}${key}`)));
  assert.equal(all.size, 9 * Object.keys(GROUND).length, 'any square can be anything');
  for (const bad of [null, {}, { 1: 'clover' }, { ...HOMES[0], 10: 'clover' }, { 1: 'clover', 2: 'spring', 3: 'constructor' }]) assert.equal(isHome(bad), false);
});

test('every sort of square has a good and a bad one', () => {
  const sorts = [...new Set(Object.values(GROUND).map(({ sort }) => sort))];
  for (const sort of sorts) assert.deepEqual(Object.values(GROUND).filter((g) => g.sort === sort).map(({ good }) => good).sort(), [false, true]);
});

test('every squad of a match has its own squares, known before you place anyone, and nobody is put on a bad one', () => {
  for (let seed = 0; seed < 150; seed += 1) {
    let match = newMatch(LORD, seed);
    match = fillSquads(recordGame(recordGame(fillSquads(match), { won: true, seed }), { won: false, seed }));
    assert.equal(match.squads.length, 3);
    for (const { home, cells } of match.squads) {
      assert.ok(isHome(home));
      assert.equal(sizeOf(cells), 5);
      assert.ok(Object.keys(cells).every((cell) => !isBadGround(home, cell)));
    }
    assert.ok(isMatch(match));
    assert.deepEqual(readMatch(JSON.parse(JSON.stringify(match))), match);
    for (const index of [0, 1, 2]) {
      const { teamA, teamB } = lineup(match, index);
      assert.ok(teamA.every((u) => u.home === match.squads[index].home));
      assert.ok(teamB.every((u) => !u.home), 'the lords have none');
    }
  }
});

test('a match from before there were special squares gets some, but not for a game that has been played', () => {
  const now = recordGame(fillSquads(newMatch(LORD, 5)), { won: true, seed: 5 });
  const old = { ...now, squads: now.squads.map(({ home: _, ...squad }) => squad) };
  assert.equal(isMatch(old), false);
  const read = readMatch(old);
  assert.ok(isMatch(read));
  assert.equal(read.squads[0].home, undefined);
  assert.ok(isHome(read.squads[1].home));
  assert.deepEqual(readMatch(old), read, 'the same ones every time');
  assert.equal(isMatch({ ...now, squads: now.squads.map((s) => ({ ...s, home: { 1: 'gone' } })) }), false);
});

test('a team you fight again has the same squares, and a suggested squad keeps off the bad one', () => {
  for (const { id } of LORD_TEAMS) {
    assert.deepEqual(homeFor(id), homeFor(id));
    const cells = offBadGround(SUGGESTED, homeFor(id));
    assert.deepEqual(Object.values(cells).sort(), Object.values(SUGGESTED).sort());
    assert.ok(Object.keys(cells).every((cell) => !isBadGround(homeFor(id), cell)));
  }
  assert.ok(new Set(LORD_TEAMS.map(({ id }) => JSON.stringify(homeFor(id)))).size > 25);
  assert.equal(offBadGround(SUGGESTED, undefined), SUGGESTED);
});

test('power and cover change every attack by what they say', () => {
  /** The first blow of a fight, before anything else has gone differently. */
  const firstBlow = (key, side) => {
    const pairs = fights(key).map((fight, i) => [fight, PLAIN[i]].map(({ beats }) => {
      const beat = beats.find(({ type }) => type === 'impact');
      return beat.actor[0] === 'ab'[side] && beat.hits.find(({ uid }) => uid === beat.target)?.damage;
    })).filter(([a, b]) => a > 25 && b > 25);
    assert.ok(pairs.length > 10);
    return sum(pairs, ([a, b]) => a / b) / pairs.length;
  };
  const near = (value, wanted) => assert.ok(Math.abs(value - wanted) < 0.02, `${value} is not ${wanted}`);
  near(firstBlow('high_ground', 0), 1.15);
  near(firstBlow('soft_sand', 0), 0.85);
  near(firstBlow('hay_bales', 1), 0.85);
  near(firstBlow('open_ground', 1), 1.15);
  near(firstBlow('high_ground', 1), 1);
  near(firstBlow('hay_bales', 0), 1);
});

test('clover heals and brambles hurt at the end of a round, by a share of full health', () => {
  const change = (key, field) => {
    const seen = [];
    for (const { beats } of fights(key, 20)) {
      const end = beats.find(({ type, hits }) => type === 'roundEnd' && hits.some((h) => h.uid[0] === 'a' && h[field] && !h.statuses.length));
      const hit = end?.hits.find((h) => h.uid[0] === 'a' && h[field] && !h.statuses.length);
      if (hit) seen.push([hit[field], end.units.find((u) => u.uid === hit.uid)]);
    }
    assert.ok(seen.length > 5);
    return seen;
  };
  for (const [heal, { hp, maxHp }] of change('clover', 'heal')) assert.ok(heal === Math.round(maxHp * 0.02) || hp === maxHp);
  for (const [damage, { maxHp }] of change('brambles', 'damage')) assert.equal(damage, Math.round(maxHp * 0.02));
});

test('a spring fills special charge and a dry well drains it, and never below nothing', () => {
  /** For every turn a pet of yours takes, because the fights are not equally long. */
  const specials = (list) => sum(list, ({ beats }) => beats.filter(({ type, special, actor }) => type === 'windup' && special && actor[0] === 'a').length) / sum(list, ({ stats }) => sum(stats.filter(({ side }) => side === 0), ({ actions }) => actions));
  assert.ok(specials(fights('spring')) > specials(PLAIN) * 1.1);
  const dry = fights('dry_well');
  assert.ok(specials(dry) < specials(PLAIN) * 0.9);
  for (const { beats } of dry) for (const { units } of beats) assert.ok(units.every(({ charge }) => charge >= 0 && charge <= 100));
});

test('a square only works for who stands on it now: a pet that is moved leaves it behind', () => {
  const home = { 8: 'clover', 1: 'spring', 5: 'brambles' };
  // Fish Sticks send whoever they hit to another cell.
  const teamB = [8, 5, 2].map((cell) => ({ id: 'fish_sticks', cell, level: 1 }));
  let [moved, stood] = [0, 0];
  for (let seed = 0; seed < 40; seed += 1) {
    const { beats } = simulate({ teamA: teamSlots({ cells: { 8: 'lovey', 1: 'fluffy', 5: 'fuzzy' }, level: 1, home }), teamB, seed });
    const ends = beats.filter(({ type }) => type === 'roundEnd');
    for (const { hits, units } of ends) {
      for (const { uid, statuses } of hits) {
        const unit = units.find((u) => u.uid === uid);
        if (!statuses.includes('charged')) continue;
        assert.equal(unit.side, 0);
        assert.equal(groundUnder(home, unit.cell), GROUND.spring);
        stood += 1;
        moved += uid !== 'a1';
      }
    }
  }
  assert.ok(stood > 20 && moved > 5, `${stood}, ${moved} by another pet`);
});

test('a pet that stands on nothing special fights as it always did', () => {
  // Nobody on this side can leave the frontline, and nobody else is ever moved there.
  const home = { 4: 'high_ground', 5: 'clover', 6: 'brambles' };
  const cells = { 7: 'fuzzy', 8: 'fruit_punch', 9: 'celery' };
  const teamB = teamSlots({ cells: { 8: 'emboar', 1: 'fluffy', 2: 'mosstiff' }, level: 1 });
  for (let seed = 0; seed < 30; seed += 1) {
    const [with_, without] = [home, undefined].map((h) => simulate({ teamA: teamSlots({ cells, level: 1, home: h }), teamB, seed }));
    assert.deepEqual(with_, without);
  }
  assert.equal(statsAt(PETS.fuzzy).hp, simulate({ teamA: teamSlots({ cells, level: 1, home }), teamB, seed: 1 }).stats[0].maxHp, 'squares never change the stats on a card');
});

/**
 * @file tests/rules.test.mjs
 * @description Checks the core rules, first on the grid itself and then by reading
 * the beats of many random fights.   node --test src/SquadBattler/tests/
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { CELLS, adjacentCells, areAdjacent, canReach, cellsBehind, cellsInFront, columnOf, depthOf, rowOf, shapeCells } from '../rules/grid.js';
import { simulate, unitDef } from '../rules/simulate.js';
import { averageLevel, flat, statsAt } from '../rules/levels.js';
import { averageShare, chanceOf, damageShare, roll } from '../rules/dice.js';
import { typeMultiplier } from '../rules/types.js';
import { TUNING } from '../rules/tuning.js';
import { stagnationAt } from '../rules/stagnation.js';
import { createRng } from '../../Pets/engine/rng.js';
import { SPECIES } from '../../Pets/data/species.js';
import { PETS, PET_CARDS, PET_IDS } from '../data/pets.js';
import { ENEMIES, SHELVED_IDS, teamSlots } from '../data/enemies.js';
import { HEROES } from '../data/heroes.js';
import { TEAMS } from './teams.mjs';
import { PAIR_POWER, PET_STATS } from '../data/stats.js';
import { MEASURED } from '../data/measured.js';
import { PLACEMENTS } from '../data/placements.js';
import { tierFingerprint } from './fingerprint.mjs';
import { FIELD, GUESTS, mixer, sensible } from './mixed.mjs';
import { SEATS } from './seats.js';
import { DECOYS } from '../data/decoys.js';
import { MINIONS } from '../data/minions.js';
import { ROLES, chargeEdge, damageEdge } from '../data/roles.js';
import { PASSIVES, textOf } from '../data/passives.js';
import { RANDOM_BUFFS, RANDOM_DEBUFFS, STATUSES, isDebuff } from '../data/statuses.js';

const FIGHTS = 3000;
const sorted = (list) => [...list].sort((a, b) => a - b);

const randomTeam = (rng, pool, size) => {
  const ids = [...pool];
  const cells = [...CELLS];
  return Array.from({ length: size }, () => ({
    id: ids.splice(Math.floor(rng.float() * ids.length), 1)[0],
    cell: cells.splice(Math.floor(rng.float() * cells.length), 1)[0],
  }));
};

/** Made for the first test that reads them, so a run of only the others is quick. */
let played = null;
const fights = () => (played ??= (() => {
  const rng = createRng(20261224);
  return Array.from({ length: FIGHTS }, (_, i) => {
    const teamA = randomTeam(rng, PET_IDS, 1 + Math.floor(rng.float() * 5));
    const pick = i % (TEAMS.length + 2);
    const teamB = pick < TEAMS.length ? teamSlots(TEAMS[pick])
      : pick === TEAMS.length ? randomTeam(rng, PET_IDS, 1 + Math.floor(rng.float() * 5))
        : randomTeam(rng, Object.keys(ENEMIES), 1 + Math.floor(rng.float() * 5));
    return simulate({ teamA, teamB, seed: i });
  });
})());

const eachBeat = (visit) => {
  for (const fight of fights()) fight.beats.forEach((beat, i) => visit(beat, fight.beats[i - 1], fight));
};
/** The cell a unit stands in now. It can differ from the one it started in. */
const cellNow = (beat, uid) => beat.units.find((u) => u.uid === uid).cell;
/** What a hit would have done with a roll of 10, so luck does not blur a comparison. */
const evened = (hit) => (hit.damage + hit.blocked) / damageShare(hit.roll.kept);
const occupiedOn = (beat, side) => new Set(beat.units.filter((u) => u.side === side && u.alive && !u.away).map((u) => u.cell));
/** Is this beat part of the last turn of whoever acts in it? That one comes on top, and out of order. */
const isLast = (beat) => Boolean(beat.actor && beat.units.find((u) => u.uid === beat.actor).fading);
/** Someone's turn: it does something, or it cannot. */
const isTurn = (beat) => beat.type === 'stunned' || beat.turn || beat.name === 'Nobody left to face' || ((['windup', 'miss'].includes(beat.type) || ['Outfoxed', 'Friendly Fire'].includes(beat.name)) && !beat.again && !beat.called);

test('rows, columns, in front and behind match the drawing', () => {
  assert.deepEqual(CELLS.filter((c) => rowOf(c) === rowOf(1)), [1, 4, 7]);
  assert.deepEqual(CELLS.filter((c) => columnOf(c) === 'front'), [7, 8, 9]);
  assert.deepEqual(CELLS.filter((c) => columnOf(c) === 'back'), [1, 2, 3]);
  assert.deepEqual(cellsInFront(1), [4, 7]);
  assert.deepEqual(cellsBehind(8), [2, 5]);
  assert.deepEqual(sorted(adjacentCells(5)), [2, 4, 6, 8]);
  assert.deepEqual(sorted(adjacentCells(1)), [2, 4]);
});

test('shapes cover the right cells', () => {
  assert.deepEqual(sorted(shapeCells('splash', 5)), [2, 4, 5, 6, 8]);
  assert.deepEqual(sorted(shapeCells('splash', 7)), [4, 7, 8]);
  assert.deepEqual(sorted(shapeCells('row', 8)), [2, 5, 8]);
  assert.deepEqual(sorted(shapeCells('column', 8)), [7, 8, 9]);
  assert.deepEqual(shapeCells('pierce', 8), [8, 5]);
  assert.deepEqual(shapeCells('pierce', 2), [2]);
  assert.deepEqual(sorted(shapeCells('cross', 5)), [1, 3, 5, 7, 9]);
  assert.deepEqual(sorted(shapeCells('saber', 2)), [1, 3, 5, 7, 9]);
  assert.deepEqual(sorted(shapeCells('chain', 7, { occupied: new Set([7, 4, 3]) })), [4, 7]);
  assert.deepEqual(shapeCells('fork', 8, { occupied: new Set([8, 5]) }), [8, 5]);
  assert.deepEqual(shapeCells('fork', 8, { occupied: new Set([8, 1]) }), [8]);
  assert.deepEqual(shapeCells('twin', 8, { occupied: new Set([8, 7, 4]) }), [8, 7]);
  assert.deepEqual(shapeCells('twin', 3, { occupied: new Set([3, 2]) }), [3, 2]);
  assert.deepEqual(shapeCells('twin', 3, { occupied: new Set([3, 2, 5]) }), [3], 'someone stands in front of the one beside it');
  assert.equal(shapeCells('all', 5).length, 9);
});

test('a full row hides its middle unit; a unit alone in its row is open to both', () => {
  const full = new Set([2, 5, 8]);
  assert.equal(canReach('melee', 5, full), false);
  assert.equal(canReach('ranged', 5, full), false);
  assert.equal(canReach('hybrid', 5, full), true);
  assert.equal(canReach('melee', 8, full), true);
  assert.equal(canReach('ranged', 2, full), true);
  const alone = new Set([5]);
  assert.equal(canReach('melee', 5, alone) && canReach('ranged', 5, alone), true);
});

test('a knocked-out unit stops covering the unit behind it', () => {
  assert.equal(canReach('melee', 5, new Set([5, 8])), false);
  assert.equal(canReach('melee', 5, new Set([5])), true);
});

test('type chart matches the prompt, and counts for half as much when an attack is physical', () => {
  for (const [a, b] of [['FIRE', 'EARTH'], ['EARTH', 'AIR'], ['AIR', 'WATER'], ['WATER', 'FIRE'], ['SHADOW', 'SPIRIT'], ['SPIRIT', 'SHADOW']]) {
    assert.deepEqual([typeMultiplier(a, b, 'affinity'), typeMultiplier(a, b, 'physical')], [1.2, 1.1], `${a} beats ${b}`);
  }
  assert.deepEqual([typeMultiplier('AIR', 'EARTH', 'affinity'), typeMultiplier('AIR', 'EARTH', 'physical')], [0.8, 0.9]);
  assert.equal(typeMultiplier('FIRE', 'AIR', 'affinity'), 1);
  for (const [id, { attackType, defenceType, kind }] of Object.entries({ ...PETS, ...ENEMIES })) assert.ok(attackType !== 'PHYSICAL' && defenceType && ['physical', 'affinity'].includes(kind), id);
});

test('no unit acts twice in a round, and everyone standing gets a turn', () => {
  for (const fight of fights()) {
    let acted = new Map();
    let units = null;
    const closeRound = () => {
      if (units) for (const u of units) if (u.alive && !u.decoy && !exiled.has(u.uid)) assert.equal(acted.get(u.uid), 1, `${u.uid} never acted`);
    };
    /** Whoever was in Perdition may have missed its turn. */
    let exiled = new Set();
    for (const beat of fight.beats) {
      if (beat.type === 'round') { closeRound(); acted = new Map(); exiled = new Set(); }
      for (const u of beat.units) if (u.away) exiled.add(u.uid);
      // Whoever Foxy fooled has acted, and Foxy has not.
      const actor = beat.fooled ?? beat.actor;
      if (isTurn(beat) && !isLast({ ...beat, actor })) {
        const count = (acted.get(actor) ?? 0) + 1;
        assert.equal(count, 1, `${actor} acted twice in round ${beat.round}`);
        acted.set(actor, count);
      }
      units = beat.units;
    }
  }
});

test('the teams swap after every action while both still have someone to act', () => {
  for (const fight of fights()) {
    let last = null;
    let before = null;
    for (const beat of fight.beats) {
      // A Mortal Wound can turn its own Lifebloom against it: then that was its turn.
      if (beat.name === 'Lifebloom' && beat.hits.some((h) => h.uid === beat.actor && h.ko)) last = beat.actor[0] === 'a' ? 0 : 1;
      const actor = beat.fooled ?? beat.actor;
      const goesFirst = actor && unitDef(beat.units.find((u) => u.uid === actor).id).passives.includes('kill_command');
      if (isTurn(beat) && !isLast({ ...beat, actor })) {
        const side = actor[0] === 'a' ? 0 : 1;
        // With Ice Mane on one side only, that one goes as a whole.
        const [ice, noIce] = [0, 1].map((s) => before.some((u) => u.side === s && u.alive && !u.away && u.id === 'ice_mane'));
        if (side === last && !goesFirst && ice === noIce) {
          const waiting = before.filter((u) => u.side !== side && u.alive && !u.away && !u.acted && !u.status.slow);
          assert.equal(waiting.length, 0, 'a team went twice while the other was still waiting');
        }
        last = side;
      }
      before = beat.units;
    }
  }
});

test('melee never picks a covered unit and ranged never picks one with a unit behind it', () => {
  let melee = 0;
  let ranged = 0;
  eachBeat((beat, previous) => {
    // A storm has no target yet, and neither has a special that is about to hit nobody.
    if (beat.type !== 'windup' || ['support', 'storm'].includes(beat.move.attack) || !beat.target) return;
    const cell = cellNow(beat, beat.target);
    const standing = occupiedOn(previous, beat.cellSide);
    assert.ok(standing.has(cell), 'target was already down');
    if (beat.astray || beat.feel) return; // A Distracted unit can hit anyone by mistake, and so can one that cannot see.
    if (beat.again && previous.name === 'Nine Lives') return; // A second blow follows whoever just leapt away from the first.
    if (beat.units.find((u) => u.uid === beat.actor).status.taunt) return; // And a Taunted one has to get to whoever it was.
    if (beat.move.attack === 'melee') { melee += 1; assert.ok(!cellsInFront(cell).some((c) => standing.has(c))); }
    if (beat.move.attack === 'ranged') { ranged += 1; assert.ok(!cellsBehind(cell).some((c) => standing.has(c))); }
  });
  assert.ok(melee > 1000 && ranged > 1000, `only ${melee} melee and ${ranged} ranged attacks were checked`);
});

test('only units inside the lit cells are hurt by an attack', () => {
  eachBeat((beat) => {
    if (beat.type !== 'impact' || beat.move.attack === 'support') return;
    for (const hit of beat.hits.filter((h) => h.damage + h.blocked > 0)) {
      const side = hit.uid[0] === 'a' ? 0 : 1;
      if (side === beat.cellSide) assert.ok(beat.cells.includes(cellNow(beat, hit.uid)));
      else assert.ok(hit.uid === beat.actor || hit.uid === beat.thrown, 'only the attacker can be hurt back, or an ally that was thrown');
    }
  });
});

test('a unit has one attack, wherever it stands', () => {
  eachBeat((beat) => {
    if (beat.type !== 'windup' || beat.special) return;
    const def = unitDef(beat.units.find((u) => u.uid === beat.actor).id);
    assert.equal(beat.move, def.attack);
    assert.equal(beat.move.attack, def.reach);
    assert.ok(['melee', 'ranged', 'hybrid'].includes(def.reach));
  });
});

test('every fight ends with exactly one squad standing, well inside the limit', () => {
  let longest = 0;
  for (const fight of fights()) {
    longest = Math.max(longest, fight.rounds);
    assert.ok(fight.winner === 0 || fight.winner === 1);
    const last = fight.beats.at(-1);
    assert.equal(last.type, 'end');
    assert.equal(last.units.some((u) => u.side !== fight.winner && u.alive), false);
    assert.equal(last.units.some((u) => u.side === fight.winner && u.alive), true);
  }
  assert.ok(longest < TUNING.ROUND_LIMIT / 2, `longest fight took ${longest} rounds`);
});

test('health stays between 0 and max, and the dead stay down', () => {
  eachBeat((beat, previous) => {
    beat.units.forEach((u, i) => {
      assert.ok(u.hp >= 0 && u.hp <= u.maxHp);
      // Whoever is on a last turn is up without any.
      assert.equal(u.alive && !u.fading, u.hp > 0);
      const was = previous?.units[i];
      // Only a last turn, one that has just won the fight, and an egg bring anyone back.
      if (was && !was.alive && !was.fading && !was.egg) assert.equal(u.alive, false);
    });
  });
});

test('the same seed gives the same fight, recorded or not', () => {
  const teamA = [{ id: 'fluffy', cell: 2 }, { id: 'lovey', cell: 8 }, { id: 'dovey', cell: 5 }];
  const teamB = teamSlots(TEAMS[2]);
  for (let seed = 0; seed < 200; seed += 1) {
    const one = simulate({ teamA, teamB, seed });
    const two = simulate({ teamA, teamB, seed });
    const quiet = simulate({ teamA, teamB, seed, record: false });
    assert.deepEqual(one, two);
    assert.deepEqual(one.stats, quiet.stats);
  }
});

/* ── STAGNATION ──────────────────────────────────────────────────── */

const SLOW = [{ id: 'milk_truck', cell: 8 }, { id: 'lovey', cell: 7 }, { id: 'dovey', cell: 4 }, { id: 'mosstiff', cell: 5 }, { id: 'birthday_phoenix', cell: 2 }];
/** Healers and tanks against a copy of themselves: the slowest fights there are. */
let dragged = null;
const slowFights = () => (dragged ??= Array.from({ length: 300 }, (_, seed) => simulate({ teamA: SLOW, teamB: SLOW, seed })));

test('Stagnation begins after round 10 and grows every round', () => {
  assert.deepEqual([1, 10, 11, 12, 14].map((round) => stagnationAt(round).level), [0, 0, 1, 2, 4]);
  assert.deepEqual(stagnationAt(10), { level: 0, starts: 11, fade: 0, hits: 1 });
  for (let round = 11; round < TUNING.ROUND_LIMIT; round += 1) {
    const [now, next] = [stagnationAt(round), stagnationAt(round + 1)];
    assert.ok(next.hits > now.hits && next.fade >= now.fade && next.fade < 1, `round ${round}`);
  }
  eachBeat((beat) => assert.deepEqual(beat.stagnation, stagnationAt(beat.round)));
});

test('Stagnation ends even the slowest fights well inside the limit, with one winner', () => {
  const rounds = slowFights().map((fight) => {
    assert.ok(fight.winner === 0 || fight.winner === 1);
    assert.equal(fight.stats.some((s) => s.alive && s.side !== fight.winner), false);
    return fight.rounds;
  });
  assert.ok(Math.min(...rounds) > TUNING.STAGNATION.AFTER, 'these are meant to be slow');
  assert.ok(Math.max(...rounds) <= TUNING.STAGNATION.AFTER + 25, `the longest took ${Math.max(...rounds)} rounds`);
});

test('Stagnation weakens healing and new shields, wherever they come from', () => {
  const most = { heal: {}, shield: {} };
  for (const { beats } of slowFights()) for (const beat of beats) {
    const { level } = beat.stagnation;
    const keep = (key, amount) => { most[key][level] = Math.max(most[key][level] ?? 0, amount); };
    if (beat.type === 'hearts') keep('heal', beat.hits[0].heal);
    if (beat.type === 'impact' && beat.move.shield) for (const hit of beat.hits) keep('shield', hit.shield);
  }
  for (const [key, full] of [['heal', most.heal[0]], ['shield', most.shield[0]]]) {
    for (const level of [0, 1, 2, 3, 4]) assert.equal(most[key][level], Math.round(full * (1 - stagnationAt(TUNING.STAGNATION.AFTER + level).fade)), `${key} at level ${level}`);
  }
});

test('at the end of a stagnant round shields fade, and nobody loses health to it', () => {
  let spared = 0;
  let faded = 0;
  for (const { beats } of slowFights()) beats.forEach((beat, i) => {
    if (beat.type !== 'roundEnd' || beats[i + 1]?.type === 'end') return;
    const { level, fade } = beat.stagnation;
    beat.units.forEach((unit, n) => {
      const before = beats[i - 1].units[n];
      // Milk Truck's own healing at the end of the round would blur the count.
      if (!unit.alive || unit.id === 'milk_truck' || ['burn', 'poison', 'bleed'].some((key) => before.status[key])) return;
      const lost = before.hp + before.shield - unit.hp - unit.shield;
      if (!level) { assert.equal(lost, 0, 'nothing happens before it begins'); return; }
      const shield = Math.floor(before.shield * (1 - fade));
      assert.deepEqual([unit.hp, unit.shield], [before.hp, shield]);
      assert.equal(beat.hits.find((h) => h.uid === unit.uid)?.broke ?? 0, before.shield - shield, 'and the screen can show it');
      spared += 1;
      if (before.shield) faded += 1;
    });
  });
  assert.ok(spared > 1000 && faded > 100, `${spared} spared, ${faded} shields`);
});

test('hits grow with Stagnation', () => {
  const hits = {};
  for (let seed = 0; seed < 500; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'milk_truck', cell: 8 }], teamB: [{ id: 'milk_truck', cell: 8 }], seed });
    for (const beat of beats) {
      const hit = beat.type === 'impact' && !beat.special && beat.hits.find((h) => h.uid !== beat.actor && !h.ko);
      if (hit) (hits[beat.stagnation.level] ??= []).push(evened(hit));
    }
  }
  const mean = (list) => list.reduce((n, x) => n + x, 0) / list.length;
  for (const level of [1, 2]) assert.ok(Math.abs(mean(hits[level]) / mean(hits[0]) - (1 + level * TUNING.STAGNATION.STEP)) < 0.05, `level ${level}`);
});

/* ── ROLES, DEFENCES AND SPECIAL CHARGE ──────────────────────────── */

/** Average damage of the first hit `attacker` lands on a lone `target`. */
const firstHit = (attacker, target) => {
  let total = 0;
  for (let seed = 0; seed < 300; seed += 1) {
    const fight = simulate({ teamA: [attacker], teamB: [{ id: target, cell: 5 }], seed });
    total += fight.beats.find((b) => b.type === 'impact' && b.actor[0] === 'a').hits.filter((h) => h.uid === 'b5').reduce((sum, h) => sum + evened(h), 0);
  }
  return total / 300;
};

test('every pet has a card, a row of stats and a plain description', () => {
  /** Not in the Pet Battler, but in its designer's notes. */
  const NEW = ['cream_hog', 'ironback_badger', 'solar_mane', 'royal_grouse', 'jackalope', 'clay_pigeon', 'cockatrice', 'stellar_peacock'];
  for (const [id, { variantOf }] of Object.entries(ENEMIES)) assert.ok(NEW.includes(variantOf ?? id) || SPECIES[variantOf ?? id], `${id} is not a Pet Battler species, or a variant of one`);
  const everyone = { ...PETS, ...ENEMIES };
  /** Pets whose notes give them another type than the Pet Battler does. */
  const RETYPED = ['bone_boar', 'felightning', 'famine_wolf', 'wild_cat'];
  assert.deepEqual(Object.keys(PET_STATS).sort(), Object.keys(everyone).sort());
  for (const [id, unit] of Object.entries(everyone)) {
    const card = PET_CARDS[id] ?? SPECIES[id];
    // Thunder Mane was a Stunner, as Thunder Lion, and Dovey is a Healer in the notes.
    assert.equal(unit.role !== card.role, ['thunder_lion', 'dovey'].includes(id), id);
    assert.equal(unit.hearts > 0, unit.role === 'HEALER', `${id}: only a Healer has an amount for its Heal Charges`);
    assert.equal(unit.defenceType !== card.typing.defensive, RETYPED.includes(id), id);
    const { power, stats } = PET_STATS[id];
    for (const [key, value] of Object.entries(stats)) assert.ok(unit[key] === value && Number.isInteger(value) && value > 0, `${id} ${key}`);
    assert.ok(power >= 1 && power <= 10, id);
    assert.ok(unit.about.length < 200 && unit.about.split('. ').length <= 2, `${id}: one or two sentences`);
  }
});

test('the words in the notes are a guide, so pets do not all have the same numbers', () => {
  const lines = Object.entries(PET_STATS).filter(([id]) => !ENEMIES[id]?.variantOf);
  for (const [id, { stats }] of lines) assert.ok(Math.abs(stats.physDef - stats.affDef) >= 4, `${id} defends as well against both: ${stats.physDef} and ${stats.affDef}`);
  for (const key of ['hp', 'atk', 'physDef', 'affDef', 'spc']) {
    const shared = Object.groupBy(lines, ([, { stats }]) => stats[key]);
    for (const [value, same] of Object.entries(shared)) assert.ok(same.length <= 3, `${key} ${value} is shared by ${same.map(([id]) => id).join(', ')}`);
  }
  const healers = Object.values({ ...PETS, ...ENEMIES }).filter(({ role }) => role === 'HEALER').map(({ hearts }) => hearts);
  assert.equal(new Set(healers).size, healers.length, 'every Healer heals for an amount of its own');
});

test('the tier list was measured with the pets as they are now, and they are near their targets', () => {
  assert.equal(MEASURED.fingerprint, tierFingerprint(), 'a pet changed: run node src/SquadBattler/tests/power.mjs --save');
  assert.deepEqual(Object.keys(MEASURED.pets).sort(), Object.keys(PET_STATS).filter((id) => !SHELVED_IDS.includes(id)).sort());
  for (const [id, { power }] of Object.entries(MEASURED.pets)) assert.ok(Math.abs(power - PET_STATS[id].power) <= 0.5, `${id}: ${power}, meant to be ${PET_STATS[id].power}`);
  assert.ok(Math.abs(MEASURED.pair - PAIR_POWER) <= 0.5, `Lovey and Dovey side by side: ${MEASURED.pair}, meant to be ${PAIR_POWER}`);
});

test('whoever is measured is in a sensible team, and stands where it does best', () => {
  const { drawTeams, stand } = mixer(3);
  assert.deepEqual(GUESTS.filter((id) => !ENEMIES[id]?.variantOf), ['birthday_phoenix'], 'only Sprinkles and the variants are measured apart');
  for (const id of [...FIELD, ...GUESTS]) assert.ok(SEATS.pets[id], `${id} has no seat: run node src/SquadBattler/tests/learn.mjs --save`);
  assert.ok(!sensible(['mosstiff', 'cream_hog', 'balto', 'emboar', 'watthog']) && !sensible(['balto', 'mosstiff', 'syrup', 'scruffy', 'lovey']) && sensible(['balto', 'mosstiff', 'syrup', 'scruffy', 'peanut']));

  const open = Object.fromEntries(FIELD.map((id) => [id, []]));
  let [apart, together] = [0, 0];
  for (let i = 0; i < 400; i += 1) {
    const teams = drawTeams(FIELD, i % 4 ? [] : ['lovey', 'dovey']);
    assert.equal(new Set(teams.flat()).size, 10);
    for (const ids of teams) {
      assert.ok(sensible(ids));
      const team = stand(ids);
      const taken = new Set(team.map(({ cell }) => cell));
      assert.equal(taken.size, 5);
      for (const { id, cell } of team) {
        open[id].push(canReach('melee', cell, taken));
        if (['HEALER', 'SUPPORT'].includes(unitDef(id).role)) assert.ok(!canReach('melee', cell, taken) || adjacentCells(cell).some((c) => taken.has(c)), `${id} is on an island: ${JSON.stringify(team)}`);
      }
      const [he, she] = ['lovey', 'dovey'].map((id) => team.find((one) => one.id === id)?.cell);
      if (he && she) { if (areAdjacent(he, she)) together += 1; else apart += 1; }
    }
  }
  assert.ok(together > 9 * apart, `Lovey and Dovey side by side ${together} times, apart ${apart}`);
  const share = (id) => open[id].filter(Boolean).length / open[id].length;
  for (const tank of ['scruffy', 'quillbacabra', 'ironback_badger']) for (const frail of ['bellybummer', 'mega_chicken', 'celery', 'fish_sticks']) assert.ok(share(tank) > share(frail) + 0.2, `${tank} in the open ${share(tank)}, ${frail} ${share(frail)}`);
});

test('every pet on the tier list has its place explained, briefly', () => {
  assert.deepEqual(Object.keys(PLACEMENTS).sort(), Object.keys(PET_STATS).sort());
  for (const [id, place] of Object.entries(PLACEMENTS)) {
    assert.deepEqual(Object.keys(place), SHELVED_IDS.includes(id) ? ['good', 'bad'] : ['why', 'good', 'bad', 'tip'], id);
    for (const [part, text] of Object.entries(place)) assert.ok(text.length > 30 && text.length < 140 && /\.$/.test(text), `${id}, ${part}: ${text.length}`);
  }
});

test('a level raises Health, Attack and flat amounts by the pet\'s own growth, and level 1 is the row in stats.js', () => {
  for (const [id, { stats, growth }] of Object.entries(PET_STATS)) {
    const def = unitDef(id);
    assert.deepEqual(statsAt(def), { ...stats, might: 1 }, 'growth changes nothing at level 1');
    const five = statsAt(def, 5);
    const grown = (each) => 1 + 4 * each * growth;
    assert.equal(five.hp, Math.round(stats.hp * grown(TUNING.LEVEL_HEALTH)), id);
    assert.equal(five.atk, Math.round(stats.atk * grown(TUNING.LEVEL_ATTACK)), id);
    assert.equal(five.might, grown(TUNING.LEVEL_FLAT), id);
    assert.deepEqual([five.physDef, five.affDef, five.spc], [stats.physDef, stats.affDef, stats.spc]);
    assert.ok(growth >= 0.4 && growth <= 2.5, `${id} grows ${growth}`);
  }
});

test('heals, shields, burns, poison and damage thrown back all grow with level', () => {
  /** The first number this unit's side shows for a kind of beat, at a level. */
  const first = (id, level, foe, find) => {
    for (let seed = 0; seed < 80; seed += 1) {
      const teamA = [{ id, cell: 5, level }, { id: 'dragon_turtle', cell: 8, level: 1 }];
      const { beats } = simulate({ teamA, teamB: [{ id: foe, cell: 5, level: 1 }], seed });
      for (let i = 1; i < beats.length; i += 1) {
        const found = beats[i].stagnation.level ? null : find(beats[i], beats[i - 1]);
        if (found) return found;
      }
    }
    return assert.fail(`${id} never did it`);
  };
  const full = (uid, beat, need) => { const u = beat.units.find((x) => x.uid === uid); return u.maxHp - u.hp >= need; };
  const checks = [
    ['mosstiff', 'fuzzy', ENEMIES.mosstiff.hearts, (beat, before) => beat.type === 'hearts' && full(beat.target, before, 130) && beat.hits.find((h) => h.uid === beat.target).heal],
    ['mosstiff', 'fuzzy', 80, (beat, before) => beat.type === 'impact' && beat.special && beat.actor === 'a5' && full(beat.target, before, 140) && beat.hits.find((h) => h.uid === beat.target).heal],
    ['fluffy', 'lovey', TUNING.BURN_PER_STACK, (beat, before) => beat.type === 'roundEnd' && !before.units[2].shield && before.units[2].status.burn === 1 && beat.hits.find((h) => h.uid === 'b5')?.damage],
    ['syrup', 'lovey', TUNING.POISON_PER_STACK, (beat, before) => beat.type === 'roundEnd' && !before.units[2].shield && before.units[2].status.poison === 1 && beat.hits.find((h) => h.uid === 'b5')?.damage],
  ];
  for (const [id, foe, amount, find] of checks) {
    const { might } = statsAt(unitDef(id), 5);
    assert.ok(might > 1.2, id);
    assert.equal(first(id, 1, foe, find), amount, `${id} at level 1`);
    assert.equal(first(id, 5, foe, find), Math.round(amount * might), `${id} at level 5`);
  }
  assert.match(textOf('second_stomach', 2), /Heals 30/);
  assert.match(textOf('second_stomach'), /Heals 15/);
});

test('an average level has one decimal, and none when it is a whole number', () => {
  const levels = { a: 2, b: 3, c: 3, d: 6 };
  assert.equal(averageLevel(['a', 'b', 'c'], (id) => levels[id]), '2.7');
  assert.equal(averageLevel(['b', 'c'], (id) => levels[id]), '3');
  assert.equal(averageLevel(['a', 'd'], (id) => levels[id]), '4');
  assert.equal(averageLevel(['fluffy', 'fuzzy', 'lovey', 'dovey', 'syrup'], (id) => PETS[id].level), '1.4');
});

/* ── PASSIVES ────────────────────────────────────────────────────── */

test('every pet has 2 passives, and the eleven legendaries have 3, one of them legendary', () => {
  // Man Boar Pig has its throw instead.
  const LEGENDARIES = ['birthday_phoenix', 'fruit_punch', 'hellberus', 'madcap', 'cupig', 'foxy', 'honey_badger', 'darkwing_duck', 'cavacabra', 'punchadillo_creed', 'ice_mane'];
  const used = new Set();
  for (const [id, { passives }] of Object.entries({ ...PETS, ...ENEMIES })) {
    const legendary = LEGENDARIES.includes(id);
    assert.equal(new Set(passives).size, legendary ? 3 : 2, id);
    assert.equal(passives.filter((p) => PASSIVES[p].legendary).length, legendary ? 1 : 0, id);
    for (const p of passives) { used.add(p); assert.ok(textOf(p).length > 20 && PASSIVES[p].name, p); }
  }
  for (const { passives } of [...Object.values(DECOYS), ...Object.values(HEROES), ...Object.values(MINIONS)]) for (const p of passives) used.add(p);
  for (const { traits } of Object.values(PETS)) for (const p of traits) used.add(p);
  assert.deepEqual(Object.keys(PASSIVES).filter((p) => !used.has(p)), [], 'a passive nobody has');
});

test('Hellberus has everything Cerberus has, and is better in Health, Attack and both defences', () => {
  const { cerberus, hellberus } = ENEMIES;
  for (const passive of cerberus.passives) assert.ok(hellberus.passives.includes(passive), passive);
  for (const key of ['hp', 'atk', 'physDef', 'affDef']) assert.ok(hellberus[key] > cerberus[key], key);
  assert.ok(hellberus.spc >= cerberus.spc);
  const [twin, hell] = [cerberus.special, hellberus.special];
  assert.ok(hell.power >= twin.power && hell.spill >= twin.spill && hell.shape === twin.shape && hell.pick === twin.pick);
});

test('Curl Up and Punchy answer only a third Stun Counter', () => {
  let gains = [];
  const self = { cell: 5 };
  const battle = { inflict: (from, to, { status, amount = 1 }) => gains.push([to === self ? 'self' : to.cell, status, amount]), foesOf: () => [{ cell: 7 }, { cell: 8 }, { cell: 1 }] };
  const answers = (how) => { gains = []; for (const id of ['curl_up', 'punchy']) PASSIVES[id].onStun({ self, target: { cell: 8 }, battle, ...how }); return gains; };
  assert.deepEqual(answers({ counted: true, basic: true }), [['self', 'block', 1], [7, 'counter', 1]]);
  assert.deepEqual(answers({ counted: true, basic: false }), [['self', 'block', 1]], 'a special does not spread counters');
  assert.deepEqual(answers({ counted: false, basic: false }), []);
});

test('Crunch does double damage as often as it says', () => {
  const { crunch } = PASSIVES;
  const rng = createRng(4);
  const share = (beside, move = {}) => {
    const bites = Array.from({ length: 6000 }, () => crunch.dealt({ target: {}, move, battle: { rng, besideOf: () => Array(beside), mark: () => {} } }));
    assert.ok(bites.every((x) => x === 1 || x === 2));
    return bites.filter((x) => x === 2).length / 6000;
  };
  for (const n of [0, 1, 4]) assert.ok(Math.abs(share(n) - 0.25 - n * 0.05) < 0.03, `${n} beside`);
  assert.equal(share(0, { sureWhenAlone: true }), 1, 'Single Out, on an enemy with nobody beside it');
  assert.ok(share(2, { sureWhenAlone: true }) < 0.5);
});

test('Wear Down and Milk Shake go off on every hit', () => {
  let damp = 0;
  let shaken = 0;
  for (let seed = 0; seed < 60; seed += 1) {
    for (const [id, check] of [
      ['dragon_turtle', (now, was) => { damp += 1; assert.equal(now.units[0].status.damp, (was.units[0].status.damp ?? 0) + 1); }],
      ['milk_truck', (now, was) => { shaken += 1; assert.equal(now.units[1].status.energized, (was.units[1].status.energized ?? 0) + 1); }],
    ]) {
      const { beats } = simulate({ teamA: [{ id: 'fuzzy', cell: 8 }], teamB: [{ id, cell: 8 }], seed });
      beats.forEach((beat, i) => {
        if (beat.type === 'impact' && beat.actor === 'a8' && beat.units[1].alive) check(beat, beats[i - 1]);
      });
    }
  }
  assert.ok(damp > 100 && shaken > 100, `${damp} and ${shaken}`);
});

test('Gore Boar hits two deep, makes both bleed, and goes past shields', () => {
  let deep = 0;
  let past = 0;
  for (let seed = 0; seed < 120; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'bone_boar', cell: 8, level: 2 }], teamB: [{ id: 'lovey', cell: 8, level: 3 }, { id: 'dovey', cell: 5, level: 3 }], seed });
    beats.forEach((beat, i) => {
      if (beat.type !== 'impact' || beat.actor !== 'a8') return;
      const before = beats[i - 1].units;
      if (!beat.special && before.every((u) => u.alive)) { deep += 1; assert.deepEqual(beat.hits.map((h) => h.uid).sort(), ['b5', 'b8']); }
      for (const hit of beat.hits) {
        const [was, now] = [before, beat.units].map((units) => units.find((u) => u.uid === hit.uid));
        assert.equal(hit.blocked, 0);
        assert.equal(now.shield, now.alive ? was.shield : 0);
        if (was.shield) past += 1;
        if (now.alive) assert.ok(now.status.bleed > (was.status.bleed ?? 0));
      }
    });
  }
  assert.ok(deep > 100 && past > 40, `${deep} and ${past}`);
});

test('Shedded Moss brings an ally to its cell and heals it, and Bulky Beast shows from the start', () => {
  let shed = 0;
  for (let seed = 0; seed < 400; seed += 1) {
    const teamA = [{ id: 'mosstiff', cell: 7 }, { id: 'scruffy', cell: 9 }, { id: 'balto', cell: 5 }];
    const { beats } = simulate({ teamA, teamB: [{ id: 'fuzzy', cell: 8, level: 3 }, { id: 'celery', cell: 7, level: 3 }], seed });
    const { status } = beats.find((b) => b.name === 'Bulky Beast').units[2];
    assert.deepEqual([status.block, status.strength], [1, 1]);
    const beat = beats.find((b) => b.name === 'Shedded Moss');
    if (!beat) continue;
    shed += 1;
    const [moss, ...allies] = beat.units.filter((u) => u.side === 0);
    assert.equal(moss.alive, false);
    // The heal can open a Mortal Wound from Celery instead.
    if (beat.hits.some((h) => h.statuses.includes('reopened') && h.ko)) continue;
    const heir = allies.find((u) => u.alive && u.cell === moss.cell);
    assert.ok(heir && heir.status.lifebloom >= 1);
  }
  assert.ok(shed > 100, `only ${shed}`);
});

test('Quill-back Trap: whoever uses up the Block gets the quills, and every quill adds 1 damage', () => {
  let sprung = 0;
  for (let seed = 0; seed < 150; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'quillbacabra', cell: 8, level: 3 }], teamB: [{ id: 'lovey', cell: 8, level: 3 }], seed });
    beats.forEach((beat, i) => {
      if (beat.type !== 'impact' || beat.actor !== 'b8' || beat.special) return;
      const [was, now] = [beats[i - 1].units, beat.units];
      if (!was[0].status.trap || !now[0].alive) return;
      sprung += 1;
      assert.ok(was[0].status.block && !now[0].status.trap);
      if (!now[1].alive) return; // Its Quillspikes got there first.
      assert.ok(now[1].status.quills - (was[1].status.quills ?? 0) >= TUNING.TRAP_QUILLS);
    });
  }
  assert.ok(sprung > 60, `only ${sprung}`);
});

test('Shunting Swipe adds a Shunt with every third basic attack that lands, and no other', () => {
  let shunts = 0;
  for (let seed = 0; seed < 80; seed += 1) {
    let landed = 0;
    simulate({ teamA: [{ id: 'bellybummer', cell: 1, level: 3 }], teamB: [{ id: 'lovey', cell: 8, level: 3 }], seed }).beats.forEach((beat) => {
      if (beat.type !== 'impact' || beat.actor !== 'a1' || beat.special) return;
      const hit = beat.hits.find((h) => h.uid === 'b8');
      if (hit.ko) return;
      landed += 1;
      assert.equal(hit.statuses.includes('shunt'), landed % 3 === 0, `attack ${landed}`);
      if (landed % 3 === 0) shunts += 1;
    });
  }
  assert.ok(shunts > 80, `only ${shunts}`);
});

test('Handicap gives the enemy with the most Attack 99 Weaken', () => {
  const teamB = [{ id: 'balto', cell: 4 }, { id: 'celery', cell: 1 }, { id: 'lovey', cell: 9 }];
  for (let seed = 0; seed < 30; seed += 1) {
    const { units } = simulate({ teamA: [{ id: 'bellybummer', cell: 1 }], teamB, seed }).beats.find((b) => b.name === 'Handicap');
    assert.deepEqual(units.filter((u) => u.status.weaken).map((u) => [u.id, u.status.weaken]), [['celery', 99]]);
  }
});

test('physical attacks meet physical defence and affinity attacks meet affinity defence', () => {
  const fuzzy = { id: 'fuzzy', cell: 5 };
  const fluffy = { id: 'fluffy', cell: 5 };
  const physical = firstHit(fuzzy, 'dovey') / firstHit(fuzzy, 'lovey');
  const affinity = firstHit(fluffy, 'lovey') / firstHit(fluffy, 'dovey');
  assert.ok(Math.abs(physical - PETS.lovey.physDef / PETS.dovey.physDef) < 0.06, `physical ratio ${physical}`);
  assert.ok(Math.abs(affinity - PETS.dovey.affDef / PETS.lovey.affDef) < 0.06, `affinity ratio ${affinity}`);
});

test('advantage keeps the higher of two rolls and disadvantage the lower, and the odds add up', () => {
  const rng = createRng(7);
  for (const edge of [0, 1, -1]) {
    const seen = Array.from({ length: 20000 }, () => roll(rng, 20, edge));
    for (const { rolls, kept, sides } of seen) {
      assert.equal(rolls.length, edge ? 2 : 1);
      assert.ok(sides === 20 && rolls.every((n) => Number.isInteger(n) && n >= 1 && n <= 20));
      assert.equal(kept, edge < 0 ? Math.min(...rolls) : Math.max(...rolls));
    }
    for (const need of [1, 8, 15.5, 20, 21]) assert.ok(Math.abs(seen.filter(({ kept }) => kept >= need).length / 20000 - chanceOf(need, 20, edge)) < 0.012, `${need} with ${edge}`);
    const mean = seen.reduce((n, { kept }) => n + damageShare(kept), 0) / 20000;
    assert.ok(Math.abs(mean - averageShare(edge)) < 0.01, `${mean} with ${edge}`);
  }
  assert.deepEqual([1, 10, 20].map((n) => damageShare(n).toFixed(2)), ['0.64', '1.00', '1.40']);
});

test('every hit of an attack rolls a d20: Attackers with advantage on Healers and Supports, with disadvantage on Tanks', () => {
  const seen = { 1: 0, 0: 0, '-1': 0 };
  const ATTACKERS = ['ATTACKER', 'AFF_ATTACKER'];
  eachBeat((beat) => {
    if (beat.type !== 'impact' && beat.type !== 'assist') { assert.ok(beat.hits.every((h) => !h.roll), 'damage that is not an attack shows no roll'); return; }
    const role = (uid) => unitDef(beat.units.find((u) => u.uid === uid).id).role;
    // Whoever steps in for an ally takes the blow as it was rolled for that one.
    for (const hit of beat.hits.filter((h) => h.roll && !h.statuses.includes('stepped_in'))) {
      const [from, to] = [role(beat.actor), role(hit.uid)];
      const edge = !ATTACKERS.includes(from) ? 0 : ['HEALER', 'SUPPORT'].includes(to) ? 1 : ['TANK', 'AFF_TANK'].includes(to) ? -1 : 0;
      assert.deepEqual([hit.roll.edge, hit.roll.sides, hit.roll.rolls.length], [edge, 20, edge ? 2 : 1], `${from} on ${to}`);
      seen[edge] += 1;
    }
  });
  assert.ok(Object.values(seen).every((n) => n > 1000), JSON.stringify(seen));
  assert.equal(damageEdge('ATTACKER', DECOYS.red_herring.role), 0, 'a decoy has no role');
});

test('a unit rolls its own die for special charge once a turn, a Support twice, and fires at 100, never before', () => {
  let [specials, shunted, expected, turns, doubled] = [0, 0, 0, 0, 0];
  eachBeat((beat, previous) => {
    const turn = beat.type === 'stunned' || (['windup', 'miss'].includes(beat.type) && !beat.again);
    // One that an ally called for comes outside its turn, and costs no charge.
    if (beat.called) { assert.ok(!beat.charging); return; }
    // It rolled before it set foot on the road, or went for some honey, so what it had before that is one beat further back.
    if (['Rainbow Road', 'Honey Trap', 'Sticky Paws', 'Follows its nose'].includes(previous?.name)) return;
    // Whoever threw a tantrum has no die to roll any more.
    if (turn && previous.units.find((u) => u.uid === beat.actor).status.tantrum) { assert.ok(!beat.charging && !beat.special); return; }
    if (!turn || (beat.type === 'stunned' && !beat.paralyzed && !beat.shunted)) { assert.ok(!beat.charging, 'a stunned unit does not roll'); return; }
    const [before, now] = [previous, beat].map(({ units }) => units.find((u) => u.uid === beat.actor));
    const def = unitDef(before.id);
    const { rolls, kept, sides, times, lift = 1 } = beat.charging;
    turns += 1;
    assert.equal(rolls.length, def.role === 'SUPPORT' ? 2 : 1);
    assert.equal(kept, Math.max(...rolls));
    if (before.status.knighted || before.status.simian) assert.ok(sides > def.spc); else if (before.status.sweet) assert.ok(sides >= def.spc); else assert.equal(sides, def.spc);
    assert.equal(times, before.status.energized ? 2 : 1, `${before.id} after ${previous.type} ${previous.name}`);
    if (times > 1) doubled += 1;
    const charge = Math.min(100, before.charge + kept * times * lift);
    if (beat.special || beat.shunted) assert.equal(charge, 100, `${before.id} fired from ${before.charge} with a ${kept}`);
    else assert.ok(now.charge === charge && (charge < 100 || beat.paralyzed || before.status.taunt || ['mosstiff', 'cream_hog', 'cupig', 'gnollbacabra', 'felightning', 'foxy', 'fish_sticks', 'royal_grouse', 'goose_goon', 'clay_pigeon'].includes(before.id)), `${before.id} kept ${charge}`);
    if (beat.shunted) { shunted += 1; assert.deepEqual([now.charge, now.status.shunt], [TUNING.SHUNT_CHARGE, undefined]); }
    if (beat.special) { specials += 1; assert.ok(!before.status.shunt); }
    // What a reader is told beforehand: `odds`, and `ready` when it is certain.
    if (!before.status.paralyzed && !before.status.shunt) { expected += before.odds - (beat.special ? 1 : 0); if (before.ready) assert.ok(beat.special); if (!before.odds) assert.ok(!beat.special); }
  });
  assert.ok(specials > 1000 && shunted > 50 && doubled > 100, `${specials} specials, ${shunted} shunted, ${doubled} doubled`);
  assert.ok(Math.abs(expected / turns) < 0.01, `the odds are off by ${expected} over ${turns} turns`);
  assert.deepEqual([chargeEdge('SUPPORT'), chargeEdge('HEALER')], [1, 0]);
});

test('Siphon Shunt Spectacle rolls once, takes that much from every enemy, and shunts whoever has none left', () => {
  let [casts, emptied] = [0, 0];
  for (let seed = 0; seed < 200; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'bellybummer', cell: 1, level: 4 }, { id: 'lovey', cell: 7, level: 4 }], teamB: [{ id: 'balto', cell: 8, level: 3 }, { id: 'milk_truck', cell: 5, level: 3 }, { id: 'fluffy', cell: 1, level: 3 }], seed });
    beats.forEach((beat, i) => {
      if (beat.type !== 'impact' || !beat.special || beat.actor !== 'a1') return;
      casts += 1;
      const { rolls, kept, sides } = beat.siphon;
      assert.deepEqual([rolls.length, sides], [1, ENEMIES.bellybummer.spc]);
      for (const before of beats[i - 1].units.filter((u) => u.side === 1 && u.alive)) {
        const now = beat.units.find((u) => u.uid === before.uid);
        if (!now.alive) continue;
        // Being hit gives some charge back.
        const back = before.charge ? TUNING.CHARGE_HIT_SHARE * unitDef(now.id).spc : 0;
        assert.ok(Math.abs(now.charge - Math.min(100, Math.max(0, before.charge - kept) + back)) < 1e-6, `${before.id}: ${before.charge} to ${now.charge} with a ${kept}`);
        if (before.charge <= kept) { emptied += 1; assert.equal(now.status.shunt, (before.status.shunt ?? 0) + 1); }
      }
    });
  }
  assert.ok(casts > 200 && emptied > 50, `${casts} and ${emptied}`);
});

test('Defensive Howl is a d3 for Scruffy, who gets 2 Strength out of it too, and Punchdown a d6 marked 1, 1, 1, 2, 2 and 3', () => {
  assert.deepEqual(ENEMIES.scruffy.special.gain, [{ status: 'block', amount: [1, 2, 3] }, { status: 'strength', amount: 2 }]);
  assert.deepEqual(ENEMIES.scruffy.special.give, [{ status: 'block' }]);
  assert.deepEqual(ENEMIES.punchadillo.special.inflict, [{ status: 'counter', amount: [1, 1, 1, 2, 2, 3] }]);
  const blocks = {};
  for (let seed = 0; seed < 500; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'scruffy', cell: 8, level: 3 }, { id: 'milk_truck', cell: 5, level: 3 }], teamB: [{ id: 'lovey', cell: 8 }], seed });
    const i = beats.findIndex((b) => b.type === 'impact' && b.special && b.actor === 'a8');
    if (i < 0) continue;
    const gained = [0, 1].map((n) => (beats[i].units[n].status.block ?? 0) - (beats[i - 1].units[n].status.block ?? 0));
    assert.equal(gained[1], 1);
    blocks[gained[0]] = (blocks[gained[0]] ?? 0) + 1;
  }
  const all = Object.values(blocks).reduce((n, x) => n + x, 0);
  assert.deepEqual(Object.keys(blocks), ['1', '2', '3']);
  assert.ok(all > 300 && Object.values(blocks).every((n) => Math.abs(n / all - 1 / 3) < 0.08), JSON.stringify(blocks));
});

test('a Support\'s charge goes to the ally with the least when it falls', () => {
  let passed = 0;
  eachBeat((beat, previous) => {
    if (beat.name !== 'Charge passed on') return;
    passed += 1;
    const giver = previous.units.find((u) => u.uid === beat.actor);
    assert.equal(giver.alive, false);
    // Whoever threw a tantrum has no use for it, and neither has stone.
    const allies = previous.units.filter((u) => u.side === giver.side && u.alive && !u.away && !u.decoy && !u.minion && !u.status.tantrum && !u.status.petrify);
    const heir = allies.find((u) => u.uid === beat.hits[0].uid);
    assert.equal(heir.charge, Math.min(...allies.map((u) => u.charge)));
    assert.equal(beat.units.find((u) => u.uid === heir.uid).charge, Math.min(100, heir.charge + giver.charge));
  });
  assert.ok(passed > 100, `only ${passed}`);
});

test('Bleed never wears off, and a third of Burn and Poison goes every round', () => {
  const seen = { burn: [0, 0], poison: [0, 0], bleed: [0, 0] };
  eachBeat((beat, previous) => {
    // A round end that finishes the fight stops part-way through, so those are left out.
    if (beat.type !== 'roundEnd' || previous.units.length !== beat.units.length) return;
    if ([0, 1].some((side) => !beat.units.some((u) => u.side === side && u.alive && !u.decoy))) return;
    beat.units.forEach((u, i) => {
      for (const key of Object.keys(seen)) {
        const before = previous.units[i].status[key];
        if (!before || !u.alive) continue;
        seen[key][0] += before;
        seen[key][1] += u.status[key] ?? 0;
      }
    });
  });
  const left = Object.fromEntries(Object.entries(seen).map(([key, [before, after]]) => { assert.ok(before > 300, key); return [key, after / before]; }));
  assert.equal(left.bleed, 1);
  for (const key of ['burn', 'poison']) assert.ok(Math.abs(left[key] - (1 - TUNING.WEAR_OFF)) < 0.04, `${key} keeps ${left[key]}`);
});

test('Block halves one attack, and Strength and Weaken change one basic attack by half', () => {
  const mean = ([sum, count]) => sum / count;
  /** Lovey's basic attacks on a lone enemy, sorted by what `which` says about the moment before. */
  const compare = (foe, which) => {
    const totals = { with: [0, 0], without: [0, 0] };
    for (let seed = 0; seed < 500; seed += 1) {
      const { beats } = simulate({ teamA: [{ id: 'lovey', cell: 5 }], teamB: [{ id: foe, cell: 5, level: 3 }], seed });
      beats.forEach((beat, i) => {
        if (beat.type !== 'impact' || beat.actor !== 'a5' || beat.special || beat.stagnation.level) return;
        const [own, other] = beats[i - 1].units;
        if (own.status.cackled || other.status.vulnerable) return; // The Cackling Curse halves everything on top, and Bubble Bomb opens them up.
        const hit = beat.hits.find((h) => h.uid === 'b5');
        if (hit.ko) return; // The last hit is cut short by the health that was left.
        const bucket = totals[which(own, other) ? 'with' : 'without'];
        bucket[0] += evened(hit);
        bucket[1] += 1;
      });
    }
    assert.ok(totals.with[1] > 100 && totals.without[1] > 100, `${foe}: ${totals.with[1]} and ${totals.without[1]}`);
    return mean(totals.with) / mean(totals.without);
  };
  assert.ok(Math.abs(compare('balto', (own, other) => other.status.block) - TUNING.BLOCK_DAMAGE) < 0.03);
  assert.ok(Math.abs(compare('gnollbacabra', (own) => own.status.weaken) - (1 - TUNING.WEAKEN)) < 0.03);
  const first = (seed) => simulate({ teamA: [{ id: 'balto', cell: 5 }], teamB: [{ id: 'milk_truck', cell: 5, level: 3 }], seed }).beats.filter((b) => b.type === 'impact' && b.actor === 'a5' && !b.special).slice(0, 2).map((b) => evened(b.hits.find((h) => h.uid === 'b5')));
  const pairs = Array.from({ length: 300 }, (_, seed) => first(seed)).filter((p) => p.length === 2);
  assert.ok(Math.abs(mean([pairs.reduce((n, p) => n + p[0], 0), pairs.length]) / mean([pairs.reduce((n, p) => n + p[1], 0), pairs.length]) - 1 - TUNING.STRENGTH) < 0.05);
});

test('a Tank takes over half the chance of an ally right beside it, and of nobody else', () => {
  /** How often the tank in b7 is picked, out of all the first attacks. */
  const share = (others) => {
    const teamB = [{ id: 'dragon_turtle', cell: 7 }, ...others.map(([id, cell]) => ({ id, cell }))];
    let [tank, all] = [0, 0];
    for (let seed = 0; seed < 1500; seed += 1) {
      const { beats } = simulate({ teamA: [{ id: 'celery', cell: 8 }], teamB, seed });
      const first = beats.find((b) => b.type === 'windup' && b.actor === 'a8' && !b.special);
      if (!first || first.units.some((u) => u.side === 1 && !u.alive)) continue;
      all += 1;
      if (first.target === 'b7') tank += 1;
    }
    return tank / all;
  };
  for (const [others, expected] of [[[['fluffy', 8]], 0.75], [[['fluffy', 9]], 0.5], [[['fluffy', 8], ['celery', 9]], 0.5], [[['fluffy', 4]], 1]]) {
    assert.ok(Math.abs(share(others) - expected) < 0.04, `${JSON.stringify(others)}: ${share(others)}, not ${expected}`);
  }
});

test('a Support charges its whole squad whenever it acts', () => {
  const teamA = [{ id: 'syrup', cell: 2 }, { id: 'fuzzy', cell: 8 }];
  for (let seed = 0; seed < 100; seed += 1) {
    const { beats } = simulate({ teamA, teamB: [{ id: 'scruffy', cell: 8 }], seed });
    const i = beats.findIndex((b) => b.type === 'windup' && b.actor === 'a2');
    if (i < 0) continue;
    const charge = (beat) => beat.units.find((u) => u.uid === 'a8').charge;
    assert.ok(charge(beats[i]) === Math.min(100, charge(beats[i - 1]) + TUNING.SUPPORT_BOOST));
  }
});

test('each role leads the squad at its own job', () => {
  const role = (id) => PETS[id].role;
  const best = (key) => role([...PET_IDS].sort((a, b) => PETS[b][key] - PETS[a][key])[0]);
  assert.equal(best('physDef'), 'TANK');
  assert.equal(best('affDef'), 'HEALER', 'Dovey');
  assert.equal(best('atk'), 'ATTACKER');
  assert.equal([...PET_IDS].sort((a, b) => PETS[b].hp - PETS[a].hp)[0], 'fruit_punch', 'Squash is the bulkiest of them');
  assert.equal(Object.keys(ROLES).length, 7);
});

test('Surprise Party gives every pet on both sides one random buff and one random debuff, once, and moves nobody', () => {
  let parties = 0;
  const seen = new Set();
  for (const fight of fights()) {
    const thrown = fight.beats.filter((b) => b.name === 'Surprise Party');
    const [start] = fight.beats;
    assert.equal(thrown.length, start.units.some((u) => u.id === 'birthday_phoenix') ? 1 : 0);
    for (const beat of fight.beats) for (const side of [0, 1]) {
      const now = beat.units.filter((u) => u.side === side && u.alive).map((u) => u.cell);
      assert.ok(new Set(now).size === now.length && now.every((cell) => CELLS.includes(cell)), 'two units in one cell, or one outside the grid');
    }
    if (!thrown.length) continue;
    parties += 1;
    const [party] = thrown;
    assert.equal(party.round, 1);
    for (const unit of start.units) {
      const now = unitOf(party, unit.uid);
      assert.ok(now.cell === unit.cell && now.hp === now.maxHp, `${unit.id} moved, or was hurt`);
      const { statuses } = party.hits.find((h) => h.uid === unit.uid);
      // Whoever puts out an ally's Burn gains a Strength for it, on top of its own buff.
      const buffs = statuses.filter((s) => RANDOM_BUFFS.includes(s));
      const [debuff, ...rest] = statuses.filter((s) => !RANDOM_BUFFS.includes(s));
      assert.ok(buffs.length === 1 || (buffs.length === 2 && buffs.includes('strength') && party.hits.some((h) => h.statuses.includes('doused'))), `${unit.id}: ${statuses}`);
      assert.ok(!rest.length && (RANDOM_DEBUFFS.includes(debuff) || debuff === 'doused' || (debuff === 'immune' && unitDef(unit.id).traits.some((key) => PASSIVES[key].debuffImmune || RANDOM_DEBUFFS.includes(PASSIVES[key].immuneTo)))), `${unit.id}: ${statuses}`);
      for (const key of [...buffs, debuff]) seen.add(key);
    }
  }
  assert.ok(parties > 300, `only ${parties}`);
  for (const key of [...RANDOM_BUFFS, ...RANDOM_DEBUFFS]) assert.ok(seen.has(key), `nobody ever got ${key}`);
  // Two of them still throw one party, on the same side or not.
  for (const [teamA, teamB] of [[[8, 2], [5]], [[8], [8]]].map((sides) => sides.map((cells) => cells.map((cell) => ({ id: 'birthday_phoenix', cell, level: 1 }))))) {
    assert.equal(simulate({ teamA, teamB, seed: 4 }).beats.filter((b) => b.name === 'Surprise Party').length, 1);
  }
});

test('three Stun Counters become a stun, a lost turn clears both, and Thick Coat shrugs off every debuff', () => {
  let stuns = 0;
  eachBeat((beat) => {
    for (const unit of beat.units) {
      const steady = unitDef(unit.id).passives.includes('thunder_charged');
      if (steady) assert.ok(!unit.status.stun);
      else assert.ok((unit.status.counter ?? 0) < TUNING.STUN_COUNTERS && (unit.status.stun ?? 0) <= 1);
      if (unit.id === 'scruffy') assert.deepEqual(Object.keys(unit.status).filter(isDebuff), []);
    }
    if (beat.type !== 'stunned') return;
    stuns += 1;
    if (beat.paralyzed || beat.shunted || beat.petrified || beat.frozen) return;
    const { status } = beat.units.find((u) => u.uid === beat.actor);
    assert.ok(!status.stun && !status.counter, 'a turn lost to a stun clears the stun and its counters');
  });
  assert.ok(stuns > 500, `only ${stuns} stuns were seen`);
});

test('a Healer\'s third Heal Charge heals the most hurt teammate and itself, and itself only once when alone', () => {
  let heals = 0;
  eachBeat((beat, previous) => {
    if (beat.type !== 'hearts') return;
    heals += 1;
    const share = (u) => u.hp / u.maxHp;
    const mates = previous.units.filter((u) => u.side === (beat.actor[0] === 'a' ? 0 : 1) && u.alive && !u.away && !u.decoy && !u.minion && u.uid !== beat.actor);
    if (mates.length) assert.equal(share(mates.find((u) => u.uid === beat.target)), Math.min(...mates.map(share)));
    else assert.equal(beat.target, beat.actor);
    assert.ok(beat.hits.length && beat.hits.every((h) => (h.statuses.includes('reopened') || (h.heal > 0 && h.heal <= ENEMIES.mosstiff.hearts * 3)) && [beat.actor, beat.target].includes(h.uid)));
    assert.ok(!beat.units.find((u) => u.uid === beat.actor).status.heart);
  });
  assert.ok(heals > 100, `only ${heals} heals were seen`);
});

test('Hellberus gains a Soul whenever anyone else is knocked out, on either side', () => {
  let claimed = 0;
  for (let seed = 0; seed < 60; seed += 1) {
    const teamA = [{ id: 'fuzzy', cell: 8 }, { id: 'fish_sticks', cell: 7 }, { id: 'fluffy', cell: 2 }];
    const teamB = [{ id: 'hellberus', cell: 5 }, { id: 'famine_wolf', cell: 8 }, { id: 'bellybummer', cell: 2 }];
    let last = 0;
    for (const beat of simulate({ teamA, teamB, seed }).beats) {
      const him = beat.units.find((u) => u.uid === 'b5');
      if (!him.alive) break;
      const souls = him.status.soul ?? 0;
      assert.equal(souls, last + (beat.name === 'Soul Toll' ? 1 : 0), 'one at a time, and they do not wear off');
      assert.ok(souls <= beat.units.filter((u) => !u.alive).length, 'one for each knockout');
      if (beat.name === 'Soul Toll') claimed += 1;
      last = souls;
    }
  }
  assert.ok(claimed > 60, `only ${claimed} Souls`);
  assert.equal(PASSIVES.soul_toll.dealt({ self: { status: {} } }), 1);
  assert.equal(PASSIVES.soul_toll.dealt({ self: { status: { soul: { amount: 3 } } } }), 1 + 3 * TUNING.SOUL_POWER);
});

test('Locked-In goes for the most Stun Counters in reach, and Ambush for the backline', () => {
  const seen = { terror_terrier: 0, wild_cat: 0 };
  const teamB = [{ id: 'dragon_turtle', cell: 7, level: 3 }, { id: 'milk_truck', cell: 5, level: 3 }, { id: 'fuzzy', cell: 9, level: 3 }, { id: 'lovey', cell: 3, level: 3 }];
  for (let seed = 0; seed < 150; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'terror_terrier', cell: 8, level: 3 }, { id: 'wild_cat', cell: 1, level: 3 }], teamB, seed });
    beats.forEach((beat, i) => {
      if (beat.type !== 'windup' || beat.special || beat.actor[0] !== 'a') return;
      const actor = beat.units.find((u) => u.uid === beat.actor);
      const before = beats[i - 1].units;
      const taken = occupiedOn(beats[i - 1], 1);
      const legal = before.filter((u) => u.side === 1 && u.alive && canReach(beat.move.attack, u.cell, taken));
      const score = actor.id === 'wild_cat' ? (u) => (columnOf(u.cell) === 'back' ? 1 : 0) : (u) => u.status.counter ?? 0;
      seen[actor.id] += 1;
      assert.equal(score(legal.find((u) => u.uid === beat.target)), Math.max(...legal.map(score)));
    });
  }
  assert.ok(Object.values(seen).every((n) => n > 200), JSON.stringify(seen));
});

test('Flame Aura burns a quarter of melee attackers', () => {
  let [burned, hits] = [0, 0];
  for (let seed = 0; seed < 400; seed += 1) {
    const ember = simulate({ teamA: [{ id: 'fuzzy', cell: 8 }], teamB: [{ id: 'emboar', cell: 8 }], seed }).beats;
    const i = ember.findIndex((b) => b.type === 'impact' && b.actor === 'a8');
    const burn = (beat) => beat.units[0].status.burn ?? 0;
    if (i > 0 && ember[i].units[1].alive) { hits += 1; burned += burn(ember[i]) - burn(ember[i - 1]); }
  }
  assert.ok(Math.abs(burned / hits - 0.25) < 0.07, `${burned} burns from ${hits} hits`);
});

/* ── CELERY ──────────────────────────────────────────────────────── */

/** Celery's own beats in many fights, with both sides a level up so they last. `visit(beat, before, now)` gets every enemy it hit. */
const CUT = [{ id: 'balto', cell: 8, level: 4 }, { id: 'lovey', cell: 7, level: 4 }, { id: 'mosstiff', cell: 5, level: 4 }, { id: 'milk_truck', cell: 9, level: 4 }, { id: 'dovey', cell: 4, level: 4 }];
const celeryHits = (seeds, visit) => {
  for (let seed = 0; seed < seeds; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'celery', cell: 8, level: 4 }, { id: 'dovey', cell: 5, level: 4 }], teamB: CUT, seed });
    beats.forEach((beat, i) => {
      if (beat.type !== 'impact' || beat.actor !== 'a8') return;
      for (const hit of beat.hits.filter((h) => h.uid[0] === 'b')) visit(hit, ...[beats[i - 1], beat].map(({ units }) => units.find((u) => u.uid === hit.uid)), beat, beats[i - 1]);
    });
  }
};

test('Slice and Dice: a mark at random, then each turns into the other and does its own harm', () => {
  const seen = { fresh: { slice: 0, dice: 0 }, slice: 0, dice: 0, torn: 0, stripped: 0 };
  const BUFFS = Object.keys(STATUSES).filter((key) => STATUSES[key].good && !STATUSES[key].kept);
  celeryHits(640, (hit, was, now) => {
    if (!now.alive || hit.statuses.includes('dodged')) return;
    assert.ok(!(now.status.slice && now.status.dice), 'never both');
    if (was.status.slice) {
      seen.slice += 1;
      assert.ok(now.status.dice && !now.status.slice && now.status.bleed >= (was.status.bleed ?? 0) + 2);
      // It all lands on the health, and as much again on the shield.
      assert.equal(hit.blocked, 0);
      assert.equal(hit.broke ?? 0, Math.min(was.shield, hit.damage));
      assert.equal(now.shield, was.shield - (hit.broke ?? 0));
      if (hit.broke) seen.torn += 1;
    } else if (was.status.dice) {
      seen.dice += 1;
      assert.ok(now.status.slice && !now.status.dice);
      assert.equal(now.status.mortal, (was.status.mortal ?? 0) + 1);
      const had = BUFFS.filter((key) => was.status[key]);
      assert.deepEqual([...(hit.stripped ?? [])].sort(), had.sort());
      // Milk Truck shakes itself up again once it is hit.
      for (const key of had) if (key !== 'energized') assert.ok(!now.status[key], key);
      assert.ok(!hit.statuses.includes('guarded'), 'a Block is gone before the blow lands');
      if (had.length) seen.stripped += 1;
      if (was.status.heart) assert.equal(now.status.heart, was.status.heart, 'Heal Charges are not a buff');
    } else {
      seen.fresh[hit.look] += 1;
      assert.ok(now.status[hit.look]);
    }
  });
  const { slice, dice } = seen.fresh;
  assert.ok(Math.abs(slice / (slice + dice) - 0.5) < 0.06, JSON.stringify(seen));
  assert.ok(seen.slice > 400 && seen.dice > 400 && seen.torn > 40 && seen.stripped > 40, JSON.stringify(seen));
});

test('a Mortal Wound turns away one whole heal and hurts instead, and can finish someone', () => {
  let [reopened, healed, finished] = [0, 0, 0];
  for (let seed = 0; seed < 500; seed += 1) {
    const { beats, winner, stats } = simulate({ teamA: [{ id: 'celery', cell: 8, level: 4 }, { id: 'dovey', cell: 5, level: 4 }], teamB: CUT, seed });
    assert.ok(winner !== null && stats.some((s) => s.alive));
    beats.forEach((beat, i) => {
      if (beat.type !== 'hearts') return;
      for (const hit of beat.hits) {
        const [was, now] = [beats[i - 1], beat].map(({ units }) => units.find((u) => u.uid === hit.uid));
        if (!was.status.mortal) { healed += 1; assert.ok(hit.heal > 0 && !hit.damage); continue; }
        reopened += 1;
        assert.ok(hit.statuses.includes('reopened') && !hit.heal && hit.damage + hit.blocked > 0);
        if (now.alive) assert.equal(now.status.mortal ?? 0, was.status.mortal - 1);
      }
    });
  }
  // Frail pets on both sides, so a wound is sometimes all it takes. The fight still has one winner.
  for (let seed = 0; seed < 300; seed += 1) {
    const teamA = [{ id: 'celery', cell: 8, level: 2 }, { id: 'fluffy', cell: 1, level: 2 }, { id: 'dovey', cell: 5, level: 2 }];
    const { beats, winner } = simulate({ teamA, teamB: [{ id: 'celery', cell: 8 }, { id: 'fuzzy', cell: 7 }, { id: 'mosstiff', cell: 5 }], seed });
    finished += beats.flatMap(({ hits }) => hits).filter((h) => h.ko && h.statuses.includes('reopened')).length;
    assert.ok([0, 1].includes(winner) && beats.at(-1).units.some((u) => u.alive && u.side === winner));
  }
  assert.ok(reopened > 100 && healed > 100 && finished > 5, `${reopened} reopened, ${healed} healed, ${finished} finished`);
});

test('Sharpen: four outcomes, a quarter each, and each does what it says', () => {
  const outcomes = { keen_slice: 0, keen_dice: 0, keen_both: 0, blunt: 0 };
  const swings = { keen_both: 0, other: 0 };
  const damage = { sharp: [], plain: [] };
  for (let seed = 0; seed < 500; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'celery', cell: 8, level: 4 }, { id: 'dovey', cell: 5, level: 4 }], teamB: CUT, seed });
    beats.forEach((beat, i) => {
      const own = beat.units.find((u) => u.uid === 'a8');
      if (!own.alive) return;
      assert.ok(['keen_slice', 'keen_dice', 'keen_both'].filter((key) => own.status[key]).length <= 1);
      if (beat.name === 'Sharpen') {
        const { look } = beat.hits[0];
        outcomes[look] += 1;
        if (look === 'blunt') assert.equal(own.status.weaken, (beats[i - 1].units.find((u) => u.uid === 'a8').status.weaken ?? 0) + 1);
        else assert.ok(own.status[look]);
      }
      if (beat.actor !== 'a8' || beat.special) return;
      if (beat.type === 'windup') {
        // With one sharp blade it goes for whoever that blade has marked, if it can reach one.
        const blade = ['slice', 'dice'].find((key) => own.status[`keen_${key}`]);
        const legal = beats[i - 1].units.filter((u) => u.side === 1 && u.alive && canReach('melee', u.cell, occupiedOn(beats[i - 1], 1)));
        if (blade && legal.some((u) => u.status[blade])) assert.ok(legal.find((u) => u.uid === beat.target).status[blade]);
        swings[own.status.keen_both ? 'keen_both' : 'other'] += 1;
        if (beat.again) assert.ok(own.status.keen_both, 'only both blades strike twice');
      }
      if (beat.type === 'impact') {
        const hit = beat.hits.find((h) => h.uid === beat.target);
        const was = beats[i - 1].units.find((u) => u.uid === beat.target);
        // Only plain hits on one enemy, so nothing but the blade makes the difference.
        if (hit.ko || beat.target !== 'b9' || was.status.block || was.status.stun || own.status.weaken || beats[i - 1].units.find((u) => u.uid === 'a8').status.weaken || beat.stagnation.level || own.status.strength) return;
        damage[hit.statuses.includes('sharp') ? 'sharp' : 'plain'].push(evened(hit));
      }
    });
  }
  const all = Object.values(outcomes).reduce((n, x) => n + x, 0);
  assert.ok(Object.values(outcomes).every((n) => Math.abs(n / all - 0.25) < 0.04), JSON.stringify(outcomes));
  const mean = (list) => list.reduce((n, x) => n + x, 0) / list.length;
  assert.ok(damage.sharp.length > 30 && Math.abs(mean(damage.sharp) / mean(damage.plain) - 1.5) < 0.06, `${mean(damage.sharp)} and ${mean(damage.plain)}`);
  const twice = celerySwings();
  assert.ok(twice.pairs > 100 && twice.same === twice.pairs, JSON.stringify(twice));
});

/** Turns in which Celery attacked twice, and how often the second blow went for the same enemy while it still stood. */
const celerySwings = () => {
  const count = { pairs: 0, same: 0 };
  for (let seed = 0; seed < 300; seed += 1) {
    let first = null;
    simulate({ teamA: [{ id: 'celery', cell: 8, level: 4 }, { id: 'dovey', cell: 5, level: 4 }], teamB: CUT, seed }).beats.forEach((beat) => {
      if (beat.actor !== 'a8' || beat.special || beat.type !== 'windup') return;
      if (!beat.again) first = beat.target;
      else if (beat.units.find((u) => u.uid === first).alive) { count.pairs += 1; if (beat.target === first) count.same += 1; }
    });
  }
  return count;
};

test('X-Saber hits everyone in the X, and with nobody there Celery throws a fit for good', () => {
  let [cast, fits] = [0, 0];
  const teams = [CUT, [{ id: 'milk_truck', cell: 8, level: 4 }, { id: 'lovey', cell: 6, level: 4 }]];
  for (let seed = 0; seed < 380; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'celery', cell: 8, level: 4 }, { id: 'dovey', cell: 5, level: 4 }, { id: 'syrup', cell: 1, level: 4 }], teamB: teams[seed % 2], seed });
    let raging = false;
    beats.forEach((beat, i) => {
      const own = beat.units.find((u) => u.uid === 'a8');
      if (raging && own.alive) assert.deepEqual([own.charge, own.status.tantrum, own.ready, own.odds], [0, 1, false, 0], 'no charge from anywhere, not even a fallen Support');
      if (beat.actor !== 'a8' || !beat.special) return;
      const inside = beats[i - 1].units.filter((u) => u.side === 1 && u.alive && [1, 3, 5, 7, 9].includes(u.cell)).map((u) => u.uid);
      if (beat.type === 'impact') {
        cast += 1;
        assert.deepEqual(beat.hits.filter((h) => h.uid[0] === 'b').map((h) => h.uid).sort(), inside.sort());
      }
      if (beat.type === 'fit') { fits += 1; raging = true; assert.equal(inside.length, 0); assert.ok(own.status.tantrum); }
    });
  }
  assert.ok(cast > 100 && fits > 40, `${cast} and ${fits}`);
  assert.ok(STATUSES.tantrum.kept && STATUSES.tantrum.good, 'nothing cleanses or strips it');
});

test('a tantrum raises what is dealt and what is taken by half', () => {
  const dealt = { calm: [], angry: [] };
  const taken = { calm: [], angry: [] };
  watch([{ id: 'celery', cell: 8, level: 6 }], [{ id: 'milk_truck', cell: 8, level: 6 }], 400, (beat, previous) => {
    if (beat.type !== 'impact' || beat.special || beat.stagnation.level) return;
    const [own, other] = previous.units;
    if (own.status.weaken || other.status.stun || own.shield || other.status.dice) return;
    const hit = beat.hits.find((h) => h.uid === beat.target);
    if (hit.ko || hit.statuses.includes('sharp')) return;
    (beat.actor === 'a8' ? dealt : taken)[own.status.tantrum ? 'angry' : 'calm'].push(evened(hit));
  });
  const mean = (list) => list.reduce((n, x) => n + x, 0) / list.length;
  for (const [what, { calm, angry }] of Object.entries({ dealt, taken })) {
    assert.ok(calm.length > 60 && angry.length > 60, `${what}: ${calm.length} and ${angry.length}`);
    assert.ok(Math.abs(mean(angry) / mean(calm) - 1 - TUNING.TANTRUM) < 0.08, `${what}: ${mean(calm)} then ${mean(angry)}`);
  }
});

/* ── PEANUT ──────────────────────────────────────────────────────── */

test('no Stun Counter sticks to anyone from a stun until the turn after the lost one is over', () => {
  let [lost, kept, later] = [0, 0, 0];
  for (let seed = 0; seed < 80; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'peanut', cell: 8, level: 3 }, { id: 'punchadillo', cell: 7, level: 3 }], teamB: [{ id: 'balto', cell: 8, level: 3 }, { id: 'mosstiff', cell: 7, level: 3 }, { id: 'milk_truck', cell: 5, level: 3 }], seed });
    /** Who is safe from them, and whether the turn after the lost one has begun. */
    const safe = new Map();
    const freed = new Set();
    let turnOf = null;
    beats.forEach((beat, i) => {
      if (isTurn(beat) || ['round', 'roundEnd', 'end'].includes(beat.type)) {
        if (safe.get(turnOf) === 'next') { safe.delete(turnOf); freed.add(turnOf); }
        turnOf = isTurn(beat) ? beat.actor : null;
        if (beat.type === 'stunned' && !beat.paralyzed && !beat.shunted) { lost += 1; safe.set(beat.actor, 'lost'); } else if (safe.get(turnOf) === 'lost') safe.set(turnOf, 'next');
      }
      for (const { uid, status, alive } of beat.units) {
        if (alive && (safe.has(uid) || status.stun)) assert.ok(!status.counter, `${uid} in fight ${seed}`);
        const hit = beat.hits.find((h) => h.uid === uid);
        if (safe.has(uid) && hit?.statuses.includes('immune')) kept += 1;
        if (freed.has(uid) && (status.counter ?? 0) > (beats[i - 1]?.units.find((u) => u.uid === uid).status.counter ?? 0)) { later += 1; freed.delete(uid); }
      }
    });
  }
  assert.ok(lost > 60 && kept > 60 && later > 20, `${lost} lost turns, ${kept} counters kept off, ${later} times they stuck again after it`);
});

test('Rolling Thunder hits a whole column, gives everyone a Stun Counter, and shares out the damage', () => {
  const each = { 1: [], 2: [], 3: [] };
  for (const cells of [[8], [8, 7], [8, 7, 9]]) {
    const teamB = cells.map((cell) => ({ id: ['milk_truck', 'lovey', 'dovey'][cells.indexOf(cell)], cell, level: 4 }));
    for (let seed = 0; seed < 150; seed += 1) {
      const { beats } = simulate({ teamA: [{ id: 'peanut', cell: 8, level: 4 }], teamB, seed });
      const i = beats.findIndex((b) => b.type === 'impact' && b.actor === 'a8' && !b.special);
      const [before, beat] = [beats[i - 1], beats[i]];
      if (before.units[0].status.strength) continue;
      const struck = beat.hits.filter((h) => h.uid[0] === 'b');
      assert.equal(struck.length, cells.length);
      for (const hit of struck) assert.ok(hit.statuses.includes('counter') || hit.statuses.includes('stun'), hit.uid);
      each[cells.length].push(evened(struck.find((h) => h.uid === 'b8')));
    }
  }
  const mean = (list) => list.reduce((n, x) => n + x, 0) / list.length;
  // Two take 55% each, three take 40%.
  for (const [n, share] of [[2, 1.1 / 2], [3, 1.2 / 3]]) assert.ok(Math.abs(mean(each[n]) / mean(each[1]) - share) < 0.03, `${n}: ${mean(each[n]) / mean(each[1])}`);
});

test('Storm Warning strikes two of its own cells every round, and does more for Peanut', () => {
  let [rounds, allies, self] = [0, 0, 0];
  const cellsSeen = new Set();
  watch([{ id: 'peanut', cell: 8, level: 3 }, { id: 'lovey', cell: 7, level: 3 }, { id: 'dovey', cell: 2, level: 3 }], [{ id: 'milk_truck', cell: 8, level: 3 }], 60, (beat, previous) => {
    if (beat.name !== 'Storm Warning') return;
    rounds += 1;
    assert.ok(beat.cellSide === 0 && new Set(beat.cells).size === 2 && beat.bolts.length === 2);
    for (const cell of beat.cells) cellsSeen.add(cell);
    beat.units.forEach((now, i) => {
      const was = previous.units[i];
      const more = (key) => (now.status[key] ?? 0) - (was.status[key] ?? 0);
      const struck = now.side === 0 && now.alive && beat.cells.includes(now.cell);
      assert.deepEqual([more('energized'), more('strength'), more('block')], struck ? (now.id === 'peanut' ? [1, 1, 1] : [1, 0, 0]) : [0, 0, 0]);
      if (struck && now.id === 'peanut') { self += 1; assert.ok(now.hp > was.hp || was.hp === was.maxHp); } else { if (struck) allies += 1; assert.equal(now.hp, was.hp, 'it hurts nobody'); }
    });
  });
  assert.ok(rounds > 400 && allies > 80 && self > 60 && cellsSeen.size === 9, `${rounds}, ${allies}, ${self}`);
});

test('T-Storm strikes at the start of the next three rounds, and everywhere when it is cast again in time', () => {
  let [single, full, outlived] = [0, 0, 0];
  const foes = [{ id: 'milk_truck', cell: 8, level: 5 }, { id: 'lovey', cell: 7, level: 5 }, { id: 'dovey', cell: 4, level: 5 }];
  for (let seed = 0; seed < 250; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'peanut', cell: 8, level: 4 }, { id: 'syrup', cell: 1, level: 4 }], teamB: foes, seed });
    /** The rounds it should strike in, and whether it is a full one. */
    let due = [];
    let fed = false;
    beats.forEach((beat, i) => {
      if (beat.type === 'impact' && beat.special && beat.actor === 'a8') {
        fed = Boolean(beats[i - 1].weather);
        due = [1, 2, 3].map((n) => beat.round + n);
        assert.deepEqual(beat.weather, [{ side: 1, left: 3, full: fed }]);
        assert.ok(beat.hits.length === 0, 'it does nothing until the next round');
      }
      if (beat.type !== 'storm') return;
      assert.equal(beat.round, due.shift());
      assert.ok(beats.slice(0, i).reverse().find((b) => ['windup', 'round'].includes(b.type)).type === 'round', 'before anyone acts');
      assert.equal(beat.full, fed);
      assert.equal(beat.cells.length, fed ? 9 : 2);
      assert.equal(new Set(beat.cells).size, beat.cells.length);
      const standing = beats[i - 1].units.filter((u) => u.side === 1 && u.alive);
      assert.equal(beat.cells[0], standing.find((u) => u.uid === beat.target).cell);
      assert.deepEqual(beat.hits.map((h) => h.uid).sort(), standing.filter((u) => beat.cells.includes(u.cell)).map((u) => u.uid).sort());
      for (const hit of beat.hits) assert.ok(hit.ko || (hit.statuses.includes('paralyzed') && ['counter', 'stun', 'immune'].some((word) => hit.statuses.includes(word))), hit.uid);
      if (fed) full += 1; else single += 1;
      if (!beat.units.find((u) => u.uid === 'a8').alive) outlived += 1;
    });
  }
  assert.ok(single > 300 && full > 60 && outlived > 5, `${single}, ${full} full, ${outlived} after Peanut fell`);
});

/* ── MOVING, MISSING AND DECOYS ──────────────────────────────────── */

/** Every beat of many fights between these two teams. */
const watch = (teamA, teamB, seeds, visit) => {
  for (let seed = 0; seed < seeds; seed += 1) simulate({ teamA, teamB, seed }).beats.forEach((beat, i, beats) => visit(beat, beats[i - 1], beats));
};

test('Kill Command goes first every round', () => {
  watch([{ id: 'balto', cell: 8 }, { id: 'lovey', cell: 7 }], [{ id: 'dovey', cell: 8 }, { id: 'milk_truck', cell: 7 }], 40, (beat, previous) => {
    if (previous?.type === 'round' && ['windup', 'stunned', 'miss'].includes(beat.type)) assert.equal(beat.actor, 'a8');
  });
});

test('specials that move their target move it to where they say', () => {
  const seen = { 'Swapped places': 0, 'Dragged away': 0, 'Carried to the backline': 0 };
  const teamB = [{ id: 'dragon_turtle', cell: 8, level: 4 }, { id: 'milk_truck', cell: 5, level: 4 }, { id: 'lovey', cell: 9, level: 4 }];
  watch(['balto', 'terror_terrier', 'wild_cat'].map((id, i) => ({ id, cell: 7 + i, level: 3 })), teamB, 120, (beat, previous) => {
    if (!(beat.name in seen)) return;
    seen[beat.name] += 1;
    const moved = beat.units.filter((u, i) => u.cell !== previous.units[i].cell).map((u) => [previous.units.find((x) => x.uid === u.uid).cell, u.cell]);
    assert.equal(moved.length, beat.name === 'Swapped places' ? 2 : 1);
    const [[from, to]] = moved;
    if (beat.name === 'Carried to the backline') assert.ok(columnOf(to) === 'back' && columnOf(from) !== 'back');
    else assert.ok(adjacentCells(from).includes(to), `${from} to ${to}`);
    if (beat.name === 'Swapped places') assert.deepEqual(moved[1], [to, from]);
  });
  assert.ok(Object.values(seen).every((n) => n > 30), JSON.stringify(seen));
});

test('Rivalry moves along the frontline to a row with an enemy in it', () => {
  let moves = 0;
  watch([{ id: 'cerberus', cell: 7, level: 3 }], [{ id: 'dragon_turtle', cell: 9, level: 3 }], 40, (beat, previous) => {
    if (beat.name !== 'Rivalry') return;
    moves += 1;
    assert.deepEqual([previous.units[0].cell, beat.units[0].cell], [7, 9]);
  });
  assert.ok(moves > 30, `only ${moves}`);
});

test('half the basic attacks of a Distracted unit go for another cell, and each uses up one stack', () => {
  let [misses, astray, covered, tries] = [0, 0, 0, 0];
  watch([{ id: 'felightning', cell: 1, level: 4 }, { id: 'milk_truck', cell: 8, level: 4 }], [{ id: 'lovey', cell: 8 }, { id: 'dovey', cell: 2 }], 200, (beat, previous) => {
    if (beat.actor?.[0] !== 'b' || beat.special || !['windup', 'miss'].includes(beat.type)) return;
    const stacks = (b) => b.units.find((u) => u.uid === beat.actor).status.distracted ?? 0;
    if (!stacks(previous)) { assert.ok(beat.type === 'windup' && !beat.astray); return; }
    tries += 1;
    assert.equal(stacks(beat), stacks(previous) - 1);
    assert.equal(beat.cellSide, 0);
    const taken = occupiedOn(beat, 0);
    if (beat.type === 'miss') { misses += 1; assert.ok(!taken.has(beat.cells[0])); return; }
    const inReach = canReach(beat.move.attack, beat.units.find((u) => u.uid === beat.target).cell, taken);
    if (!beat.astray) { assert.ok(inReach); return; }
    astray += 1;
    if (!inReach) covered += 1;
  });
  const wrong = misses + astray;
  assert.ok(tries > 400 && Math.abs(wrong / tries - TUNING.DISTRACTED_STRAY) < 0.05, `${wrong} of ${tries}`);
  assert.ok(misses > astray * 1.5, `most of them hit nobody: ${misses} missed, and ${astray} hit someone`);
  assert.ok(misses > 100 && astray > 20 && covered > 5, `${misses} missed, ${astray} hit someone else, ${covered} of them out of reach`);
});

test('a Red Herring covers allies and distracts enemies, but takes no turns and cannot hold a fight alone', () => {
  let [summoned, felled] = [0, 0];
  watch([{ id: 'felightning', cell: 2, level: 4 }, { id: 'lovey', cell: 8 }], [{ id: 'fuzzy', cell: 8 }, { id: 'fluffy', cell: 2 }, { id: 'watthog', cell: 1 }], 200, (beat, previous) => {
    const decoys = beat.units.filter((u) => u.decoy);
    for (const u of decoys) {
      assert.deepEqual([u.maxHp, u.charge, u.shield, Object.keys(u.status).length], [1, 0, 0, 0]);
      if (['windup', 'stunned', 'miss'].includes(beat.type)) assert.notEqual(beat.actor, u.uid);
      const before = previous.units.find((x) => x.uid === u.uid);
      if (!before) summoned += 1;
      if (before?.alive && !u.alive) felled += 1;
    }
    if (beat.name === 'Red Herring' && beat.units.find((u) => u.uid === beat.actor).alive) for (const u of beat.units) if (u.alive && u.side === 1) assert.ok(u.status.distracted, u.id);
    if (beat.type === 'end') assert.ok(decoys.every((u) => !u.alive || beat.units.some((x) => x.side === u.side && x.alive && !x.decoy)));
  });
  assert.ok(summoned > 150 && felled > 80, `${summoned} and ${felled}`);
  const { stats } = simulate({ teamA: [{ id: 'felightning', cell: 2, level: 4 }], teamB: [{ id: 'lovey', cell: 8 }], seed: 1 });
  assert.equal(stats.length, 2, 'the recap is about pets');
});

test('what a Red Herring gave goes with the last one, but not what came from anyone else', () => {
  let [cleared, twins, kept] = [0, 0, 0];
  /** For every pet of the other squad: its Distracted from a herring at the start of a round, and all of it. */
  let held = {};
  watch([{ id: 'felightning', cell: 1, level: 6 }, { id: 'felightning', cell: 3, level: 6 }, { id: 'lovey', cell: 8, level: 6 }], [{ id: 'fuzzy', cell: 8, level: 3 }, { id: 'fluffy', cell: 2, level: 3 }, { id: 'syrup', cell: 1, level: 3 }], 200, (beat, previous) => {
    if (!previous) held = {};
    const gives = beat.name === 'Red Herring' && beat.units.find((u) => u.uid === beat.actor).alive;
    const falls = beat.name === 'Red Herring' && !gives;
    for (const u of beat.units.filter((x) => x.side === 1)) {
      const had = held[u.uid] ?? { all: 0, lent: 0 };
      const all = u.status.distracted ?? 0;
      const hit = beat.hits.find((h) => h.uid === u.uid)?.statuses ?? [];
      if (falls && u.alive) {
        const another = beat.units.some((x) => x.decoy && x.side === 0 && x.alive);
        const gift = hit.includes('distracted') ? 1 : 0;
        if (another) twins += 1;
        else if (had.lent) cleared += 1;
        if (!another && had.all > had.lent) kept += 1;
        assert.equal(all, had.all + gift - (another ? 0 : had.lent), `${u.id} had ${had.all}, ${had.lent} of it from a herring`);
        assert.equal(hit.includes('refocused'), !another && had.lent > 0 && all === 0, u.id);
      }
      // What did not come from a herring is used up first.
      held[u.uid] = { all, lent: falls && !beat.units.some((x) => x.decoy && x.side === 0 && x.alive) ? 0 : Math.min(all, had.lent + (gives && all > had.all ? 1 : 0)) };
    }
  });
  assert.ok(cleared > 100 && twins > 10 && kept > 10, `${cleared} cleared, ${twins} with another one up, ${kept} kept some`);
});

test('Unphased hands Stun Counters back, and two of them do not go on for ever', () => {
  watch([{ id: 'terror_terrier', cell: 8 }], [{ id: 'punchadillo', cell: 8 }], 60, (beat) => assert.ok(!beat.units[0].status.counter));
  let returned = 0;
  watch([{ id: 'terror_terrier', cell: 8 }], [{ id: 'punchadillo', cell: 8 }], 60, (beat, previous) => {
    if (beat.type === 'impact' && beat.actor === 'b8' && !beat.special && beat.units[0].alive && (beat.units[1].status.counter ?? 0) > (previous.units[1].status.counter ?? 0)) returned += 1;
  });
  assert.ok(returned > 40, `only ${returned}`);
  watch([{ id: 'terror_terrier', cell: 8 }], [{ id: 'terror_terrier', cell: 8 }], 60, (beat) => assert.ok(beat.units.every((u) => !u.status.counter)));
});

test('the Cackling Curse is laid once on each enemy, then Gnollbacabra goes on attacking', () => {
  for (let seed = 0; seed < 80; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'gnollbacabra', cell: 8, level: 5 }, { id: 'milk_truck', cell: 7, level: 5 }], teamB: [{ id: 'celery', cell: 8, level: 3 }, { id: 'lovey', cell: 7, level: 3 }], seed });
    const curses = beats.filter((b) => b.type === 'impact' && b.special && b.actor === 'a8');
    assert.equal(new Set(curses.map((b) => b.target)).size, curses.length);
    // Celery has far more Attack than Lovey.
    if (curses.length && curses[0].units.find((u) => u.id === 'celery').alive) assert.equal(curses[0].target, 'b8');
  }
});

test('nothing clears the Cackling Curse, not even Dovey', () => {
  let cleansed = 0;
  watch([{ id: 'gnollbacabra', cell: 8, level: 4 }, { id: 'milk_truck', cell: 7, level: 5 }], [{ id: 'dovey', cell: 5, level: 3 }, { id: 'celery', cell: 8, level: 3 }], 80, (beat, previous) => {
    const cursed = (units) => units?.filter((u) => u.alive && u.status.cackled).map((u) => u.uid) ?? [];
    for (const uid of cursed(previous?.units)) if (beat.units.find((u) => u.uid === uid).alive) assert.ok(cursed(beat.units).includes(uid));
    if (beat.type === 'impact' && beat.move.cleanse && cursed(previous.units).length) cleansed += 1;
  });
  assert.ok(cleansed > 10, `only ${cleansed}`);
});

test('Protector softens an attack for everyone it hits, and Thunder Storm waits for round 2', () => {
  /** What a Hellfire Bolt does to Dovey, with one ally or another beside her. */
  const bolt = (ally) => {
    let [sum, n] = [0, 0];
    watch([{ id: 'hellhound_affinity', cell: 1 }], [{ id: 'dovey', cell: 8, level: 4 }, { id: ally, cell: 7, level: 4 }], 250, (beat, previous) => {
      if (beat.type !== 'impact' || !beat.special || beat.actor !== 'a1' || beat.stagnation.level || beat.target !== 'b8') return;
      const hit = beat.hits.find((h) => h.uid === 'b8');
      const { status } = previous.units.find((u) => u.uid === 'b8');
      if (hit.ko || status.block || beat.hits.length < 2) return;
      sum += evened(hit);
      n += 1;
    });
    assert.ok(n > 60, `${ally}: only ${n}`);
    return sum / n;
  };
  assert.ok(Math.abs(bolt('scruffy') / bolt('milk_truck') - PASSIVES.protector.softensAreas) < 0.05);
  let storms = 0;
  watch([{ id: 'watthog', cell: 1, level: 4 }, { id: 'milk_truck', cell: 8, level: 5 }], teamSlots(TEAMS[0]), 60, (beat) => { if (beat.name === 'Thunder Storm') { storms += 1; assert.ok(beat.round > 1 && beat.cells.length === 2); } });
  assert.ok(storms > 40, `only ${storms}`);
});

test('Nimble dodges a quarter of attacks, takes nothing, and distracts whoever missed', () => {
  let [dodged, hits] = [0, 0];
  watch([{ id: 'milk_truck', cell: 8 }], [{ id: 'felightning', cell: 8, level: 5 }], 200, (beat) => {
    if (beat.type !== 'impact' || beat.actor !== 'a8' || beat.special) return;
    const hit = beat.hits.find((h) => h.uid[0] === 'b');
    if (hit.uid !== 'b8') return;
    hits += 1;
    if (!hit.statuses.includes('dodged')) return;
    dodged += 1;
    assert.equal(hit.damage, 0);
    assert.ok(beat.units[0].status.distracted);
  });
  assert.ok(hits > 300 && Math.abs(dodged / hits - 0.25) < 0.06, `${dodged} of ${hits}`);
});

/* ── THE SECOND NOTES: SLOW, DISORIENTED, VULNERABLE AND WHO USES THEM ─ */

const unitOf = (beat, uid) => beat.units.find((u) => u.uid === uid);
const cellsOf = (beat, side) => new Set(beat.units.filter((u) => u.side === side && u.alive).map((u) => u.cell));

test('the Slowed act after everyone else, on both sides, and that turn uses up one stack', () => {
  let slow = 0;
  watch([{ id: 'thunder_lion', cell: 8, level: 3 }, { id: 'thunder_lion', cell: 7, level: 3 }, { id: 'lovey', cell: 9, level: 3 }], [{ id: 'balto', cell: 8, level: 3 }, { id: 'thunder_lion', cell: 7, level: 3 }, { id: 'dovey', cell: 2, level: 3 }], 150, (beat, previous) => {
    if (!(beat.type === 'stunned' || (['windup', 'miss'].includes(beat.type) && !beat.again))) return;
    const [was, now] = [previous, beat].map((b) => unitOf(b, beat.actor));
    if (!was.status.slow) return;
    slow += 1;
    assert.equal(now.status.slow ?? 0, was.status.slow - 1);
    // Balto too, who would otherwise go first.
    assert.deepEqual(previous.units.filter((u) => u.alive && !u.acted && !u.status.slow).map((u) => u.id), []);
  });
  assert.ok(slow > 400, `only ${slow}`);
});

test('a Disoriented unit ends its turn in a free cell of its own grid, and a lost turn does not count', () => {
  let [moved, lost] = [0, 0];
  watch([{ id: 'fish_sticks', cell: 2, level: 4 }, { id: 'peanut', cell: 8, level: 4 }], [{ id: 'balto', cell: 8, level: 3 }, { id: 'milk_truck', cell: 5, level: 3 }, { id: 'mosstiff', cell: 1, level: 3 }], 150, (beat, previous) => {
    const stacks = (b) => unitOf(b, beat.actor)?.status.disoriented ?? 0;
    if (beat.type === 'stunned' && stacks(previous)) { lost += 1; assert.equal(stacks(beat), stacks(previous)); assert.equal(cellNow(beat, beat.actor), cellNow(previous, beat.actor)); }
    if (beat.name !== 'Disoriented') return;
    moved += 1;
    const { side, cell } = unitOf(beat, beat.actor);
    assert.equal(stacks(beat), stacks(previous) - 1);
    assert.notEqual(cell, cellNow(previous, beat.actor));
    assert.ok(!cellsOf(previous, side).has(cell), 'someone was there already');
  });
  assert.ok(moved > 300 && lost > 40, `${moved} moved, ${lost} lost a turn`);
});

test('a Vulnerable unit takes half as much again from one basic attack, and not from a special', () => {
  const sums = { open: [], usual: [] };
  let specials = 0;
  // Whoever knocks out a Fish Sticks is Vulnerable, and stunned as well.
  const teamA = [{ id: 'fish_sticks', cell: 8 }, { id: 'fish_sticks', cell: 9 }, { id: 'balto', cell: 7, level: 5 }, { id: 'mosstiff', cell: 4, level: 9 }];
  watch(teamA, [{ id: 'fuzzy', cell: 8, level: 12 }, { id: 'balto', cell: 7, level: 12 }], 1200, (beat, previous) => {
    if (beat.type !== 'impact' || beat.actor !== 'a7' || beat.stagnation.level) return;
    const [was, now] = [previous, beat].map((x) => unitOf(x, beat.target));
    const hit = beat.hits.find((h) => h.uid === beat.target);
    if (beat.special) { if (was.status.vulnerable && now.alive) { specials += 1; assert.equal(now.status.vulnerable, was.status.vulnerable); } return; }
    if (was.status.vulnerable) assert.equal(now.status.vulnerable ?? 0, now.alive ? was.status.vulnerable - 1 : 0);
    if (hit.ko || was.status.block || unitOf(previous, 'a7').status.strength) return;
    sums[was.status.vulnerable ? 'open' : 'usual'].push((evened(hit) * unitDef(was.id).physDef) / hit.effect / (was.status.stun ? 1 + TUNING.STUN_BONUS : 1));
  });
  const mean = (list) => list.reduce((n, x) => n + x, 0) / list.length;
  assert.ok(sums.open.length > 100 && specials > 10, `${sums.open.length} and ${specials} specials`);
  assert.ok(Math.abs(mean(sums.open) / mean(sums.usual) - 1 - TUNING.VULNERABLE) < 0.03, `${mean(sums.open)} and ${mean(sums.usual)}`);
});

test('Sonic Swan Song stuns whoever knocks out Fish Sticks, which is Disoriented and Vulnerable too', () => {
  let songs = 0;
  watch([{ id: 'fish_sticks', cell: 8 }, { id: 'lovey', cell: 7 }], [{ id: 'fuzzy', cell: 8, level: 3 }, { id: 'balto', cell: 7, level: 3 }], 180, (beat, previous) => {
    if (beat.name !== 'Sonic Swan Song') return;
    songs += 1;
    const [{ uid, statuses }] = beat.hits;
    assert.deepEqual(statuses, ['stun', 'disoriented', 'vulnerable']);
    assert.equal(uid, previous.actor);
    assert.ok(unitOf(beat, uid).status.stun);
  });
  assert.ok(songs > 50, `only ${songs}`);
});

test('Sonar Wave runs down its own row, where it hits the most, and waits when it can hit nobody', () => {
  let [waves, slid, stunned, held] = [0, 0, 0, 0];
  const teamB = [{ id: 'milk_truck', cell: 7, level: 4 }, { id: 'lovey', cell: 4, level: 4 }, { id: 'dovey', cell: 9, level: 4 }];
  watch([{ id: 'fish_sticks', cell: 2, level: 6 }, { id: 'lovey', cell: 7, level: 6 }], teamB, 200, (beat, previous) => {
    if (beat.name === 'Lines up') { slid += 1; assert.equal(columnOf(cellNow(beat, 'a2')), columnOf(cellNow(previous, 'a2'))); }
    if (beat.type !== 'impact' || !beat.special || beat.actor !== 'a2') return;
    waves += 1;
    const row = rowOf(cellNow(beat, 'a2'));
    const foes = previous.units.filter((u) => u.side === 1 && u.alive);
    const count = (r) => foes.filter((u) => rowOf(u.cell) === r).length;
    assert.deepEqual(sorted(beat.cells), CELLS.filter((c) => rowOf(c) === row));
    const taken = cellsOf(previous, 0);
    const open = CELLS.filter((c) => columnOf(c) === columnOf(cellNow(beat, 'a2')) && (c === cellNow(beat, 'a2') || !taken.has(c)));
    assert.equal(count(row), Math.max(...open.map((c) => count(rowOf(c)))));
    const dazed = beat.hits.filter((h) => h.uid[0] === 'b' && h.statuses.includes('stun') && !unitOf(previous, h.uid).status.stun).length;
    stunned += dazed;
    assert.equal((unitOf(beat, 'a2').status.block ?? 0) - (unitOf(previous, 'a2').status.block ?? 0), 2 * dazed);
    for (const h of beat.hits.filter((x) => x.uid[0] === 'b' && !x.ko)) assert.ok(h.statuses.includes('disoriented') && ['counter', 'stun', 'immune'].some((word) => h.statuses.includes(word)));
  });
  assert.ok(waves > 150 && slid > 40 && stunned > 20, `${waves} waves, ${slid} slid, ${stunned} stunned`);
  // Walled in, with the only enemy in another row.
  watch([{ id: 'fish_sticks', cell: 1, level: 6 }, { id: 'milk_truck', cell: 3, level: 6 }, { id: 'lovey', cell: 2, level: 6 }], [{ id: 'dovey', cell: 8, level: 5 }], 60, (beat) => {
    if (beat.type !== 'windup' || beat.actor !== 'a1') return;
    if (beat.special) assert.equal(rowOf(cellNow(beat, beat.target)), rowOf(cellNow(beat, 'a1')));
    else if (unitOf(beat, 'a1').charge === 100) held += 1;
  });
  assert.ok(held > 30, `only held ${held} times`);
});

test('Thunder Mane cannot be stunned, is stirred by a stunned ally, and turns its team\'s Stun Counters into damage', () => {
  let [stirred, gathered, piled] = [0, 0, 0];
  const bites = [];
  let fed = 0;
  watch([{ id: 'thunder_lion', cell: 8, level: 4 }, { id: 'lovey', cell: 7, level: 4 }], [{ id: 'punchadillo', cell: 8, level: 4 }, { id: 'peanut', cell: 7, level: 4 }], 300, (beat, previous) => {
    const [was, now] = [previous, beat].map((b) => b && unitOf(b, 'a8'));
    if (!was) return;
    assert.ok(!now.status.stun);
    if ((now.status.counter ?? 0) >= TUNING.STUN_COUNTERS) piled += 1;
    const ally = beat.hits.find((h) => h.uid === 'a7');
    if (beat.type === 'impact' && beat.actor[0] === 'b' && ally?.statuses.includes('stun') && !unitOf(previous, 'a7').status.stun && !ally.ko && now.alive && !beat.hits.some((h) => h.uid === 'a8' && h.damage + h.blocked)) {
      stirred += 1;
      for (const key of ['energized', 'strength', 'block']) assert.equal(now.status[key], Math.max(1, was.status[key] ?? 0), key);
    }
    if (beat.name === 'Gathers Stun Counters') {
      gathered += 1;
      fed = previous.units.filter((u) => u.side === 0).reduce((n, u) => n + (u.status.counter ?? 0), 0);
      assert.ok(fed > 0 && beat.units.every((u) => u.side === 1 || !u.status.counter));
    }
    if (beat.type !== 'impact' || !beat.special || beat.actor !== 'a8') return;
    const hit = beat.hits.find((h) => h.uid === beat.target);
    if (!hit.ko && !beat.stagnation.level && !unitOf(previous, beat.target).status.block && !unitOf(previous, beat.target).status.stun) bites.push((evened(hit) * unitDef(unitOf(beat, beat.target).id).affDef) / hit.effect / (ENEMIES.thunder_lion.special.power + fed * ENEMIES.thunder_lion.special.gathers.power));
    fed = 0;
  });
  assert.ok(stirred > 60 && gathered > 80 && piled > 50, `${stirred} stirred, ${gathered} gathered, ${piled} piled up`);
  assert.ok(bites.length > 150 && Math.max(...bites) / Math.min(...bites) < 1.05, 'every counter is worth the power it says');
});

test('Cream Hog clears one debuff with its Heal Charges, and all of them with Cream Puff', () => {
  let [washed, puffs, beside] = [0, 0, 0];
  const bad = (u) => Object.keys(u.status).filter((key) => !STATUSES[key].good && !STATUSES[key].lasting && key !== 'stun');
  const { heal, beside: { heal: least, each } } = ENEMIES.cream_hog.special;
  watch([{ id: 'cream_hog', cell: 5, level: 1 }, { id: 'lovey', cell: 8, level: 5 }, { id: 'milk_truck', cell: 4, level: 5 }], [{ id: 'dragon_turtle', cell: 8, level: 3 }, { id: 'fluffy', cell: 1, level: 3 }, { id: 'bone_boar', cell: 7, level: 3 }], 250, (beat, previous) => {
    if (beat.name === 'Caring Heart' && beat.hits[0]?.statuses.includes('cleansed')) {
      washed += 1;
      const [{ uid }] = beat.hits;
      assert.equal(bad(unitOf(beat, uid)).length, bad(unitOf(previous, uid)).length - 1);
    }
    if (beat.type !== 'impact' || !beat.special || beat.actor !== 'a5') return;
    puffs += 1;
    for (const hit of beat.hits) {
      const [was, now] = [previous, beat].map((b) => unitOf(b, hit.uid));
      assert.deepEqual(bad(now), []);
      if (beat.stagnation.level) continue;
      const meant = hit.uid === beat.target ? heal : least + each * bad(was).length;
      assert.equal(hit.heal, Math.min(meant, was.maxHp - was.hp), hit.uid);
      if (hit.uid !== beat.target && bad(was).length) beside += 1;
    }
  });
  assert.ok(washed > 60 && puffs > 80 && beside > 20, `${washed} washed, ${puffs} puffs, ${beside} beside`);
});

test('Big Softy takes one blow a fight that would knock out an ally, in its place, and the ally keeps its health', () => {
  let saves = 0;
  let fight = 0;
  watch([{ id: 'cream_hog', cell: 1, level: 3 }, { id: 'celery', cell: 8 }, { id: 'fluffy', cell: 5 }], [{ id: 'fuzzy', cell: 8, level: 3 }, { id: 'watthog', cell: 1, level: 3 }], 300, (beat, previous) => {
    if (!previous) fight = 0;
    const taken = beat.hits.find((h) => h.statuses.includes('stepped_in'));
    if (!taken) return;
    saves += 1;
    fight += 1;
    assert.equal(fight, 1, 'only once a fight');
    assert.equal(taken.uid, 'a1');
    assert.ok(['impact', 'assist'].includes(beat.type), beat.type);
    const swapped = beat.units.find((u) => u.uid !== 'a1' && u.side === 0 && u.cell === cellNow(previous, 'a1'));
    const was = unitOf(previous, swapped.uid);
    assert.equal(cellNow(beat, 'a1'), was.cell);
    // Lightning can have hurt it earlier in the same beat.
    if (beat.hits.some((h) => h.uid === swapped.uid && h.damage + h.blocked)) return;
    assert.deepEqual([swapped.alive, swapped.hp], [true, was.hp]);
    assert.ok(taken.damage + taken.blocked >= was.hp, 'it would have been knocked out');
  });
  assert.ok(saves > 80, `only ${saves}`);
});

test('Mad Puss is frailer than Mad Cat, and is only down once its nine lives are gone', () => {
  const { madcap, wild_cat } = ENEMIES;
  for (const key of ['hp', 'physDef', 'affDef']) assert.ok(madcap[key] < wild_cat[key] * 0.85, key);
  for (const passive of wild_cat.passives) assert.ok(madcap.passives.includes(passive), passive);
  assert.equal(madcap.variantOf, 'wild_cat');
  let [saved, falls, fights] = [0, 0, 0];
  let lives = 9;
  watch([{ id: 'madcap', cell: 2, level: 2 }], [{ id: 'fluffy', cell: 1 }, { id: 'fuzzy', cell: 8 }], 400, (beat, previous) => {
    if (!previous) { lives = 9; fights += 1; }
    const now = unitOf(beat, 'a2');
    if (previous && unitOf(previous, 'a2').alive && !now.alive) falls += 1;
    if (beat.name !== 'Nine Lives') return;
    saved += 1;
    const left = now.tallies.nine_lives;
    assert.equal(left, lives - 1, 'one at a time');
    lives = left;
    assert.equal(unitOf(previous, 'a2').hp, 1);
    assert.equal(now.hp, Math.round(now.maxHp / 9));
    assert.equal(now.status.strength, (unitOf(previous, 'a2').status.strength ?? 0) + 1, 'it comes back angrier');
  });
  // Alone it always goes through all of them.
  assert.ok(falls > 200, `only ${falls}`);
  assert.ok(saved >= falls * 8, `${(saved / falls).toFixed(2)} a fight, in ${fights}`);
});

/* ── LOVEY AND DOVEY ─────────────────────────────────────────────── */

test('Lovey is the blue husband and Tank, Dovey the pink wife and Healer, and each has their own abilities', () => {
  const { lovey, dovey } = PETS;
  assert.deepEqual([lovey.name, lovey.role, lovey.attackType, lovey.defenceType, lovey.kind, lovey.reach], ['Lovey', 'TANK', 'WATER', 'WATER', 'affinity', 'melee']);
  assert.deepEqual([dovey.name, dovey.role, dovey.attackType, dovey.defenceType, dovey.kind, dovey.reach], ['Dovey', 'HEALER', 'SPIRIT', 'WATER', 'affinity', 'ranged']);
  assert.deepEqual([lovey.passives, lovey.special.name], [['loving_husband', 'protecting_husband'], 'Bubble Bomb']);
  assert.deepEqual([dovey.passives, dovey.special.name], [['loving_wife', 'protecting_wife'], 'Loving Bubble']);
  // Every text of his is about her, and the other way round.
  for (const [own, other] of [[lovey, 'Dovey'], [dovey, 'Lovey']]) for (const id of own.passives) assert.ok(textOf(id).includes(other), `${id} is about ${other}`);
  assert.ok(lovey.physDef > lovey.affDef && dovey.affDef > dovey.physDef);
});

test('Loving Husband takes some of what hurts Dovey off her, more next to him, and nothing off anyone else', () => {
  /** What one plain hit does to this pet on average, a roll of 10. */
  const taken = (id, cell, lovey) => {
    let [sum, n] = [0, 0];
    watch([{ id: 'hellhound_affinity', cell: 1 }], [{ id, cell, level: 5 }, ...(lovey ? [{ id: 'lovey', cell: lovey, level: 5 }] : [])], 90, (beat, previous) => {
      const hit = beat.type === 'impact' && !beat.special && beat.actor === 'a1' && !beat.stagnation.level && beat.hits.find((h) => h.uid === `b${cell}` && h.roll && !h.ko);
      // Lovey's own special weakens whoever attacks, which would blur it.
      if (!hit || previous.units.find((u) => u.uid === 'a1').status.weaken) return;
      assert.equal(hit.statuses.includes('sheltered'), id === 'dovey' && beat.units.some((u) => u.id === 'lovey' && u.alive));
      if (lovey && !beat.units.some((u) => u.id === 'lovey' && u.alive)) return;
      sum += evened(hit); n += 1;
    });
    assert.ok(n > 40, `${id}: ${n}`);
    return sum / n;
  };
  const alone = taken('dovey', 1, null);
  const [apart, beside] = [9, 4].map((cell) => taken('dovey', 1, cell) / alone);
  assert.ok(Math.abs(apart - 0.94) < 0.02 && Math.abs(beside - 0.9) < 0.02 && beside < apart, `apart ${apart}, side by side ${beside}`);
  assert.ok(Math.abs(taken('mosstiff', 1, 4) / taken('mosstiff', 1, null) - 1) < 0.03, 'he does nothing for the others');
});

test('their attacks shield the other one for a quarter of the damage, more side by side, and her Heal Charges heal him too', () => {
  const seen = { 'Protecting Husband': 0, 'Protecting Wife': 0, 'Loving Wife': 0 };
  for (const [cells, share] of [[{ lovey: 8, dovey: 5 }, 0.3], [{ lovey: 9, dovey: 1 }, 0.25]]) {
    let most = 0;
    let shares = 0;
    watch([{ id: 'lovey', cell: cells.lovey, level: 4 }, { id: 'dovey', cell: cells.dovey, level: 4 }, { id: 'milk_truck', cell: 7, level: 4 }], [{ id: 'fuzzy', cell: 8, level: 4 }, { id: 'fluffy', cell: 1, level: 4 }], 80, (beat, previous, beats) => {
      if (!(beat.name in seen)) return;
      const [hit] = beat.hits;
      const from = beat.units.find((u) => u.uid === beat.actor).id;
      const to = beat.units.find((u) => u.uid === hit.uid).id;
      assert.deepEqual([from, to], beat.name === 'Protecting Husband' ? ['lovey', 'dovey'] : ['dovey', 'lovey'], beat.name);
      seen[beat.name] += 1;
      if (beat.name !== 'Loving Wife') {
        assert.ok(hit.shield > 0 && !hit.heal);
        // The blow it comes from, when that one hurt nobody else and nothing capped the shield.
        const blow = beats.slice(0, beats.indexOf(beat)).findLast((b) => b.type === 'impact' && b.actor === beat.actor);
        const dealt = blow.hits.filter((h) => h.uid[0] === 'b').reduce((n, h) => n + h.damage + h.blocked, 0);
        const { shield, maxHp } = unitOf(beat, hit.uid);
        if (!beat.stagnation.level && !blow.special && shield < Math.round(maxHp * TUNING.SHIELD_CAP) && !blow.hits.some((h) => h.ko)) { shares += 1; assert.equal(hit.shield, Math.round(dealt * share)); }
        return;
      }
      if (!beat.stagnation.level) most = Math.max(most, hit.heal);
    });
    assert.equal(most, flat(statsAt(PETS.dovey, 4), PETS.dovey.hearts));
    assert.ok(shares > 60, `only ${shares} shields to go by`);
  }
  assert.ok(Object.values(seen).every((n) => n > 60), JSON.stringify(seen));
});

test('side by side each special sets off the other one once, for free, and apart it does not', () => {
  const run = (dovey) => {
    let [own, called] = [0, 0];
    watch([{ id: 'lovey', cell: 8, level: 5 }, { id: 'dovey', cell: dovey, level: 5 }], [{ id: 'milk_truck', cell: 8, level: 4 }, { id: 'fuzzy', cell: 7, level: 3 }], 60, (beat, previous, beats) => {
      if (beat.type !== 'windup' || !beat.special || beat.actor[0] !== 'a') return;
      if (!beat.called) { own += 1; return; }
      called += 1;
      // The one before it is the other's special, that one was not called, and nobody pays for this one.
      const last = beats.slice(0, beats.indexOf(beat)).findLast((b) => b.type === 'windup');
      assert.ok(last.special && !last.called && last.actor !== beat.actor && last.actor[0] === 'a');
      const charge = (b) => b.units.find((u) => u.uid === beat.actor).charge;
      const after = beats.slice(beats.indexOf(beat)).find((b) => b.type === 'impact');
      assert.equal(charge(after), charge(previous));
      assert.equal(after.units.find((u) => u.uid === beat.actor).acted, previous.units.find((u) => u.uid === beat.actor).acted, 'it does not take its turn');
    });
    return { own, called };
  };
  const [beside, apart] = [run(5), run(1)];
  assert.ok(beside.called > 40 && beside.called <= beside.own, JSON.stringify(beside));
  assert.ok(apart.own > 40 && apart.called === 0, JSON.stringify(apart));
});

test('Bubble Bomb lands on the free cell next to the most enemies, and Loving Bubble shields and cleanses two', () => {
  let [bombs, stripped, bubbles, reached, exposed] = [0, 0, 0, 0, 0];
  watch([{ id: 'lovey', cell: 8, level: 5 }, { id: 'dovey', cell: 1, level: 5 }, { id: 'milk_truck', cell: 7, level: 5 }], [{ id: 'balto', cell: 7, level: 4 }, { id: 'scruffy', cell: 9, level: 4 }, { id: 'emboar', cell: 5, level: 4 }, { id: 'watthog', cell: 1, level: 4 }], 80, (beat, previous) => {
    if (beat.type !== 'impact' || !beat.special) return;
    if (beat.move.name === 'Bubble Bomb') {
      bombs += 1;
      const taken = occupiedOn(previous, 1);
      const around = (cell) => adjacentCells(cell).filter((c) => taken.has(c)).length;
      const [gap] = beat.cells;
      assert.ok(!taken.has(gap) && beat.target === null);
      assert.equal(around(gap), Math.max(...CELLS.filter((c) => !taken.has(c)).map(around)));
      for (const hit of beat.hits.filter((h) => h.uid[0] === 'b')) {
        assert.ok(adjacentCells(gap).includes(cellNow(beat, hit.uid)));
        const unit = beat.units.find((u) => u.uid === hit.uid);
        if (unit.alive && unit.id !== 'scruffy') { assert.ok(unit.status.weaken, unit.id); reached += 1; exposed += hit.statuses.includes('vulnerable'); }
        if (hit.stripped) { stripped += 1; assert.equal(hit.stripped.length, 1); }
      }
    }
    if (beat.move.name === 'Loving Bubble') {
      bubbles += 1;
      assert.equal(beat.cells.length, Math.min(2, previous.units.filter((u) => u.side === 0 && u.alive).length));
      for (const cell of beat.cells) {
        const { status } = beat.units.find((u) => u.side === 0 && u.alive && u.cell === cell);
        assert.deepEqual(Object.keys(status).filter((key) => !STATUSES[key].good && key !== 'stun' && !STATUSES[key].lasting), []);
      }
    }
  });
  assert.ok(bombs > 60 && stripped > 10 && bubbles > 60, `${bombs} bombs, ${stripped} buffs, ${bubbles} bubbles`);
  assert.ok(Math.abs(exposed / reached - 0.5) < 0.12, `${exposed} of ${reached} Vulnerable`);
});

/* ── THE THIRD NOTES ─────────────────────────────────────────────── */

test('a Blind unit misses its basic attack, which uses up one stack, and nothing that comes with one happens', () => {
  let misses = 0;
  watch([{ id: 'solar_mane', cell: 8, level: 4 }, { id: 'milk_truck', cell: 7, level: 4 }], [{ id: 'mosstiff', cell: 7, level: 4 }, { id: 'emboar', cell: 8, level: 4 }, { id: 'balto', cell: 9, level: 4 }], 80, (beat, previous, beats) => {
    const actor = beat.units.find((u) => u.uid === beat.actor);
    const blind = previous?.units.find((u) => u.uid === beat.actor)?.status.blind ?? 0;
    if (beat.type === 'windup' && !beat.special) assert.equal(blind, 0, 'a Blind unit never lands one');
    if (!beat.blind) return;
    misses += 1;
    assert.equal(beat.type, 'miss');
    assert.equal(beat.hits.length, 0);
    assert.equal(actor.status.blind ?? 0, blind - 1);
    const next = beats[beats.indexOf(beat) + 1];
    assert.notEqual(next.name, 'Flame Geyser');
    if (actor.id === 'mosstiff') assert.equal(actor.status.heart ?? 0, previous.units.find((u) => u.uid === beat.actor).status.heart ?? 0);
  });
  assert.ok(misses > 100, `only ${misses}`);
});

test('Sun Spot blinds half the time, and only someone next to the target', () => {
  let [blinded, tries] = [0, 0];
  watch([{ id: 'solar_mane', cell: 8, level: 3 }], [{ id: 'milk_truck', cell: 7, level: 4 }, { id: 'dragon_turtle', cell: 8, level: 4 }, { id: 'lovey', cell: 3, level: 4 }], 150, (beat, previous) => {
    if (beat.type !== 'impact' || beat.special || beat.actor !== 'a8' || beat.astray) return;
    const cell = cellNow(previous, beat.target);
    const near = previous.units.filter((u) => u.side === 1 && u.alive && adjacentCells(cell).includes(u.cell));
    // It goes for someone in company as long as there is anyone.
    if (['b7', 'b8'].every((uid) => previous.units.find((u) => u.uid === uid).alive)) assert.ok(['b7', 'b8'].includes(beat.target));
    const dazzled = beat.hits.filter((h) => h.statuses.includes('blind'));
    if (!near.length) { assert.equal(dazzled.length, 0); return; }
    tries += 1;
    blinded += dazzled.length;
    for (const hit of dazzled) assert.ok(hit.uid !== beat.target && near.some((u) => u.uid === hit.uid));
  });
  assert.ok(tries > 400 && Math.abs(blinded / tries - 0.5) < 0.06, `${blinded} of ${tries}`);
});

test('Heat Shield: Solar Mane never burns, and takes half the Burns off its allies, for 1 Strength if it has none', () => {
  let [doused, burned] = [0, 0];
  watch([{ id: 'solar_mane', cell: 8, level: 3 }, { id: 'milk_truck', cell: 7, level: 3 }], [{ id: 'fluffy', cell: 1, level: 3 }], 200, (beat, previous) => {
    const [solar, ally] = ['a8', 'a7'].map((uid) => beat.units.find((u) => u.uid === uid));
    assert.ok(!solar.status.burn);
    if (!solar.alive || !previous) return;
    const words = beat.hits.find((h) => h.uid === 'a7')?.statuses ?? [];
    // At the end of a round the word is there for what the Burn does.
    if (beat.type !== 'roundEnd' && words.includes('burn')) burned += 1;
    if (!words.includes('doused')) return;
    doused += 1;
    assert.ok(!words.includes('burn') && (ally.status.burn ?? 0) <= (previous.units.find((u) => u.uid === 'a7').status.burn ?? 0));
    assert.equal(solar.status.strength, Math.max(1, previous.units.find((u) => u.uid === 'a8').status.strength ?? 0), 'it does not pile up');
  });
  assert.ok(doused > 60 && Math.abs(doused / (doused + burned) - 0.5) < 0.08, `${doused} taken off, ${burned} not`);
});

test('Solar Flare hits whoever stands round a free cell, and on a miss blinds and heals Solar Mane', () => {
  let [hits, whiffs] = [0, 0];
  watch([{ id: 'solar_mane', cell: 8, level: 6 }, { id: 'milk_truck', cell: 7, level: 5 }], [{ id: 'dragon_turtle', cell: 7, level: 4 }, { id: 'lovey', cell: 3, level: 4 }], 120, (beat, previous) => {
    if (beat.type !== 'impact' || !beat.special || beat.actor !== 'a8') return;
    const taken = occupiedOn(previous, 1);
    const [gap] = beat.cells;
    assert.ok(!taken.has(gap));
    const round = beat.units.filter((u) => u.side === 1 && previous.units.find((x) => x.uid === u.uid).alive && adjacentCells(gap).includes(u.cell)).map((u) => u.uid);
    assert.deepEqual(beat.hits.filter((h) => h.uid[0] === 'b').map((h) => h.uid).sort(), round.sort());
    if (round.length) { hits += 1; return; }
    whiffs += 1;
    assert.ok(beat.hits.find((h) => h.uid === 'a8').statuses.includes('blind'));
  });
  assert.ok(hits > 40 && whiffs > 40, `${hits} and ${whiffs}`);
});

test('Ironback gains 1 Block a round, or 2 if it kept one, and Steel Curtain guards the column it hit', () => {
  let [ones, twos, curtains] = [0, 0, 0];
  watch([{ id: 'ironback_badger', cell: 8, level: 5 }, { id: 'fluffy', cell: 1, level: 2 }, { id: 'fuzzy', cell: 7, level: 2 }], [{ id: 'milk_truck', cell: 7, level: 4 }, { id: 'balto', cell: 8, level: 3 }], 60, (beat, previous) => {
    const block = (b, uid) => b.units.find((u) => u.uid === uid).status.block ?? 0;
    if (beat.name === 'Ironback') {
      const gained = block(beat, 'a8') - block(previous, 'a8');
      assert.equal(gained, block(previous, 'a8') ? 2 : 1);
      if (gained === 1) ones += 1; else twos += 1;
    }
    if (beat.type === 'effect' && beat.name === 'Steel Curtain') {
      curtains += 1;
      const column = columnOf(previous.cells[0]);
      for (const u of beat.units.filter((x) => x.side === 0 && x.alive)) assert.equal(block(beat, u.uid) - block(previous, u.uid), columnOf(u.cell) === column ? 1 : 0, u.id);
    }
  });
  assert.ok(ones > 60 && twos > 60 && curtains > 30, `${ones}, ${twos} and ${curtains}`);
});

test('Hold the Line: nobody next to the Badger is picked while it can be, and it goes where an ally falls', () => {
  let [picks, moves] = [0, 0];
  watch([{ id: 'fuzzy', cell: 8, level: 5 }], [{ id: 'ironback_badger', cell: 8, level: 4 }, { id: 'celery', cell: 7 }, { id: 'celery', cell: 3 }], 100, (beat, previous) => {
    if (beat.type === 'windup' && !beat.special && beat.actor === 'a8' && !beat.astray) {
      const at = (uid) => previous.units.find((u) => u.uid === uid);
      if (at('b8').alive && at('b7').alive && adjacentCells(at('b8').cell).includes(at('b7').cell) && !cellsInFront(at('b8').cell).some((c) => occupiedOn(previous, 1).has(c))) { picks += 1; assert.notEqual(beat.target, 'b7'); }
    }
  });
  // Someone who can hit anyone knocks out the frail ones that stand away from it.
  watch([{ id: 'mega_chicken', cell: 8, level: 6 }, { id: 'fluffy', cell: 1, level: 6 }], [{ id: 'ironback_badger', cell: 8, level: 5 }, { id: 'celery', cell: 3 }, { id: 'fluffy', cell: 1 }], 60, (beat, previous) => {
    if (beat.name !== 'Hold the Line') return;
    moves += 1;
    assert.notEqual(cellNow(previous, 'b8'), cellNow(beat, 'b8'));
    assert.ok(beat.units.some((u) => u.side === 1 && !u.alive && u.cell === cellNow(beat, 'b8')));
  });
  assert.ok(picks > 60 && moves > 40, `${picks} and ${moves}`);
});

test('Royal Grouse brings two Goose Goons, that fight but are not pets, and helps everyone but itself and them', () => {
  let [swords, goonTurns, services] = [0, 0, 0];
  watch([{ id: 'royal_grouse', cell: 2, level: 4 }, { id: 'balto', cell: 8, level: 3 }, { id: 'mosstiff', cell: 1, level: 3 }], [{ id: 'fuzzy', cell: 8, level: 3 }, { id: 'milk_truck', cell: 7, level: 4 }, { id: 'hellberus', cell: 9, level: 1 }], 80, (beat, previous, beats) => {
    const goons = beat.units.filter((u) => u.minion);
    const goose = beats.find((b) => b.name === 'Goose Goon');
    if (beat === goose) {
      assert.equal(goons.length, 2);
      assert.ok(goons.every((g) => g.side === 0 && !previous.units.some((u) => u.side === 0 && u.cell === g.cell)));
    }
    const actor = beat.units.find((u) => u.uid === beat.actor);
    if (beat.type === 'windup' && actor.minion) goonTurns += 1;
    if (beat.name === 'Sword and Shield') {
      swords += 1;
      const given = beat.hits.map((h) => beat.units.find((u) => u.uid === h.uid).id);
      assert.ok(given.every((id) => ['balto', 'mosstiff'].includes(id)) && new Set(given).size === given.length, given.join());
    }
    if (['hearts'].includes(beat.type)) assert.ok(!beat.units.find((u) => u.uid === beat.target).minion);
    if (beat.name === 'Soul Toll') assert.ok(!beats[beats.indexOf(beat) - 1].hits.some((h) => h.ko && goons.some((g) => g.uid === h.uid)) || beats[beats.indexOf(beat) - 1].hits.filter((h) => h.ko).length > 1);
    if (beat.type === 'impact' && beat.special && actor.minion) {
      services += 1;
      assert.equal(beat.target, 'a2');
      assert.equal(beat.units.find((u) => u.uid === 'a2').charge, 100);
    }
    if (beat.type === 'end') for (const side of [0, 1]) if (!beat.units.some((u) => u.side === side && u.alive && !u.minion)) assert.ok(!beat.units.some((u) => u.side === side && u.alive), 'a Goon cannot hold a fight alone');
  });
  assert.ok(swords > 200 && goonTurns > 200 && services >= 3, `${swords}, ${goonTurns} and ${services}`);
  const { stats } = simulate({ teamA: [{ id: 'royal_grouse', cell: 2 }], teamB: [{ id: 'balto', cell: 8 }], seed: 3 });
  assert.deepEqual(stats.map((s) => s.id).sort(), ['balto', 'royal_grouse'], 'the recap is about pets, and what a Goon does counts for the Grouse');
});

test('Knighting raises every stat of a random ally for good, and with nobody left the Grouse surrenders', () => {
  let [knighted, surrenders] = [0, 0];
  watch([{ id: 'royal_grouse', cell: 2, level: 5 }, { id: 'lovey', cell: 8, level: 2 }], [{ id: 'celery', cell: 8, level: 2 }, { id: 'milk_truck', cell: 7, level: 4 }], 120, (beat, previous, beats) => {
    if (beat.type === 'impact' && beat.move.name === 'Knighting Ceremony') {
      knighted += 1;
      assert.equal(beat.target, 'a8');
      const [now, before] = [beat, previous].map((b) => b.units.find((u) => u.uid === 'a8'));
      assert.equal(now.maxHp, before.maxHp + Math.round(before.maxHp * TUNING.KNIGHTED));
      assert.equal(now.status.knighted, (before.status.knighted ?? 0) + 1);
    }
    for (const u of beat.units) if (u.alive && previous) assert.ok((u.status.knighted ?? 0) >= (previous.units.find((x) => x.uid === u.uid)?.status.knighted ?? 0), 'nothing takes it off');
    if (beat.type !== 'surrender') return;
    surrenders += 1;
    assert.ok(!previous.units.find((u) => u.uid === 'a8').alive);
    assert.ok(beat.units.every((u) => u.side === 1 || !u.alive));
    assert.deepEqual([beats.at(-1), beats.at(-1).winner], [beats[beats.indexOf(beat) + 1], 1]);
  });
  assert.ok(knighted > 60 && surrenders > 10, `${knighted} knighted, ${surrenders} surrendered`);
  assert.ok(STATUSES.knighted.kept && MINIONS.goose_goon.passives.length === 0);
});

/* ── THE FARM PETS OF THE FOURTH NOTES ───────────────────────────── */

const FARM = (level = 2) => [['fruit_punch', 8], ['fuzzy', 7], ['birthday_phoenix', 2], ['fluffy', 1], ['syrup', 3]].map(([id, cell]) => ({ id, cell, level }));
const WILD = (level = 3) => [['emboar', 8], ['scruffy', 7], ['balto', 9], ['cream_hog', 5], ['watthog', 2]].map(([id, cell]) => ({ id, cell, level }));

test('Ruthless: more damage the less health is left, and the hurt are picked more often', () => {
  const { dealt } = PASSIVES.ruthless;
  const battle = { mark: () => {} };
  assert.deepEqual([1, 0.5, 0].map((left) => dealt({ target: { hp: left * 200, maxHp: 200 }, battle })), [1, 1.25, 1.5]);
  for (const id of ['fuzzy', 'fluffy']) assert.equal(PETS[id].attack.lean, 'hurt');
  // Two alike to choose from, and nobody covers anyone.
  let [hurt, picks, weight] = [0, 0, 0];
  watch([{ id: 'fluffy', cell: 1, level: 6 }, { id: 'milk_truck', cell: 8, level: 6 }], [{ id: 'milk_truck', cell: 1, level: 6 }, { id: 'milk_truck', cell: 3, level: 6 }], 700, (beat, previous) => {
    if (beat.type !== 'windup' || beat.special || beat.actor !== 'a1') return;
    const [one, other] = ['b1', 'b3'].map((uid) => unitOf(previous, uid)).map((u) => 1 + TUNING.LEAN_HURT * (1 - u.hp / u.maxHp));
    if (!unitOf(previous, 'b1').alive || !unitOf(previous, 'b3').alive || Math.abs(one - other) < 0.3) return;
    picks += 1;
    weight += Math.max(one, other) / (one + other);
    hurt += (beat.target === 'b1') === (one > other);
  });
  assert.ok(picks > 700 && Math.abs(hurt - weight) / picks < 0.05, `${hurt} of ${picks}, meant to be ${weight.toFixed(0)}`);
});

test('Leader: one enemy at a time is Marked, everyone does 10% more to it, and it goes when Fuzzy does', () => {
  let [moved, gone] = [0, 0];
  watch(FARM(), WILD(), 120, (beat, previous) => {
    const marked = beat.units.filter((u) => u.status.marked);
    assert.ok(marked.length <= 1 && marked.every((u) => u.side === 1));
    const fuzzy = unitOf(beat, 'a7');
    if (!fuzzy.alive && !fuzzy.fading) { if (previous && unitOf(previous, 'a7').alive) gone += 1; if (!beat.hits.some((h) => h.uid === 'a7')) assert.equal(marked.length, 0); }
    if (beat.type !== 'impact' || beat.actor !== 'a7' || beat.special || beat.astray) return;
    const target = unitOf(beat, beat.target);
    if (target.alive && target.id !== 'scruffy' && !beat.hits.some((h) => h.statuses.includes('dodged'))) { assert.equal(marked[0]?.uid, target.uid); moved += 1; }
  });
  assert.ok(moved > 200 && gone > 30, `${moved} and ${gone}`);
  // What anyone else's hits do to a Marked enemy, next to what they do to it without.
  const sums = { true: [0, 0], false: [0, 0] };
  watch([{ id: 'fuzzy', cell: 7, level: 1 }, { id: 'scruffy', cell: 8, level: 8 }], [{ id: 'milk_truck', cell: 7, level: 6 }, { id: 'milk_truck', cell: 8, level: 6 }], 200, (beat, previous) => {
    if (beat.type !== 'impact' || beat.special || beat.actor !== 'a8' || beat.stagnation.level) return;
    const { status } = unitOf(previous, beat.target);
    if (status.torn || status.stun) return;
    const sum = sums[Boolean(status.marked)];
    sum[0] += evened(beat.hits.find((h) => h.uid === beat.target)); sum[1] += 1;
  });
  const [on, off] = [sums.true, sums.false].map(([sum, n]) => { assert.ok(n > 60, `${n}`); return sum / n; });
  assert.ok(Math.abs(on / off - 1 - TUNING.MARKED) < 0.05, `${on / off}`);
});

test('Rending Fangs lowers both defences for good, and it is no debuff: nothing keeps it off or clears it', () => {
  assert.equal(PETS.fuzzy.special.rends, 0.2);
  assert.ok(STATUSES.torn.plain && STATUSES.torn.lasting && !STATUSES.torn.good);
  let [torn, scruffy] = [0, 0];
  watch([{ id: 'fuzzy', cell: 8, level: 3 }, { id: 'peanut', cell: 7, level: 3 }], [{ id: 'scruffy', cell: 8, level: 5 }, { id: 'cream_hog', cell: 5, level: 5 }, { id: 'dovey', cell: 2, level: 5 }], 120, (beat, previous) => {
    for (const unit of beat.units.filter((u) => u.alive)) {
      const [was, now] = [previous ? unitOf(previous, unit.uid).status.torn ?? 0 : 0, unit.status.torn ?? 0];
      const fangs = beat.type === 'impact' && beat.special && beat.actor === 'a8' && beat.hits.some((h) => h.uid === unit.uid && h.statuses.includes('torn'));
      assert.equal(now, was + (fangs ? 1 : 0), 'it only ever adds up');
      if (fangs) { torn += 1; if (unit.id === 'scruffy') scruffy += 1; }
    }
  });
  assert.ok(torn > 60 && scruffy > 30, `${torn} and ${scruffy}`);
});

test('Flames of Hades: a burn that knocks out an enemy fills its special charge', () => {
  let filled = 0;
  watch(FARM(), WILD(1), 500, (beat, previous, beats) => {
    if (beat.name !== 'Flames of Hades') return;
    filled += 1;
    assert.equal(unitOf(beat, 'a1').charge, TUNING.CHARGE_MAX);
    const ash = beats[beats.indexOf(beat) - 1];
    assert.ok(ash.type === 'roundEnd' || ash.name === 'Flames of Hades');
    assert.ok(beat.units.some((u) => u.side === 1 && !u.alive && u.cell === beat.cells[0]));
  });
  assert.ok(filled > 10, `${filled}`);
});

test('Dragged to Hades takes anyone off the board until the end of the round, and brings them back on fire', () => {
  const { special } = PETS.fluffy;
  const picked = {};
  let [sent, back, splashed, last] = [0, 0, 0, 0];
  watch(FARM(3), WILD(4), 250, (beat, previous) => {
    const away = beat.units.filter((u) => u.away);
    // Nothing reaches them, nobody takes their cell, and they do nothing.
    for (const unit of away) {
      const was = unitOf(previous, unit.uid);
      // Only a Mark can go, when Fuzzy moves it on or falls.
      const still = ({ hp, cell, charge, status: { marked: _, ...status } }) => ({ hp, cell, charge, status });
      if (was.away) assert.deepEqual(still(unit), still(was));
      assert.ok(!beat.units.some((u) => u !== unit && u.alive && u.side === unit.side && u.cell === unit.cell));
      assert.notEqual(beat.actor, unit.uid);
    }
    if (beat.type === 'round') assert.equal(away.length, 0, 'back before the next round');
    if (beat.type === 'impact' && beat.move.name === special.name) {
      const target = unitOf(beat, beat.target);
      const others = previous.units.filter((u) => u.side === 1 && u.alive && !u.away && u.uid !== target.uid);
      picked[target.id] = (picked[target.id] ?? 0) + 1;
      if (target.alive && others.length) { sent += 1; assert.ok(target.away); }
      if (target.alive && !others.length) { last += 1; assert.ok(!target.away && (target.status.burn >= special.banish.burn || target.id === 'scruffy'), 'the last one burns where it stands'); }
    }
    if (beat.name !== 'Back from Perdition') return;
    back += 1;
    const [home] = beat.units.filter((u) => u.side === 1 && u.cell === beat.cells[0] && (u.alive || u.fading));
    assert.ok(!home.away && (home.id === 'scruffy' || home.status.burn >= special.banish.burn));
    for (const hit of beat.hits.filter((h) => h.uid !== home.uid)) { splashed += 1; assert.ok(hit.damage + hit.blocked > 0 && adjacentCells(home.cell).includes(unitOf(beat, hit.uid).cell)); }
  });
  assert.ok(sent > 200 && back === sent && splashed > 60 && last > 3, `${sent} sent, ${back} back, ${splashed} splashed, ${last} stayed`);
  // Mad Puss slips away with one of its lives instead, and is never both.
  let slipped = 0;
  watch(FARM(5), [{ id: 'madcap', cell: 5, level: 1 }, { id: 'madcap', cell: 1, level: 1 }, { id: 'milk_truck', cell: 8, level: 6 }], 150, (beat, previous) => {
    if (beat.name !== 'Nine Lives') return;
    assert.ok(!unitOf(beat, beat.actor).away && !unitOf(previous, beat.actor).away);
    if (previous.type === 'impact' && previous.move.name === special.name) slipped += 1;
  });
  assert.ok(slipped > 5, `${slipped}`);
  // Anyone at all: the Scruffy in front covers nobody from this.
  assert.equal(Object.keys(picked).length, 5, JSON.stringify(picked));
});

test('Syrup poisons whoever it hits and whoever hits it, and Toxic Terrain everyone at once', () => {
  assert.deepEqual([PETS.syrup.role, PETS.syrup.reach, PETS.syrup.passives, PETS.syrup.special.name], ['SUPPORT', 'hybrid', ['poison_spray', 'poison_barbs'], 'Toxic Terrain']);
  const seen = { spray: new Set(), barbs: 0, terrain: 0 };
  watch([{ id: 'syrup', cell: 5, level: 3 }], [{ id: 'balto', cell: 8 }, { id: 'emboar', cell: 7 }, { id: 'lovey', cell: 9 }], 200, (beat, previous) => {
    if (beat.type !== 'impact') return;
    const gained = (uid) => (unitOf(beat, uid).status.poison ?? 0) - (unitOf(previous, uid).status.poison ?? 0);
    const full = (uid) => unitOf(beat, uid).status.poison === TUNING.POISON_MAX;
    if (beat.actor === 'a5') {
      for (const hit of beat.hits.filter((h) => h.uid[0] === 'b' && unitOf(beat, h.uid).alive && !full(h.uid))) {
        if (beat.special) { seen.terrain += 1; assert.ok(PETS.syrup.special.inflict[0].amount.includes(gained(hit.uid))); } else { seen.spray.add(gained(hit.uid)); assert.ok(gained(hit.uid) >= 1 && gained(hit.uid) <= 3); }
      }
    } else if (unitOf(beat, 'a5').alive && beat.hits.some((h) => h.uid === 'a5' && h.damage) && unitOf(beat, beat.actor).alive && !full(beat.actor)) { seen.barbs += 1; assert.ok(gained(beat.actor) >= 1, `${beat.actor}`); }
  });
  assert.ok(seen.spray.size === 3 && seen.barbs > 200 && seen.terrain > 60, JSON.stringify({ ...seen, spray: [...seen.spray] }));
  const { dealt } = PASSIVES.poison_spray;
  assert.equal(dealt({ target: { status: { poison: { amount: 5 } } }, basic: true }).toFixed(2), '1.30');
  assert.equal(dealt({ target: { status: { poison: { amount: 5 } } }, basic: false }), 1);
});

test('Cake gives the ally it healed two different buffs, and nothing to Sprinkles', () => {
  let cakes = 0;
  eachBeat((beat, previous) => {
    if (beat.name !== 'Cake') return;
    cakes += 1;
    assert.equal(previous.type, 'hearts');
    assert.ok(beat.hits.length === 1 && beat.hits[0].uid === previous.target && previous.target !== beat.actor);
    assert.equal(new Set(beat.hits[0].statuses).size, 2);
    assert.ok(beat.hits[0].statuses.every((s) => RANDOM_BUFFS.includes(s)));
  });
  assert.ok(cakes > 50, `only ${cakes} cakes were seen`);
});

test('Birthday Beam picks anyone but Sprinkles: a shield and 3 buffs for an ally, a hit and 3 debuffs for an enemy', () => {
  const { shields, powers, buffs, debuffs } = PETS.birthday_phoenix.special;
  const picked = { ally: 0, foe: 0 };
  const [given, dealt] = [[], []];
  watch([{ id: 'birthday_phoenix', cell: 8 }, { id: 'dovey', cell: 5 }], [{ id: 'balto', cell: 8, level: 4 }, { id: 'milk_truck', cell: 5, level: 4 }], 500, (beat, previous) => {
    if (beat.type !== 'impact' || !beat.special || beat.actor !== 'a8') return;
    assert.notEqual(beat.target, 'a8');
    const own = beat.target[0] === 'a';
    picked[own ? 'ally' : 'foe'] += 1;
    assert.equal(beat.cellSide, own ? 0 : 1);
    const [before, now] = [unitOf(previous, beat.target), unitOf(beat, beat.target)];
    const hit = beat.hits.find((h) => h.uid === beat.target);
    if (!now.alive) return;
    const landed = hit.statuses.filter((s) => (own ? RANDOM_BUFFS : RANDOM_DEBUFFS).includes(s));
    assert.equal(new Set(landed).size, own ? buffs : debuffs, `${hit.statuses}`);
    if (own) { assert.equal(hit.damage, 0); if (!before.shield && !beat.stagnation.level) given.push(hit.shield); } else { assert.ok(hit.damage + hit.blocked > 0 && !hit.shield); dealt.push(evened(hit)); }
  });
  assert.ok(picked.ally > 50 && picked.foe > 100, JSON.stringify(picked));
  assert.ok(Math.min(...given) >= shields[0] && Math.max(...given) <= shields[1] && Math.max(...given) > Math.min(...given) * 3, 'any amount, small or large');
  assert.ok(Math.max(...dealt) / Math.min(...dealt) > 4 && powers[1] / powers[0] > 4);
  for (const list of [RANDOM_BUFFS, RANDOM_DEBUFFS]) for (const key of list) assert.ok(STATUSES[key] && !STATUSES[key].shelved && !STATUSES[key].retired, key);
});

test('Rainbow Reincarnation: back once, at the start of the next round, with 1 health, a buff for allies and a debuff for enemies', () => {
  let [eggs, back, twice] = [0, 0, 0];
  for (let seed = 0; seed < 250; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'birthday_phoenix', cell: 8, level: 1 }, ...FARM(4).filter(({ id }) => ['fluffy', 'syrup'].includes(id)), { id: 'lovey', cell: 9, level: 4 }], teamB: WILD(), seed });
    let laid = null;
    beats.forEach((beat, i) => {
      const own = unitOf(beat, 'a8');
      if (beat.name === 'Leaves an egg') { assert.equal(laid, null, 'only one'); laid = beat.round; eggs += 1; }
      if (own.egg) assert.ok(!own.alive && beat.round - laid <= 1);
      if (beat.name === 'Rainbow Reincarnation') {
        back += 1;
        assert.deepEqual([beat.round, own.hp, own.alive, Boolean(own.egg)], [laid + 1, 1, true, false]);
        assert.ok(beats.slice(i - 8, i).some((b) => b.type === 'round' && b.round === beat.round));
        for (const unit of beat.units.filter((u) => u.alive && u.uid !== 'a8')) {
          const { statuses } = beat.hits.find((h) => h.uid === unit.uid);
          assert.ok(statuses.length === 1 && (statuses[0] === 'immune' || (unit.side === 0 ? RANDOM_BUFFS : RANDOM_DEBUFFS).includes(statuses[0])), `${unit.uid}: ${statuses}`);
        }
      }
      if (laid && beat.round > laid && beat.hits.some((h) => h.uid === 'a8' && h.ko)) twice += 1;
    });
  }
  assert.ok(eggs > 100 && back > 80 && back <= eggs && twice > 20, `${eggs} eggs, ${back} back, ${twice} down again`);
});

test('Fight Never Ends: everyone knocked out takes one last turn, cannot be healed or hurt, and then goes down', () => {
  assert.deepEqual([PETS.fruit_punch.name, PETS.fruit_punch.species, PETS.fruit_punch.role, PETS.fruit_punch.attackType, PETS.fruit_punch.defenceType], ['Squash', 'Sasquash', 'ATTACKER', 'SHADOW', 'SHADOW']);
  let [felled, turns, specials, own, stolen, wins] = [0, 0, 0, 0, 0, 0];
  for (let seed = 0; seed < 400; seed += 1) {
    const { beats, winner } = simulate({ teamA: FARM(), teamB: WILD(), seed });
    /** Who still has a last turn to come, and who is on it. */
    const waiting = [];
    let up = null;
    for (const [i, beat] of beats.entries()) {
      const before = beats[i - 1]?.units;
      if (beat.type === 'end') break;
      // Squash decides: while it is in the fight nobody simply goes down.
      const fair = before?.some((u) => u.id === 'fruit_punch' && (u.alive || u.fading));
      for (const hit of beat.hits) {
        if (hit.statuses.includes('last_stand')) { felled += 1; waiting.push(hit.uid); assert.ok(fair && !hit.ko); if (hit.uid[0] === 'a') own += 1; }
        if (hit.ko && hit.uid === up) { assert.equal(beat.name, 'Down for good'); up = null; } else if (hit.ko) assert.ok(!fair, `${hit.uid} went down in ${beat.type} ${beat.name ?? ''}`);
        assert.ok(hit.uid !== up || (!hit.damage && !hit.heal), 'nothing hurts or heals it now');
      }
      for (const unit of beat.units.filter((u) => u.fading)) assert.ok(unit.hp === 0 && (waiting.includes(unit.uid) || unit.uid === up));
      if (beat.rises) {
        assert.ok(waiting.includes(beat.actor));
        waiting.splice(waiting.indexOf(beat.actor), 1);
        up = beat.actor;
        assert.ok(['turnover', 'effect', 'impact', 'roundEnd', 'miss', 'storm', 'hearts', 'fit'].includes(beats[i - 1].type));
      } else if (up && (beat.type === 'stunned' || beat.type === 'miss' || beat.type === 'windup') && !beat.called) { turns += 1; assert.equal(beat.actor, up, 'nobody else acts in between'); if (beat.special) specials += 1; }
    }
    const end = beats.at(-1).units;
    assert.ok(end.every((u) => !u.fading && !u.away && u.alive === u.hp > 0));
    // A last turn that wins the fight: whoever took it is the only one left, with 1 health.
    const left = end.filter((u) => u.side === winner && u.alive && !u.decoy && !u.minion);
    if (up && left.some((u) => u.uid === up)) { stolen += 1; assert.equal(unitOf(beats.at(-1), up).hp, 1); }
    wins += winner === 0;
  }
  assert.ok(felled > 1500 && turns > 1200 && specials > 60 && own > 300 && stolen > 0, `${felled} felled, ${turns} turns, ${specials} specials, ${own} own, ${stolen} won by one`);
  assert.ok(wins > 0);
  // Without Squash nobody gets one.
  watch(FARM().slice(1), WILD(), 40, (beat) => assert.ok(!beat.rises && !beat.units.some((u) => u.fading)));
});

test('Peeved Off: a debuff alone counts for more than one stack of those that add up, and what is no debuff for nothing', () => {
  const { dealt } = PASSIVES.peeved_off;
  const mood = (status) => Number(dealt({ self: { status: Object.fromEntries(Object.entries(status).map(([key, amount]) => [key, { amount }])) } }).toFixed(3));
  assert.deepEqual([mood({}), mood({ stun: 1 }), mood({ burn: 1 }), mood({ burn: 3 }), mood({ burn: 99 }), mood({ stun: 1, marked: 1, bleed: 2 })], [1, 1.08, 1.02, 1.06, 1.1, 1.2]);
  assert.equal(mood({ strength: 3, torn: 2, simian: 1, block: 4 }), 1, 'neither buffs nor Torn');
});

test('Super Simian: every stat goes up once, when the first ally is knocked out, and nothing takes it off', () => {
  let changes = 0;
  watch(FARM(), WILD(), 150, (beat, previous) => {
    const [was, now] = [previous && unitOf(previous, 'a8'), unitOf(beat, 'a8')];
    if (was?.status.simian && now.alive) assert.ok(now.status.simian);
    // Sprinkles can give it a Sweet Tooth, which raises everything a little too.
    if (beat.name !== 'Super Simian') { if (now.alive && !now.status.simian && (now.status.sweet ?? 0) === (was?.status.sweet ?? 0)) assert.equal(now.maxHp, (was ?? now).maxHp); return; }
    changes += 1;
    assert.ok(!was.status.simian && now.status.simian === 1);
    assert.ok(beat.units.some((u) => u.side === 0 && u.uid !== 'a8' && !u.alive), 'someone is down');
    assert.equal(now.maxHp, was.maxHp + Math.round(was.maxHp * TUNING.SIMIAN));
    if (!now.fading) assert.equal(now.hp - was.hp, now.maxHp - was.maxHp);
  });
  assert.ok(changes > 100, `${changes}`);
  assert.ok(PETS.fruit_punch.forms.simian.art !== PETS.fruit_punch.art);
});

test('Big Pawnch sends its target back along its row as far as it goes, and stuns whoever is in the way', () => {
  let [flown, hits] = [0, 0];
  const teamB = [{ id: 'dragon_turtle', cell: 8, level: 5 }, { id: 'milk_truck', cell: 2, level: 5 }, { id: 'lovey', cell: 9, level: 5 }, { id: 'dovey', cell: 6, level: 5 }];
  watch([{ id: 'fruit_punch', cell: 8, level: 2 }, { id: 'scruffy', cell: 7, level: 5 }], teamB, 200, (beat, previous) => {
    if (beat.name === 'Sent flying') {
      flown += 1;
      const [hit] = beat.hits;
      const [from, to] = [cellNow(previous, hit.uid), cellNow(beat, hit.uid)];
      assert.ok(rowOf(from) === rowOf(to) && cellsBehind(from).includes(to));
      const held = occupiedOn(beat, 1);
      assert.ok(!cellsBehind(from).some((cell) => cell > to && held.has(cell)), 'not through anyone');
      const next = to - 3;
      assert.ok(next < 1 || held.has(next), 'as far as it goes');
    }
    if (beat.name === 'Knocked into') {
      hits += 1;
      const [cell, from] = beat.cells;
      assert.equal(from - cell, 3);
      const [hit] = beat.hits;
      assert.ok(hit.damage + hit.blocked > 0 && cellNow(beat, hit.uid) === cell);
      if (unitOf(beat, hit.uid).alive) assert.ok(hit.statuses.includes('stun'));
    }
  });
  assert.ok(flown > 60 && hits > 60, `${flown} and ${hits}`);
});

test('Big Pawnch knocks whoever it knocks out into the one behind, and the last turn comes after that', () => {
  let [crashes, flights] = [0, 0];
  // One has room to fly into someone, one stands right in front of someone, and one has nobody behind it.
  const teamB = [{ id: 'fluffy', cell: 8 }, { id: 'milk_truck', cell: 2, level: 5 }, { id: 'lovey', cell: 7 }, { id: 'dovey', cell: 4 }, { id: 'syrup', cell: 9 }];
  for (let seed = 0; seed < 300; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'fruit_punch', cell: 8, level: 4 }, { id: 'scruffy', cell: 7, level: 5 }], teamB, seed });
    beats.forEach((beat, i) => {
      if (beat.type !== 'impact' || !beat.special || beat.actor !== 'a8') return;
      const target = unitOf(beat, beat.target);
      if (!target.fading || target.decoy) return;
      // Everything up to whoever is next to take a turn, or a last one.
      const rest = beats.slice(i + 1);
      const after = rest.slice(0, rest.findIndex((b) => b.rises || b.type === 'windup' || b.type === 'end'));
      const held = occupiedOn(beat, 1);
      const [near, far] = [target.cell - 3, target.cell - 6];
      const lands = near < 1 || held.has(near) ? target.cell : far < 1 || held.has(far) ? near : far;
      const flight = after.find((b) => b.name === 'Sent flying');
      assert.equal(Boolean(flight), lands !== target.cell);
      if (flight) { flights += 1; assert.equal(cellNow(flight, target.uid), lands); }
      const crash = after.find((b) => b.name === 'Knocked into');
      assert.equal(Boolean(crash), held.has(lands - 3));
      if (crash) { crashes += 1; assert.deepEqual(crash.cells, [lands - 3, lands]); assert.ok(crash.hits[0].damage + crash.hits[0].blocked > 0); }
    });
  }
  assert.ok(crashes > 20 && flights > 20, `${crashes} and ${flights}`);
});

/* ── THE NEW VARIANTS ────────────────────────────────────────────── */

test('Cupig and Foxy do everything the pet they come from does, and have a legendary passive on top', () => {
  for (const [id, from, legend] of [['cupig', 'cream_hog', 'too_cute'], ['foxy', 'felightning', 'outfoxed']]) {
    const [def, base] = [ENEMIES[id], ENEMIES[from]];
    assert.deepEqual([def.variantOf, def.role, def.reach, def.special.name], [from, base.role, base.reach, base.special.name]);
    assert.deepEqual(def.passives, [legend, ...base.passives]);
    assert.ok(PET_STATS[id].power > PET_STATS[from].power + 2);
  }
});

test('Too Cute to Hurt: single attacks go for Cupig twice as often, past any Tank, and do half the damage. Areas do neither', () => {
  /** How often one enemy's attacks pick the unit in cell 8, and what a plain blow does to it. */
  const against = (id, attacker, friends = [{ id: 'balto', cell: 7 }, { id: 'balto', cell: 9 }]) => {
    let [on, all, sum, n] = [0, 0, 0, 0];
    watch([{ id: attacker, cell: 2, level: 3 }], [{ id, cell: 8, level: 5 }, ...friends.map((one) => ({ ...one, level: 5 }))], 130, (beat, previous) => {
      if (beat.special || beat.actor !== 'a2' || beat.stagnation.level || beat.astray) return;
      if (beat.type === 'windup' && previous.units.filter((u) => u.side === 1 && u.alive).length === 1 + friends.length) { all += 1; on += beat.target === 'b8'; }
      const hit = beat.type === 'impact' && beat.hits.find((h) => h.uid === 'b8' && h.roll);
      if (!hit) return;
      assert.equal(hit.statuses.includes('too_cute'), id === 'cupig' && beat.move.shape === 'single', `${attacker} on ${id}`);
      if (!hit.ko) { sum += evened(hit); n += 1; }
    });
    assert.ok(all > 100 && n > 40, `${attacker} on ${id}: ${all}, ${n}`);
    return { picked: on / all, taken: sum / n };
  };
  const [cute, plain] = ['cupig', 'cream_hog'].map((id) => against(id, 'balto'));
  assert.ok(Math.abs(cute.picked - 0.5) < 0.06 && Math.abs(plain.picked - 1 / 3) < 0.06, `${cute.picked} and ${plain.picked}`);
  const defence = unitDef('cupig').physDef / unitDef('cream_hog').physDef;
  assert.ok(Math.abs((cute.taken * defence) / plain.taken - 0.5) < 0.05, `${cute.taken} next to ${plain.taken}`);
  // A Tank beside it takes none of that away: two in three are for Cupig, and next to Cream Hog three in four are for the Tank.
  const tank = [{ id: 'scruffy', cell: 7 }];
  assert.ok(Math.abs(against('cupig', 'balto', tank).picked - 2 / 3) < 0.07);
  assert.ok(Math.abs(against('cream_hog', 'balto', tank).picked - 1 / 4) < 0.07);
  // Gore Boar hits two cells deep: no more often, and as hard as ever.
  const deep = against('cupig', 'bone_boar');
  assert.ok(Math.abs(deep.picked - 1 / 3) < 0.06, `${deep.picked}`);
});

test('Outfoxed: an attack that goes astray hits a friend, for half, and is Foxy\'s doing', () => {
  let [fooled, alone] = [0, 0];
  watch([{ id: 'foxy', cell: 5, level: 3 }, { id: 'lovey', cell: 8, level: 3 }], WILD(2), 150, (beat, previous) => {
    if (beat.name !== 'Outfoxed') return;
    fooled += 1;
    const friend = beat.hits.find((h) => cellNow(beat, h.uid) === beat.cells[0]);
    assert.ok(beat.fooled[0] === 'b' && friend.uid[0] === 'b' && friend.uid !== beat.fooled && beat.actor === 'a5');
    assert.ok(friend.damage + friend.blocked > 0);
    assert.equal(unitOf(beat, beat.fooled).status.distracted ?? 0, unitOf(previous, beat.fooled).status.distracted - 1);
  });
  // With nobody else there it goes astray like any other.
  watch([{ id: 'foxy', cell: 5, level: 3 }], [{ id: 'balto', cell: 8 }], 60, (beat) => { assert.notEqual(beat.name, 'Outfoxed'); if (beat.type === 'miss') alone += 1; });
  assert.ok(fooled > 200 && alone > 20, `${fooled} and ${alone}`);
});

test('Single Out reaches anyone, wherever they stand', () => {
  assert.equal(ENEMIES.famine_wolf.special.attack, 'hybrid');
  let covered = 0;
  watch([{ id: 'famine_wolf', cell: 8, level: 4 }], [{ id: 'dragon_turtle', cell: 7, level: 4 }, { id: 'milk_truck', cell: 8, level: 4 }, { id: 'lovey', cell: 3, level: 4 }, { id: 'dovey', cell: 9, level: 4 }], 60, (beat, previous) => {
    if (beat.type === 'windup' && beat.special && beat.actor === 'a8' && cellsInFront(cellNow(beat, beat.target)).some((cell) => occupiedOn(previous, 1).has(cell))) covered += 1;
  });
  assert.ok(covered > 5, `${covered}`);
});

/* ── THE NOTES OF 2026-12-27 ─────────────────────────────────────── */

/** Every beat of some fights, with the units as they were before it. */
const along = (teamA, teamB, count, visit) => {
  for (let seed = 1; seed <= count; seed += 1) {
    const { beats } = simulate({ teamA, teamB, seed });
    for (let i = 1; i < beats.length; i += 1) visit(beats[i], beats[i - 1], beats, i);
  }
};
const unitIn = (beat, uid) => beat.units.find((u) => u.uid === uid);

test('Taunt: every round the Pigeon has someone who attacks it, special or not, and hardly hurts it', () => {
  let [taunted, held, far] = [0, 0, 0];
  const [ducked, plain] = [[], []];
  along([{ id: 'clay_pigeon', cell: 2 }, { id: 'lovey', cell: 8 }, { id: 'mosstiff', cell: 5 }], [{ id: 'balto', cell: 8 }, { id: 'emboar', cell: 7 }, { id: 'watthog', cell: 2 }], 60, (beat, before) => {
    if (beat.type === 'effect' && beat.name === 'Target Practice') assert.equal(beat.units.filter((u) => u.side === 1 && u.status.taunt).length, 1);
    if (beat.type === 'windup' && beat.actor[0] === 'b' && unitIn(beat, beat.actor).status.taunt && unitIn(before, 'a2').alive && !beat.astray) {
      taunted += 1;
      assert.ok(!beat.special && beat.target === 'a2', 'it has to go for the Pigeon');
      if (unitIn(beat, beat.actor).charge >= 100) held += 1;
      if (beat.move.attack === 'melee') far += 1;
    }
    const hit = beat.type === 'impact' && !beat.special && beat.actor === 'b8' && !beat.stagnation.level && beat.hits.find((h) => h.uid === 'a2' && h.roll && !h.ko);
    if (hit) (unitIn(beat, 'b8').status.taunt ? ducked : plain).push(evened(hit));
  });
  assert.ok(taunted > 200 && held > 10 && far > 100, `${taunted} taunted, ${held} with a full special, ${far} melee attacks on someone at the back`);
  assert.ok(ducked.length > 40);
  // Nobody can reach it at the back without a Taunt, so there is only what a full blow would do to compare with.
  const [balto, pigeon] = ['balto', 'clay_pigeon'].map(unitDef);
  const full = (TUNING.ATTACK_POWER * balto.atk) / pigeon.physDef;
  assert.ok(ducked.reduce((n, x) => n + x, 0) / ducked.length < full * 0.45, 'most of it is gone');
});

test('Clapback hits whoever hurt the Pigeon this round harder, and goes for them first', () => {
  let [back, others] = [0, 0];
  along([{ id: 'clay_pigeon', cell: 8 }, { id: 'mosstiff', cell: 2 }, { id: 'dovey', cell: 5 }], [{ id: 'celery', cell: 8 }, { id: 'mosstiff', cell: 5 }, { id: 'lovey', cell: 7 }], 60, (beat, before, beats, i) => {
    if (beat.type !== 'windup' || beat.actor !== 'a8' || beat.special) return;
    const start = beats.slice(0, i).findLastIndex(({ type }) => type === 'round');
    const hurt = {};
    for (const past of beats.slice(start, i)) if (past.type === 'impact' && past.actor[0] === 'b') for (const h of past.hits) if (h.uid === 'a8') hurt[past.actor] = (hurt[past.actor] ?? 0) + h.damage + h.blocked;
    if (!Object.keys(hurt).length) return;
    if (hurt[beat.target]) back += 1; else others += 1;
  });
  assert.ok(back > 100 && others === 0, `${back} at whoever hurt it, ${others} at someone else`);
});

test('the Useless Rock takes no turns, hardly takes damage, and is gone at the end of the next round', () => {
  let rocks = 0;
  for (let seed = 1; seed <= 60; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'clay_pigeon', cell: 8 }, { id: 'mosstiff', cell: 2 }], teamB: [{ id: 'balto', cell: 8 }, { id: 'scruffy', cell: 7 }], seed });
    const born = {};
    for (const beat of beats) {
      for (const rock of beat.units.filter((u) => u.id === 'useless_rock' && u.alive)) {
        born[rock.uid] ??= beat.round;
        assert.ok(beat.round <= born[rock.uid] + 1, 'it should have crumbled');
        assert.ok(rock.hp > 600 && !Object.keys(rock.status).length);
        assert.notEqual(beat.actor === rock.uid && beat.type, 'windup');
      }
    }
    rocks += Object.keys(born).length;
  }
  assert.ok(rocks > 20, `${rocks} rocks`);
});

test('Petrify: no turns and no charge until an attack breaks it, for twice the damage. Burns do not', () => {
  let [idle, broken, burnt] = [0, 0, 0];
  along([{ id: 'cockatrice', cell: 5 }, { id: 'emboar', cell: 8 }, { id: 'mosstiff', cell: 2 }], [{ id: 'balto', cell: 8 }, { id: 'quillbacabra', cell: 7 }, { id: 'fluffy', cell: 4 }, { id: 'thunder_lion', cell: 5 }], 80, (beat, before) => {
    for (const was of before.units.filter((u) => u.status.petrify && u.alive)) {
      const [now, hit] = [unitIn(beat, was.uid), beat.hits.find((h) => h.uid === was.uid)];
      if (beat.actor === was.uid && beat.type === 'stunned') { assert.ok(beat.petrified); idle += 1; }
      assert.ok(!(beat.actor === was.uid && beat.type === 'windup'), 'stone does not attack');
      if (now.status.petrify) {
        // One blow of the Cockatrice can break the stone and be the third counter again. In between, being hit gave it some charge.
        if (!hit?.statuses.includes('shattered')) assert.equal(now.charge, was.charge, 'stone gains no charge');
        if (beat.type === 'roundEnd' && hit?.damage) burnt += 1;
      } else if (now.alive && beat.type === 'impact') { assert.ok(hit.statuses.includes('shattered') || hit.statuses.includes('petrify')); broken += 1; }
    }
  });
  assert.ok(idle > 50 && broken > 50 && burnt > 5, `${idle} lost turns, ${broken} broken, ${burnt} burnt as stone`);
  // Its third Stun Counter turns them to stone, and never stuns.
  along([{ id: 'cockatrice', cell: 5 }], [{ id: 'balto', cell: 8 }, { id: 'scruffy', cell: 7 }], 40, (beat) => {
    for (const { statuses, uid } of beat.hits) { assert.ok(!statuses.includes('stun')); assert.ok(uid !== 'b7' || !statuses.includes('petrify'), 'Scruffy is immune'); }
  });
});

test('Stone Breath covers four cells, shares its damage, and counts only on its target', () => {
  let [wide, counted] = [0, 0];
  along([{ id: 'cockatrice', cell: 5 }], [4, 5, 7, 8].map((cell, i) => ({ id: ['lovey', 'mosstiff', 'balto', 'peanut'][i], cell })), 40, (beat) => {
    if (beat.type !== 'impact' || beat.special || beat.actor !== 'a5') return;
    assert.equal(beat.cells.length, 4);
    if (beat.hits.length === 4) wide += 1;
    for (const h of beat.hits) if (h.statuses.includes('counter')) { assert.equal(h.uid, beat.target); counted += 1; }
  });
  assert.ok(wide > 30 && counted > 60, `${wide} on all four, ${counted} counters`);
});

test('Jackalope: nothing on an area reaches it, its first kick counts double, and it gets faster for good', () => {
  let [dodged, double, single] = [0, 0, 0];
  along([{ id: 'jackalope', cell: 8 }, { id: 'lovey', cell: 7 }, { id: 'mosstiff', cell: 9 }], [{ id: 'peanut', cell: 8 }, { id: 'emboar', cell: 7 }, { id: 'syrup', cell: 2 }, { id: 'cockatrice', cell: 5 }], 60, (beat, before) => {
    if (beat.type === 'impact' && beat.actor[0] === 'b' && beat.cells.length > 1) {
      const hit = beat.hits.find((h) => h.uid === 'a8');
      if (hit) { assert.ok(!hit.damage && hit.statuses.every((s) => s === 'sidestepped'), JSON.stringify(hit)); dodged += 1; }
    }
    if (beat.type === 'impact' && beat.actor === 'a8' && !beat.special) {
      const [was, now] = [before, beat].map((b) => unitIn(b, beat.target));
      if (!now.alive || was.status.stun || now.status.stun || now.status.petrify || beat.hits.find((h) => h.uid === beat.target)?.statuses.includes('immune')) return;
      const gained = (now.status.counter ?? 0) - (was.status.counter ?? 0);
      if (!was.status.counter) { assert.equal(gained, 2); double += 1; } else { assert.equal(gained, 1); single += 1; }
    }
  });
  assert.ok(dodged > 60 && double > 60, `${dodged} areas, ${double} double kicks, ${single} others`);
  let quick = 0;
  for (let seed = 1; seed <= 40; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'jackalope', cell: 5 }, { id: 'lovey', cell: 8 }, { id: 'mosstiff', cell: 2 }], teamB: [{ id: 'lovey', cell: 8 }, { id: 'dovey', cell: 5 }, { id: 'mosstiff', cell: 2 }], seed });
    let kicks = 0;
    let due = null;
    for (const beat of beats) {
      if (beat.type === 'round') { if (due !== null && kicks) { assert.ok(kicks <= due, `${kicks} kicks with ${due} due`); if (kicks > 1) quick += 1; } kicks = 0; due = 1 + (unitIn(beat, 'a5').status.swift ?? 0); }
      if (beat.type === 'windup' && beat.actor === 'a5' && !beat.special) kicks += 1;
    }
  }
  assert.ok(quick > 40, `${quick} rounds with more than one kick`);
});

test('Stellar Peacock charges its team faster, and every Heal Charge it gains does something for an ally', () => {
  const lift = 1 + PASSIVES.brilliance_aura.lifts;
  let [rolled, bright] = [0, 0];
  along([{ id: 'stellar_peacock', cell: 2 }, { id: 'balto', cell: 8 }, { id: 'lovey', cell: 7 }], [{ id: 'emboar', cell: 8 }, { id: 'syrup', cell: 2 }, { id: 'fluffy', cell: 5 }], 60, (beat) => {
    if (beat.charging && beat.actor[0] === 'a' && unitIn(beat, 'a2').alive && !unitIn(beat, 'a2').away) { assert.equal(beat.charging.lift, lift); rolled += 1; }
    if (beat.charging && beat.actor[0] === 'b') assert.equal(beat.charging.lift, undefined);
    if (beat.name === 'Bright') { bright += 1; assert.ok(beat.hits.every((h) => h.uid !== 'a2' && h.uid[0] === 'a')); }
  });
  assert.ok(rolled > 300 && bright > 100, `${rolled} rolls, ${bright} times Bright`);
});

test('a rainbow road heals its own side both ways, weakens the other once, and is gone after the next round', () => {
  let [healed, weakened, laid] = [0, 0, 0];
  for (let seed = 1; seed <= 60; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'stellar_peacock', cell: 2 }, { id: 'balto', cell: 8 }, { id: 'lovey', cell: 7 }], teamB: [{ id: 'emboar', cell: 8 }, { id: 'watthog', cell: 2 }, { id: 'scruffy', cell: 7 }], seed });
    let since = null;
    beats.forEach((beat, i) => {
      if (beat.type === 'impact' && beat.move.road) { since = beat.round; laid += 1; assert.deepEqual(beat.roads, [{ side: 0, left: 2 }]); }
      if (beat.type === 'round' && since !== null && beat.round > since + 1) assert.equal(beat.roads, undefined, 'it is still there');
      if (beat.name !== 'Rainbow Road' || beat.type !== 'effect') return;
      for (const h of beat.hits) {
        const { def, reach } = { def: unitIn(beat, h.uid).id, reach: unitDef(unitIn(beat, h.uid).id).reach };
        assert.equal(reach, 'melee', `${def} does not cross it`);
        if (h.uid[0] === 'a') { assert.ok(h.heal > 0); healed += 1; } else { assert.ok(h.statuses.some((s) => ['weaken', 'immune'].includes(s))); weakened += 1; assert.ok(['windup', 'miss'].includes(beats[i + 1].type), 'before the attack'); }
      }
    });
  }
  assert.ok(laid > 60 && healed > 100 && weakened > 60, `${laid} roads, ${healed} heals, ${weakened} weakened`);
});

test('Let\'s Get Dangerous: two attacks a turn, each on any enemy at random, no taunt sticks, and the special hits everyone once', () => {
  assert.deepEqual([ENEMIES.darkwing_duck.special.shape, ENEMIES.darkwing_duck.special.hits ?? 1], ['all', 1]);
  const teamA = [{ id: 'darkwing_duck', cell: 2, level: 4 }, { id: 'scruffy', cell: 8, level: 4 }, { id: 'lovey', cell: 7, level: 4 }];
  // A Tank in front, someone covered on both sides, and one that taunts.
  const teamB = [{ id: 'scruffy', cell: 8, level: 3 }, { id: 'mosstiff', cell: 5, level: 3 }, { id: 'milk_truck', cell: 2, level: 3 }, { id: 'clay_pigeon', cell: 9, level: 3 }];
  const [first, second, times] = [{}, {}, {}];
  let [immune, casts, same, pairs, full] = [0, 0, 0, 0, 0];
  watch(teamA, teamB, 250, (beat, previous, beats) => {
    assert.ok(!unitOf(beat, 'a2')?.status.taunt);
    if (beat.name === 'Target Practice' && beat.hits.some((h) => h.uid === 'a2' && h.statuses.includes('immune'))) immune += 1;
    if (beat.actor !== 'a2') return;
    if (beat.type === 'impact' && beat.special) {
      casts += 1;
      const there = previous.units.filter((u) => u.side === 1 && u.alive).map((u) => u.uid);
      assert.deepEqual(beat.hits.filter((h) => h.uid[0] === 'b' && h.roll).map((h) => h.uid).sort(), there.sort(), 'everyone, once');
    }
    if (beat.type !== 'windup' || beat.special) return;
    if (previous.units.filter((u) => u.side === 1 && u.alive && !u.decoy).length < 4) return;
    (beat.again ? second : first)[beat.target] = ((beat.again ? second : first)[beat.target] ?? 0) + 1;
    if (!beat.again) {
      full += 1;
      const next = beats.slice(beats.indexOf(beat) + 1).find((b) => ['windup', 'miss', 'stunned', 'round', 'end'].includes(b.type));
      if (next.actor === 'a2' && next.again) { pairs += 1; if (next.target === beat.target) same += 1; }
    }
  });
  assert.ok(immune > 50 && casts > 100 && pairs / full > 0.95, `${immune} taunts, ${casts} specials, ${pairs} second attacks in ${full} turns`);
  assert.ok(Math.abs(same / pairs - 0.25) < 0.05, `the second goes for the same one ${same} times in ${pairs}`);
  for (const picks of [first, second]) for (const uid of ['b8', 'b5', 'b2', 'b9']) assert.ok(Math.abs(picks[uid] / Object.values(picks).reduce((n, x) => n + x) - 0.25) < 0.05, `${uid}: ${JSON.stringify(picks)}`);
});

test('Blind as a Bat: a d10 for every attack, a friend on a 1, and otherwise any of the nine cells for three times the damage', () => {
  const [rolls, cells] = [{}, {}];
  let [friends, alone, misses, turns] = [0, 0, 0, 0];
  const teamB = [{ id: 'milk_truck', cell: 5, level: 9 }, { id: 'dragon_turtle', cell: 8, level: 9 }, { id: 'milk_truck', cell: 1, level: 9 }];
  watch([{ id: 'cavacabra', cell: 5, level: 6 }, { id: 'lovey', cell: 8, level: 9 }, { id: 'scruffy', cell: 1, level: 9 }], teamB, 250, (beat, previous) => {
    if (beat.actor !== 'a5' || beat.special || !beat.feel || beat.type === 'impact') return;
    turns += 1;
    const { kept, sides } = beat.feel;
    assert.equal(sides, 10);
    rolls[kept] = (rolls[kept] ?? 0) + 1;
    if (beat.name === 'Friendly Fire') {
      friends += 1;
      const [hit] = beat.hits;
      assert.ok(kept === 1 && hit.uid === 'a8' && hit.damage + hit.blocked > 0, 'the one beside it, and never the one further off');
      return;
    }
    if (kept === 1) { alone += 1; assert.ok(!unitOf(previous, 'a8').alive, 'nobody is beside it'); }
    const [cell] = beat.cells;
    const there = previous.units.some((u) => u.side === 1 && u.alive && u.cell === cell);
    assert.equal(beat.type, there ? 'windup' : 'miss');
    if (!there) misses += 1;
    cells[cell] = (cells[cell] ?? 0) + 1;
  });
  assert.ok(turns > 1500 && friends > 100 && misses > turns / 2, `${turns} turns, ${friends} friends, ${misses} misses, ${alone} ones on its own`);
  for (let n = 1; n <= 10; n += 1) assert.ok(Math.abs(rolls[n] / turns - 0.1) < 0.03, JSON.stringify(rolls));
  const swings = Object.values(cells).reduce((n, x) => n + x);
  for (const cell of CELLS) assert.ok(Math.abs(cells[cell] / swings - 1 / 9) < 0.03, JSON.stringify(cells));

  // Against Chupacabra, who has the same Crunch, each for its own Attack.
  const mean = (id) => {
    const hits = [];
    watch([{ id, cell: 5 }], [{ id: 'dragon_turtle', cell: 8, level: 9 }], 500, (beat) => { if (beat.type === 'impact' && beat.actor === 'a5' && !beat.special && beat.round < 4) { const hit = beat.hits.find((h) => h.uid === 'b8' && h.roll); if (hit) hits.push(evened(hit) / (hit.statuses.includes('crit') ? 2 : 1)); } });
    return hits.reduce((n, x) => n + x, 0) / hits.length / unitDef(id).atk;
  };
  assert.ok(Math.abs(mean('cavacabra') / mean('famine_wolf') - 3) < 0.15, `${mean('cavacabra')} against ${mean('famine_wolf')}`);
  // Solar Mane blinds whoever is next to its target, and this one was blind already.
  watch([{ id: 'cavacabra', cell: 5, level: 5 }, { id: 'lovey', cell: 8, level: 5 }], [{ id: 'solar_mane', cell: 8, level: 5 }, { id: 'lovey', cell: 7, level: 5 }], 60, (beat) => assert.ok(!unitOf(beat, 'a5')?.status.blind));
});

test('First Frost: its whole team goes before anyone in the other one, Kill Command too, and two of them cancel out', () => {
  const OURS = [['ice_mane', 8, 3], ['lovey', 7, 3], ['fuzzy', 9, 2], ['fluffy', 5, 2]].map(([id, cell, level]) => ({ id, cell, level }));
  const THEIRS = [['scruffy', 8], ['balto', 7], ['emboar', 9], ['watthog', 5]].map(([id, cell]) => ({ id, cell, level: 3 }));
  const waiting = (units, side) => units.filter((u) => u.side === side && u.alive && !u.away && !u.acted && !u.status.slow && !unitDef(u.id).decoy);
  /** Every turn anybody takes, with everyone as they were just before it. */
  const eachTurn = (teamB, visit) => watch(OURS, teamB, 60, (beat, previous) => { if (isTurn(beat) && !isLast(beat)) visit(unitOf(previous, beat.actor), previous.units); });
  let [after, first, thawed] = [0, 0, 0];
  eachTurn(THEIRS, (actor, units) => {
    if (actor.side === 0) return;
    const ours = waiting(units, 0).length;
    if (!units.find((u) => u.uid === 'a8').alive) { thawed += ours > 0; return; }
    assert.equal(ours, 0, `${actor.id} did not wait`);
    after += 1;
    // Whoever always goes first is the first of its own team.
    if (waiting(units, 1).some((u) => u.id === 'balto')) { assert.equal(actor.id, 'balto'); first += 1; }
  });
  assert.ok(after > 500 && first > 100 && thawed > 20, `${after} turns after all of ours, ${first} times Balto, ${thawed} in between once Ice Mane was down`);

  let [between, last] = [0, null];
  eachTurn([...THEIRS.slice(2), { id: 'ice_mane', cell: 8, level: 3 }], (actor, units) => {
    // Fluffy can drag one of them to Hades, and then the other one leads until it is back.
    if (!['a8', 'b8'].every((uid) => { const u = units.find((one) => one.uid === uid); return u.alive && !u.away; })) { last = null; return; }
    if (units.every((u) => !u.acted)) last = null;
    if (actor.side === last) assert.equal(waiting(units, 1 - actor.side).length, 0, 'they take turns');
    between += waiting(units, 1 - actor.side).length > 0;
    last = actor.side;
  });
  assert.ok(between > 300, `${between}`);
});

/** Every Fastball Special of a5, as { cast, before, blow, steps }: the beat it begins with, the one before, the blow, and all up to the next turn. */
const throws = (teamA, teamB, seeds, visit) => watch(teamA, teamB, seeds, (beat, before, beats) => {
  if (beat.type !== 'windup' || !beat.special || beat.actor !== 'a5') return;
  const rest = beats.slice(beats.indexOf(beat) + 1);
  const steps = rest.slice(0, rest.findIndex((b) => ['windup', 'miss', 'stunned', 'round', 'roundEnd', 'end'].includes(b.type)));
  visit({ cast: beat, before, blow: steps.find((b) => b.type === 'impact'), steps, names: steps.map((b) => b.name ?? b.type) });
});

test('Fastball Special: up to the front, the healthiest ally beside it through the air, and that one takes half the damage and comes back', () => {
  let [thrown, forward, swapped, lost, back, halves] = [0, 0, 0, 0, 0, 0];
  const targets = {};
  const teamB = [{ id: 'milk_truck', cell: 8, level: 6 }, { id: 'milk_truck', cell: 5, level: 6 }, { id: 'milk_truck', cell: 2, level: 6 }];
  const visit = ({ cast, before, blow, steps, names }) => {
    const mates = before.units.filter((u) => u.side === 0 && u.alive && u.uid !== 'a5');
    if (!mates.length) return;
    thrown += 1;
    const [was, now] = [before, blow].map((beat) => cellNow(beat, 'a5'));
    if (columnOf(was) === 'front') assert.equal(now, was); else { forward += 1; assert.equal(columnOf(now), 'front'); assert.equal(names[0], 'Comes forward'); }
    const flown = unitOf(blow, blow.thrown);
    // Whoever had to make room is where it stood.
    const moved = mates.filter((u) => cellNow(blow, u.uid) !== u.cell);
    if (moved.length) { swapped += 1; assert.ok(moved.length === 1 && cellNow(blow, moved[0].uid) === was); }
    const beside = mates.filter((u) => adjacentCells(now).includes(cellNow(blow, u.uid)));
    assert.ok(flown.side === 0 && !flown.decoy);
    if (beside.length) assert.equal(unitOf(before, flown.uid).hp, Math.max(...beside.map((u) => u.hp)), 'the healthiest beside it');
    const enemy = blow.hits.find((h) => h.uid === blow.target);
    const ally = blow.hits.find((h) => h.uid === flown.uid);
    assert.ok(enemy && ally.damage + ally.blocked > 0);
    // Half of what the enemy took, as the two numbers on the screen say.
    halves += 1;
    assert.equal(ally.damage + ally.blocked, Math.round((enemy.damage + enemy.blocked) / 2));
    assert.ok(names.indexOf('Grabs') < names.indexOf('Throws') && names.indexOf('Throws') < steps.indexOf(blow) && !names.includes('Locks eyes'));
    targets[blow.target] = (targets[blow.target] ?? 0) + 1;
    if (ally.ko) { lost += 1; assert.ok(!names.includes('Bounces back')); } else if (names.includes('Bounces back')) { back += 1; assert.equal(cellNow(steps.at(-1), flown.uid), cellNow(blow, flown.uid)); }
    assert.equal(cast.move.name, 'Fastball Special');
  };
  throws([{ id: 'man_boar_pig', cell: 5, level: 4 }, { id: 'lovey', cell: 7, level: 5 }, { id: 'celery', cell: 2, level: 1 }], teamB, 150, visit);
  // Nobody beside it, and then no room in front.
  throws([{ id: 'man_boar_pig', cell: 5, level: 4 }, { id: 'milk_truck', cell: 1, level: 4 }], teamB, 60, visit);
  throws([{ id: 'man_boar_pig', cell: 5, level: 4 }, { id: 'milk_truck', cell: 7, level: 4 }, { id: 'milk_truck', cell: 8, level: 4 }, { id: 'milk_truck', cell: 9, level: 4 }], teamB, 60, visit);
  assert.ok(halves > 200);
  assert.ok(thrown > 200 && forward > 100 && swapped > 20 && lost > 5 && back > 100, `${thrown} thrown, ${forward} came forward, ${swapped} swapped, ${lost} lost, ${back} back`);
  assert.equal(Object.keys(targets).length, 3, 'anyone can be the target');
});

test('Fastball Special without allies: the closest enemy is thrown at another, both hurt, and the last one goes into the ground', () => {
  let [pairs, slams] = [0, 0];
  throws([{ id: 'man_boar_pig', cell: 5, level: 9 }], [{ id: 'milk_truck', cell: 8, level: 5 }, { id: 'lovey', cell: 1, level: 1 }], 200, ({ before, blow, steps, names }) => {
    const foes = before.units.filter((u) => u.side === 1 && u.alive);
    const front = foes.reduce((a, b) => (b.cell > a.cell ? b : a));
    assert.equal(blow.thrown, front.uid, 'the closest one');
    assert.ok(names.includes('Locks eyes') && names.indexOf('Locks eyes') < names.indexOf('Grabs'));
    const hurt = blow.hits.filter((h) => h.uid[0] === 'b' && h.damage + h.blocked > 0);
    if (foes.length > 1) {
      pairs += 1;
      assert.ok(blow.target !== blow.thrown && hurt.length === 2 && hurt.every((h) => h.roll));
      assert.equal(cellNow(steps.at(-1), front.uid), front.cell, 'back where it stood');
    } else { slams += 1; assert.ok(blow.target === blow.thrown && hurt.length === 1 && !names.includes('Bounces back')); }
  });
  assert.ok(pairs > 60 && slams > 40, `${pairs} and ${slams}`);
});

test('Lights Out: three times the damage to whoever is stunned, who then flies back as far as there is room', () => {
  let [out, flights, stuck, early] = [0, 0, 0, 0];
  const [dazed, awake] = [[], []];
  const teamB = [{ id: 'milk_truck', cell: 8, level: 5 }, { id: 'dragon_turtle', cell: 7, level: 5 }, { id: 'milk_truck', cell: 1, level: 5 }, { id: 'lovey', cell: 9, level: 5 }, { id: 'mosstiff', cell: 6, level: 5 }];
  watch([{ id: 'punchadillo_creed', cell: 8, level: 4 }, { id: 'terror_terrier', cell: 7, level: 4 }, { id: 'fish_sticks', cell: 2, level: 4 }], teamB, 300, (beat, previous, beats) => {
    if (beat.type !== 'impact' || beat.actor !== 'a8') return;
    const struck = beat.hits.filter((h) => h.uid[0] === 'b' && h.roll);
    const flying = struck.filter((h) => h.statuses.includes('lights_out'));
    for (const hit of struck) {
      const was = unitOf(previous, hit.uid);
      assert.equal(hit.statuses.includes('lights_out'), Boolean(was.status.stun), 'only who was stunned before the blow');
      if (!beat.special && hit.uid === 'b8' && !beat.stagnation.level && !was.status.block && !was.status.vulnerable && !was.status.distracted && !hit.ko && !unitOf(previous, 'a8').status.strength && !unitOf(previous, 'a8').status.weaken) (was.status.stun ? dazed : awake).push(evened(hit) / (was.status.stun ? 1 + TUNING.STUN_BONUS : 1));
    }
    if (!beat.special && !flying.length && struck.length) {
      // Nobody it could have reached was stunned.
      const held = occupiedOn(previous, 1);
      const open = previous.units.filter((u) => u.side === 1 && u.alive && u.status.stun && !cellsInFront(u.cell).some((c) => held.has(c)));
      if (open.length) early += 1;
    }
    const rest = beats.slice(beats.indexOf(beat) + 1);
    const after = rest.slice(0, rest.findIndex((b) => ['windup', 'miss', 'stunned', 'round', 'roundEnd', 'end'].includes(b.type)));
    for (const hit of flying) {
      out += 1;
      if (hit.ko) continue;
      const flight = after.find((b) => b.name === 'Sent flying' && b.hits[0].uid === hit.uid);
      const from = cellNow(beat, hit.uid);
      if (flight) { flights += 1; assert.ok(cellsBehind(from).includes(cellNow(flight, hit.uid))); } else if (struck.length === 1 && after.length === 0) { stuck += 1; assert.ok(from <= 3 || occupiedOn(beat, 1).has(from - 3), 'there was room'); }
    }
    assert.ok(!after.some((b) => b.name === 'Knocked into'), 'that is Big Pawnch');
  });
  const mean = (list) => list.reduce((n, x) => n + x, 0) / list.length;
  assert.ok(out > 200 && flights > 80 && stuck > 5, `${out} out, ${flights} flights, ${stuck} with no room`);
  assert.equal(early, 0, 'it goes for a stunned enemy it can reach');
  assert.ok(Math.abs(mean(dazed) / mean(awake) - 3) < 0.2, `${mean(dazed)} against ${mean(awake)}, from ${dazed.length} and ${awake.length}`);
});

test('Honey Trap lies there while the Honey Badger stands: enemies who cross it get stickier, and allies gain Block, both only so far', () => {
  let [laid, weakened, guarded, gone, most] = [0, 0, 0, 0, 0];
  for (let seed = 1; seed <= 80; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'honey_badger', cell: 5 }, { id: 'balto', cell: 8 }, { id: 'lovey', cell: 7 }, { id: 'watthog', cell: 2 }], teamB: [{ id: 'emboar', cell: 8 }, { id: 'watthog', cell: 2 }, { id: 'terror_terrier', cell: 7 }].map((slot) => ({ ...slot, level: seed % 2 ? 1 : 6 })), seed });
    beats.forEach((beat, i) => {
      if (beat.type === 'round' && beat.round === 1) return;
      const stands = unitOf(beat, 'a5').alive;
      assert.deepEqual(beat.roads, stands ? [{ side: 0, kind: 'honey' }] : undefined);
      if (!stands) gone += 1;
      if (beat.name !== 'Honey Trap') return;
      if (!beat.hits.length) { laid += 1; assert.equal(beat.round, 1); return; }
      const [h] = beat.hits;
      assert.ok(beat.hits.length === 1 && stands && !h.heal && !h.damage);
      assert.equal(unitDef(unitOf(beat, h.uid).id).reach, 'melee');
      const [was, now] = [beats[i - 1], beat].map((b) => unitOf(b, h.uid).status);
      if (h.uid[0] === 'a') { guarded += 1; assert.deepEqual([was.block ?? 0, now.block], [0, 1]); } else { weakened += 1; assert.equal(now.sticky, (was.sticky ?? 0) + 1); assert.ok(now.sticky <= TUNING.STICKY_MOST); most = Math.max(most, now.sticky); assert.ok(['windup', 'miss'].includes(beats[i + 1].type), 'before the attack, and not after it'); }
    });
  }
  assert.ok(laid === 80 && weakened > 200 && guarded > 40 && gone > 0 && most === TUNING.STICKY_MOST, `${laid} laid, ${weakened} stickier, ${guarded} guarded, ${gone} beats without, ${most} at most`);
});

test('Sticky: every attack is weaker for each stack, specials too, and it stays', () => {
  const [basics, specials] = [{}, {}];
  watch([{ id: 'honey_badger', cell: 2, level: 6 }, { id: 'milk_truck', cell: 8, level: 9 }], [{ id: 'balto', cell: 8, level: 5 }], 500, (beat, previous) => {
    const [was, now] = [unitOf(previous ?? beat, 'b8'), unitOf(beat, 'b8')];
    if (now.alive) assert.ok((now.status.sticky ?? 0) >= (was.status.sticky ?? 0), 'nothing here takes it off');
    if (beat.type !== 'impact' || beat.actor !== 'b8' || beat.stagnation.level) return;
    const hit = beat.hits.find((h) => h.uid === 'a8' && h.roll && !h.ko);
    if (!hit || unitOf(previous, 'a8').status.block || was.status.strength || was.status.weaken) return;
    ((beat.special ? specials : basics)[was.status.sticky] ??= []).push(evened(hit));
  });
  const mean = (list) => list.reduce((n, x) => n + x, 0) / list.length;
  const many = Object.entries(basics).filter(([, list]) => list.length > 60);
  const [[fewest, base]] = many;
  for (const [stacks, list] of many) assert.ok(Math.abs(mean(list) / mean(base) - (1 - stacks * TUNING.STICKY) / (1 - fewest * TUNING.STICKY)) < 0.05, `${stacks}: ${mean(list)} against ${mean(base)} with ${fewest}`);
  assert.ok(many.length > 1 && basics[TUNING.STICKY_MOST]?.length > 60 && Object.keys(specials).length > 1, JSON.stringify(Object.entries(basics).map(([n, l]) => [n, l.length])));
});

/* ── HONEY BUDDY BEAR ────────────────────────────────────────────── */

test('a Honey Coat is for the next ally who hits that enemy: health, 1 Energized and a little of every stat, and never for the bear', () => {
  let [coated, tasted, stung, throws] = [0, 0, 0, 0];
  watch([{ id: 'honey_buddy_bear', cell: 2, level: 3 }, { id: 'balto', cell: 8, level: 3 }, { id: 'peanut', cell: 7, level: 3 }], [{ id: 'cream_hog', cell: 8, level: 5 }, { id: 'milk_truck', cell: 7, level: 5 }, { id: 'balto', cell: 2, level: 4 }], 60, (beat, previous) => {
    if (beat.type === 'impact' && beat.actor === 'a2' && !beat.special) {
      throws += 1;
      const target = beat.hits.find((h) => h.uid === beat.target);
      if (!target.ko) { coated += 1; assert.equal(unitOf(beat, beat.target).status.honeycoat, 1, 'one coat at most'); }
      if (target.statuses.includes('poison')) stung += 1;
      assert.ok(target.damage + target.blocked > 0, 'the bees hurt');
    }
    // Whoever is hit by a basic attack of the others has no honey left on it.
    if (beat.type === 'impact' && ['a8', 'a7'].includes(beat.actor) && !beat.special && !beat.astray) for (const h of beat.hits) if (h.uid[0] === 'b' && h.roll && !h.ko && !h.statuses.includes('stepped_in')) assert.ok(!unitOf(beat, h.uid).status.honeycoat, h.uid);
    if (beat.name !== 'Honeycoat') return;
    tasted += 1;
    const [h] = beat.hits;
    assert.ok(beat.hits.length === 1 && ['a8', 'a7'].includes(h.uid) && h.statuses.includes('energized'));
    const [was, now] = [previous, beat].map((b) => unitOf(b, h.uid));
    assert.equal(now.status.sweet, (was.status.sweet ?? 0) + beat.cells.length, 'one taste from every one it hit');
    assert.ok(now.maxHp > was.maxHp && now.hp > was.hp);
  });
  assert.ok(throws > 150 && coated > 140 && tasted > 100, `${throws} thrown, ${coated} coated, ${tasted} tasted`);
  assert.ok(stung / throws > 0.15 && stung / throws < 0.35, `${stung} of ${throws} stung`);
});

test('Honey Time: once they are covered the bees come, harder for each Sweet Tooth the bear has, and that is no attack', () => {
  const bear = unitDef('honey_buddy_bear');
  const { bees, power } = bear.special;
  assert.equal(power, 0);
  let [swarms, none, guarded] = [0, 0, 0];
  const amounts = new Set();
  watch([{ id: 'honey_buddy_bear', cell: 2, level: 4 }, { id: 'peanut', cell: 8, level: 6 }], [{ id: 'balto', cell: 8, level: 5 }, { id: 'ironback_badger', cell: 7, level: 5 }, { id: 'watthog', cell: 2, level: 5 }], 60, (beat, previous, beats) => {
    if (beat.type === 'impact' && beat.actor === 'a2' && beat.special) {
      const next = beats[beats.indexOf(beat) + 1];
      const eaten = unitOf(beat, 'a2').status.sweet ?? 0;
      if (!eaten) none += 1;
      assert.equal(next.name === 'Here Come the Bees', eaten > 0, 'no honey eaten, no bees');
    }
    if (beat.name !== 'Here Come the Bees') return;
    swarms += 1;
    assert.ok(previous.type === 'impact' && previous.special && previous.actor === 'a2');
    const [was, now] = [previous, beat].map((b) => unitOf(b, 'a2'));
    assert.deepEqual([was.hp, was.status.sweet], [now.hp, now.status.sweet], 'nothing hits back');
    const stacks = was.status.sweet;
    amounts.add(stacks);
    assert.deepEqual(beat.hits.map((h) => h.uid).sort(), previous.units.filter((u) => u.side === 1 && u.alive && u.status.honeycoat).map((u) => u.uid).sort());
    for (const h of beat.hits) {
      const [before, after] = [previous, beat].map((b) => unitOf(b, h.uid));
      assert.equal(h.roll, undefined);
      if (h.ko) continue;
      assert.deepEqual([after.status.block, after.charge], [before.status.block, before.charge], 'it uses up no Block, and gives no charge');
      if (before.status.block) guarded += 1;
      if (beat.stagnation.level) continue;
      // What it has eaten raises its Attack a little too.
      const attack = statsAt(bear, 4).atk * (1 + TUNING.SWEET * stacks);
      const usual = bees.power * stacks * (attack / unitDef(before.id).affDef) * h.effect;
      const [least, most] = [1, TUNING.DAMAGE_ROLL.SIDES].map((side) => usual * damageShare(side));
      const done = h.damage + h.blocked;
      assert.ok(done >= Math.max(1, Math.floor(least * 0.97)) && done <= Math.ceil(most * 1.03), `${done} for ${stacks}, usually ${usual}`);
    }
  });
  assert.ok(swarms > 40 && none > 0 && guarded > 0 && amounts.size > 3, `${swarms} swarms, ${none} without, ${guarded} at a Block, ${[...amounts]}`);
});

test('Snack Time: one turn in three it eats instead of attacking, always after its special, and never when it was taunted', () => {
  let [snacks, attacks, specials, faster] = [0, 0, 0, 0];
  const names = new Set();
  watch([{ id: 'honey_buddy_bear', cell: 2, level: 4 }, { id: 'scruffy', cell: 8, level: 5 }], [{ id: 'clay_pigeon', cell: 8, level: 4 }, { id: 'cream_hog', cell: 7, level: 4 }], 120, (beat, previous, beats) => {
    if (beat.actor !== 'a2') return;
    if (beat.charging?.sides > unitDef('honey_buddy_bear').spc) faster += 1;
    if (beat.type === 'windup' && beat.special) {
      specials += 1;
      names.add(beat.move.name);
      const at = beats.indexOf(beat);
      const impact = beats[at + 1];
      // The bees come first, if it has eaten anything yet. They can be the end of the fight.
      const snack = beats.slice(at + 2).find((b) => b.type === 'end' || (b.actor === 'a2' && b.name !== 'Here Come the Bees'));
      assert.ok(!/honey/i.test(beat.move.name) && impact.move.name === beat.move.name, beat.move.name);
      for (const foe of impact.units.filter((u) => u.side === 1 && u.alive && !u.decoy)) assert.equal(foe.status.honeycoat, 1);
      assert.ok(impact.hits.every((h) => !h.damage && !h.blocked), 'honey does not hurt');
      assert.ok(snack.type === 'end' || snack.name === 'Snack Time');
      const earlier = beats.slice(0, at).filter((b) => b.type === 'windup' && b.special && b.actor === 'a2').map((b) => b.move.name);
      assert.ok(!earlier.includes(beat.move.name), 'spelled another way every time');
    } else if (beat.type === 'windup' && !unitOf(previous, 'a2').status.taunt) attacks += 1;
    if (beat.name !== 'Snack Time') return;
    const [was, now] = [previous, beat].map((b) => unitOf(b, 'a2'));
    assert.equal(now.status.sweet, (was.status.sweet ?? 0) + 1);
    if (!beat.turn) return;
    snacks += 1;
    assert.ok(!was.status.taunt || !unitOf(previous, 'b8').alive, 'it has to answer a taunt');
  });
  const share = snacks / (snacks + attacks);
  assert.ok(specials > 100 && names.size > 8, `${specials} specials, ${names.size} names`);
  assert.ok(faster > 100, 'many small bonuses add up, also for the smallest number it has');
  assert.ok(share > 0.26 && share < 0.41, `${snacks} snacks and ${attacks} attacks`);
});

/* ── SECRETS ─────────────────────────────────────────────────────── */

test('secrets go off in a fight, and nothing on screen lists them', () => {
  const secret = Object.keys(PASSIVES).filter((key) => PASSIVES[key].secret);
  const used = Object.values(PETS).flatMap(({ passives, traits }) => { assert.deepEqual(traits.slice(0, passives.length), passives); return traits.slice(passives.length); });
  assert.deepEqual([...secret].sort(), [...used].sort(), 'each belongs to one farm pet');
  for (const { passives } of [...Object.values(PETS), ...Object.values(ENEMIES)]) assert.ok(!passives.some((key) => secret.includes(key)));
  assert.ok(Object.values(PETS).every(({ farm }) => farm) && !Object.values(ENEMIES).some(({ farm }) => farm));
});

test('Sticky Paws: Honey goes to the nearest ally with an enemy\'s honey on it, eats all of it, and grows for each bit', () => {
  let [eaten, walks, swaps, coats] = [0, 0, 0, 0];
  const own = [{ id: 'honey_buddy_bear', cell: 1, level: 5 }, { id: 'fuzzy', cell: 8, level: 5 }, { id: 'celery', cell: 9, level: 5 }, { id: 'lovey', cell: 6, level: 5 }, { id: 'peanut', cell: 5, level: 5 }];
  const steps = (a, b) => Math.abs(depthOf(a) - depthOf(b)) + Math.abs(rowOf(a) - rowOf(b));
  const honey = ({ status }) => (status.sticky ?? 0) + (status.honeycoat ?? 0);
  watch(own, [{ id: 'honey_badger', cell: 5, level: 4 }, { id: 'honey_buddy_bear', cell: 2, level: 4 }, { id: 'balto', cell: 8, level: 4 }], 60, (beat, previous) => {
    const bear = beat.units.find((u) => u.side === 0 && u.id === 'honey_buddy_bear');
    if (beat.actor !== bear.uid) return;
    const was = unitOf(previous, bear.uid);
    if (beat.name === 'Follows its nose') {
      walks += 1;
      if (previous.units.some((u) => u.side === 0 && u.alive && u.cell === bear.cell)) swaps += 1;
      assert.equal(new Set(beat.units.filter((u) => u.side === 0 && u.alive).map((u) => u.cell)).size, beat.units.filter((u) => u.side === 0 && u.alive).length, 'nobody shares a cell');
    }
    if (beat.name !== 'Sticky Paws') return;
    const friend = beat.hits.find(({ uid }) => uid !== bear.uid).uid;
    const [before, after] = [previous, beat].map((b) => unitOf(b, friend));
    assert.ok(areAdjacent(bear.cell, after.cell) && honey(before) > 0 && honey(after) === 0);
    assert.equal(bear.status.sweet, (was.status.sweet ?? 0) + honey(before), 'one for each bit');
    assert.ok(bear.maxHp > was.maxHp);
    eaten += 1;
    if (before.status.honeycoat) coats += 1;
    // Next to it there is nobody nearer, so whoever it did not have to walk to was the nearest.
    if (previous.name !== 'Follows its nose') for (const other of previous.units) if (other.side === 0 && other.alive && other.uid !== bear.uid && honey(other)) assert.ok(steps(was.cell, before.cell) <= steps(was.cell, other.cell));
  });
  assert.ok(eaten > 100 && walks > 20 && coats > 10, `${eaten} eaten, ${walks} walks, ${swaps} swaps, ${coats} coats`);
  // No honey about, no change: the same fights as without the secret.
  watch(own, [{ id: 'balto', cell: 8, level: 4 }, { id: 'mosstiff', cell: 2, level: 4 }], 20, (beat) => assert.ok(!['Sticky Paws', 'Follows its nose'].includes(beat.name)));
});

test('at the Surprise Party every farm pet on Sprinkles\' own side gets what it likes, and everybody else anything, like at any other time', () => {
  for (const [id, { treats }] of Object.entries(PETS)) {
    for (const [list, all] of [[treats.buffs, RANDOM_BUFFS], [treats.debuffs, RANDOM_DEBUFFS]]) assert.ok(list.length >= 2 && list.length <= 3 && new Set(list).size === list.length && list.every((status) => all.includes(status)), id);
  }
  assert.ok(!Object.values(ENEMIES).some(({ treats }) => treats));
  const teamA = [{ id: 'birthday_phoenix', cell: 2 }, { id: 'peanut', cell: 8 }, { id: 'fluffy', cell: 1 }, { id: 'fruit_punch', cell: 7 }, { id: 'balto', cell: 9 }];
  const teamB = [{ id: 'peanut', cell: 8, level: 2 }, { id: 'balto', cell: 7, level: 2 }, { id: 'mosstiff', cell: 2, level: 2 }];
  /** What everyone has been handed, by side and pet: at the party, and later. */
  const handed = (treats) => {
    const seen = { party: {}, later: {} };
    for (let seed = 0; seed < 260; seed += 1) {
      simulate({ teamA, teamB, seed, treats }).beats.forEach((beat) => {
        const when = beat.name === 'Surprise Party' ? 'party' : ['Cake', 'Rainbow Reincarnation'].includes(beat.name) ? 'later' : null;
        if (!when) return;
        for (const { uid, statuses } of beat.hits) {
          const unit = unitOf(beat, uid);
          const set = (seen[when][`${unit.side}${unit.id}`] ??= new Set());
          for (const status of statuses) if (RANDOM_BUFFS.includes(status) || RANDOM_DEBUFFS.includes(status)) set.add(status);
        }
      });
    }
    return seen;
  };
  const [real, plain] = [true, false].map(handed);
  const everything = RANDOM_BUFFS.length + RANDOM_DEBUFFS.length;
  const friends = ['peanut', 'fluffy', 'fruit_punch'];
  for (const id of ['birthday_phoenix', ...friends]) assert.deepEqual([...real.party[`0${id}`]].sort(), [...PETS[id].treats.buffs, ...PETS[id].treats.debuffs].sort(), id);
  for (const id of friends) assert.deepEqual([...real.later[`0${id}`]].sort(), [...RANDOM_BUFFS].sort(), `${id} gets any buff from a heal or when Sprinkles comes back`);
  assert.ok(real.party['0balto'].size === everything && real.party['1peanut'].size === everything, 'a Kongan friend and a farm pet on the other side get anything');
  for (const id of friends) assert.equal(plain.party[`0${id}`].size, everything, 'and so does everyone while the tier list is measured');
});

test('a last turn that throws the last friend at the last enemy wins, also when both go down with it', () => {
  let both = 0;
  for (let seed = 0; seed < 1800; seed += 1) {
    const teamA = [{ id: 'fruit_punch', cell: 8, level: 2 }, { id: 'celery', cell: 7, level: 1 }, { id: 'fish_sticks', cell: 2, level: 1 }];
    const teamB = [{ id: 'man_boar_pig', cell: 8, level: 3 }, { id: 'celery', cell: 5, level: 1 }, { id: 'mega_chicken', cell: 9, level: 1 }];
    const { beats, winner, stats } = simulate({ teamA, teamB, seed });
    assert.ok(stats.some((s) => s.side === winner && s.alive) && !stats.some((s) => s.side !== winner && s.alive), `seed ${seed}`);
    const blow = beats.at(-2);
    if (blow.type !== 'impact' || !blow.thrown || !['a', 'b'].every((side) => blow.hits.some((h) => h.ko && h.uid[0] === side))) continue;
    both += 1;
    assert.equal(winner, blow.actor[0] === 'a' ? 0 : 1, `seed ${seed}`);
  }
  assert.ok(both > 2, `only ${both}`);
});

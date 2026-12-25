/**
 * @file tests/rules.test.mjs
 * @description Checks the core rules, first on the grid itself and then by reading
 * the beats of many random fights.   node --test src/SquadBattler/tests/
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { CELLS, adjacentCells, canReach, cellsBehind, cellsInFront, columnOf, rowOf, shapeCells } from '../rules/grid.js';
import { simulate, unitDef } from '../rules/simulate.js';
import { averageLevel, flat, statsAt } from '../rules/levels.js';
import { typeMultiplier } from '../rules/types.js';
import { TUNING } from '../rules/tuning.js';
import { stagnationAt } from '../rules/stagnation.js';
import { createRng } from '../../Pets/engine/rng.js';
import { SPECIES } from '../../Pets/data/species.js';
import { PETS, PET_CARDS, PET_IDS } from '../data/pets.js';
import { ENEMIES, teamSlots } from '../data/enemies.js';
import { TEAMS } from './teams.mjs';
import { PET_STATS } from '../data/stats.js';
import { MEASURED } from '../data/measured.js';
import { PLACEMENTS } from '../data/placements.js';
import { fingerprint } from './fingerprint.mjs';
import { ROLES } from '../data/roles.js';
import { PASSIVES, textOf } from '../data/passives.js';
import { RANDOM_BUFFS, RANDOM_DEBUFFS, STATUSES } from '../data/statuses.js';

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

const fights = (() => {
  const rng = createRng(20261224);
  return Array.from({ length: FIGHTS }, (_, i) => {
    const teamA = randomTeam(rng, PET_IDS, 1 + Math.floor(rng.float() * 5));
    const pick = i % (TEAMS.length + 2);
    const teamB = pick < TEAMS.length ? teamSlots(TEAMS[pick])
      : pick === TEAMS.length ? randomTeam(rng, PET_IDS, 1 + Math.floor(rng.float() * 5))
        : randomTeam(rng, Object.keys(ENEMIES), 1 + Math.floor(rng.float() * 5));
    return simulate({ teamA, teamB, seed: i });
  });
})();

const eachBeat = (visit) => {
  for (const fight of fights) fight.beats.forEach((beat, i) => visit(beat, fight.beats[i - 1], fight));
};
/** The cell a unit stands in now. Surprise! means it can differ from the one it started in. */
const cellNow = (beat, uid) => beat.units.find((u) => u.uid === uid).cell;
const occupiedOn = (beat, side) => new Set(beat.units.filter((u) => u.side === side && u.alive).map((u) => u.cell));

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
  assert.deepEqual(sorted(shapeCells('chain', 7, { occupied: new Set([7, 4, 3]) })), [4, 7]);
  assert.deepEqual(shapeCells('fork', 8, { occupied: new Set([8, 5]) }), [8, 5]);
  assert.deepEqual(shapeCells('fork', 8, { occupied: new Set([8, 1]) }), [8]);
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

test('type chart matches the prompt', () => {
  for (const [a, b] of [['FIRE', 'EARTH'], ['EARTH', 'AIR'], ['AIR', 'WATER'], ['WATER', 'FIRE'], ['SHADOW', 'SPIRIT'], ['SPIRIT', 'SHADOW']]) {
    assert.ok(typeMultiplier(a, b) > 1, `${a} beats ${b}`);
  }
  assert.equal(typeMultiplier('PHYSICAL', 'WATER'), 1);
});

test('no unit acts twice in a round, and everyone standing gets a turn', () => {
  for (const fight of fights) {
    let acted = new Map();
    let units = null;
    const closeRound = () => {
      if (units) for (const u of units) if (u.alive) assert.equal(acted.get(u.uid), 1, `${u.uid} never acted`);
    };
    for (const beat of fight.beats) {
      if (beat.type === 'round') { closeRound(); acted = new Map(); }
      if (beat.type === 'stunned' || (beat.type === 'windup' && !beat.again)) {
        const count = (acted.get(beat.actor) ?? 0) + 1;
        assert.equal(count, 1, `${beat.actor} acted twice in round ${beat.round}`);
        acted.set(beat.actor, count);
      }
      units = beat.units;
    }
  }
});

test('the teams swap after every action while both still have someone to act', () => {
  for (const fight of fights) {
    let last = null;
    let before = null;
    for (const beat of fight.beats) {
      if (beat.type === 'stunned' || (beat.type === 'windup' && !beat.again)) {
        const side = beat.actor[0] === 'a' ? 0 : 1;
        if (side === last) {
          const waiting = before.filter((u) => u.side !== side && u.alive && !u.acted);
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
    if (beat.type !== 'windup' || beat.move.attack === 'support') return;
    const cell = cellNow(beat, beat.target);
    const standing = occupiedOn(previous, beat.cellSide);
    assert.ok(standing.has(cell), 'target was already down');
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
      else assert.equal(hit.uid, beat.actor, 'only the attacker can be hurt back');
    }
  });
});

test('a unit has one attack, wherever it stands', () => {
  eachBeat((beat) => {
    if (beat.type !== 'windup' || beat.special) return;
    const def = unitDef(beat.units.find((u) => u.uid === beat.actor).id);
    assert.equal(beat.move, def.attack);
    assert.equal(beat.move.attack, def.reach);
    assert.ok(['melee', 'ranged'].includes(def.reach));
  });
});

test('every fight ends with exactly one squad standing, well inside the limit', () => {
  let longest = 0;
  for (const fight of fights) {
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
      assert.equal(u.alive, u.hp > 0);
      if (previous && previous.units.length && !previous.units[i].alive) assert.equal(u.alive, false);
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
const slowFights = Array.from({ length: 300 }, (_, seed) => simulate({ teamA: SLOW, teamB: SLOW, seed }));

test('Stagnation begins in round 9 and grows every round after', () => {
  assert.deepEqual([1, 8, 9, 10, 12].map((round) => stagnationAt(round).level), [0, 0, 1, 2, 4]);
  assert.deepEqual(stagnationAt(8), { level: 0, starts: 9, fade: 0, hits: 1, drain: 0 });
  for (let round = 9; round < TUNING.ROUND_LIMIT; round += 1) {
    const [now, next] = [stagnationAt(round), stagnationAt(round + 1)];
    assert.ok(next.hits > now.hits && next.drain >= now.drain && next.fade >= now.fade && next.fade < 1, `round ${round}`);
  }
  eachBeat((beat) => assert.deepEqual(beat.stagnation, stagnationAt(beat.round)));
});

test('Stagnation ends even the slowest fights soon, with one winner', () => {
  const rounds = slowFights.map((fight) => {
    assert.ok(fight.winner === 0 || fight.winner === 1);
    assert.equal(fight.stats.some((s) => s.alive && s.side !== fight.winner), false);
    return fight.rounds;
  });
  assert.ok(Math.min(...rounds) > TUNING.STAGNATION.AFTER, 'these are meant to be slow');
  assert.ok(Math.max(...rounds) <= 17, `the longest took ${Math.max(...rounds)} rounds`);
});

test('Stagnation weakens healing and new shields, wherever they come from', () => {
  const most = { heal: {}, shield: {} };
  for (const { beats } of slowFights) for (const beat of beats) {
    const { level } = beat.stagnation;
    const keep = (key, amount) => { most[key][level] = Math.max(most[key][level] ?? 0, amount); };
    if (beat.type === 'hearts') keep('heal', beat.hits[0].heal);
    if (beat.type === 'impact' && beat.move.shield) for (const hit of beat.hits) keep('shield', hit.shield);
  }
  for (const [key, full] of [['heal', TUNING.HEART_HEAL], ['shield', most.shield[0]]]) {
    for (const level of [0, 1, 2, 3, 4]) assert.equal(most[key][level], Math.round(full * (1 - stagnationAt(TUNING.STAGNATION.AFTER + level).fade)), `${key} at level ${level}`);
  }
});

test('at the end of a stagnant round shields fade and everyone standing loses health', () => {
  let drained = 0;
  let faded = 0;
  for (const { beats } of slowFights) beats.forEach((beat, i) => {
    if (beat.type !== 'roundEnd' || beats[i + 1]?.type === 'end') return;
    const { level, fade, drain } = beat.stagnation;
    beat.units.forEach((unit, n) => {
      const before = beats[i - 1].units[n];
      // Milk Truck's own healing at the end of the round would blur the count.
      if (!unit.alive || unit.id === 'milk_truck' || ['burn', 'poison', 'bleed'].some((key) => before.status[key])) return;
      const lost = before.hp + before.shield - unit.hp - unit.shield;
      if (!level) { assert.equal(lost, 0, 'nothing happens before it begins'); return; }
      const shield = Math.floor(before.shield * (1 - fade));
      assert.equal(lost, before.shield - shield + Math.round(unit.maxHp * drain));
      drained += 1;
      if (before.shield) faded += 1;
    });
  });
  assert.ok(drained > 1000 && faded > 100, `${drained} drained, ${faded} shields`);
});

test('hits grow with Stagnation', () => {
  const hits = {};
  for (let seed = 0; seed < 500; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'milk_truck', cell: 8 }], teamB: [{ id: 'milk_truck', cell: 8 }], seed });
    for (const beat of beats) {
      const hit = beat.type === 'impact' && !beat.special && beat.hits.find((h) => h.uid !== beat.actor && !h.ko);
      if (hit) (hits[beat.stagnation.level] ??= []).push(hit.damage + hit.blocked);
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
    total += fight.beats.find((b) => b.type === 'impact' && b.actor[0] === 'a').hits.filter((h) => h.uid === 'b5').reduce((sum, h) => sum + h.damage + h.blocked, 0);
  }
  return total / 300;
};

test('every pet has a card, a row of stats and a plain description', () => {
  for (const [id, { variantOf }] of Object.entries(ENEMIES)) assert.ok(SPECIES[variantOf ?? id], `${id} is not a Pet Battler species, or a variant of one`);
  const everyone = { ...PETS, ...ENEMIES };
  assert.deepEqual(Object.keys(PET_STATS).sort(), Object.keys(everyone).sort());
  for (const [id, unit] of Object.entries(everyone)) {
    const card = PET_CARDS[id] ?? SPECIES[id];
    assert.deepEqual([unit.role, unit.defenceType, unit.attackType], [card.role, card.typing.defensive, card.typing.offensive]);
    const { power, stats } = PET_STATS[id];
    for (const [key, value] of Object.entries(stats)) assert.ok(unit[key] === value && Number.isInteger(value) && value > 0, `${id} ${key}`);
    assert.ok(power >= 1 && power <= 10, id);
    assert.ok(unit.about.length < 200 && unit.about.split('. ').length <= 2, `${id}: one or two sentences`);
  }
});

test('the tier list was measured with the pets as they are now, and they are near their targets', () => {
  assert.equal(MEASURED.fingerprint, fingerprint(), 'a pet changed: run node src/SquadBattler/tests/power.mjs --save');
  assert.deepEqual(Object.keys(MEASURED.pets).sort(), Object.keys(PET_STATS).sort());
  for (const [id, { power }] of Object.entries(MEASURED.pets)) assert.ok(Math.abs(power - PET_STATS[id].power) <= 0.5, `${id}: ${power}, meant to be ${PET_STATS[id].power}`);
});

test('every pet on the tier list has its place explained, briefly', () => {
  assert.deepEqual(Object.keys(PLACEMENTS).sort(), Object.keys(PET_STATS).sort());
  for (const [id, { up, down }] of Object.entries(PLACEMENTS)) for (const text of [up, down]) assert.ok(text.length > 30 && text.length < 160 && /\.$/.test(text), `${id}: ${text.length}`);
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
      const teamA = [{ id, cell: 5, level }, { id: 'fish_sticks', cell: 8, level: 1 }];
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
    ['mosstiff', 'fuzzy', TUNING.HEART_HEAL, (beat, before) => beat.type === 'hearts' && full(beat.target, before, 100) && beat.hits[0].heal],
    ['bone_boar', 'milk_truck', 60, (beat) => beat.name === 'Ossuary Guard' && beat.hits[0].shield],
    ['fluffy', 'milk_truck', TUNING.BURN_POWER * 2, (beat, before) => beat.type === 'roundEnd' && !before.units[2].status.bleed && before.units[2].status.burn && beat.hits.find((h) => h.uid === 'b5')?.damage],
    ['syrup', 'lovey', TUNING.POISON_PER_STACK, (beat, before) => beat.type === 'roundEnd' && before.units[2].status.poison === 1 && beat.hits.find((h) => h.uid === 'b5')?.damage],
  ];
  for (const [id, foe, amount, find] of checks) {
    const { might } = statsAt(unitDef(id), 5);
    assert.ok(might > 1.2, id);
    assert.equal(first(id, 1, foe, find), amount, `${id} at level 1`);
    assert.equal(first(id, 5, foe, find), Math.round(amount * might), `${id} at level 5`);
  }
  assert.match(textOf('bristleback', 2), /takes 18 damage/);
  assert.match(textOf('bristleback'), /takes 9 damage/);
});

test('an average level has one decimal, and none when it is a whole number', () => {
  const levels = { a: 2, b: 3, c: 3, d: 6 };
  assert.equal(averageLevel(['a', 'b', 'c'], (id) => levels[id]), '2.7');
  assert.equal(averageLevel(['b', 'c'], (id) => levels[id]), '3');
  assert.equal(averageLevel(['a', 'd'], (id) => levels[id]), '4');
  assert.equal(averageLevel(['fluffy', 'fuzzy', 'lovey', 'dovey', 'syrup'], (id) => PETS[id].level), '1.4');
});

/* ── PASSIVES ────────────────────────────────────────────────────── */

test('every pet has 2 passives, and the four legendaries have 3, one of them legendary', () => {
  const LEGENDARIES = ['birthday_phoenix', 'fruit_punch', 'hellberus', 'syrup'];
  const used = new Set();
  for (const [id, { passives }] of Object.entries({ ...PETS, ...ENEMIES })) {
    const legendary = LEGENDARIES.includes(id);
    assert.equal(new Set(passives).size, legendary ? 3 : 2, id);
    assert.equal(passives.filter((p) => PASSIVES[p].legendary).length, legendary ? 1 : 0, id);
    for (const p of passives) { used.add(p); assert.ok(textOf(p).length > 20 && PASSIVES[p].name, p); }
  }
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

test('Overcharge, Rolling Guard and Concussive Blast answer a stun', () => {
  const gains = [];
  const self = { cell: 5 };
  const battle = { inflict: (from, to, effect) => gains.push([to === self ? 'self' : to.cell, effect.status, effect.amount]), foesOf: () => [{ cell: 7 }, { cell: 8 }, { cell: 1 }] };
  for (const id of ['overcharge', 'rolling_guard', 'concussive_blast']) PASSIVES[id].onStun({ self, target: { cell: 8 }, battle });
  assert.deepEqual(gains, [['self', 'energized', 3], ['self', 'fade', 2], [7, 'counter', 1]]);
});

test('Scruffy, Rough and Tumble and Crunch change damage by the share they say', () => {
  const { scruffy_resolve: scruffy, rough_and_tumble: tumble, crunch } = PASSIVES;
  assert.deepEqual([39, 40, 100].map((hp) => scruffy.taken({ self: { hp, maxHp: 100 } })), [0.7, 1, 1]);
  const taken = [0, 1, 3, 5, 9].map((n) => tumble.taken({ self: { status: Object.fromEntries(Array.from({ length: n }, (_, i) => [i, 1])) } }).toFixed(2));
  assert.deepEqual(taken, ['1.00', '0.94', '0.82', '0.70', '0.70']);
  const rng = createRng(4);
  const bites = Array.from({ length: 4000 }, () => crunch.dealt({ battle: { rng } }));
  assert.ok(bites.every((x) => x === 1 || x === 1.5));
  assert.ok(Math.abs(bites.filter((x) => x === 1.5).length / 4000 - 0.25) < 0.03);
});

test('Wear Down and Milk Shake go off on every hit', () => {
  let damp = 0;
  let shaken = 0;
  for (let seed = 0; seed < 60; seed += 1) {
    for (const [id, check] of [
      ['dragon_turtle', (now, was) => { damp += 1; assert.equal(now.units[0].status.damp, (was.units[0].status.damp ?? 0) + 1); }],
      ['milk_truck', (now, was) => { shaken += 1; assert.equal(now.units[1].status.energized, (was.units[1].status.energized ?? 0) + 1); }],
    ]) {
      const { beats } = simulate({ teamA: [{ id: 'mega_chicken', cell: 8 }], teamB: [{ id, cell: 8 }], seed });
      beats.forEach((beat, i) => {
        if (beat.type === 'impact' && beat.actor === 'a8' && beat.units[1].alive) check(beat, beats[i - 1]);
      });
    }
  }
  assert.ok(damp > 100 && shaken > 100, `${damp} and ${shaken}`);
});

test('Bone Harvest adds a shield whenever Bone Boar does damage', () => {
  let reaped = 0;
  for (let seed = 0; seed < 60; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'bone_boar', cell: 8 }], teamB: [{ id: 'mosstiff', cell: 8 }], seed });
    for (const beat of beats) {
      if (beat.type !== 'impact' || beat.actor !== 'a8' || beat.stagnation.level) continue;
      const own = beat.hits.find((h) => h.uid === 'a8');
      if (beat.units[0].shield >= Math.round(beat.units[0].maxHp * TUNING.SHIELD_CAP)) continue;
      reaped += 1;
      assert.equal(own.shield, 15);
    }
  }
  assert.ok(reaped > 100, `only ${reaped}`);
});

test('Last Bloom, Parting Quills and Fresh Legs show up when they should', () => {
  const seen = { 'Last Bloom': 0, 'Parting Quills': 0, 'Fresh Legs': 0 };
  let zapped = 0;
  for (let seed = 0; seed < 400; seed += 1) {
    const teamA = [{ id: 'mosstiff', cell: 7 }, { id: 'quillbacabra', cell: 9 }, { id: 'balto', cell: 5 }];
    const { beats } = simulate({ teamA, teamB: [{ id: 'fuzzy', cell: 8, level: 3 }, { id: 'celery', cell: 7, level: 3 }], seed });
    beats.forEach((beat, i) => {
      if (!(beat.name in seen)) return;
      seen[beat.name] += 1;
      const before = beats[i - 1].units;
      const [hit] = beat.hits;
      if (beat.name === 'Fresh Legs') assert.equal(beat.units[2].status.powerful, 1);
      if (beat.name === 'Last Bloom') {
        assert.equal(before[0].alive, false);
        const share = (u) => u.hp / u.maxHp;
        const allies = before.filter((u) => u.side === 0 && u.alive);
        assert.equal(share(before.find((u) => u.uid === hit.uid)), Math.min(...allies.map(share)), 'the most hurt ally');
        if (!beat.stagnation.level) assert.equal(hit.heal + hit.shield, 50);
      }
      if (beat.name === 'Parting Quills') {
        assert.equal(hit.uid[0], 'b', 'only whoever did it');
        const last = beats.slice(0, i).findLast((b) => b.units[1].alive);
        const amount = last.units[1].status.zaptap ? 50 : 30;
        if (!hit.ko) assert.equal(hit.damage + hit.blocked, amount);
        if (amount === 50) zapped += 1;
      }
    });
  }
  assert.ok(seen['Last Bloom'] > 100 && seen['Parting Quills'] > 100 && zapped > 5 && seen['Fresh Legs'] === 400, JSON.stringify({ seen, zapped }));
});

test('Spooked unnerves the first enemy in its row, or anyone if that row is empty', () => {
  const teamB = [{ id: 'balto', cell: 4 }, { id: 'fuzzy', cell: 1 }, { id: 'lovey', cell: 9 }];
  const struck = (cell, seed) => simulate({ teamA: [{ id: 'bellybummer', cell }], teamB, seed }).beats.find((b) => b.name === 'Spooked').units.filter((u) => u.status.disadvantage);
  const anyone = new Set();
  for (let seed = 0; seed < 40; seed += 1) {
    assert.deepEqual(struck(1, seed).map((u) => [u.uid, u.status.disadvantage]), [['b4', 3]]);
    const [foe] = struck(2, seed);
    anyone.add(foe.uid);
  }
  assert.equal(anyone.size, 3);
});

test('physical attacks meet physical defence and affinity attacks meet affinity defence', () => {
  const fuzzy = { id: 'fuzzy', cell: 5 };
  const fluffy = { id: 'fluffy', cell: 5 };
  const physical = firstHit(fuzzy, 'dovey') / firstHit(fuzzy, 'lovey');
  const affinity = firstHit(fluffy, 'lovey') / firstHit(fluffy, 'dovey');
  assert.ok(Math.abs(physical - PETS.lovey.physDef / PETS.dovey.physDef) < 0.06, `physical ratio ${physical}`);
  assert.ok(Math.abs(affinity - PETS.dovey.affDef / PETS.lovey.affDef) < 0.06, `affinity ratio ${affinity}`);
});

test('a special fires when charge reaches 100, never before, and never while Stunted', () => {
  let specials = 0;
  eachBeat((beat, previous) => {
    if (beat.type !== 'windup' || beat.again) return;
    const before = previous.units.find((u) => u.uid === beat.actor);
    // Ravenous Bite hands back charge after its last beat, so the picture before it is out of date.
    if (before.id === 'famine_wolf') return;
    assert.equal(beat.special, before.ready, `${before.id} at ${before.charge} charge`);
    if (beat.special) specials += 1;
    if (before.status.stunt) assert.equal(beat.special, false);
  });
  assert.ok(specials > 1000, `only ${specials} specials were checked`);
});

test('a waiting Support still charges when its allies act', () => {
  const teamA = [{ id: 'syrup', cell: 2 }, { id: 'fuzzy', cell: 8 }];
  for (let seed = 0; seed < 100; seed += 1) {
    const { beats } = simulate({ teamA, teamB: [{ id: 'scruffy', cell: 8 }], seed });
    const i = beats.findIndex((b) => b.type === 'windup' && b.actor === 'a8');
    const charge = (beat) => beat.units.find((u) => u.uid === 'a2').charge;
    const before = charge(beats[i - 1]);
    if (before < 90) assert.ok(Math.abs(charge(beats[i]) - before - PETS.syrup.spc * TUNING.SUPPORT_SHARE) < 0.01);
  }
});

test('Bleed loses one stack at the end of every round', () => {
  let bled = 0;
  eachBeat((beat, previous) => {
    // A round end that finishes the fight stops part-way through, so those are left out.
    if (beat.type !== 'roundEnd' || !occupiedOn(beat, 0).size || !occupiedOn(beat, 1).size) return;
    beat.units.forEach((u, i) => {
      const before = previous.units[i].status.bleed;
      if (!before || !u.alive) return;
      bled += 1;
      assert.equal(u.status.bleed ?? 0, before - 1);
    });
  });
  assert.ok(bled > 50, `only ${bled} bleeds were seen`);
});

test('a hit on a Faded unit does half damage', () => {
  const totals = { faded: [0, 0], plain: [0, 0] };
  for (let seed = 0; seed < 400; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'lovey', cell: 5 }], teamB: [{ id: 'terror_terrier', cell: 5 }], seed });
    beats.forEach((beat, i) => {
      if (beat.type !== 'impact' || beat.actor !== 'a5' || beat.special || beat.stagnation.level) return;
      const before = beats[i - 1].units;
      if (before.find((u) => u.uid === 'a5').status.curse) return;
      const bucket = totals[before.find((u) => u.uid === 'b5').status.fade ? 'faded' : 'plain'];
      const hit = beat.hits.find((h) => h.uid === 'b5');
      if (hit.ko) return; // The last hit is cut short by the health that was left.
      bucket[0] += hit.damage;
      bucket[1] += 1;
    });
  }
  const mean = ([sum, count]) => sum / count;
  assert.ok(totals.faded[1] > 100 && totals.plain[1] > 100);
  assert.ok(Math.abs(mean(totals.faded) / mean(totals.plain) - TUNING.FADE_DAMAGE) < 0.05);
});

test('Tanks draw attacks: with a choice of targets, they are picked twice as often', () => {
  const teamB = [{ id: 'dragon_turtle', cell: 7 }, { id: 'wild_cat', cell: 9 }];
  let tank = 0;
  let other = 0;
  for (let seed = 0; seed < 800; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'celery', cell: 8 }], teamB, seed });
    const first = beats.find((b) => b.type === 'windup' && b.actor === 'a8' && !b.special);
    if (!first || first.units.some((u) => u.side === 1 && !u.alive)) continue;
    if (first.target === 'b7') tank += 1; else other += 1;
  }
  assert.ok(Math.abs(tank / other - TUNING.TANK_DRAW) < 0.5, `${tank} to ${other}`);
});

test('Toxic Terrain poisons both squads but never Syrup, and allies are not blamed for it', () => {
  const teamA = [{ id: 'syrup', cell: 2 }, { id: 'fish_sticks', cell: 8 }];
  let fainted = 0;
  for (let seed = 0; seed < 600; seed += 1) {
    const { beats } = simulate({ teamA, teamB: teamSlots(TEAMS[seed % TEAMS.length]), seed });
    const terrain = beats.find((b) => b.name === 'Toxic Terrain');
    const poison = (uid) => terrain.units.find((u) => u.uid === uid).status.poison ?? 0;
    assert.deepEqual([poison('a2'), poison('a8')], [0, 1]);
    assert.ok(terrain.units.filter((u) => u.side === 1).every((u) => u.status.poison === 1 || u.id === 'scruffy'));
    for (const beat of beats) {
      assert.ok(!beat.units.find((u) => u.id === 'syrup').status.poison);
      if (beat.type === 'roundEnd' && beat.hits.some((h) => h.uid === 'a8' && h.ko)) fainted += 1;
      if (beat.name === 'Last Bite') assert.equal(beat.cellSide, 1);
    }
  }
  assert.ok(fainted > 5, `only ${fainted} allies fainted to a tick`);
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
  assert.equal(best('affDef'), 'AFF_TANK');
  assert.equal(best('atk'), 'ATTACKER');
  assert.ok(['TANK', 'AFF_TANK'].includes(best('hp')));
  assert.equal(Object.keys(ROLES).length, 7);
});

test('Surprise! sends everyone to a random cell of their own grid once, and nobody shares one', () => {
  let moved = 0;
  let outside = 0;
  const seen = new Set();
  for (const fight of fights) {
    const shuffles = fight.beats.filter((b) => b.shuffle);
    const [start] = fight.beats;
    const invited = start.units.some((u) => u.id === 'birthday_phoenix');
    assert.equal(shuffles.length, invited ? 1 : 0);
    for (const side of [0, 1]) {
      const cells = (beat) => beat.units.filter((u) => u.side === side).map((u) => u.cell);
      const now = cells(fight.beats.at(-1));
      assert.equal(new Set(now).size, now.length, 'two pets in one cell');
      assert.ok(now.every((cell) => CELLS.includes(cell)));
      if (!invited) { assert.deepEqual(now, cells(start)); continue; }
      assert.deepEqual(now, cells(shuffles[0]), 'nobody moves again');
      if (now.some((cell) => !cells(start).includes(cell))) outside += 1;
      for (const cell of now) seen.add(`${side}${cell}`);
    }
    if (invited && start.units.some((u, i) => u.cell !== shuffles[0].units[i].cell)) moved += 1;
  }
  assert.ok(moved > 300 && outside > 300, `${moved} fights were shuffled, and ${outside} squads used cells they had not held`);
  assert.equal(seen.size, 18, 'every cell on both sides is used');
});

test('Cake gives two different buffs', () => {
  let cakes = 0;
  eachBeat((beat) => {
    if (beat.name === 'Cake') {
      cakes += 1;
      const [hit] = beat.hits;
      const phoenix = beat.units.find((u) => u.uid === beat.actor);
      const full = phoenix.shield >= Math.round(phoenix.maxHp * TUNING.SHIELD_CAP); // No room for a Bone Shield.
      assert.ok(new Set(hit.statuses).size + (hit.shield > 0 ? 1 : 0) === 2 || full);
    }
  });
  assert.ok(cakes > 50, `only ${cakes} cakes were seen`);
});

test('three Stun Counters become a stun, and Thick Fur shrugs off every debuff', () => {
  let stuns = 0;
  eachBeat((beat) => {
    for (const unit of beat.units) {
      assert.ok((unit.status.counter ?? 0) < TUNING.STUN_COUNTERS);
      if (unit.id === 'scruffy') assert.deepEqual(Object.keys(unit.status).filter((key) => !STATUSES[key].good), []);
    }
    if (beat.type === 'stunned') stuns += 1;
  });
  assert.ok(stuns > 500, `only ${stuns} stuns were seen`);
});

test('a Healer heals the most hurt ally on its third Heart Counter', () => {
  let heals = 0;
  eachBeat((beat, previous) => {
    if (beat.type !== 'hearts') return;
    heals += 1;
    assert.equal(previous.units.find((u) => u.uid === beat.actor).status.heart, TUNING.HEART_COUNTERS);
    assert.ok(beat.hits[0].heal > 0);
  });
  assert.ok(heals > 100, `only ${heals} heals were seen`);
});

test('Spiked adds 4 Attack for every hit, up to 40', () => {
  const self = { atk: 80, might: 1, memo: {} };
  const attacks = Array.from({ length: 12 }, () => { PASSIVES.spiked.onStruck({ self }); return self.atk; });
  assert.deepEqual([attacks[0], attacks[8], attacks[9], attacks[11]], [84, 116, 120, 120]);
});

test('Ground Pound leaves everyone it hits, and does not knock out, at a disadvantage', () => {
  let landed = 0; // Scruffy (b7) is left out: its Thick Fur blocks every debuff.
  for (let seed = 1; seed <= 60; seed += 1) {
    const teamB = [{ id: 'scruffy', cell: 7 }, { id: 'mosstiff', cell: 8 }, { id: 'bone_boar', cell: 9 }];
    const { beats } = simulate({ teamA: [{ id: 'fruit_punch', cell: 8 }, { id: 'dovey', cell: 5 }], teamB, seed });
    for (const beat of beats.filter((b) => b.type === 'impact' && b.special && b.actor === 'a8')) {
      const hit = beat.hits.filter((h) => h.uid[0] === 'b' && beat.units.find((u) => u.uid === h.uid).alive);
      for (const h of hit.filter((x) => x.uid !== 'b7')) { landed += 1; assert.ok(beat.units.find((u) => u.uid === h.uid).status.disadvantage, h.uid); }
    }
  }
  assert.ok(landed > 40);
});

test('Birthday Beam picks anyone standing, does no damage, and gives 4 buffs to an ally or 4 debuffs to an enemy', () => {
  const picked = { self: 0, ally: 0, foe: 0 };
  for (let seed = 0; seed < 500; seed += 1) {
    const teamA = [{ id: 'birthday_phoenix', cell: 8 }, { id: 'dovey', cell: 5 }];
    const { beats } = simulate({ teamA, teamB: [{ id: 'balto', cell: 8 }, { id: 'milk_truck', cell: 5 }], seed });
    beats.forEach((beat, i) => {
      if (beat.type !== 'impact' || !beat.special || beat.actor !== 'a8') return;
      assert.equal(beat.move.name, 'Birthday Beam');
      const own = beat.target[0] === 'a';
      picked[beat.target === 'a8' ? 'self' : own ? 'ally' : 'foe'] += 1;
      assert.equal(beat.cellSide, own ? 0 : 1);
      assert.ok(beat.hits.length <= 1 && beat.hits.every((h) => h.uid === beat.target && !h.damage && !h.blocked));
      const before = beats[i - 1].units.find((u) => u.uid === beat.target);
      assert.ok(before.alive);
      const [hit] = beat.hits;
      const landed = [...hit.statuses.map((s) => (s === 'immune' ? 'stun' : s)), ...(hit.shield ? ['bone_shield'] : [])];
      // A stun can be shrugged off by someone just stunned, and a shield can already be as big as it gets.
      const missed = own ? before.shield + 30 > before.maxHp * TUNING.SHIELD_CAP : true;
      assert.ok(new Set(landed).size === landed.length && (landed.length === 4 || (missed && landed.length === 3)), `${landed}`);
      assert.ok(landed.every((s) => (own ? RANDOM_BUFFS : RANDOM_DEBUFFS).includes(s)), `${landed}`);
    });
  }
  assert.ok(picked.self > 50 && picked.ally > 50 && picked.foe > 100, JSON.stringify(picked));
});

test('Punch Drunk builds up on everyone each round, and Fruit Punch takes the extra damage too', () => {
  const teamA = [{ id: 'fruit_punch', cell: 8 }, { id: 'mosstiff', cell: 2 }];
  const teamB = [{ id: 'dragon_turtle', cell: 8 }, { id: 'milk_truck', cell: 2 }];
  const stacks = (unit) => unit.status.punch_drunk ?? 0;
  const { beats } = simulate({ teamA, teamB, seed: 3 });
  for (const beat of beats.filter((b) => b.name === 'Punch Drunk')) {
    for (const unit of beat.units.filter((u) => u.alive)) assert.equal(stacks(unit), beat.round, unit.id);
  }
  // Lovey's hits on it: by round 3 both carry three stacks, where they had one each.
  const hits = { 1: [], 3: [] };
  for (let seed = 0; seed < 500; seed += 1) {
    const duel = simulate({ teamA: [{ id: 'lovey', cell: 8 }], teamB: [{ id: 'fruit_punch', cell: 8 }], seed }).beats;
    duel.forEach((beat, i) => {
      if (beat.type !== 'impact' || beat.actor !== 'a8' || beat.special || !hits[beat.round]) return;
      // Ground Pound's Disadvantage changes damage too, so only hits without any other status count.
      if (duel[i - 1].units.some((u) => Object.keys(u.status).some((key) => key !== 'punch_drunk'))) return;
      hits[beat.round].push(beat.hits.find((h) => h.uid === 'b8').damage);
    });
  }
  const mean = (list) => list.reduce((n, x) => n + x, 0) / list.length;
  const [one, three] = [1, 3].map((n) => (1 + n * TUNING.PUNCH_DRUNK) ** 2);
  assert.ok(Math.abs(mean(hits[3]) / mean(hits[1]) - three / one) < 0.05, `${mean(hits[1])} then ${mean(hits[3])}`);
});

test('Hellberus gains a Soul whenever anyone else is knocked out, on either side', () => {
  let claimed = 0;
  for (let seed = 0; seed < 60; seed += 1) {
    const teamA = [{ id: 'celery', cell: 8 }, { id: 'fish_sticks', cell: 7 }, { id: 'fluffy', cell: 2 }];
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

test('Famine Wolf goes for the weakest enemy in reach, Tank or not', () => {
  let bites = 0;
  for (let seed = 0; seed < 200; seed += 1) {
    const teamB = [{ id: 'lovey', cell: 7 }, { id: 'fuzzy', cell: 8 }, { id: 'celery', cell: 9 }];
    const { beats } = simulate({ teamA: [{ id: 'famine_wolf', cell: 8, level: 6 }], teamB, seed });
    beats.forEach((beat, i) => {
      if (beat.type !== 'windup' || beat.actor !== 'a8') return;
      const foes = beats[i - 1].units.filter((u) => u.side === 1 && u.alive);
      bites += 1;
      assert.equal(foes.find((u) => u.uid === beat.target).hp, Math.min(...foes.map((u) => u.hp)));
    });
  }
  assert.ok(bites > 300, `only ${bites} bites`);
});

test('Emboar burns whoever hits it, Stage Fright blocks one enemy, and Celery\'s second cut bleeds', () => {
  let burned = 0;
  let bled = 0;
  for (let seed = 0; seed < 150; seed += 1) {
    const ember = simulate({ teamA: [{ id: 'fuzzy', cell: 8 }], teamB: [{ id: 'emboar', cell: 8 }], seed });
    const hit = ember.beats.find((b) => b.type === 'impact' && b.actor === 'a8' && b.units.find((u) => u.uid === 'b8').alive);
    if (hit) { burned += 1; assert.ok(hit.units.find((u) => u.uid === 'a8').status.burn); }

    const fright = simulate({ teamA: [{ id: 'bellybummer', cell: 2 }], teamB: teamSlots(TEAMS[4]), seed });
    assert.equal(fright.beats.find((b) => b.name === 'Stage Fright').units.filter((u) => u.status.stunt).length, 1);

    const cuts = simulate({ teamA: [{ id: 'celery', cell: 8 }], teamB: [{ id: 'milk_truck', cell: 8 }], seed }).beats
      .filter((b) => b.type === 'impact' && b.actor === 'a8').map((b) => b.units.find((u) => u.uid === 'b8')).filter((u) => u.alive);
    if (cuts.length > 1) { bled += 1; assert.equal(cuts[0].status.bleed ?? 0, 0); assert.ok(cuts[1].status.bleed); }
  }
  assert.ok(burned > 80 && bled > 80, `${burned} burns and ${bled} bleeds`);
});

test('Felightning gives its allies twice the charge', () => {
  const teamA = [{ id: 'felightning', cell: 2 }, { id: 'lovey', cell: 8 }];
  for (let seed = 0; seed < 60; seed += 1) {
    const { beats } = simulate({ teamA, teamB: [{ id: 'scruffy', cell: 8 }], seed });
    const i = beats.findIndex((b) => b.type === 'windup' && b.actor === 'a2');
    const charge = (beat) => beat.units.find((u) => u.uid === 'a8').charge;
    assert.equal(charge(beats[i]), Math.min(100, charge(beats[i - 1]) + TUNING.SUPPORT_BOOST * 2));
  }
});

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
import { averageShare, chanceOf, damageShare, roll } from '../rules/dice.js';
import { typeMultiplier } from '../rules/types.js';
import { TUNING } from '../rules/tuning.js';
import { stagnationAt } from '../rules/stagnation.js';
import { createRng } from '../../Pets/engine/rng.js';
import { SPECIES } from '../../Pets/data/species.js';
import { PETS, PET_CARDS, PET_IDS } from '../data/pets.js';
import { ENEMIES, SHELVED_IDS, teamSlots } from '../data/enemies.js';
import { TEAMS } from './teams.mjs';
import { PAIR_POWER, PET_STATS } from '../data/stats.js';
import { MEASURED } from '../data/measured.js';
import { PLACEMENTS } from '../data/placements.js';
import { fingerprint } from './fingerprint.mjs';
import { DECOYS } from '../data/decoys.js';
import { MINIONS } from '../data/minions.js';
import { ROLES, chargeEdge, damageEdge } from '../data/roles.js';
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
/** The cell a unit stands in now. Surprise! means it can differ from the one it started in. */
const cellNow = (beat, uid) => beat.units.find((u) => u.uid === uid).cell;
/** What a hit would have done with a roll of 10, so luck does not blur a comparison. */
const evened = (hit) => (hit.damage + hit.blocked) / damageShare(hit.roll.kept);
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
      if (units) for (const u of units) if (u.alive && !u.decoy) assert.equal(acted.get(u.uid), 1, `${u.uid} never acted`);
    };
    for (const beat of fight.beats) {
      if (beat.type === 'round') { closeRound(); acted = new Map(); }
      if (beat.type === 'stunned' || (['windup', 'miss'].includes(beat.type) && !beat.again && !beat.called)) {
        const count = (acted.get(beat.actor) ?? 0) + 1;
        assert.equal(count, 1, `${beat.actor} acted twice in round ${beat.round}`);
        acted.set(beat.actor, count);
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
      const goesFirst = beat.actor && unitDef(beat.units.find((u) => u.uid === beat.actor).id).passives.includes('kill_command');
      if (beat.type === 'stunned' || (['windup', 'miss'].includes(beat.type) && !beat.again && !beat.called)) {
        const side = beat.actor[0] === 'a' ? 0 : 1;
        if (side === last && !goesFirst) {
          const waiting = before.filter((u) => u.side !== side && u.alive && !u.acted && !u.status.slow);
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
    if (beat.astray) return; // A Distracted unit can hit anyone by mistake.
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
      assert.equal(u.alive, u.hp > 0);
      if (previous?.units[i] && !previous.units[i].alive) assert.equal(u.alive, false);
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
  assert.deepEqual(stagnationAt(10), { level: 0, starts: 11, fade: 0, hits: 1, drain: 0 });
  for (let round = 11; round < TUNING.ROUND_LIMIT; round += 1) {
    const [now, next] = [stagnationAt(round), stagnationAt(round + 1)];
    assert.ok(next.hits > now.hits && next.drain >= now.drain && next.fade >= now.fade && next.fade < 1, `round ${round}`);
  }
  eachBeat((beat) => assert.deepEqual(beat.stagnation, stagnationAt(beat.round)));
});

test('Stagnation ends even the slowest fights soon, with one winner', () => {
  const rounds = slowFights().map((fight) => {
    assert.ok(fight.winner === 0 || fight.winner === 1);
    assert.equal(fight.stats.some((s) => s.alive && s.side !== fight.winner), false);
    return fight.rounds;
  });
  assert.ok(Math.min(...rounds) > TUNING.STAGNATION.AFTER, 'these are meant to be slow');
  assert.ok(Math.max(...rounds) <= TUNING.STAGNATION.AFTER + 9, `the longest took ${Math.max(...rounds)} rounds`);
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

test('at the end of a stagnant round shields fade and everyone standing loses health', () => {
  let drained = 0;
  let faded = 0;
  for (const { beats } of slowFights()) beats.forEach((beat, i) => {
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
  const NEW = ['cream_hog', 'ironback_badger', 'solar_mane', 'royal_grouse'];
  for (const [id, { variantOf }] of Object.entries(ENEMIES)) assert.ok(NEW.includes(id) || SPECIES[variantOf ?? id], `${id} is not a Pet Battler species, or a variant of one`);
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
  assert.equal(MEASURED.fingerprint, fingerprint(), 'a pet changed: run node src/SquadBattler/tests/power.mjs --save');
  assert.deepEqual(Object.keys(MEASURED.pets).sort(), Object.keys(PET_STATS).filter((id) => !SHELVED_IDS.includes(id)).sort());
  for (const [id, { power }] of Object.entries(MEASURED.pets)) assert.ok(Math.abs(power - PET_STATS[id].power) <= 0.5, `${id}: ${power}, meant to be ${PET_STATS[id].power}`);
  assert.ok(Math.abs(MEASURED.pair - PAIR_POWER) <= 0.5, `Lovey and Dovey side by side: ${MEASURED.pair}, meant to be ${PAIR_POWER}`);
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
    ['fluffy', 'lovey', TUNING.BURN_PER_STACK * 2, (beat, before) => beat.type === 'roundEnd' && !before.units[2].shield && before.units[2].status.burn === 1 && beat.hits.find((h) => h.uid === 'b5')?.damage],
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

test('every pet has 2 passives, and the five legendaries have 3, one of them legendary', () => {
  const LEGENDARIES = ['birthday_phoenix', 'fruit_punch', 'hellberus', 'madcap', 'syrup'];
  const used = new Set();
  for (const [id, { passives }] of Object.entries({ ...PETS, ...ENEMIES })) {
    const legendary = LEGENDARIES.includes(id);
    assert.equal(new Set(passives).size, legendary ? 3 : 2, id);
    assert.equal(passives.filter((p) => PASSIVES[p].legendary).length, legendary ? 1 : 0, id);
    for (const p of passives) { used.add(p); assert.ok(textOf(p).length > 20 && PASSIVES[p].name, p); }
  }
  for (const { passives } of Object.values(DECOYS)) for (const p of passives) used.add(p);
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

test('Rough and Tumble and Crunch change damage by the share they say', () => {
  const { rough_and_tumble: tumble, crunch } = PASSIVES;
  const taken = [0, 1, 3, 5, 9].map((n) => tumble.taken({ self: { status: Object.fromEntries(Array.from({ length: n }, (_, i) => [i, 1])) } }).toFixed(2));
  assert.deepEqual(taken, ['1.00', '0.94', '0.82', '0.70', '0.70']);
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
    // Whoever threw a tantrum has no die to roll any more.
    if (turn && previous.units.find((u) => u.uid === beat.actor).status.tantrum) { assert.ok(!beat.charging && !beat.special); return; }
    if (!turn || (beat.type === 'stunned' && !beat.paralyzed && !beat.shunted)) { assert.ok(!beat.charging, 'a stunned unit does not roll'); return; }
    const [before, now] = [previous, beat].map(({ units }) => units.find((u) => u.uid === beat.actor));
    const def = unitDef(before.id);
    const { rolls, kept, sides, times } = beat.charging;
    turns += 1;
    assert.equal(rolls.length, def.role === 'SUPPORT' ? 2 : 1);
    assert.equal(kept, Math.max(...rolls));
    if (before.status.knighted) assert.ok(sides > def.spc); else assert.equal(sides, def.spc);
    assert.equal(times, before.status.energized ? 2 : 1);
    if (times > 1) doubled += 1;
    const charge = Math.min(100, before.charge + kept * times);
    if (beat.special || beat.shunted) assert.equal(charge, 100, `${before.id} fired from ${before.charge} with a ${kept}`);
    else assert.ok(now.charge === charge && (charge < 100 || beat.paralyzed || ['mosstiff', 'cream_hog', 'gnollbacabra', 'felightning', 'fish_sticks'].includes(before.id)), `${before.id} kept ${charge}`);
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

test('Defensive Howl is a d4 for Scruffy, and Punchdown a d6 marked 1, 1, 1, 2, 2 and 3', () => {
  assert.deepEqual(ENEMIES.scruffy.special.gain, [{ status: 'block', amount: [1, 2, 3, 4] }]);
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
  assert.deepEqual(Object.keys(blocks), ['1', '2', '3', '4']);
  assert.ok(all > 300 && Object.values(blocks).every((n) => Math.abs(n / all - 0.25) < 0.08), JSON.stringify(blocks));
});

test('a Support\'s charge goes to the ally with the least when it falls', () => {
  let passed = 0;
  eachBeat((beat, previous) => {
    if (beat.name !== 'Charge passed on') return;
    passed += 1;
    const giver = previous.units.find((u) => u.uid === beat.actor);
    assert.equal(giver.alive, false);
    // Whoever threw a tantrum has no use for it.
    const allies = previous.units.filter((u) => u.side === giver.side && u.alive && !u.decoy && !u.status.tantrum);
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

test('Toxic Terrain poisons both squads but never Syrup, and allies are not blamed for it', () => {
  const teamA = [{ id: 'syrup', cell: 2 }, { id: 'fish_sticks', cell: 8 }];
  let fainted = 0;
  for (let seed = 0; seed < 1500; seed += 1) {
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
  assert.ok(fainted > 2, `only ${fainted} allies fainted to a tick`);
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
  assert.ok(['TANK', 'AFF_TANK'].includes(best('hp')));
  assert.equal(Object.keys(ROLES).length, 7);
});

test('Surprise! sends everyone to a random cell of their own grid once, and nobody ever shares one', () => {
  let moved = 0;
  let outside = 0;
  const seen = new Set();
  for (const fight of fights()) {
    const shuffles = fight.beats.filter((b) => b.shuffle);
    const [start] = fight.beats;
    const invited = start.units.some((u) => u.id === 'birthday_phoenix');
    assert.equal(shuffles.length, invited ? 1 : 0);
    for (const beat of fight.beats) for (const side of [0, 1]) {
      const now = beat.units.filter((u) => u.side === side && u.alive).map((u) => u.cell);
      assert.ok(new Set(now).size === now.length && now.every((cell) => CELLS.includes(cell)), 'two units in one cell, or one outside the grid');
    }
    if (!invited) continue;
    for (const side of [0, 1]) {
      const cells = (beat) => beat.units.filter((u) => u.side === side).map((u) => u.cell);
      const now = cells(shuffles[0]);
      if (now.some((cell) => !cells(start).includes(cell))) outside += 1;
      for (const cell of now) seen.add(`${side}${cell}`);
    }
    if (start.units.some((u, i) => u.cell !== shuffles[0].units[i].cell)) moved += 1;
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

test('three Stun Counters become a stun, a lost turn clears both, and Thick Coat shrugs off every debuff', () => {
  let stuns = 0;
  eachBeat((beat) => {
    for (const unit of beat.units) {
      const steady = unitDef(unit.id).passives.includes('thunder_charged');
      if (steady) assert.ok(!unit.status.stun);
      else assert.ok((unit.status.counter ?? 0) < TUNING.STUN_COUNTERS && (unit.status.stun ?? 0) <= 1);
      if (unit.id === 'scruffy') assert.deepEqual(Object.keys(unit.status).filter((key) => !STATUSES[key].good), []);
    }
    if (beat.type !== 'stunned') return;
    stuns += 1;
    if (beat.paralyzed || beat.shunted) return;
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
    const mates = previous.units.filter((u) => u.side === (beat.actor[0] === 'a' ? 0 : 1) && u.alive && !u.decoy && !u.minion && u.uid !== beat.actor);
    if (mates.length) assert.equal(share(mates.find((u) => u.uid === beat.target)), Math.min(...mates.map(share)));
    else assert.equal(beat.target, beat.actor);
    assert.ok(beat.hits.length && beat.hits.every((h) => (h.statuses.includes('reopened') || (h.heal > 0 && h.heal <= ENEMIES.mosstiff.hearts * 3)) && [beat.actor, beat.target].includes(h.uid)));
    assert.ok(!beat.units.find((u) => u.uid === beat.actor).status.heart);
  });
  assert.ok(heals > 100, `only ${heals} heals were seen`);
});

test('Spiked adds 4 Attack for every hit, up to 40', () => {
  const self = { atk: 80, might: 1, memo: {} };
  const attacks = Array.from({ length: 12 }, () => { PASSIVES.spiked.onStruck({ self }); return self.atk; });
  assert.deepEqual([attacks[0], attacks[8], attacks[9], attacks[11]], [84, 116, 120, 120]);
});

test('Ground Pound weakens everyone it hits and does not knock out', () => {
  let landed = 0; // Scruffy (b7) is left out: its Thick Fur blocks every debuff.
  for (let seed = 1; seed <= 60; seed += 1) {
    const teamB = [{ id: 'scruffy', cell: 7 }, { id: 'mosstiff', cell: 8 }, { id: 'bone_boar', cell: 9 }];
    const { beats } = simulate({ teamA: [{ id: 'fruit_punch', cell: 8 }, { id: 'dovey', cell: 5 }], teamB, seed });
    for (const beat of beats.filter((b) => b.type === 'impact' && b.special && b.actor === 'a8')) {
      const hit = beat.hits.filter((h) => h.uid[0] === 'b' && beat.units.find((u) => u.uid === h.uid).alive);
      for (const h of hit.filter((x) => x.uid !== 'b7')) { landed += 1; assert.ok(beat.units.find((u) => u.uid === h.uid).status.weaken, h.uid); }
    }
  }
  assert.ok(landed > 40);
});

test('Birthday Beam picks anyone standing, does no damage, and gives 5 buffs to an ally or 5 debuffs to an enemy', () => {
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
      assert.ok(new Set(landed).size === landed.length && (landed.length === 5 || (missed && landed.length === 4)), `${landed}`);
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
      // Ground Pound's Weaken changes damage too, so only hits without any other status count.
      if (duel[i - 1].units.some((u) => Object.keys(u.status).some((key) => key !== 'punch_drunk'))) return;
      hits[beat.round].push(evened(beat.hits.find((h) => h.uid === 'b8')));
    });
  }
  const mean = (list) => list.reduce((n, x) => n + x, 0) / list.length;
  const [one, three] = [1, 3].map((n) => (1 + n * TUNING.PUNCH_DRUNK) ** 2);
  assert.ok(Math.abs(mean(hits[3]) / mean(hits[1]) - three / one) < 0.05, `${mean(hits[1])} then ${mean(hits[3])}`);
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
  celeryHits(560, (hit, was, now) => {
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
      for (const hit of beat.hits) assert.ok(hit.ko || (hit.statuses.includes('paralyzed') && (hit.statuses.includes('counter') || hit.statuses.includes('stun'))), hit.uid);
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
  /** What Fluffy's bolt does to Dovey, with one ally or another beside her. */
  const bolt = (ally) => {
    let [sum, n] = [0, 0];
    watch([{ id: 'fluffy', cell: 1 }], [{ id: 'dovey', cell: 8, level: 4 }, { id: ally, cell: 7, level: 4 }], 250, (beat, previous) => {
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
  assert.ok(Math.abs(bolt('scruffy') / bolt('milk_truck') - 0.75) < 0.05);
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
  watch([{ id: 'fish_sticks', cell: 8 }, { id: 'lovey', cell: 7 }], [{ id: 'fuzzy', cell: 8, level: 3 }, { id: 'balto', cell: 7, level: 3 }], 120, (beat, previous) => {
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
    for (const h of beat.hits.filter((x) => x.uid[0] === 'b' && !x.ko)) assert.ok(h.statuses.includes('disoriented') && (h.statuses.includes('counter') || h.statuses.includes('stun')));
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

test('Caracalamity is frailer than Mad Cat, and is only down once its nine lives are gone', () => {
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
    assert.ok(left >= 1 && lives - left >= 1 && lives - left <= 6, `${lives} to ${left}`);
    lives = left;
    assert.equal(unitOf(previous, 'a2').hp, 1);
    assert.equal(now.hp, Math.round((now.maxHp * left) / 9));
    assert.equal(now.status.strength, (unitOf(previous, 'a2').status.strength ?? 0) + 1, 'it comes back angrier');
  });
  // A roll of 1 to 6 never takes all nine at once. After that it is down to luck: 1.03 more on average.
  assert.ok(falls > 300, `only ${falls}`);
  assert.ok(saved / falls > 1.8 && saved / falls < 2.4, `${(saved / falls).toFixed(2)} a fight, in ${fights}`);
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
    watch([{ id: 'fluffy', cell: 1 }], [{ id, cell, level: 5 }, ...(lovey ? [{ id: 'lovey', cell: lovey, level: 5 }] : [])], 90, (beat, previous) => {
      const hit = beat.type === 'impact' && !beat.special && beat.actor === 'a1' && !beat.stagnation.level && beat.hits.find((h) => h.uid === `b${cell}` && h.roll && !h.ko);
      // Lovey's own special weakens Fluffy, which would blur it.
      if (!hit || previous.units.find((u) => u.uid === 'a1').status.weaken) return;
      assert.equal(hit.statuses.includes('sheltered'), id === 'dovey' && beat.units.some((u) => u.id === 'lovey' && u.alive));
      if (lovey && !beat.units.some((u) => u.id === 'lovey' && u.alive)) return;
      sum += evened(hit); n += 1;
    });
    assert.ok(n > 40, `${id}: ${n}`);
    return sum / n;
  };
  const alone = taken('dovey', 1, null);
  assert.ok(Math.abs(taken('dovey', 1, 9) / alone - 0.9) < 0.03, 'apart');
  assert.ok(Math.abs(taken('dovey', 1, 4) / alone - 0.84) < 0.03, 'side by side');
  assert.ok(Math.abs(taken('mosstiff', 1, 4) / taken('mosstiff', 1, null) - 1) < 0.03, 'he does nothing for the others');
});

test('their attacks shield the other one, and her Heal Charges heal him too, twice as much side by side', () => {
  const seen = { 'Protecting Husband': 0, 'Protecting Wife': 0, 'Loving Wife': 0 };
  for (const [cells, times] of [[{ lovey: 8, dovey: 5 }, 2], [{ lovey: 9, dovey: 1 }, 1]]) {
    let most = 0;
    watch([{ id: 'lovey', cell: cells.lovey, level: 4 }, { id: 'dovey', cell: cells.dovey, level: 4 }, { id: 'milk_truck', cell: 7, level: 4 }], [{ id: 'fuzzy', cell: 8, level: 4 }, { id: 'fluffy', cell: 1, level: 4 }], 80, (beat) => {
      if (!(beat.name in seen)) return;
      const [hit] = beat.hits;
      const from = beat.units.find((u) => u.uid === beat.actor).id;
      const to = beat.units.find((u) => u.uid === hit.uid).id;
      assert.deepEqual([from, to], beat.name === 'Protecting Husband' ? ['lovey', 'dovey'] : ['dovey', 'lovey'], beat.name);
      seen[beat.name] += 1;
      if (beat.name !== 'Loving Wife') { assert.ok(hit.shield > 0 && !hit.heal); return; }
      if (!beat.stagnation.level) most = Math.max(most, hit.heal);
    });
    assert.equal(most, flat(statsAt(PETS.dovey, 4), PETS.dovey.hearts * times));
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
  let [bombs, stripped, bubbles] = [0, 0, 0];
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
        if (unit.alive && unit.id !== 'scruffy') assert.ok(unit.status.weaken && unit.status.vulnerable, unit.id);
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

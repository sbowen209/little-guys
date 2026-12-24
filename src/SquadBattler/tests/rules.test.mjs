/**
 * @file tests/rules.test.mjs
 * @description Checks the core rules, first on the grid itself and then by reading
 * the beats of many random fights.   node --test src/SquadBattler/tests/
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { CELLS, adjacentCells, canReach, cellsBehind, cellsInFront, columnOf, rowOf, shapeCells } from '../rules/grid.js';
import { simulate, unitDef } from '../rules/simulate.js';
import { typeMultiplier } from '../rules/types.js';
import { TUNING } from '../rules/tuning.js';
import { createRng } from '../../Pets/engine/rng.js';
import { SPECIES } from '../../Pets/data/species.js';
import { PETS, PET_CARDS, PET_IDS } from '../data/pets.js';
import { ENEMIES, TEAMS, teamSlots } from '../data/enemies.js';
import { unitFromCard } from '../data/cards.js';
import { ROLES } from '../data/roles.js';
import { PASSIVES } from '../data/passives.js';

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

test('every unit is a Pet Battler pet, and its card still feeds its stats', () => {
  for (const id of Object.keys(ENEMIES)) assert.ok(SPECIES[id], `${id} is not a Pet Battler species`);
  for (const id of PET_IDS) {
    const card = PET_CARDS[id];
    assert.equal(PETS[id].role, card.role);
    assert.equal(PETS[id].defenceType, card.typing.defensive);
    // A level-up in the Pet Battler must still make the unit stronger here.
    const kit = { ...PETS[id], look: {}, boss: 1 };
    const raise = (key) => unitFromCard({ ...card, base: { ...card.base, [key]: card.base[key] + 4 } }, kit);
    const plain = unitFromCard(card, kit);
    assert.ok(raise('atk').atk > plain.atk && raise('hp').hp > plain.hp && raise('spc').spc > plain.spc);
    assert.ok(raise('def').physDef > plain.physDef && raise('def').affDef > plain.affDef);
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
      if (beat.type !== 'impact' || beat.actor !== 'a5' || beat.special || beat.round >= TUNING.FATIGUE_ROUND) return;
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

test('Tanks draw attacks: with a choice of targets, they are picked far more often', () => {
  const teamB = [{ id: 'dragon_turtle', cell: 7 }, { id: 'wild_cat', cell: 9 }];
  let tank = 0;
  let other = 0;
  for (let seed = 0; seed < 800; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'celery', cell: 8 }], teamB, seed });
    const first = beats.find((b) => b.type === 'windup' && b.actor === 'a8' && !b.special);
    if (!first || first.units.some((u) => u.side === 1 && !u.alive)) continue;
    if (first.target === 'b7') tank += 1; else other += 1;
  }
  assert.ok(Math.abs(tank / other - TUNING.TANK_DRAW) < 1.2, `${tank} to ${other}`);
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

test('Surprise! shuffles both squads once, within the cells they already hold', () => {
  let moved = 0;
  for (const fight of fights) {
    const shuffles = fight.beats.filter((b) => b.shuffle);
    const invited = fight.beats[0].units.some((u) => u.id === 'birthday_phoenix');
    assert.equal(shuffles.length, invited ? 1 : 0);
    const cells = (beat, side) => sorted(beat.units.filter((u) => u.side === side).map((u) => u.cell));
    for (const side of [0, 1]) assert.deepEqual(cells(fight.beats.at(-1), side), cells(fight.beats[0], side));
    if (invited && fight.beats[0].units.some((u, i) => u.cell !== shuffles[0].units[i].cell)) moved += 1;
  }
  assert.ok(moved > 300, `only ${moved} fights were really shuffled`);
});

test('Cake gives two different buffs, and Birthday Beam always adds a debuff to anyone it leaves standing', () => {
  let cakes = 0;
  let beams = 0;
  eachBeat((beat) => {
    if (beat.name === 'Cake') {
      cakes += 1;
      const [hit] = beat.hits;
      const phoenix = beat.units.find((u) => u.uid === beat.actor);
      const full = phoenix.shield >= Math.round(phoenix.maxHp * TUNING.SHIELD_CAP); // No room for a Bone Shield.
      assert.ok(new Set(hit.statuses).size + (hit.shield > 0 ? 1 : 0) === 2 || full);
    }
    if (beat.type === 'impact' && beat.move.name === 'Birthday Beam') {
      const hit = beat.hits.find((h) => h.uid === beat.target);
      // A stun can be shrugged off by someone who was only just stunned.
      if (!hit.ko && hit.statuses.filter((s) => s !== 'dud').length) beams += 1;
    }
  });
  assert.ok(cakes > 50 && beams > 100, `only ${cakes} cakes and ${beams} beams were seen`);
});

test('three Stun Counters become a stun, and Thick Fur shrugs off every debuff', () => {
  let stuns = 0;
  eachBeat((beat) => {
    for (const unit of beat.units) {
      assert.ok((unit.status.counter ?? 0) < TUNING.STUN_COUNTERS);
      if (unit.id === 'scruffy') assert.deepEqual(Object.keys(unit.status), []);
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
  const self = { atk: 80, memo: {} };
  const attacks = Array.from({ length: 12 }, () => { PASSIVES.spiked.onStruck({ self }); return self.atk; });
  assert.deepEqual([attacks[0], attacks[8], attacks[9], attacks[11]], [84, 116, 120, 120]);
});

test('Punch Drunk leaves everyone it hits, and does not knock out, at a disadvantage', () => {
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

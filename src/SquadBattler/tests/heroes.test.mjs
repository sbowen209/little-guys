/**
 * @file tests/heroes.test.mjs
 * @description The Little Guys as units: what Shiva and Garou do is what their cards say, and nobody else changes.
 * node --test src/SquadBattler/tests/heroes.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { simulate, unitDef } from '../rules/simulate.js';
import { PICKABLE, cleanTeam, emptyTeam, putIn, spotFor } from '../rules/builder.js';
import { CELLS, adjacentCells, areAdjacent, depthOf, rowOf, shapeCells } from '../rules/grid.js';
import { newMatch } from '../rules/league.js';
import { TUNING } from '../rules/tuning.js';
import { HEROES, HERO_IDS } from '../data/heroes.js';
import { LORD_TEAMS } from '../data/lords.js';
import { MEASURED } from '../data/measured.js';
import { PASSIVES } from '../data/passives.js';
import { PETS, PET_IDS } from '../data/pets.js';
import { WILD_IDS } from '../data/enemies.js';
import { HERO_STATS } from '../data/stats.js';
import { STATUSES, isDebuff } from '../data/statuses.js';
import { moveEffects } from '../ui/describe.js';
import { LOOKS } from '../ui/looks.js';
import { flightOf, poseOf, shownAs } from '../ui/poses.js';
import { sweepOf } from '../ui/winds.js';
import { mixer } from './mixed.mjs';

/** Fights with `hero` in the first team, and `foe` in the other when there is one. */
const fightsWith = (hero, count, { foe, pool = WILD_IDS } = {}) => {
  const { drawTeams, shuffled, seed } = mixer(41);
  return Array.from({ length: count }, () => {
    const [own, enemy] = drawTeams(pool, [hero]);
    const seat = (ids) => { const cells = shuffled(CELLS); return ids.map((id, i) => ({ id, level: 1, cell: cells[i] })); };
    return simulate({ teamA: seat(own), teamB: seat(foe ? [foe, ...enemy.slice(1)] : enemy), seed: seed() });
  });
};
const unitIn = (beat, uid) => beat.units.find((u) => u.uid === uid);

test('every hero defends as Shadow, and still attacks as before', () => {
  for (const id of HERO_IDS) assert.equal(HEROES[id].defenceType, 'SHADOW', id);
  assert.deepEqual([HEROES.shiva, HEROES.garou].map(({ attack, special }) => [attack.type, special.type]), [['EARTH', 'EARTH'], ['AIR', 'AIR']]);
});

test('the Little Guys have a whole card, and are in no squad, team or list that is not made for them', () => {
  assert.deepEqual(HERO_IDS, Object.keys(HERO_STATS));
  const { drawTeams } = mixer(3);
  for (const [id, unit] of Object.entries(HEROES)) {
    assert.equal(unitDef(id), unit);
    for (const [key, value] of Object.entries(HERO_STATS[id].stats)) assert.equal(unit[key], value, `${id} ${key}`);
    assert.equal(unit.passives.length, 3);
    assert.equal(unit.passives.filter((key) => PASSIVES[key].legendary).length, 1);
    assert.ok(unit.about.length < 200 && unit.about.split('. ').length <= 2, `${id}: one or two sentences`);
    for (const move of [unit.attack, unit.special]) assert.ok(LOOKS[move.vfx], `${id}: ${move.vfx}`);
    assert.ok(![...PET_IDS, ...WILD_IDS].includes(id) && !MEASURED.pets[id]);
    assert.ok(!LORD_TEAMS.some(({ cells }) => Object.values(cells).includes(id)));
    assert.equal(drawTeams(WILD_IDS, [id])[0][0], id);
  }
  assert.ok(PET_IDS.every((id) => !PETS[id].hero));
  assert.match(moveEffects(HEROES.garou.special).join('. '), /spits each one out in another cell/);
  assert.match(moveEffects(HEROES.shiva.special).join('. '), /Once Transformed, it hits everyone in the target's row/);
  for (let seed = 1; seed < 30; seed += 1) assert.ok(!HERO_IDS.some((id) => JSON.stringify(newMatch(0, seed)).includes(id)), 'nobody draws one for the league');
});

test('a team has one Little Guy at most, and another takes its place', () => {
  assert.ok(HERO_IDS.every((id) => PICKABLE.includes(id)));
  assert.equal(TUNING.MAX_HEROES, 1);
  let team = putIn(putIn(emptyTeam('A'), 'balto', 7), 'shiva', 8);
  assert.equal(spotFor(team, 'garou'), 8, 'where Shiva stands');
  assert.deepEqual(putIn(team, 'garou', 5).cells, { 5: 'garou', 7: 'balto' });
  assert.deepEqual(putIn(team, 'garou', 7).cells, { 7: 'garou' });
  assert.deepEqual(putIn(team, 'shiva', 9).cells, { 7: 'balto', 9: 'shiva' }, 'not twice either');
  for (const [id, cell] of [['emboar', 1], ['syrup', 2], ['balto', 3]]) team = putIn(team, id, cell);
  assert.equal(putIn(team, 'emboar', 4), null, 'five is still the most');
  assert.deepEqual(Object.values(putIn(team, 'garou', spotFor(team, 'garou')).cells).sort(), ['balto', 'balto', 'emboar', 'garou', 'syrup']);
  assert.deepEqual(cleanTeam({ cells: { 1: 'shiva', 2: 'garou', 3: 'balto' }, ace: 'garou' }).cells, { 1: 'shiva', 3: 'balto' });
});

test('Shiva gets up at half health, then transformed in full health, and the third time she is out', () => {
  const seen = { up: 0, risen: 0, out: 0, twice: 0 };
  for (const { beats } of fightsWith('shiva', 90)) {
    const { uid, maxHp } = beats[0].units.find((u) => u.id === 'shiva');
    let falls = 0;
    beats.forEach((beat, i) => {
      const now = unitIn(beat, uid);
      if (!now.alive) { if (unitIn(beats[i - 1], uid).alive) { assert.equal(falls, 2); seen.out += 1; } return; }
      const own = beat.type === 'effect' && beat.actor === uid;
      if (own && beat.name === 'Not Done Yet') {
        assert.equal(falls, 0);
        assert.equal(now.hp, Math.round(now.maxHp / 2));
        assert.ok(!now.status.risen);
        assert.equal(shownAs(now).art, HEROES.shiva.art);
      } else if (own && beat.name === 'Transformed') {
        assert.equal(falls, 1);
        const was = unitIn(beats[i - 1], uid);
        assert.equal(now.hp, now.maxHp);
        assert.equal(now.maxHp, was.maxHp + Math.round(was.maxHp * TUNING.RISEN));
        assert.ok(now.maxHp >= maxHp * (1 + TUNING.RISEN) - 1);
        assert.equal(shownAs(now).art, HEROES.shiva.forms.risen.art);
      } else {
        if (falls === 2) assert.equal(now.status.risen, 1, 'for the rest of the fight');
        assert.equal(now.tallies.not_done_yet ?? 0, 2 - falls - (now.hp === 1 && (now.tallies.not_done_yet ?? 0) !== 2 - falls ? 1 : 0));
        return;
      }
      falls += 1;
      seen[falls === 1 ? 'up' : 'risen'] += 1;
      assert.deepEqual(Object.keys(now.status).filter((key) => isDebuff(key) && !STATUSES[key].lasting), [], 'every debuff that can be cleared is gone');
      assert.ok(beat.hits.some((h) => h.uid === uid), 'and it shows');
      assert.equal(poseOf(now, beat), falls === 1 ? 'rise' : 'ascend');
    });
    if (falls === 2) seen.twice += 1;
  }
  assert.ok(seen.up > 45 && seen.risen > 25 && seen.out > 5, JSON.stringify(seen));
  assert.ok(STATUSES.risen.kept);
});

test('Shiva goes for the most Attack in reach, no Tank gives her disadvantage, and her special grows with her', () => {
  const cleaves = { pierce: 0, row: 0 };
  let tanks = 0;
  for (const { beats } of fightsWith('shiva', 90)) {
    const { uid } = beats[0].units.find((u) => u.id === 'shiva');
    beats.forEach((beat, i) => {
      if (beat.actor !== uid || beat.type !== 'windup') return;
      const target = unitIn(beat, beat.target);
      const role = unitDef(target.id).role;
      if (role?.endsWith('TANK')) { tanks += 1; assert.equal(beat.edge, 0); }
      if (role === 'HEALER' || role === 'SUPPORT') assert.equal(beat.edge, 1, 'advantage stays');
      if (!beat.special) return;
      const shape = unitIn(beats[i - 1], uid).status.risen ? 'row' : 'pierce';
      assert.deepEqual(beat.cells, shapeCells(shape, target.cell));
      cleaves[shape] += 1;
    });
  }
  assert.ok(tanks > 30 && cleaves.pierce > 30 && cleaves.row > 10, JSON.stringify({ tanks, ...cleaves }));
  // With everyone in reach, whoever has the most Attack.
  const { beats } = simulate({ teamA: [{ id: 'shiva', cell: 8 }], teamB: [{ id: 'cerberus', cell: 7 }, { id: 'mosstiff', cell: 8 }, { id: 'scruffy', cell: 9 }], seed: 5 });
  const first = beats.filter((beat) => beat.type === 'windup' && beat.actor === 'a8' && !beat.special && !unitIn(beat, 'a8').status.taunt && unitIn(beat, 'b7').alive);
  assert.ok(first.length && first.every((beat) => beat.target === 'b7'));
});

test('Garou sweeps one row and then one column at the start of every round, with a Stun Counter for everyone there', () => {
  let [swept, both, stunned] = [0, 0, 0];
  for (const { beats, rounds } of fightsWith('garou', 60, { pool: WILD_IDS.filter((id) => !HEROES[id]) })) {
    const { uid } = beats[0].units.find((u) => u.id === 'garou');
    for (let round = 1; round <= rounds; round += 1) {
      const sweeps = beats.map((beat, i) => ({ beat, i })).filter(({ beat }) => beat.round === round && beat.actor === uid && beat.name === 'Master of the Winds');
      if (!sweeps.length) continue;
      assert.ok(sweeps.length === 2 || beats.at(-1).round === round, 'two a round');
      sweeps.forEach(({ beat, i }, n) => {
        assert.equal(beat.cells.length, 3);
        assert.equal(new Set(beat.cells.map(n ? depthOf : rowOf)).size, 1, n ? 'a column' : 'a row');
        const path = sweepOf(beat.cells);
        assert.equal(depthOf(path[0]), n ? depthOf(path[2]) : 2, 'a row is swept from its front');
        for (const hit of beat.hits) { const foe = unitIn(beat, hit.uid); if (foe.alive) assert.equal(poseOf(foe, beat), `whisked-${path.indexOf(foe.cell)}`); }
        assert.equal(beat.cellSide, 1);
        for (const foe of beats[i - 1].units.filter((u) => u.side === 1 && u.alive && !u.away && beat.cells.includes(u.cell))) {
          const hit = beat.hits.find((h) => h.uid === foe.uid);
          assert.ok(hit.damage + hit.blocked > 0);
          swept += 1;
          const was = foe.status.counter ?? 0;
          const now = unitIn(beat, foe.uid);
          if (!now.alive || foe.decoy || hit.statuses.some((word) => ['immune', 'returned'].includes(word))) continue;
          if (hit.statuses.includes('stun')) { assert.ok(was >= TUNING.STUN_COUNTERS - 1); stunned += 1; } else assert.equal(now.status.counter, was + 1);
          if (n && sweeps[0].beat.hits.some((h) => h.uid === foe.uid)) both += 1;
        }
      });
    }
  }
  assert.ok(swept > 500 && both > 50 && stunned > 50, `${swept}, ${both}, ${stunned}`);
});

test('the Tornado damages everyone, and spits each one out in another cell', () => {
  let [casts, moved, spared] = [0, 0, 0];
  for (const { beats } of fightsWith('garou', 80, { foe: 'jackalope' })) {
    const { uid } = beats[0].units.find((u) => u.id === 'garou');
    beats.forEach((beat, i) => {
      for (const side of [0, 1]) { const taken = beat.units.filter((u) => u.side === side && (u.alive || u.fading)).map((u) => u.cell); assert.equal(new Set(taken).size, taken.length, 'nobody shares a cell'); }
      if (beat.actor === uid && beat.type === 'impact' && beat.special) { casts += 1; assert.equal(beat.cells.length, 9); }
      if (beat.name !== 'Spat out') return;
      const before = beats[i - 1];
      for (const unit of before.units.filter((u) => u.side === 1 && u.alive && !u.away)) {
        const now = unitIn(beat, unit.uid);
        if (unit.id === 'jackalope') { assert.equal(now.cell, unit.cell, 'too quick for it'); spared += 1; continue; }
        assert.notEqual(now.cell, unit.cell, unit.id);
        assert.equal(poseOf(now, beat), 'spat');
        // From its own place in the tornado, where it was held a beat ago, to the cell it stands in now.
        const arena = { centre: () => ({ x: 5, y: 5, scale: 0 }), unit: () => ({ x: 2, y: 1 }) };
        const byUid = new Map(beat.units.map((u) => [u.uid, u]));
        assert.deepEqual(['swept', 'spat'].map((pose) => flightOf(now, pose, beat, byUid, arena)), ['0.0 0.0 3.0 4.0', '3.0 4.0 0.0 0.0']);
        moved += 1;
      }
    });
  }
  assert.ok(casts > 40 && moved > 100 && spared > 20, `${casts}, ${moved}, ${spared}`);
});

test('after a stun Garou attacks twice', () => {
  let [doubles, singles] = [0, 0];
  for (const { beats } of fightsWith('garou', 60)) {
    const { uid } = beats[0].units.find((u) => u.id === 'garou');
    beats.forEach((beat, i) => {
      if (beat.actor !== uid || beat.special || beat.type !== 'windup' || beat.again) return;
      // A road it crosses on the way comes in between.
      const ready = beats.slice(i - 3, i).some((b) => unitIn(b, uid).tallies?.pounce);
      // Either of the two can miss, and then it has no windup.
      const next = beats.slice(i + 1).find((b) => ['windup', 'miss'].includes(b.type) && b.actor === uid);
      if (next?.again) { assert.ok(ready); doubles += 1; } else if (!ready) singles += 1;
    });
  }
  assert.ok(doubles > 60 && singles > 60, `${doubles}, ${singles}`);
});

test('a gale sends whoever Garou hits to a cell next to it, or both take damage and a Stun Counter when someone is there', () => {
  const seen = { away: 0, into: 0, stunned: 0 };
  for (const { beats } of fightsWith('garou', 90)) {
    const { uid } = beats[0].units.find((u) => u.id === 'garou');
    beats.forEach((beat, i) => {
      if (beat.actor === uid && beat.type === 'impact' && !beat.special) {
        const target = unitIn(beat, beat.target);
        // Before the next blow, whatever else goes off first. Not for a decoy, nor for whoever that knocked out, nor when it cost Garou the last health.
        const rest = beats.slice(i + 1);
        const until = rest.findIndex((b) => ['windup', 'miss', 'stunned', 'round', 'roundEnd', 'end'].includes(b.type));
        const gusts = rest.slice(0, until).filter((b) => b.actor === uid && ['Blown away', 'Blown into'].includes(b.name));
        if (target.alive && !target.decoy && !target.away && unitIn(beat, uid).alive && rest[until]?.type !== 'end') assert.equal(gusts.length, 1, `${target.id}: ${rest.slice(0, until).map((b) => b.name)}`);
        else assert.ok(gusts.length <= 1);
      }
      if (beat.name === 'Blown away') {
        const [hit] = beat.hits;
        const [was, now] = [beats[i - 1], beat].map((b) => unitIn(b, hit.uid));
        assert.ok(adjacentCells(was.cell).includes(now.cell));
        assert.ok(!beats[i - 1].units.some((u) => u.side === was.side && u.alive && u.cell === now.cell), 'it was free');
        assert.equal(hit.damage, 0);
        assert.equal(poseOf(now, beat), 'flung');
        seen.away += 1;
      }
      if (beat.name !== 'Blown into') return;
      const [other, target] = beat.cells.map((cell) => beats[i - 1].units.find((u) => u.side === 1 && u.alive && !u.away && u.cell === cell));
      assert.ok(areAdjacent(other.cell, target.cell));
      for (const was of [other, target]) {
        const [hit, now] = [beat.hits.find((h) => h.uid === was.uid), unitIn(beat, was.uid)];
        assert.ok(hit.damage + hit.blocked > 0);
        assert.equal(now.cell, was.cell, 'nobody moves');
        if (!now.alive || was.decoy || hit.statuses.some((word) => ['immune', 'returned'].includes(word))) continue;
        if (hit.statuses.includes('stun')) seen.stunned += 1; else assert.equal(now.status.counter, (was.status.counter ?? 0) + 1);
      }
      seen.into += 1;
    });
  }
  assert.ok(seen.away > 100 && seen.into > 100 && seen.stunned > 20, JSON.stringify(seen));
});

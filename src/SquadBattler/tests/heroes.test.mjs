/**
 * @file tests/heroes.test.mjs
 * @description The Little Guys as units: what they do is what their cards say, and nobody else changes.
 * node --test src/SquadBattler/tests/heroes.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { simulate, unitDef } from '../rules/simulate.js';
import { PICKABLE, cleanTeam, emptyTeam, putIn, quarrelOver, spotFor } from '../rules/builder.js';
import { CELLS, adjacentCells, areAdjacent, canReach, depthOf, rowOf, shapeCells } from '../rules/grid.js';
import { newMatch } from '../rules/league.js';
import { TUNING } from '../rules/tuning.js';
import { HEROES, HERO_IDS } from '../data/heroes.js';
import { LORD_TEAMS } from '../data/lords.js';
import { MEASURED } from '../data/measured.js';
import { PASSIVES } from '../data/passives.js';
import { PETS, PET_IDS } from '../data/pets.js';
import { isTank } from '../data/roles.js';
import { WILD_IDS } from '../data/enemies.js';
import { HERO_STATS } from '../data/stats.js';
import { STATUSES, isDebuff } from '../data/statuses.js';
import { moveEffects } from '../ui/describe.js';
import { LOOKS } from '../ui/looks.js';
import { flightOf, poseOf, shownAs } from '../ui/poses.js';
import { sweepOf } from '../ui/winds.js';
import { mixer } from './mixed.mjs';

/** Fights with `hero` in the first team, and `foe` in the other when there is one. With `hp` that is all the health the hero has left, and `against` is the level of the others. */
const fightsWith = (hero, count, { foe, hp, against = 1, pool = WILD_IDS } = {}) => {
  const { drawTeams, shuffled, seed } = mixer(41);
  return Array.from({ length: count }, () => {
    const [own, enemy] = drawTeams(pool, [hero]);
    const seat = (ids, level = 1) => { const cells = shuffled(CELLS); return ids.map((id, i) => ({ id, level, cell: cells[i], ...(hp && id === hero && { carry: { hp } }) })); };
    return simulate({ teamA: seat(own), teamB: seat(foe ? [foe, ...enemy.slice(1)] : enemy, against), seed: seed() });
  });
};
const unitIn = (beat, uid) => beat.units.find((u) => u.uid === uid);

test('every hero defends as Shadow, and still attacks as before', () => {
  for (const id of HERO_IDS) assert.equal(HEROES[id].defenceType, 'SHADOW', id);
  assert.deepEqual(HERO_IDS.map((id) => [id, HEROES[id].attack.type, HEROES[id].special.type]), [['shiva', 'EARTH', 'EARTH'], ['garou', 'AIR', 'AIR'], ['renekton', 'WATER', 'WATER'], ['marinska', 'SHADOW', 'SHADOW'], ['remielle', 'EARTH', 'EARTH']]);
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
    for (const move of [unit.attack, unit.special, ...(unit.specials ?? [])]) assert.ok(LOOKS[move.vfx], `${id}: ${move.vfx}`);
    assert.ok(![...PET_IDS, ...WILD_IDS].includes(id) && !MEASURED.pets[id]);
    assert.ok(!LORD_TEAMS.some(({ cells }) => Object.values(cells).includes(id)));
    assert.equal(drawTeams(WILD_IDS, [id])[0][0], id);
  }
  assert.ok(PET_IDS.every((id) => !PETS[id].hero));
  assert.match(moveEffects(HEROES.garou.special).join('. '), /spits each one out in another cell/);
  assert.match(moveEffects(HEROES.shiva.specials[0]).join('. '), /Once Transformed, everyone in the column is bitten just as hard/);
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
  // Fish Sticks will not be on a team with Shiva, whoever of the two comes second, but takes her place, and goes with anybody else.
  const hers = putIn(emptyTeam('A'), 'shiva', 8);
  const his = putIn(putIn(emptyTeam('A'), 'balto', 7), 'fish_sticks', 5);
  assert.deepEqual([putIn(hers, 'fish_sticks', 5), putIn(his, 'shiva', 8)], [null, null]);
  assert.deepEqual([quarrelOver(hers, 'fish_sticks', 5), quarrelOver(his, 'shiva', 8), quarrelOver(his, 'garou', 8)], [['fish_sticks', 'shiva'], ['fish_sticks', 'shiva'], null]);
  assert.deepEqual([putIn(hers, 'fish_sticks', 8).cells, putIn(his, 'shiva', 5).cells, putIn(his, 'garou', 8).cells], [{ 8: 'fish_sticks' }, { 5: 'shiva', 7: 'balto' }, { 5: 'fish_sticks', 7: 'balto', 8: 'garou' }]);
  assert.deepEqual(cleanTeam({ cells: { 1: 'fish_sticks', 2: 'shiva', 3: 'balto' }, ace: 'fish_sticks' }).cells, { 2: 'shiva', 3: 'balto' }, 'and one that was kept from before leaves a gap');
});

test('Shiva gets up at half health, then transformed in full health, and the third time she is out', () => {
  const seen = { up: 0, risen: 0, out: 0, twice: 0 };
  for (const { beats } of fightsWith('shiva', 90, { against: 4 })) {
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

test('Shiva has no special charge: every turn she attacks, and then uses one of three specials, stronger once she is transformed', () => {
  const seen = { 'Feral Fangs': 0, 'Big Punch': 0, Pounce: 0, column: 0, several: 0, strength: 0, splash: 0, again: 0, left: 0 };
  const names = ['Feral Fangs', 'Big Punch', 'Pounce'];
  assert.deepEqual(HEROES.shiva.specials.map(({ name }) => name), names);
  assert.ok(HEROES.shiva.specials.every(({ type }) => type === 'EARTH'), 'no fire');
  for (const { beats } of [...fightsWith('shiva', 90), ...fightsWith('shiva', 90, { against: 4 })]) {
    const { uid } = beats[0].units.find((u) => u.id === 'shiva');
    let last = null;
    beats.forEach((beat, i) => {
      assert.equal(unitIn(beat, uid).charge, 0);
      if (beat.actor !== uid || !beat.special || beat.type !== 'windup') return;
      const was = unitIn(beats[i - 1], uid);
      const { name } = beat.move;
      const target = unitIn(beat, beat.target);
      if (!beat.again) {
        seen[name] += 1;
        assert.notEqual(name, last, 'never the same twice in a row');
        last = name;
        const mine = beats.slice(0, i).findLastIndex((b) => b.actor === uid && ['impact', 'miss'].includes(b.type));
        assert.ok(mine > 0 && !beats[mine].special && beats[mine].round === beat.round, 'after her basic attack of this turn');
      }
      if (name === 'Feral Fangs') {
        assert.deepEqual(beat.cells, shapeCells('column', target.cell));
        assert.equal(beat.move.spill, was.status.risen ? 1 : 0.6);
        seen[was.status.risen ? 'column' : 'several'] += 1;
        const bite = beats.slice(i).find((b) => b.type === 'impact' && b.actor === uid);
        // One Strength for each enemy it knocks out, for her next basic attack.
        const felled = bite.hits.filter((h) => h.uid[0] === 'b' && h.ko && !unitIn(bite, h.uid).decoy).length;
        if (felled && unitIn(bite, uid).alive) { assert.ok((unitIn(bite, uid).status.strength ?? 0) >= felled, 'and she is stronger for it'); seen.strength += 1; }
      }
      if (name === 'Big Punch') { assert.equal(beat.cells.length > 1, Boolean(was.status.risen)); if (was.status.risen) seen.splash += 1; }
      if (name === 'Pounce') {
        const real = beats[i - 1].units.filter((u) => u.side === 1 && u.alive && !u.away && !u.decoy && !u.minion);
        if (real.length) assert.equal(target.hp, Math.min(...real.map(({ hp }) => hp)), 'the weakest, wherever it stands');
        if (real.length < beats[i - 1].units.filter((u) => u.side === 1 && u.alive && !u.away).length && real.length) seen.left += 1;
        if (beat.again) { assert.ok(was.status.risen); seen.again += 1; }
      }
    });
  }
  const all = names.reduce((n, name) => n + seen[name], 0);
  for (const name of names) assert.ok(Math.abs(seen[name] / all - 1 / 3) < 0.07, JSON.stringify(seen));
  assert.ok(all > 500 && seen.column > 20 && seen.several > 60 && seen.strength > 20 && seen.splash > 20 && seen.again > 5 && seen.left > 5, JSON.stringify(seen));
});

test('whoever the Big Punch sends its target into is only stunned once Shiva is transformed', () => {
  const seen = { base: 0, risen: 0 };
  for (const { beats } of [...fightsWith('shiva', 90), ...fightsWith('shiva', 90, { against: 4 })]) {
    const { uid } = beats[0].units.find((u) => u.id === 'shiva');
    for (const beat of beats.filter((b) => b.actor === uid && b.name === 'Knocked into')) {
      const isRisen = Boolean(unitIn(beat, uid).status.risen);
      const [hit] = beat.hits;
      assert.ok(hit.damage + hit.blocked > 0);
      if (!isRisen) assert.ok(!hit.statuses.includes('stun'), 'not before');
      else if (hit.statuses.includes('stun')) seen.risen += 1;
      if (!isRisen) seen.base += 1;
    }
  }
  assert.ok(seen.base > 20 && seen.risen > 5, JSON.stringify(seen));
  const [, punch] = HEROES.shiva.specials;
  assert.match(moveEffects(punch).join('. '), /is hit with 22 power(\.|$)/);
  assert.match(moveEffects(punch).join('. '), /Once Transformed, .*hit twice as hard and stunned/);
});

test('a Taunt or a Shunt costs Shiva her special of that turn, and no more', () => {
  for (const [key, on] of [['shunt', 1], ['taunt', { amount: 1, source: 'b8' }]]) for (let seed = 1; seed <= 20; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'shiva', cell: 8, level: 5, gifts: { [key]: on } }], teamB: [{ id: 'milk_truck', cell: 8, level: 5 }, { id: 'milk_truck', cell: 7, level: 5 }], seed });
    const turns = [1, 2].map((round) => beats.filter((beat) => beat.round === round && beat.actor === 'a8' && ['windup', 'stunned'].includes(beat.type)));
    assert.deepEqual(turns[0].map((beat) => (beat.shunted ? 'shunted' : Boolean(beat.special))), key === 'shunt' ? [false, 'shunted'] : [false], key);
    assert.deepEqual(turns[1].slice(0, 2).map((beat) => Boolean(beat.special)), [false, true]);
  }
});

test('Garou sweeps one row and then one column at the start of every round, with one Stun Counter for everyone there, also when both hit them', () => {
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
        for (const hit of beat.hits) { const foe = unitIn(beat, hit.uid); if (foe.alive || hit.ko) assert.equal(poseOf(foe, beat), `${hit.ko ? 'taken' : 'whisked'}-${path.indexOf(foe.cell)}`); }
        assert.equal(beat.cellSide, 1);
        for (const foe of beats[i - 1].units.filter((u) => u.side === 1 && u.alive && !u.away && beat.cells.includes(u.cell))) {
          const hit = beat.hits.find((h) => h.uid === foe.uid);
          assert.ok(hit.damage + hit.blocked > 0);
          swept += 1;
          const was = foe.status.counter ?? 0;
          const now = unitIn(beat, foe.uid);
          if (!now.alive || foe.decoy || hit.statuses.some((word) => ['immune', 'returned'].includes(word))) continue;
          // The friend, 31 December 2026: never more than one a round from him.
          if (n && sweeps[0].beat.cells.includes(beats[sweeps[0].i - 1].units.find((u) => u.uid === foe.uid)?.cell)) { both += 1; assert.ok(!hit.statuses.some((word) => ['counter', 'stun'].includes(word))); assert.equal(now.status.counter ?? 0, was); continue; }
          if (hit.statuses.includes('stun')) { assert.ok(was >= TUNING.STUN_COUNTERS - 1); stunned += 1; } else assert.equal(now.status.counter, was + 1);
        }
      });
    }
  }
  assert.ok(swept > 500 && both > 50 && stunned > 50, `${swept}, ${both}, ${stunned}`);
});

test('the Tornado damages everyone, and spits each one out in another cell', () => {
  let [casts, moved, spared, gone] = [0, 0, 0, 0];
  for (const { beats } of fightsWith('garou', 80, { foe: 'jackalope' })) {
    const { uid } = beats[0].units.find((u) => u.id === 'garou');
    beats.forEach((beat, i) => {
      for (const side of [0, 1]) { const taken = beat.units.filter((u) => u.side === side && (u.alive || u.fading)).map((u) => u.cell); assert.equal(new Set(taken).size, taken.length, 'nobody shares a cell'); }
      if (beat.actor === uid && beat.type === 'impact' && beat.special) {
        casts += 1;
        assert.equal(beat.cells.length, 9);
        // Nothing comes between: whatever a knockout sets off waits until everyone is down again.
        const swept = beat.units.filter((u) => poseOf(u, beat) === 'swept').length;
        assert.ok(beats[i + 1].name === 'Spat out' || !swept || !beats.slice(i + 1).some((b) => b.name === 'Spat out' && beats.indexOf(b) < i + 6), `${beats[i + 1].name ?? beats[i + 1].type}`);
        for (const hit of beat.hits.filter((h) => h.ko && h.uid[0] === 'b')) { assert.equal(poseOf(unitIn(beat, hit.uid), beat), 'swallowed'); gone += 1; if (beats[i + 1].name === 'Spat out') assert.ok(!beats[i + 1].units.some((u) => u.side === 1 && u.alive && u.cell === unitIn(beat, hit.uid).cell && u.id !== 'jackalope'), 'nobody comes down where it stood'); }
      }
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
        assert.deepEqual(['swept', 'swallowed', 'spat'].map((pose) => flightOf(now, pose, beat, byUid, arena)), ['0.0 0.0 3.0 4.0', '0.0 0.0 3.0 4.0', '3.0 4.0 0.0 0.0']);
        moved += 1;
      }
    });
  }
  assert.ok(casts > 40 && moved > 100 && spared > 20 && gone > 20, `${casts}, ${moved}, ${spared}, ${gone}`);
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

/* ── RENEKTON ────────────────────────────────────────────────────── */

const minesOf = (beat) => beat.mines ?? [];
const foesAt = (beat, cell, side = 1) => beat.units.find((u) => u.side === side && u.alive && !u.away && u.cell === cell);

test('Renekton begins with two sea mines in free enemy cells, or as many as there is room for', () => {
  for (const { beats } of fightsWith('renekton', 40)) {
    const at = beats.findIndex((beat) => beat.name === 'Minefield');
    const laid = minesOf(beats[at]);
    assert.equal(laid.length, 2);
    assert.equal(new Set(laid.map(({ cell }) => cell)).size, 2);
    for (const { side, cell } of laid) { assert.equal(side, 1); assert.ok(!foesAt(beats[at], cell), 'an open square'); }
  }
  const full = (n) => CELLS.slice(0, n).map((cell) => ({ id: 'scruffy', cell }));
  for (const [there, room] of [[8, 1], [9, 0]]) {
    const { beats } = simulate({ teamA: [{ id: 'renekton', cell: 8 }], teamB: full(there), seed: 4 });
    assert.equal(minesOf(beats.find((beat) => beat.name === 'Minefield') ?? {}).length, room);
  }
});

test('a mine goes off under whoever ends up on it, once, and does far more than a basic attack', () => {
  let [blown, basic, basics, mined] = [0, 0, 0, 0];
  for (const { beats } of fightsWith('renekton', 90)) {
    const { uid } = beats[0].units.find((u) => u.id === 'renekton');
    beats.forEach((beat, i) => {
      if (beat.actor === uid && beat.type === 'impact' && !beat.special) for (const hit of beat.hits.filter((h) => h.uid === beat.target)) { basic += hit.damage + hit.blocked; basics += 1; }
      if (beat.type !== 'end' && i && beats[i + 1]) {
        // Nobody stands on one for longer than it takes to show how they got there.
        const on = minesOf(beat).filter(({ side, cell }) => foesAt(beat, cell, side));
        if (on.length && beats[i + 1].type !== 'end') assert.ok(beats.slice(i + 1, i + 6).some((next) => next.name === 'Sea Mine' || next.type === 'end'), `${beat.type} ${beat.name}`);
      }
      if (beat.name !== 'Sea Mine') return;
      const [was, now] = [minesOf(beats[i - 1]), minesOf(beat)];
      assert.ok(now.length < was.length);
      for (const cell of beat.cells) { const foe = foesAt(beats[i - 1], cell); assert.ok(foe); const hit = beat.hits.find((h) => h.uid === foe.uid); assert.ok(hit.damage + hit.blocked > 0); mined += hit.damage + hit.blocked; blown += 1; }
    });
  }
  assert.ok(blown > 60, `${blown}`);
  assert.ok(mined / blown > 2.5 * (basic / basics), `${(mined / blown).toFixed(0)} next to ${(basic / basics).toFixed(0)}`);
});

test('whoever stands next to a mine that goes off takes half of it', () => {
  // Knocked back from the front cell of the middle row into one, with others round that.
  let [direct, beside, far] = [[], [], 0];
  for (let seed = 1; seed <= 400; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'renekton', cell: 8 }], teamB: [{ id: 'milk_truck', cell: 8 }, { id: 'milk_truck', cell: 4 }, { id: 'milk_truck', cell: 3 }, { id: 'milk_truck', cell: 7 }], seed });
    beats.forEach((beat, i) => {
      if (beat.name !== 'Sea Mine' || beat.cells.length > 1) return;
      const was = beats[i - 1].units.filter((u) => u.side === 1 && u.alive && !u.away);
      for (const foe of was) {
        const hit = beat.hits.find((h) => h.uid === foe.uid);
        const done = hit ? hit.damage + hit.blocked : 0;
        if (foe.cell === beat.cells[0]) direct.push(done); else if (areAdjacent(foe.cell, beat.cells[0])) { assert.ok(done > 0); assert.equal(poseOf(unitIn(beat, foe.uid), beat), hit.ko ? 'fall' : 'hurt'); beside.push(done); } else { assert.equal(done, 0); far += 1; }
      }
    });
  }
  const mean = (list) => list.reduce((n, one) => n + one, 0) / list.length;
  assert.ok(direct.length > 60 && beside.length > 60 && far > 20, `${direct.length}, ${beside.length}, ${far}`);
  assert.ok(Math.abs(mean(beside) / mean(direct) - TUNING.SEA_SPLASH) < 0.08, `${mean(beside)} next to ${mean(direct)}`);
});

test('no debuff sticks to Renekton, and every round begins with a Block for him if he has none left', () => {
  let [blocks, kept, still] = [0, 0, 0];
  for (const { beats, rounds } of fightsWith('renekton', 50)) {
    const { uid } = beats[0].units.find((u) => u.id === 'renekton');
    for (const beat of beats) for (const key of Object.keys(unitIn(beat, uid).status)) assert.ok(!isDebuff(key), key);
    kept += beats.filter((beat) => beat.hits.some((h) => h.uid === uid && h.statuses.includes('immune'))).length;
    assert.ok(!beats.some((beat) => beat.type === 'stunned' && beat.actor === uid), 'he never loses a turn');
    for (let round = 1; round <= rounds; round += 1) {
      const own = beats.filter((beat) => beat.round === round && beat.actor === uid && beat.name === 'Thick Hide');
      const i = beats.findIndex((beat) => beat.round === round && beat.type === 'round');
      if (i < 0 || !unitIn(beats[i], uid).alive || beats[i].units.filter((u) => u.uid === uid && u.away).length) continue;
      const had = unitIn(beats[own.length ? beats.indexOf(own[0]) - 1 : i], uid).status.block ?? 0;
      assert.equal(own.length, had ? 0 : 1, `round ${round}, with ${had}`);
      if (had) still += 1; else { blocks += 1; assert.equal(unitIn(own[0], uid).status.block, 1); }
    }
  }
  assert.ok(blocks > 100 && still > 5 && kept > 60, `${blocks}, ${still}, ${kept}`);
});

test('Renekton knocks whoever he hits one step away along the line between them', () => {
  const pushed = (from, to) => {
    // Alone against somebody who cannot move by itself, from every cell to every other.
    for (let seed = 1; seed < 40; seed += 1) {
      const { beats } = simulate({ teamA: [{ id: 'renekton', cell: from }], teamB: [{ id: 'milk_truck', cell: to }], seed });
      const i = beats.findIndex((beat) => beat.type === 'impact' && beat.actor === `a${from}` && !beat.special);
      if (i > 0) return beats[i + 1].name === 'Knocked back' ? beats[i + 1].cells[0] : null;
    }
    return undefined;
  };
  // The enemy frontline is 7 8 9 and its backline 1 2 3. Straight back in the same row, and at an angle from another one.
  assert.equal(pushed(8, 8), 5);
  assert.equal(pushed(7, 8), 6, 'from above it goes back and down');
  assert.equal(pushed(9, 8), 4, 'from below it goes back and up');
  assert.equal(pushed(8, 7), 4, 'at the edge it slides along: straight back');
  assert.equal(pushed(8, 2), null, 'with the wall behind it nothing happens');
  assert.equal(pushed(7, 5), 3, 'and so on, one cell further back');
  assert.equal(pushed(9, 5), 1);
  assert.equal(pushed(7, 2), null, 'three columns to one row is as good as straight');
  assert.equal(pushed(1, 8), 5, 'from far away the angle is too small to matter');
  let moves = 0;
  for (const { beats } of fightsWith('renekton', 60)) beats.forEach((beat, i) => {
    if (beat.name !== 'Knocked back') return;
    const [hit] = beat.hits;
    const [was, now] = [beats[i - 1], beat].map((b) => unitIn(b, hit.uid));
    assert.ok(Math.abs(rowOf(was.cell) - rowOf(now.cell)) <= 1 && depthOf(was.cell) - depthOf(now.cell) <= 1 && depthOf(now.cell) <= depthOf(was.cell));
    assert.ok(!foesAt(beats[i - 1], now.cell), 'it was free');
    assert.equal(poseOf(now, beat), 'knocked');
    moves += 1;
  });
  assert.ok(moves > 100, `${moves}`);
});

test('the Tidal Wave hits every enemy, takes the mines the way that makes the most of them, and lays new ones until there are two', () => {
  const seen = { waves: 0, carried: 0, blown: 0, more: 0, wiser: 0, ways: new Set() };
  /** What a wave this way is worth: the mines it sets off, and half for everyone next to each. Worked out apart from the engine. */
  const worthOf = (beat, [row, depth]) => {
    const step = (cell) => { const [r, d] = [rowOf(cell) + row, depthOf(cell) + depth]; return r < 0 || r > 2 || d < 0 || d > 2 ? null : d * 3 + r + 1; };
    const lies = new Set(minesOf(beat).map(({ cell }) => cell));
    let worth = 0;
    for (const cell of [...lies].sort((a, b) => (rowOf(b) - rowOf(a)) * row + (depthOf(b) - depthOf(a)) * depth)) {
      lies.delete(cell);
      let at = cell;
      while (step(at) && !lies.has(step(at)) && !foesAt(beat, step(at))) at = step(at);
      if (step(at) && foesAt(beat, step(at))) worth += 1 + TUNING.SEA_SPLASH * beat.units.filter((u) => u.side === 1 && u.alive && !u.away && areAdjacent(u.cell, step(at))).length;
      else lies.add(at);
    }
    return worth;
  };
  for (const { beats } of fightsWith('renekton', 110)) {
    const { uid } = beats[0].units.find((u) => u.id === 'renekton');
    beats.forEach((beat, i) => {
      if (beat.actor !== uid || beat.type !== 'impact' || !beat.special) return;
      seen.waves += 1;
      const { row, depth } = beat.flow;
      assert.equal(Math.abs(row) + Math.abs(depth), 1, 'one of the four ways');
      seen.ways.add(`${row}${depth}`);
      const worths = [[1, 0], [-1, 0], [0, 1], [0, -1]].map((way) => worthOf(beat, way));
      assert.equal(worthOf(beat, [row, depth]), Math.max(...worths), 'no other way would have been better');
      if (new Set(worths).size > 1) seen.wiser += 1;
      const before = beats[i - 1];
      for (const foe of before.units.filter((u) => u.side === 1 && u.alive && !u.away)) if (foe.id !== 'jackalope') assert.ok(beat.hits.some((h) => h.uid === foe.uid), foe.id);
      const rest = beats.slice(i + 1);
      const until = rest.findIndex((b) => ['windup', 'round', 'roundEnd', 'end', 'stunned', 'miss'].includes(b.type));
      const after = rest.slice(0, until);
      if (rest[until]?.type === 'end') return;
      const carry = after.find((b) => b.name === 'Carried by the tide');
      assert.equal(Boolean(carry), minesOf(beat).length > 0);
      if (carry) {
        const next = (cell) => { const [r, d] = [rowOf(cell) + row, depthOf(cell) + depth]; return r < 0 || r > 2 || d < 0 || d > 2 ? null : d * 3 + r + 1; };
        for (const mine of minesOf(carry)) {
          let cell = minesOf(beat).find(({ id }) => id === mine.id).cell;
          while (cell !== mine.cell) { cell = next(cell); assert.ok(cell, 'only the way of the wave'); if (cell !== mine.cell) assert.ok(!foesAt(carry, cell), 'never through anybody'); }
          const ahead = next(mine.cell);
          assert.ok(foesAt(carry, mine.cell) || !ahead || minesOf(carry).some((other) => other !== mine && other.cell === ahead), 'until an enemy, the edge or another mine');
        }
        const struck = minesOf(carry).filter(({ cell }) => foesAt(carry, cell));
        const bang = after.find((b) => b.name === 'Sea Mine');
        assert.equal(Boolean(bang), struck.length > 0);
        seen.carried += 1;
        seen.blown += struck.length;
      }
      const more = after.find((b) => b.name === 'More mines');
      if (more) { const kept = minesOf(after[after.indexOf(more) - 1] ?? beat).length; assert.ok(more.cells.length === 2 - kept || CELLS.filter((cell) => !foesAt(more, cell)).length < 5, 'as many as there are missing'); assert.ok(more.cells.every((cell) => !foesAt(more, cell))); seen.more += 1; }
    });
  }
  assert.ok(seen.waves > 60 && seen.carried > 25 && seen.blown > 10 && seen.more > 40 && seen.wiser > 20 && seen.ways.size === 4, JSON.stringify({ ...seen, ways: [...seen.ways] }));
  assert.match(moveEffects(HEROES.renekton.special).join('. '), /mine/i);
});

/* ── MARINSKA ────────────────────────────────────────────────────── */

test('Marinska is not there as the fight starts: the pool hurts every enemy, once, and she comes down out of it with all of that as health', () => {
  let healed = 0;
  // She goes into some of them hurt, as she can in the Swamp.
  for (const { beats } of [...fightsWith('marinska', 60), ...fightsWith('marinska', 60, { hp: 200 })]) {
    const { uid } = beats[0].units.find((u) => u.id === 'marinska');
    const at = beats.findIndex((beat) => beat.name === 'Pool of Blood');
    const [before, pool, down] = beats.slice(at - 1, at + 2);
    assert.deepEqual([at, before.type, down.name, pool.actor, down.actor], [1, 'round', 'Descends', uid, uid], 'before anything else happens');
    assert.equal(beats.filter(({ name }) => ['Pool of Blood', 'Descends'].includes(name)).length, 2, 'in the first round, and never again');
    beats.forEach((beat, i) => assert.equal(Boolean(unitIn(beat, uid).entering), i <= at));
    assert.deepEqual([before, pool, down].map((beat) => poseOf(unitIn(beat, uid), beat)), ['gone', 'gone', 'descend']);
    for (const foe of before.units.filter((u) => u.side === 1 && !u.decoy)) assert.ok(pool.hits.some((h) => h.uid === foe.uid && h.damage + h.blocked > 0));
    assert.ok(pool.hits.every((h) => h.uid !== uid));
    const done = pool.hits.reduce((n, h) => n + Math.min(h.damage, unitIn(before, h.uid).hp) + h.blocked, 0);
    const [was, now] = [unitIn(pool, uid), unitIn(down, uid)];
    assert.equal(now.hp, Math.min(now.maxHp, was.hp + done), 'every bit of it');
    if (now.hp > was.hp) healed += 1;
  }
  assert.equal(healed, 60);
});

test('two of them can meet, and a pool can win a fight before anybody has a turn', () => {
  const { beats } = simulate({ teamA: [{ id: 'marinska', cell: 2 }], teamB: [{ id: 'marinska', cell: 2 }], seed: 3 });
  assert.deepEqual(beats.slice(1, 5).map(({ name }) => name), ['Pool of Blood', 'Descends', 'Pool of Blood', 'Descends']);
  const short = simulate({ teamA: [{ id: 'marinska', cell: 2, level: 5 }], teamB: [{ id: 'fuzzy', cell: 8, carry: { hp: 1, memo: {}, status: {} } }], seed: 3, swamp: true });
  assert.deepEqual([short.winner, ...short.beats.map(({ type, name }) => name ?? type)], [0, 'round', 'Pool of Blood', 'Descends', 'end']);
});

test('in the backline no puddle and no sea mine gets to Marinska, and anywhere else they do', () => {
  const seen = { over: 0, into: 0, mined: 0, spared: 0 };
  for (let seed = 1; seed <= 260; seed += 1) {
    // Everywhere she can be sent there is a puddle. Or she stands in the front line on her own, and is knocked back over the mines.
    const alone = seed % 2 === 0;
    const uid = alone ? 'a8' : 'a2';
    const puddles = alone ? [] : [1, 3, 4, 5, 6, 7, 9].map((cell) => ({ side: 0, cell, kind: 'poison', harm: 5, stacks: 1 }));
    const { beats } = simulate({ teamA: alone ? [{ id: 'marinska', cell: 8, level: 5 }] : [{ id: 'marinska', cell: 2, level: 5 }, { id: 'syrup', cell: 8 }], teamB: [{ id: alone ? 'renekton' : 'garou', cell: 8 }, { id: 'fuzzy', cell: 5 }], seed, swamp: true, puddles });
    beats.forEach((beat, i) => {
      const [was, now] = [beats[i - 1], beat].map((b) => b && unitIn(b, uid));
      if (!i || !now.alive) return;
      const hit = beat.hits.find((h) => h.uid === uid);
      const wet = (b, cell) => Boolean(b.puddles?.some((one) => one.side === 0 && one.cell === cell));
      if (was.cell !== now.cell && wet(beats[i - 1], now.cell)) {
        const high = now.cell <= 3;
        assert.equal(Boolean(hit?.statuses.includes('waded')), !high);
        assert.equal(wet(beat, now.cell), high, 'one she is over stays where it is');
        seen[high ? 'over' : 'into'] += 1;
      }
      if (now.cell <= 3 && beat.mines?.some((mine) => mine.side === 0 && mine.cell === now.cell)) seen.spared += 1;
      if (beat.name === 'Sea Mine' && hit) { assert.ok(was.cell > 3); seen.mined += 1; }
    });
  }
  assert.ok(seen.over > 10 && seen.into > 10 && seen.mined > 10 && seen.spared > 10, JSON.stringify(seen));
});

test('a basic attack of Marinska gives her some health back', () => {
  let sips = 0;
  for (const { beats } of fightsWith('marinska', 60)) beats.forEach((beat, i) => {
    if (beat.name !== 'Blood Drinker') return;
    assert.ok(beat.hits.length === 1 && beat.hits[0].uid === beat.actor);
    if (beat.hits[0].heal) { assert.ok(unitIn(beat, beat.actor).hp > unitIn(beats[i - 1], beat.actor).hp); sips += 1; }
  });
  assert.ok(sips > 90, `${sips}`);
});

test('in the backline Marinska dodges 5 in 6 basic melee attacks and 1 in 6 others, specials too, and nothing anywhere else', () => {
  const chance = (cell, move, basic = true) => PASSIVES.airborne.dodge({ self: { cell }, move, basic });
  const [bite, shot, cleave] = [{ attack: 'melee', shape: 'single' }, { attack: 'ranged', shape: 'single' }, { attack: 'melee', shape: 'row' }];
  for (const cell of [1, 2, 3]) assert.deepEqual([bite, shot, cleave].map((move) => chance(cell, move)), [5 / 6, 1 / 6, 1 / 6]);
  assert.deepEqual([bite, shot, cleave].map((move) => chance(2, move, false)), [1 / 6, 1 / 6, 1 / 6], 'a special');
  for (const cell of [4, 5, 6, 7, 8, 9]) for (const basic of [true, false]) assert.deepEqual([bite, shot, cleave].map((move) => chance(cell, move, basic)), [0, 0, 0]);
  // And in fights: alone in the backline, against somebody with a plain bite, and somebody with a melee special on one target.
  const seen = { dodged: 0, all: 0 };
  const special = { dodged: 0, all: 0 };
  for (const [foe, tally, seeds] of [['balto', seen, 60], ['fuzzy', special, 500]]) for (let seed = 1; seed <= seeds; seed += 1) {
    if (tally === special) assert.deepEqual([unitDef(foe).special.attack, unitDef(foe).special.shape], ['melee', 'single']);
    const { beats } = simulate({ teamA: [{ id: 'marinska', cell: 2 }], teamB: [{ id: foe, cell: 8, ...(tally === special && { carry: { charge: 100 } }) }], seed });
    for (const beat of beats) if (beat.type === 'impact' && beat.actor === 'b8' && Boolean(beat.special) === (tally === special)) { const hit = beat.hits.find((h) => h.uid === 'a2'); if (!hit) continue; tally.all += 1; tally.dodged += Number(hit.statuses.includes('dodged')); }
  }
  assert.ok(seen.all > 200 && Math.abs(seen.dodged / seen.all - 5 / 6) < 0.07, JSON.stringify(seen));
  assert.ok(special.all > 300 && Math.abs(special.dodged / special.all - 1 / 6) < 0.06, JSON.stringify(special));
});

test('Blood Rain falls on everyone at once and for three more rounds, and she drinks half of it', () => {
  const seen = { casts: 0, rains: 0, full: 0, shared: 0 };
  for (const { beats } of fightsWith('marinska', 90)) {
    const { uid } = beats[0].units.find((u) => u.id === 'marinska');
    let left = 0;
    beats.forEach((beat, i) => {
      if (beat.actor !== uid) return;
      if (beat.type === 'impact' && beat.special) {
        seen.casts += 1;
        for (const foe of beats[i - 1].units.filter((u) => u.side === 1 && u.alive && !u.away)) assert.ok(beat.hits.some((h) => h.uid === foe.uid));
        assert.ok(beat.weather.some((storm) => storm.blood && storm.left === 3));
        left = 3;
      }
      if (beat.type !== 'storm') return;
      left -= 1;
      assert.ok(left >= 0, 'three rounds');
      assert.equal(beat.bolts, undefined, 'no lightning in it');
      const foes = beats[i - 1].units.filter((u) => u.side === 1 && u.alive && !u.away);
      for (const foe of foes) assert.ok(beat.hits.some((h) => h.uid === foe.uid));
      assert.equal(beat.lances.length, beat.full ? foes.length : 1);
      if (beat.full) seen.full += 1;
      if (beat.hits.some((h) => h.uid !== uid && h.uid[0] === 'a' && h.heal)) seen.shared += 1;
      seen.rains += 1;
    });
  }
  assert.ok(seen.casts > 90 && seen.rains > 180 && seen.shared > 15, JSON.stringify(seen));
  assert.doesNotMatch(moveEffects(HEROES.marinska.special).join('. '), /lightning|undefined|NaN/);
});

test('after Blood Rain Marinska is back in her backline, in her own row if that is free, when there is room', () => {
  const seen = { back: 0, own: 0, full: 0, there: 0 };
  for (const { beats } of fightsWith('marinska', 160)) {
    const { uid } = beats[0].units.find((u) => u.id === 'marinska');
    beats.forEach((beat, i) => {
      if (beat.actor !== uid || beat.type !== 'impact' || !beat.special) return;
      const was = unitIn(beat, uid);
      const free = [1, 2, 3].filter((cell) => !beat.units.some((u) => u.side === 0 && (u.alive || u.fading) && u.cell === cell));
      const rest = beats.slice(i + 1);
      const flight = rest.slice(0, rest.findIndex((b) => ['windup', 'round', 'roundEnd', 'end', 'stunned', 'miss'].includes(b.type))).find((b) => b.name === 'Takes to the air');
      if (depthOf(was.cell) === 0) { assert.ok(!flight); seen.there += 1; return; }
      if (!flight) { if (!free.length) seen.full += 1; else assert.ok(!was.alive || rest.some((b, n) => n < 12 && b.type === 'end') || !unitIn(rest[0], uid).alive, 'there was room'); return; }
      const now = unitIn(flight, uid);
      assert.equal(depthOf(now.cell), 0);
      assert.equal(poseOf(now, flight), 'soar');
      if (free.includes(rowOf(was.cell) + 1)) { assert.equal(rowOf(now.cell), rowOf(was.cell)); seen.own += 1; }
      seen.back += 1;
    });
  }
  assert.ok(seen.back > 40 && seen.own > 20 && seen.there > 10, JSON.stringify(seen));
});

/* ── REMIELLE ────────────────────────────────────────────────────── */

test('Remielle rises as the fight starts, comes down below 100 health, and stays down', () => {
  const seen = { up: 0, down: 0, healed: 0 };
  const { fights, uidOf } = { fights: fightsWith('remielle', 90, { hp: 150 }), uidOf: ({ beats }) => beats[0].units.find((u) => u.id === 'remielle').uid };
  for (const fight of fights) {
    const uid = uidOf(fight);
    let isDown = false;
    fight.beats.forEach((beat, i) => {
      const now = unitIn(beat, uid);
      if (beat.name === 'Ram Force') { seen.up += 1; assert.equal(poseOf(now, beat), 'levitate'); assert.equal(shownAs(fight.beats[i - 1].units.find((u) => u.uid === uid)).art, HEROES.remielle.art); }
      if (!now.alive) return;
      if (beat.name === 'Comes down') { assert.ok(now.hp < TUNING.GROUNDED); assert.equal(poseOf(now, beat), 'touchdown'); isDown = true; seen.down += 1; }
      if (isDown) { assert.ok(!now.status.aloft, 'not again in this fight'); if (now.hp >= TUNING.GROUNDED) seen.healed += 1; assert.equal(shownAs(now).art, HEROES.remielle.art); }
      else if (i > fight.beats.findIndex((b) => b.name === 'Ram Force')) assert.equal(shownAs(now).art, HEROES.remielle.forms.aloft.art);
    });
  }
  assert.equal(seen.up, 90);
  assert.ok(seen.down > 20, JSON.stringify(seen));
  // Whoever begins below 100 never rises, and with 100 she does.
  for (const [hp, up] of [[99, 0], [100, 1]]) {
    const { beats } = simulate({ teamA: [{ id: 'remielle', cell: 8, carry: { hp } }, { id: 'lovey', cell: 5 }], teamB: [{ id: 'scruffy', cell: 8 }], seed: 3 });
    assert.equal(beats.filter((beat) => beat.name === 'Ram Force').length, up, `${hp} health`);
  }
});

test('in the air she lands in the free cell with the most enemies round it, hits them all and knocks them away from her', () => {
  const seen = { rams: 0, several: 0, thrown: 0, back: 0, most: 0, moved: 0 };
  for (const { beats } of fightsWith('remielle', 110)) {
    const { uid } = beats[0].units.find((u) => u.id === 'remielle');
    beats.forEach((beat, i) => {
      if (beat.actor !== uid || beat.type !== 'impact' || beat.special || !unitIn(beat, uid).out) return;
      const was = beats[i - 1];
      const { out, cell: home } = unitIn(beat, uid);
      const foes = was.units.filter((u) => u.side === 1 && u.alive && !u.away && !u.wrapped);
      const round = (cell) => foes.filter((foe) => !foe.decoy && areAdjacent(foe.cell, cell)).length;
      const free = CELLS.filter((cell) => !was.units.some((u) => u.side === 1 && (u.alive || u.fading) && u.cell === cell));
      assert.ok(free.includes(out), 'a free cell');
      if (!unitIn(was, uid).status.taunt && !beat.astray) {
        assert.equal(round(out), Math.max(...free.map(round)), 'where she hits the most');
        const past = (cell, foe) => { const [r, d] = [2 * rowOf(foe) - rowOf(cell), 2 * depthOf(foe) - depthOf(cell)]; return r < 0 || r > 2 || d < 0 || d > 2 ? null : d * 3 + r + 1; };
        const thuds = (cell) => foes.filter((foe) => !foe.decoy && areAdjacent(foe.cell, cell)).reduce((n, foe) => { const to = past(cell, foe.cell); return n + (to === null ? 1 : foes.some((one) => one.cell === to) ? 2 : 0); }, 0);
        const last = beats.slice(0, i).findLast((b) => b.actor === uid && b.type === 'impact' && unitIn(b, uid).out)?.cells[0];
        const alike = free.filter((cell) => round(cell) === round(out));
        if (alike.length > 1) assert.notEqual(out, last, 'not where she came down the time before');
        assert.equal(thuds(out), Math.max(...alike.filter((cell) => cell !== last || alike.length === 1).map(thuds)), 'and of those, where the most of them run into something');
      }
      const struck = foes.filter((foe) => areAdjacent(foe.cell, out) && foe.id !== 'jackalope');
      for (const foe of struck) assert.ok(beat.hits.some((h) => h.uid === foe.uid), foe.id);
      seen.rams += 1;
      if (struck.length > 1) seen.several += 1;
      const rest = beats.slice(i + 1);
      const at = rest.findIndex((b) => b.name === 'Back to her place' && b.actor === uid);
      const thrown = rest.slice(0, at < 0 ? 3 : at).find((b) => b.name === 'Thrown aside');
      if (thrown) for (const hit of thrown.hits.filter((h) => h.statuses.includes('moved'))) {
        // Where it stood when that began: some get out of the way by themselves first.
        const [from, to] = [unitIn(beats[beats.indexOf(thrown) - 1], hit.uid).cell, unitIn(thrown, hit.uid).cell];
        if (!areAdjacent(from, out)) continue;
        assert.deepEqual([rowOf(to) - rowOf(from), depthOf(to) - depthOf(from)], [rowOf(from) - rowOf(out), depthOf(from) - depthOf(out)], 'straight away from her');
        seen.thrown += 1;
      }
      if (!unitIn(beat, uid).alive) return;
      const back = rest[at];
      assert.ok(back, 'she is back');
      const now = unitIn(back, uid);
      assert.ok(!now.out);
      const mates = back.units.filter((u) => u.side === 0 && u.uid !== uid && u.alive && !u.away && !u.decoy && !u.minion);
      // Where they go for her most, worked out apart from the engine, for enemies who pick any target they can reach.
      const attacks = back.units.filter((u) => u.side === 1 && u.alive && !u.away && !u.decoy).map(({ id }) => unitDef(id).attack);
      const own = back.units.filter((u) => u.side === 0 && u.alive && !u.away && u.uid !== uid);
      // Nor while one of them is wrapped up on her side: it attacks nobody, and stands in the way there.
      if (back.units.some((u) => u.wrapped) || back.puddles?.length || back.mines?.length || attacks.some((move) => move.pick || move.lean || move.attack === 'wild') || own.some(({ id }) => unitDef(id).passives?.some((p) => PASSIVES[p].lures || PASSIVES[p].draws))) return;
      const aggro = (cell) => {
        const all = [...own.map((u) => ({ cell: u.cell, tank: isTank(unitDef(u.id).role) })), { cell, tank: true, her: true }];
        const taken = new Set(all.map((u) => u.cell));
        return attacks.reduce((sum, move) => {
          const pool = all.filter((u) => canReach(move.attack, u.cell, taken));
          const me = pool.find((u) => u.her);
          if (!me) return sum;
          const taking = pool.filter((u) => !u.tank && areAdjacent(u.cell, cell)).reduce((n, u) => n + TUNING.TANK_SHARE / pool.filter((one) => one.tank && areAdjacent(one.cell, u.cell)).length, 1);
          return sum + taking / pool.length;
        }, 0);
      };
      const open = CELLS.filter((cell) => cell === home || !back.units.some((u) => u.side === 0 && u.uid !== uid && (u.alive || u.fading) && u.cell === cell));
      const [mine, top] = [aggro(now.cell), Math.max(...open.map(aggro))];
      assert.ok(mine > top - 1e-6, `${mine} in ${now.cell}, where ${top} was to be had`);
      if (now.cell !== home) seen.moved += 1;
      if (open.some((cell) => aggro(cell) < top - 1e-6)) seen.most += 1;
      seen.back += 1;
    });
  }
  assert.ok(seen.rams > 250 && seen.several > 120 && seen.thrown > 50 && seen.most > 60 && seen.moved > 30, JSON.stringify(seen));
});

test('whoever she rams into the edge or into somebody takes damage once more, and so does whoever is in the way', () => {
  const seen = { edge: 0, both: 0, rampage: 0, ram: 0, moved: 0 };
  let [slams, hits] = [0, 0];
  const beyond = (from, to) => { const [r, d] = [2 * rowOf(to) - rowOf(from), 2 * depthOf(to) - depthOf(from)]; return r < 0 || r > 2 || d < 0 || d > 2 ? null : d * 3 + r + 1; };
  for (const { beats } of fightsWith('remielle', 200)) {
    const { uid } = beats[0].units.find((u) => u.id === 'remielle');
    beats.forEach((beat, i) => {
      if (beat.actor !== uid || beat.type !== 'impact' || !unitIn(beat, uid).out) return;
      const { out } = unitIn(beat, uid);
      const rest = beats.slice(i + 1);
      const until = rest.findIndex((b) => b.type === 'windup' || b.name === 'Back to her place' || b.type === 'end' || b.type === 'roundEnd');
      const after = rest.slice(0, until < 0 ? rest.length : until);
      const crash = after.find((b) => b.name === 'Collision');
      const before = crash ? beats[beats.indexOf(crash) - 1] : beat;
      const foeAt = (cell) => before.units.find((u) => u.side === 1 && u.alive && !u.away && !u.wrapped && u.cell === cell);
      // When somebody stepped in, whoever they did it for was only moved.
      const kept = beat.hits.some((h) => h.statuses.includes('stepped_in'));
      const missed = new Set(beat.hits.filter((h) => h.statuses.some((word) => ['dodged', 'sidestepped'].includes(word)) || (kept && h.statuses.includes('moved') && !h.statuses.includes('stepped_in'))).map((h) => h.uid));
      const rammed = beat.hits.filter((h) => h.uid[0] === 'b' && !missed.has(h.uid)).map((h) => foeAt(unitIn(before, h.uid)?.cell)).filter((foe) => foe && beat.hits.some((h) => h.uid === foe.uid) && !foe.decoy && areAdjacent(foe.cell, out));
      if (!crash) { if (!rest.slice(0, until + 1).some((b) => b.type === 'end')) assert.ok(!rammed.some((foe) => beyond(out, foe.cell) === null && unitIn(rest[Math.max(0, until)], foe.uid)?.alive && !unitIn(rest[Math.max(0, until)], foe.uid).away && unitIn(rest[0], foe.uid).cell === foe.cell && unitIn(rest[0], uid).alive && after.length === 0 && rest[0].name === 'Back to her place'), 'nobody at the edge gets away with it'); return; }
      const told = new Set(crash.hits.map((h) => h.uid));
      const due = new Set();
      for (const foe of rammed) {
        const to = beyond(out, foe.cell);
        // Whoever was knocked on is somewhere else by now, and not next to her.
        if (to === null) { due.add(foe.uid); seen.edge += 1; } else if (foeAt(to)) { due.add(foe.uid); due.add(foeAt(to).uid); seen.both += 1; }
      }
      assert.deepEqual([...told].filter((id) => id[0] === 'b').sort(), [...due].sort());
      for (const h of crash.hits) { slams += h.damage + h.blocked; hits += 1; }
      seen[beat.special ? 'rampage' : 'ram'] += 1;
      if (after.some((b) => b.name === 'Thrown aside')) seen.moved += 1;
    });
  }
  assert.ok(seen.edge > 150 && seen.both > 40 && seen.rampage > 10 && seen.ram > 100 && seen.moved > 10, JSON.stringify(seen));
  assert.ok(slams / hits > 5, `${(slams / hits).toFixed(1)} each`);
  assert.match(PASSIVES.ram_force.text, new RegExp(`takes ${TUNING.RAM_SLAM} power more`));
  assert.match(moveEffects(HEROES.remielle.special).join('. '), new RegExp(`takes ${TUNING.RAM_SLAM} power`));
});

const isChild = (unit) => unit?.id.startsWith('sorrows_');
test("Sorrow's Children come to her side as the fight starts, as many as there is room for, and never outlast it", () => {
  const seen = { two: 0, alone: 0, nero: 0, cass: 0 };
  for (const { beats, winner } of [...fightsWith('remielle', 60), ...fightsWith('remielle', 40, { against: 6 })]) {
    const start = beats.find((beat) => beat.name === 'Sorrow');
    const her = beats[0].units.find((u) => u.id === 'remielle');
    const taken = beats[0].units.filter((u) => u.side === 0).map((u) => u.cell);
    const room = adjacentCells(her.cell).filter((cell) => !taken.includes(cell));
    assert.equal(start?.cells.length ?? 0, Math.min(2, room.length));
    if (!start) continue;
    assert.ok(start.round === 1 && start.cells.every((cell) => room.includes(cell)), 'next to her, in free cells');
    const kids = start.units.filter(isChild);
    assert.equal(new Set(kids.map((u) => u.id)).size, kids.length, 'one of each');
    for (const kid of kids) assert.ok(kid.minion && poseOf(kid, start) === 'misted');
    if (kids.length === 2) seen.two += 1; else seen[kids[0].id === 'sorrows_son' ? 'nero' : 'cass'] += 1;
    // They cannot win or lose a fight by themselves.
    const last = beats.at(-1);
    if (winner === 1) { assert.ok(!last.units.some((u) => isChild(u) && u.alive)); seen.alone += 1; }
  }
  assert.ok(seen.two > 30 && seen.alone > 0 && seen.nero > 3 && seen.cass > 3, JSON.stringify(seen));
  assert.deepEqual(['sorrows_son', 'sorrows_daughter'].map((id) => unitDef(id).name), ['Nero', 'Cass']);
  const { after } = simulate({ teamA: [{ id: 'remielle', cell: 8 }], teamB: [{ id: 'scruffy', cell: 8 }], seed: 2 });
  assert.deepEqual(after.filter(({ side }) => side === 0).map(({ id }) => id), ['remielle'], 'nobody takes them along');
});

test('half of all basic attacks go right through them, with everything that comes along, and half of what they do shields her, up to 100', () => {
  const seen = { basic: 0, through: 0, special: 0, links: 0, half: 0 };
  for (const { beats } of fightsWith('remielle', 160, { against: 2 })) {
    beats.forEach((beat, i) => {
      const byUid = new Map(beat.units.map((u) => [u.uid, u]));
      if (beat.type === 'impact' && beat.cellSide === 0 && beat.actor[0] === 'b') for (const hit of beat.hits.filter((h) => isChild(byUid.get(h.uid)))) {
        const through = hit.statuses.includes('phased');
        if (beat.special) { if (hit.damage || hit.blocked) seen.special += 1; if (!beat.move.volleys && !beat.move.plain) assert.ok(!through, 'never a special'); continue; }
        if (through) { seen.through += 1; assert.equal(hit.damage + hit.blocked, 0); assert.ok(!hit.statuses.some((word) => STATUSES[word] && isDebuff(word)), `${hit.statuses}`); assert.equal(poseOf(byUid.get(hit.uid), beat), 'phased'); }
        if (through || hit.damage || hit.blocked) seen.basic += 1;
      }
      if (beat.name !== 'Spectral Link') return;
      seen.links += 1;
      const [her] = beat.hits;
      assert.equal(byUid.get(her.uid).id, 'remielle');
      const blow = beats.slice(0, i).findLast((b) => b.type === 'impact' && b.actor === beat.actor);
      /** What they really lost: a blow can be worth more than its target had left. */
      const had = new Map(beats[beats.indexOf(blow) - 1].units.map((u) => [u.uid, u.hp + u.shield]));
      const done = blow.units.filter((u) => u.side === 1 && had.has(u.uid)).reduce((n, u) => n + Math.max(0, had.get(u.uid) - u.hp - u.shield), 0);
      // Nobody else in these fights shields her, so all she has is from them.
      const { shield } = byUid.get(her.uid);
      assert.ok(shield <= 100, `${shield}`);
      const half = Math.round(done / 2);
      if (her.shield === half) seen.half += 1;
      assert.ok(!blow.special && her.shield > 0 && (her.shield === half || (her.shield < half && (shield === 100 || beat.stagnation.level))), `${her.shield} for ${done}`);
    });
  }
  assert.ok(Math.abs(seen.through / seen.basic - 0.5) < 0.08 && seen.basic > 200 && seen.special > 20 && seen.links > 200 && seen.half > 100, JSON.stringify(seen));
  // It takes a long fight on a high level to get that far, and then it is never more.
  const most = [];
  for (let seed = 1; seed <= 60; seed += 1) for (const { units } of simulate({ teamA: [{ id: 'remielle', cell: 8, level: 9 }], teamB: ['scruffy', 'scruffy', 'mosstiff'].map((id, i) => ({ id, cell: [8, 7, 5][i], level: 9 })), seed }).beats) most.push(units.find((u) => u.id === 'remielle').shield);
  assert.equal(most.reduce((a, b) => Math.max(a, b)), 100);
});

test('the shield from her ghosts is gone when the fight is over, and any other one stays', () => {
  const seen = { ghosts: 0, both: 0 };
  for (const carried of [0, 150]) for (let seed = 1; seed <= 60; seed += 1) {
    const teamA = [{ id: 'remielle', cell: 8, level: 5, ...(carried && { carry: { shield: carried } }) }];
    const { beats, after } = simulate({ teamA, teamB: [{ id: 'scruffy', cell: 5 }], seed });
    const end = beats.at(-1).units.find((u) => u.id === 'remielle');
    const [out] = after.filter(({ id }) => id === 'remielle');
    if (!out.alive) continue;
    assert.ok(out.shield <= carried && out.shield <= end.shield && end.shield - out.shield <= 100, `${end.shield} ${out.shield}`);
    // What is only for this fight is used up before anything else.
    if (out.shield < carried) assert.ok(beats.some((beat) => beat.units.find((u) => u.id === 'remielle').shield < carried));
    if (!carried) assert.equal(out.shield, 0);
    if (end.shield > out.shield) seen[carried ? 'both' : 'ghosts'] += 1;
  }
  assert.ok(seen.ghosts > 10 && seen.both > 10, JSON.stringify(seen));
});

test('Wrap pulls one enemy over to her, who does nothing, takes what is meant for her, and is back at the end of the next round', () => {
  const seen = { pulls: 0, column: 0, front: 0, behind: 0, taken: 0, back: 0, drained: 0 };
  for (const { beats } of fightsWith('remielle', 400, { against: 3 })) {
    beats.forEach((beat, i) => {
      const at = (uid, now = beat) => now.units.find((u) => u.uid === uid);
      if (beat.type === 'windup' && beat.special && isChild(at(beat.actor))) { seen.drained += 1; for (const kid of beat.units.filter((u) => isChild(u) && u.alive)) assert.equal(kid.charge, 0, 'the other one begins anew as well'); assert.ok(!beat.units.some((u) => u.wrapped), 'one at a time'); }
      const pulled = beat.units.filter((u) => u.wrapped);
      assert.ok(pulled.length <= 1);
      const her = beat.units.find((u) => u.id === 'remielle');
      for (const one of pulled) {
        assert.ok(one.side === 1 && !beat.units.some((u) => u.side === 0 && u.alive && !u.away && u.cell === one.out), 'in a cell of its own');
        assert.ok(!beat.units.some((u) => u.side === 1 && u !== one && u.alive && !u.away && u.cell === one.cell), 'and its own is kept');
        if (beat.type === 'windup' && !one.fading) assert.notEqual(beat.actor, one.uid, 'it has no turn');
        if (beat.type === 'windup' && beat.cellSide === 0 && !beat.special && !beat.astray) { assert.notEqual(beat.target, her.uid, 'nobody gets to her'); if (beat.target === one.uid) seen.taken += 1; }
      }
      if (beat.name !== 'Wrapped up') return;
      seen.pulls += 1;
      const [one] = pulled;
      assert.ok(areAdjacent(one.out, her.cell));
      const free = adjacentCells(her.cell).filter((cell) => !beats[i - 1].units.some((u) => u.side === 0 && u.alive && !u.away && u.cell === cell));
      const [column, front] = [free.filter((cell) => depthOf(cell) === depthOf(her.cell)), free.filter((cell) => depthOf(cell) > depthOf(her.cell))];
      assert.ok((column.length ? column : front.length ? front : free).includes(one.out), 'in her column, or else in front of her');
      seen[column.length ? 'column' : front.length ? 'front' : 'behind'] += 1;
      const rest = beats.slice(i + 1);
      const back = rest.find((b) => !at(one.uid, b).wrapped);
      if (back.type === 'end' || !at(one.uid, back).alive) return;
      assert.equal(back.name, 'Unwrapped');
      assert.equal(at(one.uid, back).cell, one.cell, 'where it was taken from');
      const alone = !back.units.some((u) => u.side === 1 && u.uid !== one.uid && u.alive && !u.away && !u.decoy && !u.minion);
      if (at(her.uid, back).alive && !alone) assert.equal(back.round, beat.round + 1);
      seen.back += 1;
    });
  }
  assert.ok(seen.pulls > 40 && seen.column > 10 && seen.front > 5 && seen.taken > 30 && seen.back > 20, JSON.stringify(seen));
});

test('the Head Maid takes one debuff off one of them once a turn: a pet next to her first, then herself, then a ghost', () => {
  const seen = { self: 0, pet: 0, ghost: 0, stacks: 0, kept: 0 };
  const stainsOf = (unit) => Object.keys(unit.status).filter((key) => isDebuff(key) && !STATUSES[key].lasting && key !== 'stun');
  const stains = (unit) => stainsOf(unit).length;
  const isGhost = (unit) => Boolean(unitDef(unit.id).minion);
  // What lasts for one turn can go as that turn begins, just before she cleans.
  for (const { beats } of fightsWith('remielle', 120)) {
    beats.forEach((beat, i) => {
      if (beat.name !== 'Head Maid') return;
      const before = beats[i - 1];
      const own = unitIn(before, beat.actor);
      assert.equal(beat.hits.length, 1, 'not both');
      const [was, now] = [before, beat].map((b) => unitIn(b, beat.hits[0].uid));
      const near = before.units.filter((u) => u.side === own.side && u.alive && !u.away && !u.decoy && (u.uid === own.uid || areAdjacent(u.cell, own.cell)));
      assert.ok(near.includes(was));
      const gone = stainsOf(was).filter((key) => !now.status[key]);
      const brief = was === own ? gone.filter((key) => key === 'slow').length : 0;
      assert.ok(gone.length >= 1 && gone.length - brief <= 1, `one kind and no more: ${gone}`);
      for (const key of stainsOf(now)) assert.equal(now.status[key], was.status[key], 'the others keep all their stacks');
      if (gone.some((key) => was.status[key] > 1)) seen.stacks += 1;
      if (stains(now)) seen.kept += 1;
      for (const other of near) if (other !== was) {
        const left = stains(unitIn(beat, other.uid));
        assert.ok(!beat.hits.some((h) => h.uid === other.uid), 'nobody else');
        if (other === own) { if (isGhost(was)) assert.equal(left, 0, 'she goes before a ghost'); }
        else if (!isGhost(other)) assert.ok(was !== own && !isGhost(was) ? left <= stains(was) : left === 0, 'a pet goes first, and of several the one with the most');
      }
      seen[was === own ? 'self' : isGhost(was) ? 'ghost' : 'pet'] += 1;
      assert.notEqual(before.name, 'Head Maid');
    });
  }
  assert.ok(seen.self > 20 && seen.pet > 30 && seen.ghost > 0 && seen.stacks > 10 && seen.kept > 10, JSON.stringify(seen));
});

test('Rampage is three rams in a row, each into the largest group there is by then, and never twice from one square if another is as good', () => {
  const seen = { rampages: 0, rams: [0, 0, 0], bounced: 0, stayed: 0, full: 0 };
  for (const { beats } of [...fightsWith('remielle', 260), ...fightsWith('remielle', 90, { hp: 190, against: 6 })]) {
    const { uid } = beats[0].units.find((u) => u.id === 'remielle');
    beats.forEach((beat, i) => {
      if (unitIn(beat, uid).charge >= 100 && !unitIn(beat, uid).status.aloft) { assert.equal(unitIn(beat, uid).odds, 0); seen.full += 1; }
      if (beat.actor !== uid || beat.type !== 'impact' || !beat.special) return;
      const nth = beat.nth ?? 0;
      seen.rams[nth] += 1;
      if (!nth) seen.rampages += 1;
      const was = beats[i - 1];
      const now = unitIn(beat, uid);
      assert.ok(unitIn(was, uid).status.aloft && unitIn(was, uid).hp >= TUNING.GROUNDED, 'never below 100 health');
      const foes = was.units.filter((u) => u.side === 1 && u.alive && !u.away && !u.wrapped);
      const round = (cell) => foes.filter((foe) => !foe.decoy && areAdjacent(foe.cell, cell)).length;
      const free = CELLS.filter((cell) => !was.units.some((u) => u.side === 1 && (u.alive || u.fading) && u.cell === cell));
      assert.equal(now.out, beat.cells[0]);
      assert.equal(round(now.out), Math.max(...free.map(round)));
      assert.equal(poseOf(now, beat), 'ramming');
      assert.ok(!beat.hits.some((h) => h.uid[0] === 'b' && h.statuses.includes('stun')), 'it stuns nobody');
      if (nth) {
        const last = was.units.find((u) => u.uid === uid).out;
        const others = free.filter((cell) => cell !== last && round(cell) === round(now.out));
        if (now.out === last) { assert.equal(others.length, 0, 'only where there is no other square like it'); seen.stayed += 1; } else seen.bounced += 1;
      }
      if (!now.alive || beats.at(-1).round === beat.round) return;
      const home = beats.slice(i + 1).findIndex((b) => b.actor === uid && (b.name === 'Back to her place' || (b.type === 'windup' && b.special)));
      const next = beats[i + 1 + home];
      if (home >= 0 && unitIn(next, uid).alive) assert.equal(next.name === 'Back to her place', nth === 2 || !next.again, 'home after the last one, and not before');
    });
  }
  assert.ok(seen.rampages > 90 && seen.rams[2] > 60 && seen.bounced > 120 && seen.full > 0, JSON.stringify(seen));
});

test('there are never more than two of Renekton\'s mines, whatever he does', () => {
  const most = {};
  for (const { beats } of fightsWith('renekton', 120)) for (const beat of beats) { const n = minesOf(beat).length; assert.ok(n <= TUNING.MOST_MINES, `${n}`); most[n] = (most[n] ?? 0) + 1; }
  assert.ok(TUNING.MOST_MINES === 2 && most[2] > 100);
});

test('when Shiva gets up, every buff that can be taken off her is gone too, and what raised her for good is not', () => {
  let got = 0;
  for (let seed = 1; seed < 120; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'shiva', cell: 8, level: 1, gifts: { strength: 9, block: 1, lifebloom: 4, poison: 2, sweet: 2 } }], teamB: [7, 8, 9].map((cell) => ({ id: 'cerberus', cell, level: 4 })), seed });
    for (const beat of beats.filter(({ name }) => ['Not Done Yet', 'Transformed'].includes(name))) {
      const { status } = beat.units.find(({ id }) => id === 'shiva');
      got += 1;
      assert.deepEqual(Object.keys(status).filter((key) => !STATUSES[key].kept), [], Object.keys(status).join());
      assert.ok(status.sweet);
    }
  }
  assert.ok(got > 100, `${got}`);
});

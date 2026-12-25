/**
 * @file tests/circuit.test.mjs
 * @description Odds, bets, rivals and what a heat adds to the record.
 *   node --test src/Racing/tests/circuit.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { newCircuit, nextHeat, oddsFor, profitOf, returnsOf, runHeat, settle } from '../rules/circuit.js';
import { MOUNTS, lookByArt, lookOf, newRivals } from '../data/mounts.js';
import { PASSIVES } from '../data/passives.js';
import { STARTERS as KEPT, withRecord } from '../save/shared.js';
import { addHeat } from '../save/addHeat.js';

const STARTERS = Object.fromEntries(Object.entries(KEPT).map(([id, mount]) => [id, withRecord(mount)]));
const plum = { id: 'plum', ...STARTERS.plum };

test('odds and payouts are those of the first version of the game', () => {
  /** As it was written in views/RacingSetup.jsx. */
  const original = (activeProfile, opp, wager) => {
    const pTotal = activeProfile.wins + activeProfile.losses;
    const pW = pTotal > 0 ? activeProfile.wins / pTotal : 0;
    const pS = 2.0 + (activeProfile.level * 1.5) + pW;
    const oTotal = opp.wins + opp.losses;
    const oW = oTotal > 0 ? opp.wins / oTotal : 0;
    const oS = 2.0 + (opp.level * 1.5) + oW;
    const probPlayer = pS / (pS + oS);
    const payoutMult = (1 / probPlayer) * 0.9;
    return { probPlayer, payoutMult, potential: wager * payoutMult };
  };
  const old = ({ level, won, lost }) => ({ level, wins: won, losses: lost });
  for (const rival of [...newRivals(3), ...newRivals(3), { level: 1, won: 0, lost: 0 }]) {
    for (const mine of Object.values(STARTERS)) {
      const was = original(old(mine), old(rival), 150);
      const odds = oddsFor(mine, rival);
      assert.ok(Math.abs(odds.chance - was.probPlayer) < 1e-12 && Math.abs(odds.pays - was.payoutMult) < 1e-12);
      assert.equal(returnsOf(150, odds), Math.round(was.potential));
    }
  }
});

test('a circuit runs its heats in order, and what it won is the sum of its heats', () => {
  const circuit = newCircuit(newRivals(3).map((rival) => ({ mount: plum, rival, stake: 100 })), false);
  assert.match(circuit.id, /^\d{13}[0-9a-z]{5}$/);
  while (nextHeat(circuit) >= 0) {
    const heat = circuit.heats[nextHeat(circuit)];
    const race = runHeat(heat);
    assert.deepEqual(runHeat(heat), race, 'leaving a heat and coming back gives the same race');
    const result = settle(heat, race);
    assert.equal(result.profit, result.won ? heat.returns - 100 : -100);
    assert.equal(result.at[result.won ? 0 : 1], 150);
    circuit.results.push(result);
  }
  assert.equal(circuit.results.length, 3);
  assert.equal(profitOf(circuit), circuit.results.reduce((n, r) => n + r.profit, 0));
});

test('each heat counts once for its mount and goes into one entry of the history', () => {
  let saved = { mounts: KEPT, races: [], examples: [], gone: [], cleared: 0 };
  let circuit = newCircuit(newRivals(2).map((rival) => ({ mount: plum, rival, stake: 100 })), false);
  for (const result of [{ won: true, profit: 60, at: [150, 131] }, { won: false, profit: -100, at: [149, 150] }]) {
    saved = addHeat(saved, circuit, result);
    circuit = { ...circuit, results: [...circuit.results, result] };
  }
  const { won, lost, earned } = withRecord(saved.mounts.plum);
  assert.deepEqual([won, lost, earned], [STARTERS.plum.won + 1, STARTERS.plum.lost + 1, -40]);
  assert.deepEqual(saved.races.map((r) => [r.id, r.heats.map((h) => h[6])]), [[circuit.id, [60, -100]]]);
  const practice = { ...circuit, practice: true, results: [] };
  assert.equal(addHeat(saved, practice, { won: true, profit: 60, at: [150, 1] }), saved, 'practice leaves no trace');
});

test('rivals are mounts the game can draw, and a circuit has one Ace', () => {
  for (let i = 0; i < 200; i += 1) {
    const rivals = newRivals(1 + (i % 3));
    assert.equal(rivals.filter((r) => r.isAce).length, 1);
    for (const r of rivals) {
      assert.ok(lookOf(r.look) && r.level >= 2 && r.level <= 6 && r.won >= 0 && r.lost >= 0, JSON.stringify(r));
      assert.ok([r.speed, r.jump, r.turning].every((n) => Number.isInteger(n) && n >= 1));
      assert.ok(r.passives.every((id) => PASSIVES[id]));
    }
  }
});

test('every picture belongs to one look', () => {
  for (const mount of Object.values(MOUNTS)) for (const skin of mount.skins) assert.equal(lookOf(lookByArt(skin.imagePath)).art, skin.imagePath);
});

/**
 * @file tests/circuit.test.mjs
 * @description The bookmaker, the opponents and the money of a circuit.
 *   node --test src/Racing/tests/circuit.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { MOUNTS, PLAYER_PRESETS } from '../../data/mounts.js';
import { OWN, OWN_IDS, WAGER, cleanWager, drawOpponents, money, oddsFor, profitOf, signed, totalOf } from '../rules/circuit.js';
import { diceFrom } from '../rules/dice.js';
import { heatOf, raceOf, replayOf } from '../rules/heat.js';
import { ownMount } from '../save/saveData.js';
import { cleanDevice } from '../save/deviceSave.js';

/** The odds as the first version worked them out, in both of its two places. */
const oldOdds = (own, opp) => {
  const pTotal = own.wins + own.losses;
  const pW = pTotal > 0 ? own.wins / pTotal : 0;
  const pS = 2.0 + (own.level * 1.5) + pW;
  const oTotal = opp.wins + opp.losses;
  const oW = oTotal > 0 ? opp.wins / oTotal : 0;
  const oS = 2.0 + (opp.level * 1.5) + oW;
  const probPlayer = pS / (pS + oS);
  return { chance: probPlayer, pays: (1 / probPlayer) * 0.9 };
};

test('the bookmaker gives the same odds as before', () => {
  const pick = diceFrom(5);
  for (let i = 0; i < 2000; i += 1) {
    const [a, b] = [0, 1].map(() => ({ level: pick(12), wins: pick(40) - 1, losses: pick(40) - 1 }));
    const record = ({ level, wins, losses }) => ({ level, record: { won: wins, lost: losses } });
    assert.deepEqual(oddsFor(record(a), record(b)), oldOdds(a, b));
  }
});

test('a bet pays what it did, in whole dollars, so heats add up', () => {
  const pick = diceFrom(9);
  for (let i = 0; i < 2000; i += 1) {
    const [wager, pays] = [pick(900), 1 + pick(400) / 100];
    assert.ok(Math.abs(profitOf(wager, pays) - (wager * pays - wager)) <= 0.5);
    assert.ok(Number.isInteger(profitOf(wager, pays)));
  }
  assert.equal(totalOf([{ profit: 88 }, { profit: -100 }]), -12);
});

test('a wager is a whole number of dollars, from one up', () => {
  assert.deepEqual([cleanWager('250'), cleanWager('12.6'), cleanWager(''), cleanWager('-40'), cleanWager('x'), cleanWager('1e12')], [250, 13, 1, 1, 1, WAGER.most]);
  assert.deepEqual([money(1234.4), money(-5), signed(88), signed(-100), signed(0)], ['$1,234', '−$5', '+$88', '−$100', '$0']);
});

test('every circuit has as many opponents as heats, and one ace', () => {
  for (let i = 0; i < 300; i += 1) {
    const foes = drawOpponents(1 + (i % 3));
    assert.equal(foes.length, 1 + (i % 3));
    assert.equal(foes.filter((f) => f.ace).length, 1);
    for (const foe of foes) {
      assert.ok(MOUNTS[foe.species].skins.some((s) => s.id === foe.skin && s.imagePath === foe.art));
      assert.ok(foe.level >= 2 && foe.level <= 6 && (!foe.ace || foe.level >= 5));
      assert.ok(Object.values(foe.stats).every((n) => Number.isInteger(n) && n > 0));
      assert.ok(!foe.name.includes('(AI)'));
    }
  }
});

test('your mounts keep their names, looks and numbers', () => {
  const device = cleanDevice(null);
  assert.deepEqual(OWN_IDS.map((id) => OWN[id].name), ['Plum', 'Fudgedale', 'Beefcake']);
  for (const p of PLAYER_PRESETS) {
    const { stats, level, record, passives } = ownMount(device, p.id);
    assert.deepEqual([stats, level, record, passives], [{ speed: p.speed, jump: p.jump, turning: p.turning }, p.level, { won: p.wins, lost: p.losses }, p.passives]);
  }
});

test('a saved heat can be watched again, and is the same race', () => {
  const device = cleanDevice(null);
  for (let seed = 0; seed < 60; seed += 1) {
    const [foe] = drawOpponents(1);
    const race = raceOf([ownMount(device, OWN_IDS[seed % 3]), foe], seed);
    const heat = heatOf(race, { wager: 100, pays: 1.9 });
    assert.equal(heat.profit, race.winner === 0 ? 90 : -100);
    const again = replayOf(JSON.parse(JSON.stringify(heat)), OWN);
    assert.deepEqual(again.beats, race.beats);
    assert.deepEqual(again.racers.map((r) => [r.name, r.art]), race.racers.map((r) => [r.name, r.art]));
  }
  assert.equal(replayOf({ mount: 'plum', foe: { species: 'tauros', skin: 'default' } }, OWN), undefined, 'one from another device cannot');
});

/**
 * @file tests/fight.test.mjs
 * @description Every rule of a fight, with dice that fall as told.
 *   node --test src/Adventure/tests/fight.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { FIGHTS } from '../data/swamp.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { followUp, playFight, viralphagesOn } from '../rules/encounters.js';
import { enemyPower, fightRound, heroPower, startFight } from '../rules/fight.js';
import { script } from './script.mjs';

const plain = (power, hearts) => ({ name: 'Nobody', power, hearts, ability: { id: 'none' }, drop: { item: 'motes', n: 1 } });
const find = (zone, name) => ({ ...FIGHTS[zone].find((fight) => fight.name === name), level: Number(zone[0]) });
const begin = (enemy, hero = {}, more = {}) => {
  const fight = startFight({ power: 200, hearts: 5, ...hero }, enemy);
  Object.assign(fight.enemy, more);
  return fight;
};
/** One round with these dice. Fails if other dice are rolled, or fewer. Returns the beats. */
const round = (fight, ...dice) => {
  const roll = script(...dice);
  const beats = [];
  fightRound(fight, roll, (beat) => beats.push(beat));
  roll.done();
  return beats;
};
const hearts = (fight) => [fight.hero.hearts, fight.enemy.hearts];

test('the higher roll takes a Heart', () => {
  const fight = begin(plain(130, 2));
  round(fight, [200, 90], [130, 89]);
  assert.deepEqual(hearts(fight), [5, 1]);
  round(fight, [200, 12], [130, 13]);
  assert.deepEqual(hearts(fight), [4, 1]);
});

test('a tie is rolled again in the same round', () => {
  const fight = begin(plain(130, 2));
  const beats = round(fight, [200, 50], [130, 50], [200, 60], [130, 50]);
  assert.deepEqual(beats.map(({ type, winner }) => [type, winner]), [['attack', null], ['attack', 'hero'], ['lose', undefined]]);
  assert.equal(fight.round, 1);
});

test('a fight ends when somebody has no Hearts, and cannot go on', () => {
  const won = begin(plain(130, 1));
  round(won, [200, 90], [130, 89]);
  assert.equal(won.result, 'won');
  assert.throws(() => fightRound(won, () => 1), /over/);
  const lost = begin(plain(130, 1), { hearts: 1 });
  round(lost, [200, 5], [130, 89]);
  assert.equal(lost.result, 'lost');
});

test('Bog Bug: a hit costs another Heart half the time', () => {
  const fight = begin(find('1A', 'Bog Bug'));
  round(fight, [200, 1], [130, 99], [2, 1]);
  assert.equal(fight.hero.hearts, 3);
  round(fight, [200, 1], [130, 99], [2, 2]);
  assert.equal(fight.hero.hearts, 2);
});

test('Bramble Hound: two dice on the first attack only, and the higher counts', () => {
  const fight = begin(find('1A', 'Bramble Hound'));
  round(fight, [200, 80], [145, 10], [145, 90]);
  assert.deepEqual(hearts(fight), [4, 4]);
  round(fight, [200, 80], [145, 10]);
  assert.deepEqual(hearts(fight), [4, 3]);
});

test('Corpse Flower: each hit costs 10 Power, and it is gone after the fight too', () => {
  const fight = begin(find('1A', 'Corpse Flower'));
  round(fight, [200, 1], [120, 99]);
  round(fight, [190, 1], [120, 99]);
  assert.equal(heroPower(fight), 180);
  assert.equal(fight.withered, 20);
});

test('Minor Entropy: a hit makes you Vulnerable, once', () => {
  const fight = begin(find('1B', 'Minor Entropy'));
  round(fight, [200, 90], [120, 1]);
  assert.equal(fight.vulnerable, false);
  const first = round(fight, [200, 1], [120, 99]);
  const second = round(fight, [200, 1], [120, 99]);
  assert.equal(fight.vulnerable, true);
  assert.equal([...first, ...second].filter(({ type }) => type === 'afflict').length, 1);
});

test('Kalvadi Raider: 50 more Power at its last Heart', () => {
  const fight = begin(find('1B', 'Kalvadi Raider'));
  round(fight, [200, 90], [150, 1]);
  assert.equal(enemyPower(fight), 150);
  round(fight, [200, 90], [150, 1]);
  assert.equal(enemyPower(fight), 200);
  round(fight, [200, 90], [200, 1]);
  assert.equal(fight.result, 'won');
});

test('Poacher: 1 time in 4 another Level 1 fight follows', () => {
  const calm = begin(find('1B', 'Poacher'), {}, { hearts: 1 });
  round(calm, [200, 90], [130, 1], [4, 2]);
  assert.equal(followUp(calm, () => assert.fail('no die')), null);
  const called = begin(find('1B', 'Poacher'), {}, { hearts: 1 });
  round(called, [200, 90], [130, 1], [4, 1]);
  const next = followUp(called, script([3, 3], [3, 2]));
  assert.deepEqual([next.name, next.level], ['Mire Man', 1]);
});

test('Venom Spitter: a hit makes you Toxic, and Toxic bites after a round 1 time in 4', () => {
  const fight = begin(find('1C', 'Venom Spitter'));
  round(fight, [200, 90], [140, 1]);
  round(fight, [200, 1], [140, 99], [4, 1]);
  assert.deepEqual(hearts(fight), [3, 2]);
  round(fight, [200, 90], [140, 1], [4, 2]);
  assert.deepEqual(hearts(fight), [3, 1]);
  round(fight, [200, 90], [140, 1]);
  assert.equal(fight.result, 'won');
});

test('Mire Man: grows back 2 Hearts on level 1 and 1 later, never more than it began with', () => {
  const fight = begin(find('1C', 'Mire Man'));
  round(fight, [200, 90], [110, 1], [4, 1]);
  assert.equal(fight.enemy.hearts, 5);
  round(fight, [200, 1], [110, 90]);
  Object.assign(fight.enemy, { hearts: 3 });
  round(fight, [200, 90], [110, 1], [4, 1]);
  assert.equal(fight.enemy.hearts, 4);
  const later = begin(find('2C', 'Mire Man'), {}, { hearts: 4 });
  round(later, [200, 90], [130, 1], [4, 1]);
  assert.equal(later.enemy.hearts, 4);
});

test('Mantis: a high roll wins whatever you roll, and costs 2 Hearts', () => {
  const fight = begin(find('2A', 'Mire Mantis'));
  round(fight, [200, 199], [180, 150]);
  assert.deepEqual(hearts(fight), [3, 3]);
  round(fight, [200, 1], [180, 149]);
  assert.deepEqual(hearts(fight), [2, 3]);
  round(fight, [200, 150], [180, 149]);
  assert.deepEqual(hearts(fight), [2, 2]);
  const last = begin(find('4A', 'Swamp Mantis'), { hearts: 1 });
  round(last, [200, 199], [220, 190]);
  assert.deepEqual([last.hero.hearts, last.result], [0, 'lost']);
});

test('Bramble Thrasher: a low roll hurts you too', () => {
  const fight = begin(find('2B', 'Bramble Thrasher'));
  round(fight, [200, 80], [155, 1]);
  assert.deepEqual(hearts(fight), [4, 2]);
  round(fight, [200, 81], [155, 1]);
  assert.deepEqual(hearts(fight), [4, 1]);
});

test('Viralmander: hitting it costs a Heart 1 time in 4', () => {
  const fight = begin(find('2C', 'Viralmander'));
  round(fight, [200, 90], [150, 1], [4, 1]);
  round(fight, [200, 90], [150, 1], [4, 4]);
  round(fight, [200, 1], [150, 90]);
  assert.deepEqual(hearts(fight), [3, 2]);
});

test('Sars Strand: one die for each Heart it has lost, and never more than 1 Heart', () => {
  const fight = begin(find('3A', 'Sars Strand Viralphage'));
  round(fight, [200, 90], [180, 1], [4, 2]);
  round(fight, [200, 90], [180, 1], [4, 1], [4, 1]);
  assert.deepEqual(hearts(fight), [4, 2]);
  round(fight, [200, 90], [180, 1], [4, 2], [4, 3], [4, 4]);
  round(fight, [200, 90], [180, 1], [4, 2], [4, 3], [4, 4], [4, 1]);
  assert.deepEqual([...hearts(fight), fight.result], [3, 0, 'won']);
});

test('Bramble Terrorhound: 1d4 brambles strike back, each on its own', () => {
  const fight = begin(find('3B', 'Bramble Terrorhound'));
  round(fight, [200, 90], [200, 1], [4, 3], [200, 10], [80, 11], [200, 10], [80, 10], [200, 11], [80, 10]);
  assert.deepEqual(hearts(fight), [4, 4]);
  const weak = begin(find('3B', 'Bramble Terrorhound'), { hearts: 1 });
  round(weak, [200, 90], [200, 1], [4, 4], [200, 1], [80, 2]);
  assert.equal(weak.result, 'lost');
});

test('Scourge Strand and Corpsepile Flower: each hit you land costs 10 Power, for this fight only', () => {
  for (const enemy of [find('3C', 'Scourge Strand Viralphage'), find('5A', 'Corpsepile Flower')]) {
    const fight = begin(enemy);
    round(fight, [200, 90], [enemy.power, 1]);
    round(fight, [190, 90], [enemy.power, 1]);
    assert.deepEqual([heroPower(fight), fight.withered], [180, 0]);
  }
});

test('Devastation Strand: its fall takes each Heart you have left half the time, and can knock you out', () => {
  const fight = begin(find('4A', 'Devastation Strand Viralphage'), { hearts: 3 }, { hearts: 1 });
  round(fight, [200, 90], [210, 1], [2, 1], [2, 2], [2, 1]);
  assert.deepEqual([fight.hero.hearts, fight.result], [1, 'won']);
  const both = begin(find('4A', 'Devastation Strand Viralphage'), { hearts: 1 }, { hearts: 1 });
  round(both, [200, 90], [210, 1], [2, 1]);
  assert.equal(both.result, 'lost');
});

test('Entropy Elemental: gets up once', () => {
  const fight = begin(find('4B', 'Entropy Elemental'), {}, { hearts: 1 });
  round(fight, [200, 90], [200, 1], [200, 9], [100, 10], [200, 10], [100, 10], [200, 9], [100, 10], [200, 99], [100, 1], [200, 99], [100, 1]);
  assert.deepEqual([fight.enemy.hearts, fight.result], [2, null]);
  round(fight, [200, 90], [200, 1]);
  round(fight, [200, 90], [200, 1]);
  assert.equal(fight.result, 'won');
  const later = begin(find('5B', 'Entropy Elemental'), {}, { hearts: 1 });
  round(later, [200, 90], [220, 1], [4, 1], [4, 2], [4, 2], [4, 2], [4, 2]);
  assert.equal(later.enemy.hearts, 1);
});

test('Plaguespreader: its fall makes you Toxic, and a Viralphage from the level below follows', () => {
  const fight = begin(find('4C', 'Plaguespreader Viralphage'), {}, { hearts: 1 });
  round(fight, [200, 90], [150, 1]);
  assert.deepEqual([fight.result, fight.hero.toxic], ['won', true]);
  assert.equal(followUp(fight, script([2, 2])).name, 'Scourge Strand Viralphage');
  assert.deepEqual(viralphagesOn(3).map(({ name }) => name), ['Sars Strand Viralphage', 'Scourge Strand Viralphage']);
  assert.deepEqual(viralphagesOn(4).map(({ name }) => name), ['Devastation Strand Viralphage', 'Sars Strand Viralphage', 'Plaguespreader Viralphage', 'Scourge Strand Viralphage']);
});

test('Chaos Entropy Elemental: after a round each of your Hearts is lost 1 time in 8', () => {
  const fight = begin(find('5B', 'Chaos Entropy Elemental'));
  round(fight, [200, 90], [250, 1], [8, 1], [8, 2], [8, 8], [8, 1], [8, 7]);
  assert.deepEqual(hearts(fight), [3, 7]);
});

test('Veggiesaur: heals and hurts after a round, each 1 time in 4', () => {
  const fight = begin(find('5C', 'Veggiesaur Female'));
  round(fight, [200, 90], [200, 1], [4, 1], [4, 1]);
  assert.deepEqual(hearts(fight), [4, 7]);
  round(fight, [200, 1], [200, 90], [4, 2]);
  assert.deepEqual(hearts(fight), [3, 7]);
});

test('without abilities you win as often as the sums say', () => {
  const [power, against, mine, theirs] = [200, 150, 5, 4];
  let [win, tie] = [0, 0];
  for (let a = 1; a <= power; a += 1) { win += Math.min(a - 1, against); if (a <= against) tie += 1; }
  const p = win / (power * against - tie);
  const chance = (a, b) => (b === 0 ? 1 : a === 0 ? 0 : p * chance(a, b - 1) + (1 - p) * chance(a - 1, b));
  const roll = diceFrom(seeded(7));
  const fights = 40_000;
  let won = 0;
  for (let i = 0; i < fights; i += 1) if (playFight({ power, hearts: mine }, plain(against, theirs), roll)) won += 1;
  assert.ok(Math.abs(won / fights - chance(mine, theirs)) < 0.012, `${won / fights} against ${chance(mine, theirs)}`);
});

test('every fight ends, for a weak hero and a strong one', () => {
  const roll = diceFrom(seeded(11));
  for (const [zone, fights] of Object.entries(FIGHTS)) {
    for (const enemy of fights) {
      for (const power of [60, 244]) {
        for (let i = 0; i < 100; i += 1) {
          const left = playFight({ power, hearts: 5 }, { ...enemy, level: Number(zone[0]) }, roll);
          assert.ok(left >= 0 && left <= 5);
        }
      }
    }
  }
});

/**
 * @file tests/events.test.mjs
 * @description What Explore and Treasure do, one by one, with dice that fall as told. The wording they follow is in docs/swamp/RULES.md.
 *   node --test src/Adventure/tests/events.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { ASKS, TAMES } from '../data/asks.js';
import { EXPLORE, FINDS } from '../data/finds.js';
import { ITEMS } from '../data/items.js';
import { RATES, TRADERS, amountAt, levelOf, offerFor, traderOf } from '../data/traders.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { newBook, record } from '../rules/book.js';
import { answers } from '../rules/events.js';
import { TEMPLE, act, choices, newRun } from '../rules/run.js';
import { script } from './script.mjs';

const step = (run, choice, ...dice) => {
  const roll = script(...dice);
  const next = act(run, choice, roll);
  roll.done();
  return next;
};
/** Nobody's passives, so that only the find itself rolls dice. */
const inZone = (id, more = {}) => ({ ...newRun('gil'), hero: 'nobody', level: Number(id[0]), zone: id[1], seen: [id], ...more });
/** Rolls Explore, with a passive that does nothing, and then this one of the six. */
const PASSIVE = { A: [2, 2], B: [4, 4], C: [4, 4] };
const explore = (id, pick, dice = [], more = {}) => step(inZone(id, more), 'roll', [3, 2], PASSIVE[id[1]], [6, pick], ...dice);
const treasure = (id, pick, dice = [], more = {}) => step(inZone(id, more), 'roll', [3, 3], [6, pick], ...dice);
const types = ({ beats }) => beats.map(({ type }) => type);

test('nothing is left for later', () => {
  for (const [id, finds] of Object.entries(EXPLORE)) for (const { does } of finds) assert.ok(does.length > 0, id);
  for (const table of Object.values(FINDS)) for (const { later } of Object.values(table).flat()) assert.equal(later, undefined);
});

test('1A: the next Treasure is doubled, once', () => {
  const { run } = explore('1A', 1);
  assert.deepEqual([run.nextTreasure, run.done], ['double', [1]]);
  const { run: after, beats } = step(run, 'roll', [3, 3], [6, 3], [10, 4]);
  assert.deepEqual([after.haul, after.nextTreasure], [{ red_flower: 8 }, null]);
  assert.ok(beats.find(({ type }) => type === 'loot').twice);
});

test('1C: the next Treasure is lost, and only shown', () => {
  const { run } = explore('1C', 1);
  const { run: after, beats } = step(run, 'roll', [3, 3], [6, 3], [10, 4]);
  assert.deepEqual([after.haul, after.nextTreasure], [{}, null]);
  assert.deepEqual(beats.at(-1), { type: 'void', item: 'red_flower', n: 4 });
});

test('a reroll takes back a roll, but never one that led to a fight', () => {
  let { run } = explore('1A', 3);
  // The luck you find is for later: it does not take back the roll that brought it.
  assert.deepEqual([run.luck, choices(run)], [1, ['roll']]);
  ({ run } = step({ ...run, undo: null }, 'roll', [3, 3], [6, 6], [10, 2]));
  assert.deepEqual([run.haul, choices(run)], [{ mount_food: 2 }, ['roll', 'reroll']]);
  let beats;
  ({ run, beats } = step(run, 'reroll', [3, 3], [6, 5], [100, 80]));
  assert.deepEqual([run.haul, run.luck, choices(run)], [{ motes: 80 }, 0, ['roll']]);
  assert.deepEqual(beats[0], { type: 'reroll', choice: 'roll', cost: 'luck' });
  const { run: met } = step(inZone('1A', { luck: 1 }), 'roll', [3, 1], [3, 1]);
  assert.deepEqual([met.undo, choices(met)], [null, ['attack']]);
});

test('a reroll costs one every time, whatever the roll brought, and is only for what a die decided', () => {
  // Found with one in hand: rolling it again gives back what was found, and pays.
  let { run } = explore('1A', 3, [], { luck: 1 });
  assert.deepEqual([run.luck, choices(run)], [2, ['roll', 'reroll']]);
  ({ run } = step(run, 'reroll', [3, 3], [6, 5], [100, 80]));
  assert.deepEqual([run.luck, choices(run)], [0, ['roll']]);
  // Nothing in these could fall otherwise.
  const lucky = { luck: 1, haul: { red_flower: 6 } };
  ({ run } = explore('2A', 4, [[10, 1], [1, 1], [11, 1], [21, 11]], lucky));
  assert.ok(choices(run).includes('reroll'));
  for (const choice of ['trade', 'leave']) assert.ok(!choices(step(run, choice).run).includes('reroll'), choice);
  ({ run } = explore('4A', 3, [], { luck: 1, hearts: 2 }));
  assert.ok(!choices(step(run, 'rest').run).includes('reroll'));
});

test('zone flowers: picking one stirs up the zone, and the bush fights back', () => {
  const { run } = step(inZone('1A'), 'roll', [3, 2], [2, 2], [6, 5], [2, 1]);
  assert.deepEqual([run.hearts, run.haul], [4, { poison_poppy: 1 }]);
  const won = explore('1B', 5, [[200, 100], [80, 1], [200, 5], [80, 6], [200, 90], [80, 80], [200, 90], [80, 2], [200, 3], [80, 3], [200, 1], [80, 2]]);
  assert.deepEqual([won.run.hearts, won.run.haul], [3, { bramble_bush: 1 }]);
  const dead = explore('1B', 5, [[200, 1], [80, 9]], { hearts: 1, haul: { motes: 5 } });
  assert.deepEqual([dead.run.end, dead.run.haul, dead.run.lost], ['lost', {}, { motes: 5 }]);
  const plain = explore('4B', 5);
  assert.deepEqual(plain.run.haul, { pink_iris: 1 });
});

test('1B: three rolls of a zone above are known, and then fall like that', () => {
  const { run } = explore('1B', 1, [[3, 3], [3, 2], [3, 2], [3, 1]]);
  assert.deepEqual(run.foresight, { zone: '2C', dice: [2, 2, 1] });
  let { run: there } = step({ ...run, clear: 'clear' }, 'advance', [3, 3]);
  let beats;
  ({ run: there, beats } = step(there, 'roll', [4, 4], [6, 6], [4, 2]));
  assert.deepEqual([beats[0].seen, there.done, there.foresight.dice], [true, [1], [2, 1]]);
  ({ run: there } = step(there, 'roll'));
  assert.equal(there.clear, 'clear');
});

test('1B: the outpost gives Delc, and more and more often a Poacher', () => {
  let { run } = explore('1B', 6, [[50, 30]]);
  assert.deepEqual([run.haul, run.done, choices(run)], [{ delc: 30 }, [], ['search', 'leave']]);
  ({ run } = step(run, 'search', [20, 5], [50, 10]));
  assert.deepEqual([run.haul.delc, run.ask.times], [40, 2]);
  const { run: left } = step(run, 'leave');
  assert.deepEqual([left.ask, left.done], [null, [1]]);
  ({ run } = step(run, 'search', [20, 8]));
  assert.deepEqual([run.fight.enemy.name, run.ask, run.done], ['Poacher', null, []]);
  for (let i = 0; i < 2; i += 1) ({ run } = step(run, 'attack', [200, 90], [130, 1]));
  ({ run } = step(run, 'attack', [200, 90], [130, 1], [4, 2], [50, 7]));
  assert.deepEqual([run.fight, run.haul.delc, run.done, run.clear], [null, 47, [1], null]);
});

test('1C: walking in circles opens everything again', () => {
  const { run } = explore('1C', 2, [], { done: [0, 2] });
  assert.deepEqual([run.done, run.clear, choices(run)], [[], null, ['roll']]);
});

test('1C: the ground carries you to another zone, if there is one', () => {
  const { run } = explore('1C', 3, [[2, 2]]);
  assert.deepEqual([run.level, run.zone, run.done, run.clear, run.cleared], [1, 'B', [], null, {}]);
  const stay = explore('1C', 3, [], { seen: ['1A', '1B', '1C'] });
  assert.deepEqual([stay.run.zone, stay.run.done, stay.beats.at(-1).type], ['C', [1], 'stuck']);
});

test('Toxic next battle starts the next fight with it, once', () => {
  let { run } = treasure('1C', 1);
  assert.equal(run.toxicNext, true);
  ({ run } = step(run, 'roll', [3, 1], [3, 1]));
  assert.deepEqual([run.fight.hero.toxic, run.toxicNext], [true, false]);
  const { run: both } = step(inZone('3C'), 'roll', [3, 2], [4, 4], [6, 1], [4, 1]);
  assert.deepEqual([both.hearts, both.toxicNext], [3, true]);
});

test('1C: three plants at most, and they can go past your full number of Hearts', () => {
  let { run } = explore('1C', 6);
  ({ run } = step(run, 'taste', [2, 2]));
  ({ run } = step(run, 'taste', [2, 2]));
  assert.deepEqual([run.hearts, run.ask.times], [7, 2]);
  ({ run } = step(run, 'taste', [2, 1]));
  assert.deepEqual([run.hearts, run.ask, run.done], [6, null, [1]]);
  // Resting does not take the extra ones away.
  assert.equal(step({ ...run, zone: 'B', done: [] }, 'roll', [3, 2], [4, 1], [6, 3]).run.hearts, 6);
});

test('the deep swamps: sludge for every try, and harm by the die', () => {
  let { run } = explore('2A', 2);
  ({ run } = step(run, 'dare', [2, 2]));
  ({ run } = step(run, 'dare', [2, 1]));
  assert.deepEqual([run.hearts, run.haul], [4, { poison_sludge: 2 }]);
  ({ run } = explore('2C', 2));
  ({ run } = step(run, 'dare', [4, 1]));
  assert.deepEqual([run.hearts, run.haul], [3, { toxic_sludge: 1 }]);
  ({ run } = explore('2C', 2, [], { hearts: 2, haul: { motes: 5 } }));
  ({ run } = step(run, 'dare', [4, 1]));
  assert.deepEqual([run.end, run.haul], ['lost', {}]);
});

test('2A: the spring protects from poison and toxic, everywhere', () => {
  let { run } = explore('2A', 6);
  assert.equal(run.immune, true);
  const { run: poisoned, beats } = step({ ...run, done: [] }, 'roll', [3, 2], [6, 1]);
  assert.deepEqual([poisoned.hearts, beats.filter(({ type }) => type === 'safe').length], [5, 2]);
  ({ run } = step({ ...run, zone: 'C', toxicNext: true }, 'roll', [3, 1], [3, 2]));
  assert.deepEqual([run.fight.enemy.name, run.fight.hero.toxic], ['Toxic Hydra', false]);
  ({ run } = step(run, 'attack', [200, 1], [160, 90]));
  assert.deepEqual([run.fight.hero.toxic, run.fight.hero.hearts], [false, 4]);
  const { run: foul, beats: heard } = treasure('1C', 1, [], { immune: true });
  assert.deepEqual([foul.toxicNext, heard.at(-1).type], [false, 'safe']);
});

test('what a trader thinks things are worth is what the Treasures have on average', () => {
  for (const [place, finds] of Object.entries(FINDS.treasure)) for (const { does } of finds) for (const { loot, d } of does) {
    // Two kinds of Flowers at once are half of each: there the level is that of the ones that come alone.
    if (d && does.length === 1) assert.equal(RATES[loot][Number(place[0]) - 1], (d + 1) / 2, `${place} ${loot}`);
  }
  const traded = Object.values(FINDS.treasure).flat().flatMap(({ does }) => does).flatMap(({ loot, oneOf }) => oneOf ?? loot ?? []);
  assert.deepEqual([...new Set(traded)].filter((id) => id !== 'exp').sort(), Object.keys(RATES).sort());
  for (const item of Object.keys(RATES)) for (const level of [0.3, 1, 1.5, 3.2, 5, 9]) assert.ok(Math.abs(levelOf(item, amountAt(item, level)) - level) < 1e-9, `${item} ${level}`);
  // In the friend's words: 7 Blue Flowers are between level 1 and 2, and half a level more of Delc is about 50.
  assert.ok(levelOf('blue_flower', 7) > 1 && levelOf('blue_flower', 7) < 2);
  assert.ok(Math.abs(amountAt('delc', levelOf('blue_flower', 7) + 0.5) - 50) < 6);
});

test('three kinds of traders, 60, 30 and 10 in a hundred, and each is better than what he takes', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(traderOf), [...Array(6).fill('basic'), ...Array(3).fill('advanced'), 'rare']);
  assert.deepEqual(Object.values(TRADERS).map(({ more }) => more), [0.5, 1, 1.5]);
  const roll = diceFrom(seeded(19));
  const better = { basic: 0, advanced: 0, rare: 0 };
  for (let i = 0; i < 6000; i += 1) {
    const who = Object.keys(TRADERS)[i % 3];
    const haul = { blue_flower: roll(60), motes: roll(4000), red_seed: roll(3), part_small: 5, sigil_ort: 1 };
    const { from, n, to, m, worth, gives } = offerFor(haul, who, roll);
    assert.ok(from !== to && RATES[from] && RATES[to] && n === haul[from] && Number.isInteger(m) && m > 0);
    assert.ok(Math.abs(gives - worth - TRADERS[who].more) < 1e-9);
    // A little more or less, but never worse than what you give, but for what a whole number does to a few of something.
    assert.ok(m >= Math.floor(amountAt(to, worth)) && m <= Math.ceil(amountAt(to, gives) * 1.1), JSON.stringify({ from, n, to, m, worth, gives }));
    better[who] += amountAt(to, gives) / amountAt(to, worth);
  }
  assert.ok(better.basic < better.advanced && better.advanced < better.rare);
  assert.equal(offerFor({ part_small: 4, sigil_ort: 1 }, 'basic', roll), null);
});

test('a trade: he takes the whole stack, gives his, and packs up. Whoever says no can come back on the same level', () => {
  // A trader, one of the two stacks he deals in, one of the eleven other things of which there would be a whole one, and no more and no less than usual.
  const haul = { blue_flower: 7, delc: 120, part_small: 3 };
  const { run, beats } = explore('2A', 4, [[10, 1], [2, 1], [11, 5], [21, 11]], { haul });
  const { from, n, to, m } = run.ask.offer;
  assert.deepEqual([beats.find(({ type }) => type === 'trader'), from, n, to, m, choices(run)], [{ type: 'trader', who: 'basic', isGift: false }, 'blue_flower', 7, 'delc', Math.round(amountAt('delc', 1.8)), ['trade', 'leave']]);
  const { run: traded, beats: told } = step(run, 'trade');
  assert.deepEqual([traded.haul, traded.ask, traded.traders, traded.offers, traded.done, told], [{ delc: 120 + m, part_small: 3 }, null, [], {}, [1], [{ type: 'swap', from, n, to, m }]]);
  // He waits, with the same offer, as long as you are on his level.
  let { run: later } = step(run, 'leave');
  assert.deepEqual([later.done, choices(later)], [[1], ['roll', 'trader']]);
  ({ run: later } = step({ ...later, clear: 'clear' }, 'across', [2, 1]));
  assert.deepEqual(step(later, 'trader').run.ask.offer, run.ask.offer);
  // Unless you no longer have it.
  assert.deepEqual(choices(step({ ...later, haul: { blue_flower: 6 } }, 'trader').run), ['leave']);
  assert.ok(!choices(step({ ...later, clear: 'clear' }, 'advance', [3, 1]).run).includes('trader'));
});

test('whoever has nothing to trade is given a level 1 Treasure of the same kind of zone', () => {
  // The first of the five that are no poison is Poison Sludge.
  const { run, beats } = explore('2A', 4, [[10, 10], [5, 1], [4, 3]], { haul: { part_small: 3 } });
  assert.deepEqual([run.haul, run.ask, run.traders, run.done], [{ part_small: 3, poison_sludge: 3 }, null, [], [1]]);
  assert.deepEqual(beats.find(({ type }) => type === 'trader'), { type: 'trader', who: 'rare', isGift: true });
  assert.deepEqual(explore('4B', 4, [[10, 1], [5, 5], [50, 20]]).run.haul, { delc: 20 });
  assert.deepEqual(explore('2C', 4, [[10, 1], [5, 5], [10, 6]]).run.haul, { pet_food: 6 });
});

test('2B: the next zone has other rolls, and you have to go and see it', () => {
  let { run } = explore('2B', 6, [], { done: [0, 2] });
  assert.deepEqual([run.clear, choices(run)], ['full', ['across']]);
  ({ run } = step(run, 'across', [2, 1], [3, 1], [3, 1], [3, 3]));
  assert.deepEqual([run.slots, run.mustStay], [['fight', 'fight', 'treasure'], false]);
  ({ run } = step({ ...run, done: [0] }, 'roll', [3, 2], [3, 2]));
  assert.equal(run.fight.enemy.name, 'Bog Bug');
  const last = explore('2B', 6, [], { done: [0, 2], seen: ['2A', '2B', '2C'] });
  assert.deepEqual(choices(last.run), ['advance', 'home']);
  // Nowhere to go on this level: then nothing shifts, and nothing on the next one either.
  assert.deepEqual([last.run.shuffle, last.run.mustStay, last.beats.some(({ type }) => type === 'stuck')], [false, false, true]);
  assert.deepEqual(step(last.run, 'advance', [3, 1]).run.slots, ['fight', 'explore', 'treasure']);
});

test('taming: points add up, also over runs, and at enough of them it is yours', () => {
  let { run, beats } = explore('1A', 6, [[4, 3]]);
  assert.deepEqual([run.taming, run.tamed], [{ sap_sipper: 3 }, []]);
  assert.deepEqual(beats.at(-1), { type: 'tame', id: 'sap_sipper', n: 3, total: 3, need: 10, done: false });
  ({ run, beats } = explore('1A', 6, [[4, 4]], { taming: { sap_sipper: 8 } }));
  assert.deepEqual([run.taming, run.tamed, beats.at(-1).done], [{ sap_sipper: 10 }, ['sap_sipper'], true]);
  const { taming, tamed } = newRun('gil', 1, { taming: { mire_mantis: 5 }, tamed: ['sap_sipper'] });
  assert.deepEqual([taming, tamed], [{ mire_mantis: 5 }, ['sap_sipper']]);
  ({ run } = explore('3B', 6, [[4, 1]], { taming: { lure: 9 } }));
  assert.deepEqual(run.haul, { fishing_lure: 1 });
});

test('3A: a fork has to be taken at once', () => {
  let { run } = explore('3A', 2);
  assert.deepEqual(choices(run), ['fork_across', 'fork_advance']);
  assert.deepEqual([step(run, 'fork_across', [2, 1]).run.zone, step(run, 'fork_across', [2, 1]).run.level], ['B', 3]);
  const { run: up } = step(run, 'fork_advance', [3, 2]);
  assert.deepEqual([up.level, up.zone, up.cleared, up.ask], [4, 'B', {}, null]);
  const all = ['3A', '3B', '3C'];
  ({ run } = explore('3A', 2, [], { seen: all }));
  assert.deepEqual(choices(run), ['fork_advance']);
  // A path up is no way round the locks: the temple wants its fight, and Shiva hers.
  const high = ['4A', '4B', '4C', '5A', '5B', '5C'];
  assert.deepEqual(choices(explore('3A', 2, [], { seen: ['3A', ...high], difficulty: 1, won: [3] }).run), ['fork_across']);
  assert.deepEqual(choices(explore('3A', 2, [], { seen: ['3A', ...high], difficulty: 1, won: [4] }).run), ['fork_across', 'fork_advance']);
  ({ run } = explore('3A', 2, [], { hero: 'shiva', seen: all }));
  assert.deepEqual([choices(run), step(run, 'leave').run.done], [['leave'], [1]]);
});

test('3A: beating the elemental doubles all your Motes', () => {
  let { run } = explore('3A', 4, [[300, 100]], { haul: { motes: 20 } });
  ({ run } = step(run, 'challenge'));
  assert.deepEqual([run.fight.enemy.name, run.fight.enemy.power], ['Entropy Elemental', 200]);
  run.fight.enemy.hearts = 1;
  run.fight.enemy.rose = true;
  ({ run } = step(run, 'attack', [200, 90], [200, 1], [300, 40]));
  assert.deepEqual([run.haul.motes, run.done, run.fight], [320, [1], null]);
});

test('3C: like level 5 next, a seed in the mud, and a vaccine', () => {
  let { run } = explore('3C', 3);
  ({ run } = step({ ...run, clear: 'clear' }, 'across', [2, 1]));
  assert.deepEqual([run.zone, run.as, run.abnormal], ['A', '5A', false]);
  ({ run } = step(run, 'roll', [3, 1], [3, 1]));
  assert.equal(run.fight.enemy.name, 'Corpsepile Flower');
  // Whoever surprises you there is one of level 5 too.
  const { run: met } = step(inZone('3C', { as: '5C' }), 'roll', [3, 2], [4, 4], [6, 1], [3, 2]);
  assert.deepEqual([met.fight.enemy.name, met.fight.enemy.power, met.fight.enemy.level], ['Plaguespreader Viralphage', 170, 5]);
  ({ run } = explore('3C', 4));
  assert.deepEqual(step(run, 'dare', [6, 5], [2, 2]).run.haul, { blue_seed: 1 });
  assert.equal(step(run, 'dare', [6, 4]).run.hearts, 3);
  ({ run } = step(inZone('3C'), 'roll', [3, 2], [4, 4], [6, 6], [4, 4]));
  ({ run } = step(run, 'roll', [3, 1], [3, 1]));
  assert.deepEqual([run.fight.enemy.viralphage, run.fight.hero.power, run.power], [true, 250, 200]);
});

test('level 4: rest and owe a fight, retire with Hearts, hide a haul', () => {
  let { run } = explore('4A', 3, [], { hearts: 1 });
  ({ run } = step(run, 'rest'));
  assert.deepEqual([run.hearts, run.mustFight, run.done], [5, true, [1]]);
  const { run: met, beats } = step(run, 'roll', [3, 3]);
  assert.deepEqual([met.fight.enemy.name, met.mustFight, beats[0].forced], ['Swamp Mantis', false, true]);
  // A fight that a badge decides is paid with, too.
  const { run: easy } = step({ ...run, badges: { '4A': 'auto_victory' } }, 'roll', [3, 3], [4, 2]);
  assert.deepEqual([easy.wins, easy.mustFight], [1, false]);
  ({ run } = explore('4A', 6, [], { hearts: 4, haul: { motes: 9 } }));
  ({ run } = step(run, 'retire'));
  assert.deepEqual([run.end, run.haul, run.bonus], ['home', { motes: 9 }, 4]);
  assert.equal(newRun('gil', 1, { bonus: 4 }).hearts, 9);
  ({ run } = explore('4B', 6, [], { haul: { motes: 9 }, stash: { motes: 1, delc: 2 } }));
  ({ run } = step(run, 'hide'));
  assert.deepEqual([run.haul, run.stash, run.done], [{}, { motes: 10, delc: 2 }, [1]]);
  ({ run } = explore('3B', 6, [[4, 1]], { haul: { delc: 5 }, stash: { motes: 10, delc: 2 } }));
  assert.deepEqual([run.haul, run.stash], [{ delc: 7, motes: 10 }, null]);
  // It lies at the lake, also when the lake is like level 5 for once.
  ({ run } = step(inZone('3B', { as: '5B', stash: { delc: 2 } }), 'roll', [3, 2], [4, 4], [6, 1], [20, 14]));
  assert.deepEqual([run.haul, run.stash], [{ delc: 2, sigil_ort: 1 }, null]);
});

test('stacks: lost, doubled, or both at once', () => {
  assert.deepEqual(explore('4A', 2, [[2, 1]], { haul: { motes: 9, delc: 3 } }).run.haul, { delc: 3 });
  assert.deepEqual(explore('4B', 2, [[2, 2]], { haul: { motes: 9, delc: 3 } }).run.haul, { motes: 9, delc: 6 });
  assert.deepEqual(explore('4C', 3, [[2, 1], [1, 1]], { haul: { motes: 9, delc: 3 } }).run.haul, { motes: 18 });
  assert.deepEqual(explore('4A', 2).run.haul, {});
  assert.deepEqual([explore('4B', 1, [], { wins: 3 }).run.haul, explore('4B', 1, [], { wins: 3, exp: 2 }).run.exp], [{}, 5]);
  // What is yours for good is no stack.
  assert.deepEqual(explore('4A', 2, [], { exp: 8 }).run.exp, 8);
});

test('level 5: encounters, Motes for clears, windfalls, a challenge, and ways out', () => {
  const cleared = { '1A': 'full', '2B': 'clear', '4C': 'full' };
  assert.deepEqual(explore('5A', 2, [], { cleared }).run.haul, { motes: 100 });
  assert.deepEqual(explore('5C', 2, [], { cleared, haul: { motes: 500 } }).run.haul, { motes: 350 });
  assert.deepEqual(explore('5C', 2, [], { cleared, haul: { motes: 20 } }).run.haul, {});
  assert.equal(explore('5A', 1, [[3, 2]]).run.fight.enemy.name, 'Devastation Strand Viralphage');
  assert.deepEqual(explore('5A', 1, [[6, 6], [100, 50]], { fallen: { '4B': 'Bramble Thrasher' } }).run.haul, { mount_food: 50 });
  // Once the poison has you, nothing more is found.
  const swept = explore('5A', 4, [[6, 1], [2, 1]], { hearts: 1 });
  assert.deepEqual([swept.run.end, types(swept).at(-1)], ['lost', 'end']);
  assert.deepEqual(explore('5A', 4, [[6, 5], [100, 1], [6, 5], [200, 2], [6, 5], [300, 3], [6, 5], [500, 4]]).run.haul, { motes: 10 });
  const out = explore('5C', 3, [], { haul: { motes: 5 } });
  // Home, but with nothing. Nobody is knocked out, so the next cycle is open to them.
  assert.deepEqual([out.run.end, out.run.haul, out.run.lost, out.beats.at(-1).why], ['home', {}, { motes: 5 }, 'catastrophe']);
  const { book } = record(newBook(), { ...out.run, hero: 'gil' }, () => 1);
  assert.deepEqual([book.went, book.haul, book.rows[0].isEmpty, book.rows[0].haul], [{ gil: 'home' }, {}, true, { motes: 5 }]);
  const { run: top } = explore('5B', 2, [[20, 19], [20, 20], [50, 41], [500, 1], [1000, 1], [6, 1]]);
  assert.deepEqual([top.level, top.end, top.exp, top.haul], [TEMPLE, 'temple', 41, { black_flower: 1, sigil_cham: 1, delc: 1, motes: 1, toxic_tauros: 1 }]);
  let { run } = explore('5A', 6);
  ({ run } = step(run, 'challenge', [5, 1], [3, 2], [3, 3]));
  assert.equal(run.fight.enemy.name, 'Poacher');
  run.fight.enemy.hearts = 1;
  ({ run } = step(run, 'attack', [200, 90], [130, 1], [4, 4], [50, 5]));
  assert.deepEqual([run.prizes, run.done], [1, [1]]);
  ({ run } = step({ ...run, clear: 'clear' }, 'advance', [20, 1], [50, 1], [500, 1], [1000, 1], [6, 1], [6, 2]));
  assert.deepEqual([run.haul.toxic_tauros, run.haul.swamp_eevee], [1, 1]);
});

test('5C: double or nothing, stack by stack', () => {
  let { run } = explore('5C', 6, [], { haul: { motes: 9, delc: 3, pet_food: 2 } });
  ({ run } = step(run, 'risk', [2, 2]));
  ({ run } = step(run, 'keep'));
  ({ run } = step(run, 'risk', [2, 1]));
  assert.deepEqual([run.haul, run.ask, run.done], [{ motes: 18, delc: 3 }, null, [1]]);
  assert.deepEqual(explore('5C', 6).run.done, [1]);
});

test('Mire Man: its Motes, or more of them out of the bog', () => {
  let { run } = step(inZone('1C'), 'roll', [3, 1], [3, 2]);
  run.fight.enemy.hearts = 1;
  ({ run } = step(run, 'attack', [200, 90], [110, 1]));
  assert.deepEqual([run.fight, run.done, choices(run)], [null, [], ['take', 'dare']]);
  assert.deepEqual([step(run, 'take', [75, 40]).run.haul, step(run, 'take', [75, 40]).run.done], [{ motes: 40 }, [0]]);
  const { run: dared } = step(run, 'dare', [4, 1], [150, 140]);
  assert.deepEqual([dared.haul, dared.hearts, dared.done], [{ motes: 140 }, 3, [0]]);
});

test('every question has words, and an answer for each option', () => {
  const asked = Object.values(EXPLORE).flat().flatMap(({ does }) => does).map(({ ask }) => ask).filter(Boolean);
  // These are asked by a special badge, by an ally or at the lake: see badges.test.mjs and allies.test.mjs.
  const others = ['opponent', 'pick_treasure', 'riddle', 'where', 'conceal', 'lure', 'catch', 'call_fish', 'rod'];
  assert.deepEqual([...new Set([...asked, 'dare_drop', ...others])].sort(), Object.keys(ASKS).sort());
  const run = { ...inZone('2A'), haul: { delc: 60, motes: 4 } };
  for (const [kind, { title, says, options }] of Object.entries(ASKS).filter(([id]) => !others.includes(id))) {
    const ask = { kind, times: 1, stacks: ['motes'], at: 0, d: 75, dare: 150, item: 'motes', zone: '2A', offer: { who: 'basic', from: 'delc', n: 60, to: 'motes', m: 130, worth: 2.4, gives: 2.9 } };
    assert.match(title, /^[A-Z]/);
    assert.doesNotMatch(says(ask, run, answers({ ...run, ask })), /undefined|NaN/, kind);
    // Where both paths are closed there is a third answer, so nobody is stuck.
    assert.deepEqual([...answers({ ...run, ask }), ...(kind === 'fork' ? answers({ ...run, seen: ['2A', '2B', '2C'], ask }, false) : [])].sort(), Object.keys(options).sort(), kind);
  }
  for (const { need, name } of Object.values(TAMES)) assert.ok(need >= 10 && name);
  for (const { does } of Object.values(EXPLORE).flat()) for (const { loot } of does) if (loot) assert.ok(ITEMS[loot], loot);
});

test('a run says what happened in order: the danger of the zone, the find, and then what it does', () => {
  assert.deepEqual(types(step(inZone('1A'), 'roll', [3, 2], [2, 1], [6, 5], [2, 2])), ['land', 'chance', 'hurt', 'find', 'chance', 'loot']);
});

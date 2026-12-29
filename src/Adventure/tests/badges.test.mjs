/**
 * @file tests/badges.test.mjs
 * @description The 27 special badges, the fishing hole and the allies. What they do is a guess, but it does what data/ says it does.
 *   node --test src/Adventure/tests/badges.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ALLIES, ALLY_IDS } from '../data/allies.js';
import { ASKS, labelsOf } from '../data/asks.js';
import { BADGES, BADGE_IDS, RIDDLES } from '../data/badges.js';
import { FISH } from '../data/fish.js';
import { ITEMS } from '../data/items.js';
import { HERO_IDS, keptFor, newBook } from '../rules/book.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { act, choices, newRun, offerAllies } from '../rules/run.js';
import { script } from './script.mjs';

const step = (run, choice, ...dice) => {
  const roll = script(...dice);
  const next = act(run, choice, roll);
  roll.done();
  return next;
};
/** In a zone with this badge in its corner, as nobody in particular. */
const under = (badge, id = '2A', more = {}) => ({ ...newRun('gil', 1, { badges: true }), hero: 'nobody', level: Number(id[0]), zone: id[1], seen: [id], slots: BADGES[badge]?.slots ?? ['fight', 'explore', 'treasure'], badges: { [id]: badge }, ...more });
/** Walks into 1A, and this badge lies there. */
const walkInto = (badge, dice = [], more = {}) => step({ ...newRun('gil', 1, { badges: true }), hero: 'nobody', ...more }, 'advance', [3, 1], [3, 1], [27, BADGE_IDS.indexOf(badge) + 1], ...dice);

test('there are 27: nine red, nine blue and nine green, each with a picture', () => {
  assert.equal(BADGE_IDS.length, 27);
  for (const kind of ['fight', 'explore', 'treasure']) assert.equal(Object.values(BADGES).filter((badge) => badge.kind === kind).length, 9);
  for (const id of BADGE_IDS) assert.ok(existsSync(new URL(`../../../public/images/adventure/badges/${id}.webp`, import.meta.url)), id);
});

test('one lies on every level, and you see where when you get there', () => {
  let { run, beats } = step({ ...newRun('gil', 1, { badges: true }), hero: 'nobody' }, 'advance', [3, 1], [3, 2], [27, 1]);
  assert.deepEqual([run.zone, run.badges, beats.at(-1)], ['A', { '1B': 'all_fight' }, { type: 'badge', place: '1B', id: 'all_fight', away: true }]);
  assert.deepEqual(run.slots, ['fight', 'explore', 'treasure']);
  ({ run, beats } = step({ ...run, clear: 'clear' }, 'across', [2, 1]));
  assert.deepEqual([run.zone, run.slots, beats.at(-1)], ['B', ['fight', 'fight', 'fight'], { type: 'badge', id: 'all_fight', place: '1B' }]);
  assert.equal(newRun('gil').badges, null);
});

test('what works at once, when you come in', () => {
  assert.equal(walkInto('more_power').run.power, 230);
  assert.equal(walkInto('less_power').run.power, 170);
  assert.equal(walkInto('more_hearts').run.hearts, 7);
  assert.equal(walkInto('less_hearts').run.hearts, 3);
  assert.equal(walkInto('less_hearts', [], { hearts: 2 }).run.hearts, 1);
  // Never the last one, also when being Vulnerable makes it worse.
  assert.deepEqual([4, 3, 2, 1].map((hearts) => walkInto('less_hearts', [], { hearts, vulnerable: true }).run.hearts), [1, 1, 2, 1]);
  assert.equal(walkInto('luck').run.luck, 1);
  assert.deepEqual(walkInto('sigil').run.haul, { sigil: 1 });
  assert.deepEqual(walkInto('trove', [[6, 6], [10, 1], [6, 6], [10, 2], [6, 5], [100, 9]]).run.haul, { mount_food: 3, motes: 9 });
  assert.deepEqual(walkInto('lose_random', [[2, 1]], { haul: { motes: 3, delc: 4 } }).run.haul, { delc: 4 });
  assert.deepEqual(walkInto('lose_every', [], { haul: { motes: 3, delc: 4 } }).run.haul, {});
  assert.equal(walkInto('previous_level').beats.at(-1).type, 'stuck');
  const back = step({ ...under(null, '2A', { badges: { '1A': 'luck' }, seen: ['1A', '2A'], clear: 'clear' }) }, 'across', [2, 1], [3, 2], [27, BADGE_IDS.indexOf('previous_level') + 1], [2, 2]);
  assert.deepEqual([back.run.level, back.run.zone], [1, 'C']);
});

test('coming up again, a level you know all of is passed by', () => {
  const run = under(null, '1A', { badges: null, clear: 'clear', seen: ['1A', '2A', '2B', '2C'] });
  assert.equal(step(run, 'advance', [3, 2]).run.level, 3);
  assert.equal(step({ ...run, seen: ['1A', '2A', '2B'] }, 'advance', [1, 1]).run.level, 2);
});

test('what changes the fights of its zone', () => {
  const met = (badge, ...dice) => step(under(badge), 'roll', [3, 1], ...dice).run.fight;
  assert.equal(met('more_difficult', [3, 1]).enemy.name, 'Sars Strand Viralphage');
  assert.equal(met('less_difficult', [3, 2]).enemy.name, 'Bramble Hound');
  assert.deepEqual([met('enemy_power', [3, 2]).enemy.power, met('enemy_heart', [3, 2]).enemy.hearts, met('player_power', [3, 2]).hero.power], [180, 3, 250]);
  let { run } = step(under('pick_opponent'), 'roll', [3, 1]);
  assert.deepEqual(labelsOf(run.ask, run), { enemy_0: 'Mire Mantis', enemy_1: 'Bog Bug', enemy_2: 'Bramble Hound' });
  ({ run } = step(run, 'enemy_1'));
  assert.equal(run.fight.enemy.name, 'Bog Bug');
  ({ run } = step(under('auto_victory'), 'roll', [3, 1], [3, 1]));
  assert.deepEqual([run.fight, run.wins, run.haul, run.done, run.fallen], [null, 1, { part_medium: 1 }, [0], { '2A': 'Mire Mantis' }]);
  ({ run } = step(under('coin_combat'), 'roll', [3, 1], [3, 1], [2, 1]));
  assert.deepEqual([run.wins, run.done], [1, [0]]);
  ({ run } = step(under('coin_combat'), 'roll', [3, 1], [3, 1], [2, 2]));
  assert.deepEqual([run.wins, run.hearts, run.done], [0, 3, [0]]);
});

test('no fight can be rolled away, also not one that a badge decides', () => {
  const lucky = (badge, ...dice) => { const { run } = step(under(badge, '2A', { luck: 2, hero: 'marinska' }), 'roll', [3, 1], ...dice); return choices(run).filter((choice) => ['reroll', 'sacrifice'].includes(choice)); };
  assert.deepEqual(lucky('pick_opponent'), []);
  assert.deepEqual(lucky('auto_victory', [3, 1]), []);
  assert.deepEqual(lucky('coin_combat', [3, 1], [2, 1]), []);
  assert.deepEqual(lucky('coin_combat', [3, 1], [2, 2]), []);
  // One you already had only clears the zone, and that can be rolled again.
  const { run } = step(under('pick_opponent', '2A', { luck: 1, done: [0] }), 'roll', [3, 1]);
  assert.deepEqual([run.clear, choices(run).includes('reroll')], ['clear', true]);
});

test('what changes the Treasure of its zone', () => {
  assert.deepEqual(step(under('double_treasure'), 'roll', [3, 3], [6, 5], [200, 40]).run.haul, { motes: 80 });
  assert.deepEqual(step(under('random_zone'), 'roll', [3, 3], [5, 5], [3, 2], [6, 5]).run.haul, { exp: 15 });
  let { run } = step(under('pick_treasure'), 'roll', [3, 3]);
  assert.deepEqual(Object.values(labelsOf(run.ask, run)), ['Poison', '1d8 Poison Sludge', '1d20 Red Flowers', '1d20 Blue Flowers', '1d200 Motes', '1d20 Mount Food']);
  ({ run } = step(run, 'pick_5', [200, 60]));
  assert.deepEqual([run.haul, run.done], [{ motes: 60 }, [2]]);
  ({ run } = step(under('mimic'), 'roll', [3, 3]));
  assert.deepEqual([run.fight.enemy.name, run.fight.enemy.power], ['Mimic', 160]);
  run.fight.enemy.hearts = 1;
  ({ run } = step(run, 'attack', [200, 90], [160, 1], [100, 7], [6, 5], [200, 10], [6, 5], [200, 20]));
  assert.deepEqual([run.haul, run.done], [{ delc: 7, motes: 30 }, [2]]);
});

test('the Sphinx: a right answer is worth it, a wrong one hurts, and the right one is not always first', () => {
  const { run } = walkInto('riddle', [[8, 1], [3, 2], [2, 1], [1, 1]]);
  assert.deepEqual(run.ask.order, [1, 0, 2]);
  assert.deepEqual(Object.values(labelsOf(run.ask, run)), [RIDDLES[0][2], RIDDLES[0][1], RIDDLES[0][3]]);
  const { run: right } = step(run, 'answer_1', [6, 5], [100, 30]);
  assert.deepEqual([right.haul, right.luck, right.ask], [{ motes: 30 }, 1, null]);
  assert.equal(step(run, 'answer_0').run.hearts, 4);
  // The reroll she gives is for later. With one of your own you can ask for another Treasure, and only once.
  assert.ok(!choices(right).includes('reroll'));
  let { run: again } = step({ ...run, luck: 1 }, 'answer_1', [6, 5], [100, 30]);
  assert.deepEqual([again.luck, choices(again).includes('reroll')], [2, true]);
  ({ run: again } = step(again, 'reroll', [6, 5], [100, 70]));
  assert.deepEqual([again.haul, again.luck, choices(again).includes('reroll')], [{ motes: 70 }, 1, false]);
  for (const riddle of RIDDLES) assert.equal(new Set(riddle).size, 4);
});

test('fishing: eight fish by the die, wax once, and with it the great one', () => {
  assert.equal(FISH.length, 8);
  const cast = (value, more = {}) => step({ ...under(null, '3B', { badges: null }), ...more }, 'roll', [3, 2], [4, 4], [6, 1], [20, value]);
  assert.deepEqual(cast(2).run.haul, {});
  assert.deepEqual(cast(3).run.haul, { fish_mirepan: 1 });
  assert.deepEqual(cast(20).run.haul, { fish_night: 1 });
  const { run, beats } = cast(18, { wax: 4 });
  assert.deepEqual([run.fight.enemy.name, run.wax, beats.find(({ type }) => type === 'cast').caught], ['Lake Monster', 0, 'monster']);
  const lured = step({ ...under(null, '3B', { badges: null }), tamed: ['lure'] }, 'roll', [3, 2], [4, 4], [6, 2], [20, 4], [20, 15]);
  assert.deepEqual(lured.run.haul, { fish_silver: 1 });
  for (const { id } of FISH) assert.ok(ITEMS[id], id);
});

test('three allies come to the clearing, and one goes along', () => {
  const start = { ...newRun('gil'), hero: 'nobody' };
  const run = offerAllies(start, script([8, 1], [7, 1], [6, 6]));
  assert.deepEqual(choices(run), ['turtle', 'badger', 'hedgehog', 'leave']);
  assert.deepEqual(choices(step(run, 'leave').run), ['advance']);
  const { run: lucky } = step(run, 'turtle');
  assert.deepEqual([lucky.ally, lucky.luck, choices(lucky)], ['turtle', 1, ['advance']]);
  const withAlly = (ally) => step({ ...start, ask: { kind: 'ally', who: [ally] } }, ally).run;
  assert.deepEqual([withAlly('badger').shell, withAlly('squirrel').power, withAlly('fox').immune], [true, 215, true]);
});

test('what each ally does on the way', () => {
  const at = (ally, id, more = {}) => under(null, id, { badges: null, ally, ...more });
  assert.equal(step(at('bat', '1A', { hearts: 3, done: [0, 1] }), 'roll', [3, 3], [6, 5], [100, 1]).run.hearts, 4);
  let { run } = step(at('goat', '2A'), 'roll', [3, 1], [3, 3]);
  ({ run } = step(run, 'attack', [4, 1], [200, 90], [165, 1], [165, 2]));
  assert.equal(run.fight.enemy.hearts, 2);
  assert.deepEqual(step(at('panda', '2A'), 'roll', [3, 3], [6, 5], [3, 1], [200, 50]).run.haul, { motes: 100 });
  assert.deepEqual(step(at('panda', '2A'), 'roll', [3, 3], [6, 5], [3, 2], [200, 50]).run.haul, { motes: 50 });
  const { run: safe, beats } = step(at('hedgehog', '1C'), 'roll', [3, 2], [6, 4]);
  assert.deepEqual([safe.hearts, beats[1]], [5, { type: 'safe', why: 'scout' }]);
  for (const id of ALLY_IDS) assert.match(ALLIES[id].says, /\.$/);
});

test('every question can be answered in words, whatever is asked', () => {
  for (const kind of ['ally', 'opponent', 'pick_treasure', 'riddle']) assert.ok(ASKS[kind]);
  const random = seeded(31);
  const roll = diceFrom(random);
  const asked = new Set();
  const badges = new Set();
  for (let i = 0; i < 2500; i += 1) {
    const id = HERO_IDS[i % 5];
    let run = offerAllies(newRun(id, 5, keptFor(newBook(), id)), roll);
    for (let steps = 0; !run.end; steps += 1) {
      assert.ok(steps < 3000, 'a run that does not end');
      const open = choices(run);
      if (run.ask) {
        asked.add(run.ask.kind);
        const labels = labelsOf(run.ask, run);
        for (const choice of open) if (!['reroll', 'sacrifice'].includes(choice)) assert.ok(labels[choice], `${run.ask.kind} ${choice}`);
        assert.doesNotMatch([ASKS[run.ask.kind].says(run.ask, run, open)].flat().join(' ') + Object.values(labels).join(' '), /undefined|NaN/);
      }
      const pool = open.length > 1 && random() < 0.85 ? open.filter((choice) => choice !== 'home') : open;
      ({ run } = act(run, pool[Math.floor(random() * pool.length)], roll));
      Object.values(run.badges).forEach((badge) => badges.add(badge));
      assert.ok(run.hearts >= 0 && run.power >= 1);
    }
    assert.deepEqual(JSON.parse(JSON.stringify(run)), run);
  }
  assert.deepEqual([...asked].sort(), Object.keys(ASKS).sort());
  assert.equal(badges.size, 27);
});

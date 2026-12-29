/**
 * @file tests/badges.test.mjs
 * @description The 27 special badges. Each belongs to one kind of roll and takes the place of what that roll usually brings (the owner, 29 December 2026).
 * What each does there is a guess, all but the Mimic, but it does what data/ says it does. Allies and fish: allies.test.mjs.
 *   node --test src/Adventure/tests/badges.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ASKS, labelsOf } from '../data/asks.js';
import { BADGES, BADGE_IDS, RIDDLES } from '../data/badges.js';
import { HERO_IDS, keptFor, newBook } from '../rules/book.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { KINDS, act, beginRun, choices, newRun } from '../rules/run.js';
import { mendRun } from '../save/mend.js';
import { momentsFor } from '../ui/moments.js';
import { kinds, read, script } from './script.mjs';

const step = (run, choice, ...dice) => {
  const roll = script(...dice);
  const next = act(run, choice, roll);
  roll.done();
  return next;
};
/** In a zone with this badge in its corner, as nobody in particular. */
const under = (badge, id = '2A', more = {}) => ({ ...newRun('gil', 1), hero: 'nobody', level: Number(id[0]), zone: id[1], seen: [id], slots: BADGES[badge]?.slots ?? ['fight', 'explore', 'treasure'], badges: { [id]: badge }, ...more });
/** Walks into 1A, and this badge lies there. */
const walkInto = (badge, dice = [], more = {}) => step({ ...newRun('gil', 1), hero: 'nobody', badges: { '1A': badge }, ...more }, 'advance', [3, 1], ...dice);
/** The three rolls, and the dice that say so. In a Swamp zone the poison in the air comes first when you Explore, and here it misses. */
const ROLLS = { fight: [[3, 1]], explore: [[3, 2], [2, 2]], treasure: [[3, 3]] };
/** Rolls the kind that this badge belongs to. */
const claim = (badge, dice = [], more = {}, id = '2A') => step(under(badge, id, more), 'roll', ...ROLLS[BADGES[badge].kind], ...dice);
const ofKind = (kind) => BADGE_IDS.filter((id) => BADGES[id].kind === kind && !BADGES[id].slots);
const typesOf = (beats) => beats.map(({ type }) => type);

test('there are 27: nine red, nine blue and nine green, each with a picture', () => {
  assert.equal(BADGE_IDS.length, 27);
  for (const kind of ['fight', 'explore', 'treasure']) assert.equal(Object.values(BADGES).filter((badge) => badge.kind === kind).length, 9);
  for (const id of BADGE_IDS) assert.ok(existsSync(new URL(`../../../public/images/adventure/badges/${id}.webp`, import.meta.url)), id);
});

test('all five are known from the start: levels 1 to 3 have one of each colour, and none lies where it would do nothing', () => {
  const colours = new Set();
  const seen = { 1: new Set(), 2: new Set(), 3: new Set(), 4: new Set(), 5: new Set() };
  const roll = diceFrom(seeded(41));
  for (let i = 0; i < 4000; i += 1) {
    const { badges } = beginRun('gil', 1, {}, roll);
    const places = Object.keys(badges);
    assert.deepEqual(places.map((id) => id[0]), ['1', '2', '3', '4', '5']);
    assert.ok(places.every((id) => 'ABC'.includes(id[1])));
    const kinds = places.slice(0, 3).map((id) => BADGES[badges[id]].kind);
    assert.deepEqual([...kinds].sort(), ['explore', 'fight', 'treasure']);
    colours.add(kinds.join());
    for (const id of places) seen[id[0]].add(badges[id]);
  }
  assert.equal(colours.size, 6, 'the colours come in every order');
  assert.deepEqual(BADGE_IDS.filter((id) => !seen[1].has(id)), ['less_difficult', 'previous_level']);
  assert.deepEqual(BADGE_IDS.filter((id) => !seen[5].has(id)), ['more_difficult']);
  for (const level of [2, 3, 4]) assert.equal(seen[level].size, 27, `level ${level}`);
  assert.equal(newRun('gil').badges, null);
});

test('a climb from before gets the badges it does not know yet, and the same ones after every refresh', () => {
  const old = { ...JSON.parse(JSON.stringify(newRun('gil', 5))), level: 2, zone: 'A', seen: ['1B', '2A'], badges: { '1C': 'enemy_heart', '2A': 'luck' } };
  delete old.helpers;
  const mended = mendRun(old);
  assert.deepEqual([mended.badges['1C'], mended.badges['2A'], Object.keys(mended.badges).length], ['enemy_heart', 'luck', 5]);
  assert.equal(BADGES[mended.badges[Object.keys(mended.badges).find((id) => id[0] === '3')]].kind, 'treasure', 'red and blue are taken');
  assert.deepEqual(mendRun(JSON.parse(JSON.stringify(old))), mended);
  assert.deepEqual(mendRun(JSON.parse(JSON.stringify(mended))), mended);
  // What it was before the last roll is the same climb.
  const before = { ...old, undo: { choice: 'roll', run: { ...old, badges: { '1C': 'enemy_heart' }, undo: null } } };
  assert.deepEqual(mendRun(before).undo.run.badges, mendRun(before).badges);
});

test('no badge does anything by itself when you come in, and only three of them change the rolls', () => {
  const more = { hearts: 4, haul: { motes: 3, delc: 4 }, luck: 1 };
  const plain = step({ ...newRun('gil', 1), hero: 'nobody', ...more }, 'advance', [3, 1]).run;
  for (const id of BADGE_IDS) {
    // No die falls but the one for where you are.
    const { run, beats } = walkInto(id, [], more);
    assert.deepEqual(typesOf(beats), ['enter'], id);
    assert.deepEqual({ ...run, slots: null, badges: null, undo: null }, { ...plain, slots: null, badges: null, undo: null }, id);
    const { kind, slots, does, fight, treasure, level, enemy, power } = BADGES[id];
    assert.deepEqual(run.slots, slots ? [kind, kind, kind] : KINDS, id);
    // And each of the others has something to do in the place of one roll.
    assert.equal([slots, does, fight, treasure, level, enemy, power].filter(Boolean).length, 1, id);
  }
});

test('a badge shows itself when its own kind is rolled, and never at another roll', () => {
  const roll = diceFrom(seeded(3));
  for (const id of BADGE_IDS) {
    for (const [at, kind] of KINDS.entries()) {
      for (const slot of BADGES[id].slots ? [0] : [at]) {
        const rolled = [slot + 1];
        const { beats } = act(under(id, '2A', { haul: { motes: 5 } }), 'roll', (sides) => rolled.shift() ?? roll(sides));
        const landed = beats.find(({ type }) => type === 'land').what;
        const own = !BADGES[id].slots && landed === BADGES[id].kind;
        assert.equal(beats.filter(({ type }) => type === 'instead').length, own ? 1 : 0, `${id} ${kind}`);
        if (own) assert.equal(beats.find(({ type }) => type === 'instead').id, id);
        // Whoever rolls something else gets the usual: one of the three to fight, or one of the six.
        else if (landed === 'fight') assert.ok(beats.some(({ type }) => type === 'meet'), id);
        else assert.ok(beats.some(({ type, what }) => type === 'find' && what === landed), id);
      }
    }
  }
});

test('blue: the danger of the zone as always, and then the badge instead of a find', () => {
  const got = (badge, dice, more) => claim(badge, dice, more).run;
  assert.equal(got('more_power').power, 230);
  assert.equal(got('less_power').power, 170);
  assert.equal(got('less_power', [], { power: 20 }).power, 1);
  assert.equal(got('more_hearts').hearts, 7);
  assert.equal(got('less_hearts').hearts, 3);
  assert.equal(got('less_hearts', [], { hearts: 2 }).hearts, 1);
  // Never the last one, also when being Vulnerable makes it worse.
  assert.deepEqual([4, 3, 2, 1].map((hearts) => got('less_hearts', [], { hearts, vulnerable: true }).hearts), [1, 1, 2, 1]);
  assert.equal(got('luck').luck, 1);
  for (const id of ['more_power', 'less_power', 'more_hearts', 'less_hearts', 'luck']) assert.deepEqual([got(id).done, got(id).slot, got(id).ask, got(id).haul], [[1], null, null, {}], id);
  // First the poison in the air, and then what the owner said: 30 Power.
  const { run, beats } = step(under('more_power'), 'roll', [3, 2], [2, 1]);
  assert.deepEqual([run.hearts, run.power, run.done], [4, 230, [1]]);
  assert.deepEqual(typesOf(beats), ['land', 'chance', 'hurt', 'instead', 'power']);
  // Toxic, and what is calm in the Woods.
  assert.deepEqual([step(under('more_power', '1C'), 'roll', [3, 2], [4, 1]).run.hearts, step(under('luck', '1B', { hearts: 3 }), 'roll', [3, 2], [4, 1]).run.hearts], [3, 4]);
  // Twice from difficulty 2 on, on levels 4 and 5.
  assert.deepEqual([step(under('more_power', '4A', { difficulty: 2 }), 'roll', [3, 2], [2, 1], [2, 1]).run].map(({ hearts, power }) => [hearts, power]), [[3, 230]]);
  // Whom the danger knocks out gets nothing any more.
  const { run: out, beats: last } = step(under('more_hearts', '2A', { hearts: 1 }), 'roll', [3, 2], [2, 1]);
  assert.deepEqual([out.end, out.hearts, typesOf(last).includes('instead')], ['lost', 0, false]);
});

test('what an Explore does by itself is not lost: home water, and what lies hidden at the lake', () => {
  const { run, beats } = step(under('more_power', '3B', { hero: 'crocagator', hearts: 2, stash: { motes: 9 } }), 'roll', [3, 2], [4, 4]);
  assert.deepEqual([run.hearts, run.haul, run.stash, run.power], [5, { motes: 9 }, null, 230]);
  assert.deepEqual(typesOf(beats), ['land', 'chance', 'heal', 'recover', 'instead', 'power']);
  // Nothing gets through his skin, on a badge neither.
  assert.equal(claim('less_hearts', [], { hero: 'crocagator' }).run.hearts, 5);
});

test('Fishing and the Riddle wait for an answer, and only then the Explore is done', () => {
  let { run } = claim('fishing');
  assert.deepEqual([run.ask.kind, run.ask.tries, run.slot, run.done], ['lure', 4, 1, []]);
  ({ run } = step(run, 'lure_none', [100, 100]));
  assert.deepEqual([run.ask.kind, run.ask.on.fish, run.slot, run.done], ['catch', 'bramble_terror', 1, []]);
  const terror = [...[13, 45, 66, 101, 101].map((sides) => [sides, 1]), ...Array(5).fill([80, 80])];
  for (let i = 0; i < 3; i += 1) ({ run } = step(run, 'cast', ...terror, [100, 100]));
  ({ run } = step(run, 'cast', ...terror));
  assert.deepEqual([run.ask, run.slot, run.done, choices(run)], [null, null, [1], ['roll']]);
  // As the last of the three it makes a full clear.
  ({ run } = claim('riddle', [[8, 1], [3, 1], [2, 1], [1, 1]], { done: [0, 2] }));
  assert.deepEqual([run.ask.kind, run.clear], ['riddle', null]);
  assert.deepEqual([step(run, 'answer_0', [6, 6], [20, 3]).run.clear, step(run, 'answer_1').run.clear], ['full', 'full']);
});

test('Previous Level leads you out of the middle of an Explore, or nowhere', () => {
  const run = under('previous_level', '2A', { badges: { '1A': 'luck', '2A': 'previous_level' }, seen: ['1A', '2A'], done: [0] });
  const { run: back, beats } = step(run, 'roll', [3, 2], [2, 1], [2, 2]);
  assert.deepEqual([back.level, back.zone, back.hearts, back.done, back.slot, back.clear, choices(back)], [1, 'C', 4, [], null, null, ['roll']]);
  assert.deepEqual(typesOf(beats), ['land', 'chance', 'hurt', 'instead', 'enter']);
  // From level 1, or if you know all of the level below, there is no way back. Then it is an Explore that came to nothing.
  const { run: stuck, beats: tried } = claim('previous_level', [], { seen: ['1A', '1B', '1C', '2A'] });
  assert.deepEqual([stuck.level, stuck.done, tried.at(-1)], [2, [1], { type: 'stuck' }]);
  assert.deepEqual([claim('previous_level', [], {}, '1A').run.done, claim('previous_level', [], { done: [0, 2] }, '1A').run.clear], [[1], 'full']);
});

test('coming up again, a level you know all of is passed by', () => {
  const run = under(null, '1A', { badges: null, clear: 'clear', seen: ['1A', '2A', '2B', '2C'] });
  assert.equal(step(run, 'advance', [3, 2]).run.level, 3);
  assert.equal(step({ ...run, seen: ['1A', '2A', '2B'] }, 'advance', [1, 1]).run.level, 2);
});

test('red: the Fight as the badge says', () => {
  const met = (badge, ...dice) => claim(badge, dice).run.fight;
  assert.equal(met('more_difficult', [3, 1]).enemy.name, 'Sars Strand Viralphage');
  assert.equal(met('less_difficult', [3, 2]).enemy.name, 'Bramble Hound');
  assert.deepEqual([met('enemy_power', [3, 2]).enemy.power, met('enemy_heart', [3, 2]).enemy.hearts, met('player_power', [3, 2]).hero.power], [180, 3, 250]);
  let { run } = claim('pick_opponent');
  assert.deepEqual(labelsOf(run.ask, run), { enemy_0: 'Mire Mantis', enemy_1: 'Bog Bug', enemy_2: 'Bramble Hound' });
  ({ run } = step(run, 'enemy_1'));
  assert.equal(run.fight.enemy.name, 'Bog Bug');
  ({ run } = claim('auto_victory', [[3, 1]]));
  assert.deepEqual([run.fight, run.wins, run.haul, run.done, run.fallen], [null, 1, { part_medium: 1 }, [0], { '2A': 'Mire Mantis' }]);
  ({ run } = claim('coin_combat', [[3, 1], [2, 1]]));
  assert.deepEqual([run.wins, run.done], [1, [0]]);
  ({ run } = claim('coin_combat', [[3, 1], [2, 2]]));
  assert.deepEqual([run.wins, run.hearts, run.done], [0, 3, [0]]);
});

test('red holds until that Fight is over, whoever comes after it, and not for a fight that an Explore brings', () => {
  // A Poacher falls, and a Bog Bug comes: it is still the same roll.
  for (const [badge, power, hearts, mine] of [['enemy_power', 160, 2, 200], ['enemy_heart', 130, 3, 200], ['player_power', 130, 2, 250]]) {
    let { run } = claim(badge, [[3, 3]], {}, '1B');
    run.fight.enemy.hearts = 1;
    ({ run } = step(run, 'attack', [mine, 90], [run.fight.enemy.power, 1], [4, 1], [50, 5], [3, 1], [3, 1]));
    assert.deepEqual([run.fight.enemy.name, run.fight.enemy.power, run.fight.enemy.hearts, run.fight.hero.power], ['Bog Bug', power, hearts, mine], badge);
    run.fight.enemy.hearts = 1;
    ({ run } = step(run, 'attack', [mine, 90], [power, 1]));
    assert.deepEqual([run.fight, run.done, run.power], [null, [0], 200], badge);
  }
  // Bandits at the outpost, and what is not alone up there, are what an Explore found.
  for (const badge of ['enemy_power', 'enemy_heart', 'player_power']) {
    const { run: seen } = step(under(badge, '1B'), 'roll', [3, 2], [4, 4], [6, 6], [50, 5]);
    const { fight } = step(seen, 'search', [20, 1]).run;
    assert.deepEqual([fight.enemy.power, fight.enemy.hearts, fight.hero.power], [130, 3, 200], badge);
    const { fight: other } = step(under(badge, '5A'), 'roll', [3, 2], [2, 2], [6, 1], [3, 1]).run;
    assert.deepEqual([other.enemy.power, other.enemy.hearts, other.hero.power], [210, 6, 200], badge);
  }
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

test('any other badge is a roll like any other, and luck takes it back', () => {
  const again = (run) => choices(run).filter((choice) => ['reroll', 'sacrifice'].includes(choice));
  const lucky = { luck: 1, hero: 'marinska', haul: { motes: 3, delc: 4 } };
  const dice = { riddle: [[8, 1], [3, 1], [2, 1], [1, 1]], sigil: [[20, 1]], trove: [[6, 6], [20, 1], [6, 6], [20, 2], [6, 5], [200, 9]], double_treasure: [[6, 5], [200, 9]], random_zone: [[5, 1], [3, 1], [6, 5], [100, 9]], lose_random: [[2, 1]], previous_level: [[3, 1]] };
  for (const id of [...ofKind('explore'), ...ofKind('treasure')].filter((one) => one !== 'mimic')) assert.deepEqual(again(claim(id, dice[id], lucky).run), ['reroll', 'sacrifice'], id);
  // The haul comes back with it.
  const { run } = claim('lose_every', [], lucky);
  assert.deepEqual([run.haul, step(run, 'reroll', [3, 2], [2, 2], [6, 3]).run.haul], [{}, { motes: 3, delc: 4 }]);
  // The luck that a badge gives is for later.
  assert.deepEqual(again({ ...claim('luck').run }), []);
  // Whoever is brought to a fight by a Mimic stays there.
  assert.deepEqual(choices(claim('mimic', [], lucky).run), ['attack']);
});

test('green: what the badge does instead of one of the six', () => {
  assert.deepEqual(claim('sigil', [[20, 14]]).run.haul, { sigil_ort: 1 });
  assert.deepEqual(claim('trove', [[6, 6], [20, 1], [6, 6], [20, 2], [6, 5], [200, 9]]).run.haul, { mount_food: 3, motes: 9 });
  assert.deepEqual(claim('lose_random', [[2, 1]], { haul: { motes: 3, delc: 4 } }).run.haul, { delc: 4 });
  assert.deepEqual(claim('lose_every', [], { haul: { motes: 3, delc: 4 } }).run.haul, {});
  assert.deepEqual(claim('double_treasure', [[6, 5], [200, 40]]).run.haul, { motes: 80 });
  assert.deepEqual([claim('random_zone', [[5, 5], [3, 2], [6, 5]]).run.haul, claim('random_zone', [[5, 5], [3, 2], [6, 5]]).run.exp], [{}, 15]);
  for (const id of ['lose_every', 'lose_random']) assert.deepEqual(claim(id).run.done, [2], id);
  assert.deepEqual(claim('sigil', [[20, 1]]).run.done, [2]);
  let { run } = claim('pick_treasure');
  assert.deepEqual(Object.values(labelsOf(run.ask, run)), ['Poison', '1 to 8 Poison Sludge', '1 to 20 Red Flowers', '1 to 20 Blue Flowers', '1 to 200 Motes', '1 to 20 Mount Food']);
  ({ run } = step(run, 'pick_5', [200, 60]));
  assert.deepEqual([run.haul, run.done], [{ motes: 60 }, [2]]);
  ({ run } = claim('mimic'));
  assert.deepEqual([run.fight.enemy.name, run.fight.enemy.power, run.fight.enemy.hearts], ['Mimic', 500, 1]);
  ({ run } = step(run, 'attack', [200, 90], [500, 1], [6, 5], [200, 10], [6, 5], [200, 20], [6, 6], [20, 4]));
  assert.deepEqual([run.haul, run.done], [{ motes: 30, mount_food: 4 }, [2]]);
});

test('a sign from before counts for a Sigil and for the first of a trove, and waits if there is no Treasure', () => {
  assert.deepEqual([claim('sigil', [[20, 1], [20, 14]], { nextTreasure: 'double' }).run.haul, claim('sigil', [], { nextTreasure: 'lost' }).run.haul, claim('sigil', [], { nextTreasure: 'lost' }).run.nextTreasure], [{ sigil_el: 1, sigil_ort: 1 }, {}, null]);
  assert.deepEqual(claim('trove', [[6, 6], [20, 5], [6, 6], [20, 2], [6, 5], [200, 9]], { nextTreasure: 'double' }).run.haul, { mount_food: 12, motes: 9 });
  assert.equal(claim('lose_every', [], { nextTreasure: 'double', haul: { motes: 3 } }).run.nextTreasure, 'double');
});

test('x2 Treasure doubles the Treasure roll of its zone, and no other Treasure there', () => {
  // Gil's flower, when he comes in, and a windfall that an Explore finds.
  assert.deepEqual(walkInto('double_treasure', [[4, 1], [6, 5], [100, 7]], { hero: 'gil' }).run.haul, { motes: 7 });
  const { run } = step(under('double_treasure', '5A'), 'roll', [3, 2], [2, 2], [6, 4], ...[100, 200, 300, 500].flatMap((motes) => [[6, 5], [motes, 1]]));
  assert.deepEqual(run.haul, { motes: 4 });
});

test('where nothing usual is rolled, no ally has a say in it', () => {
  // The Cat Prince and the potion of Sensing after a Treasure. But a Sigil is a Sigil, and Averna looks twice.
  assert.deepEqual(claim('sigil', [[20, 1], [20, 14]], { ally: 'averna' }).run.haul, { sigil_ort: 1 });
  const second = (run) => choices(run).filter((choice) => ['fence', 'sense', 'sense_more'].includes(choice));
  for (const id of ['sigil', 'lose_every']) assert.deepEqual(second(claim(id, id === 'sigil' ? [[20, 1]] : [], { ally: 'cat_prince', potion: 'sensing', haul: { motes: 1 } }).run), [], id);
  assert.deepEqual(second(claim('trove', [[6, 5], [200, 1], [6, 5], [200, 1], [6, 5], [200, 1]], { ally: 'cat_prince', potion: 'sensing' }).run), []);
  // Doubled it is still the usual roll. The other one is doubled too.
  const { run } = claim('double_treasure', [[6, 5], [200, 40]], { ally: 'cat_prince', potion: 'sensing' });
  assert.deepEqual(second(run), ['fence', 'sense', 'sense_more']);
  assert.deepEqual(step(run, 'fence', [5, 2], [8, 3]).run.haul, { poison_sludge: 6 });
  // Cherry goes to the water first. What lies there is the badge.
  const { run: lake } = step(under('luck', '3B', { ally: 'cherry' }), 'roll', [4, 4]);
  assert.deepEqual([lake.luck, lake.done, lake.ask], [1, [1], null]);
});

test('where the paths shifted, a badge counts for every roll of its kind, or for none', () => {
  let { run } = step(under('more_power', '2A', { slots: ['explore', 'fight', 'explore'] }), 'roll', [3, 1], [2, 2]);
  ({ run } = step(run, 'roll', [3, 3], [2, 2]));
  assert.deepEqual([run.power, run.done], [260, [0, 2]]);
  ({ run } = step(run, 'roll', [3, 3]));
  assert.deepEqual([run.power, run.clear], [260, 'clear']);
});

test('a run from before, when a badge went off as you came in, does not get it twice', () => {
  const stored = (run) => { const { spent, ...old } = JSON.parse(JSON.stringify(run)); assert.equal(spent, null); return old; };
  const here = under('more_power', '2A', { power: 230, undo: null });
  const { run } = step(mendRun({ ...stored(here), hero: 'gil' }), 'roll', [3, 2], [2, 2], [6, 3]);
  assert.deepEqual([run.power, run.done, run.spent], [210, [1], '2A']);
  // The next one is new to it.
  const { run: next } = step({ ...run, badges: { '2A': 'more_power', '3A': 'more_power' }, clear: 'clear', used: {}, bloomed: 1 }, 'advance', [3, 1]);
  assert.equal(step(next, 'roll', [3, 2], [2, 2]).run.power, 240);
  // Those that changed a roll before have not had their turn, and a run from now on is left alone.
  assert.equal(mendRun({ ...stored(under('double_treasure')), hero: 'gil' }).spent, null);
  assert.equal(mendRun(JSON.parse(JSON.stringify({ ...here, hero: 'gil' }))).spent, null);
  // A riddle that was asked on the way in can still be answered, and so can a fish be caught.
  const asked = mendRun({ ...stored(under('riddle')), hero: 'gil', ask: { kind: 'riddle', times: 0, at: 0, order: [0, 1, 2] } });
  const { run: after } = step(asked, 'answer_0', [6, 5], [200, 8]);
  assert.deepEqual([after.haul, after.luck, after.done, choices(after)], [{ motes: 8 }, 1, [], ['roll']]);
});

const shows = (run, ...dice) => { const { run: next, beats } = step(run, 'roll', ...dice); return momentsFor('roll', beats, run, next); };

test('what you see: the badge lies on its token, and its turn comes in the place of what that token usually brings', () => {
  const seen = (run, ...dice) => kinds(shows(run, ...dice));
  assert.deepEqual(seen(under('more_power'), [3, 2], [2, 1]), ['tokens', 'banner', 'roulette', 'harm', 'sheet:opens', 'sheet:reads!']);
  assert.deepEqual(seen(under('enemy_power'), [3, 1], [3, 1]), ['tokens', 'affix', 'bush']);
  assert.deepEqual(seen(under('double_treasure'), [3, 3], [6, 5], [200, 1]), ['tokens', 'affix', 'chest:opens', 'chest:reads!']);
  assert.deepEqual(seen(under('mimic'), [3, 3]), ['tokens', 'affix', 'bush']);
  assert.deepEqual(seen(under('coin_combat'), [3, 1], [3, 1], [2, 2]), ['tokens', 'affix', 'roulette', 'harm']);
  assert.deepEqual(seen(under('auto_victory'), [3, 1], [3, 1]), ['tokens', 'affix', 'won:opens', 'won:reads!']);
  const back = under('previous_level', '2A', { badges: { '1A': 'luck', '2A': 'previous_level' }, seen: ['1A', '2A'] });
  assert.deepEqual(seen(back, [3, 2], [2, 2], [2, 2]), ['tokens', 'banner', 'roulette', 'sheet:opens', 'sheet:reads!', 'out', 'paths', 'walk', 'dive', 'banner']);
  // It lies on the tokens of its colour that are still to come, and those that made all three the same lie on none.
  const affixes = (run) => shows(run, [3, 3], [6, 5], [200, 1])[0].tokens.map(({ affix }) => affix);
  assert.deepEqual([affixes(under('luck')), affixes(under('luck', '2A', { done: [1] })), affixes(under('double_treasure')), affixes(under('all_treasure'))], [[null, 'luck', null], [null, null, null], [null, null, 'double_treasure'], [null, null, null]]);
});

test('what you read: the badge says which roll it belongs to, and at that roll what it does', () => {
  for (const [id, { kind, says, slots }] of Object.entries(BADGES)) assert.ok(slots || says.includes({ fight: 'Fight', explore: 'Explore', treasure: 'Treasure' }[kind]) || id === 'mimic', `${id} does not say which roll it belongs to`);
  const told = (badge, dice, more) => read(shows(under(badge, '2A', more), ...ROLLS[BADGES[badge].kind], ...dice));
  assert.deepEqual(told('more_power', []).slice(-3), ['+30 Power', BADGES.more_power.says, 'You feel stronger: 30 more Power for the rest of the cycle.']);
  assert.ok(told('lose_every', []).includes('But you carry nothing it could take.'));
  assert.ok(told('less_hearts', [], { hearts: 1 }).includes('But you have too few Hearts left for that.'));
  assert.ok(told('auto_victory', [[3, 1]]).includes('Mire Mantis falls without a fight.'));
  // Whoever comes into a zone where all three rolls are the same reads that at once.
  const run = { ...newRun('gil', 1), hero: 'nobody', badges: { '1A': 'all_fight' } };
  const { run: next, beats } = step(run, 'advance', [3, 1]);
  assert.deepEqual(momentsFor('advance', beats, run, next).at(-1).lines, ['All three rolls here are Fights.']);
});

test('the Sphinx: a right answer is worth it, a wrong one hurts, and the right one is not always first', () => {
  const { run } = claim('riddle', [[8, 1], [3, 2], [2, 1], [1, 1]]);
  assert.deepEqual(run.ask.order, [1, 0, 2]);
  assert.deepEqual(Object.values(labelsOf(run.ask, run)), [RIDDLES[0][2], RIDDLES[0][1], RIDDLES[0][3]]);
  const { run: right } = step(run, 'answer_1', [6, 5], [200, 30]);
  assert.deepEqual([right.haul, right.luck, right.ask], [{ motes: 30 }, 1, null]);
  assert.equal(step(run, 'answer_0').run.hearts, 4);
  // The reroll she gives is for later. With one of your own you can ask for another Treasure, and only once.
  assert.ok(!choices(right).includes('reroll'));
  let { run: again } = step({ ...run, luck: 1 }, 'answer_1', [6, 5], [200, 30]);
  assert.deepEqual([again.luck, choices(again).includes('reroll')], [2, true]);
  ({ run: again } = step(again, 'reroll', [6, 5], [200, 70]));
  assert.deepEqual([again.haul, again.luck, choices(again).includes('reroll')], [{ motes: 70 }, 1, false]);
  for (const riddle of RIDDLES) assert.equal(new Set(riddle).size, 4);
});

test('every question can be answered in words, whatever is asked', () => {
  for (const kind of ['opponent', 'pick_treasure', 'riddle']) assert.ok(ASKS[kind]);
  const random = seeded(31);
  const roll = diceFrom(random);
  const asked = new Set();
  const badges = new Set();
  for (let i = 0; i < 2500; i += 1) {
    const id = HERO_IDS[i % 5];
    let run = beginRun(id, 5, keptFor(newBook(), id), roll);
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

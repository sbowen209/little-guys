/**
 * @file tests/words.test.mjs
 * @description Everything that can happen in a run has words for it, and every enemy and item has a picture.
 *   node --test src/Adventure/tests/words.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { mimicOn } from '../data/badges.js';
import { FINDS } from '../data/finds.js';
import { ITEMS } from '../data/items.js';
import { FIGHTS } from '../data/swamp.js';
import { HERO_IDS, keptFor, newBook } from '../rules/book.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { startFight } from '../rules/fight.js';
import { act, choices, newRun, offerAllies } from '../rules/run.js';
import { isBlow, momentsFor } from '../ui/moments.js';
import { cardOf } from '../ui/props.js';
import { blows, defeat, question, rolled, story, supportLeft, victory, whyNotUp } from '../ui/words.js';
import { ALLIES } from '../data/allies.js';
import { script } from './script.mjs';

const plain = (line) => {
  assert.equal(typeof line, 'string');
  assert.match(line, /^[-+]?[A-Zx0-9].*[.!?]$/, line);
  assert.doesNotMatch(line, /undefined|null|NaN|\.\./, line);
};

test('thousands of rolls and rounds, and words for every one', () => {
  const random = seeded(5);
  const roll = diceFrom(random);
  const said = new Set();
  for (let i = 0; i < 2500; i += 1) {
    // Some start high up, so the rare enemies of level 5 get their turn.
    let run = i % 2 ? offerAllies(newRun(HERO_IDS[i % 5], 4, keptFor(newBook(), HERO_IDS[i % 5])), roll) : { ...newRun('shiva', 7), level: 4, zone: 'B', seen: ['4B'], clear: 'clear', power: 400, luck: 1, haul: { motes: 50, delc: 70, red_flower: 4 } };
    while (!run.end) {
      const all = choices(run);
      // Home now and then, or somebody who may not go up would talk to a trader for ever.
      const open = all.length > 1 && random() < 0.95 ? all.filter((choice) => choice !== 'home') : all;
      const choice = open[Math.floor(random() * open.length)];
      const { run: next, beats } = act(run, choice, roll);
      const last = { choice, beats, before: run };
      if (isBlow(choice)) {
        const { attack, lines } = blows(last);
        if (attack) assert.ok(attack.winner);
        assert.ok(lines.length > 0);
        lines.forEach((line) => { plain(line); said.add(line.replace(/\d+/g, '#')); });
        if (!next.fight && !next.end) {
          const { title, lines: after } = victory(last);
          assert.match(title, / falls$/);
          after.forEach(plain);
          assert.ok(!after.some((line) => line.includes(' falls.')));
        }
      } else {
        const { title, lines, loot, cry } = story(last);
        assert.ok(title);
        assert.ok(lines.every((line) => typeof line === 'string'), JSON.stringify([choice, beats, lines]).slice(0, 900));
        lines.forEach(plain);
        assert.equal(new Set(lines).size, lines.length, lines.join(' '));
        if (next.ask) { const asked = question(next, last); asked.lines.forEach(plain); assert.equal(new Set(asked.lines).size, asked.lines.length); }
        if (!cry && next.level < 6 && !next.ask && !['leave', 'keep', 'home'].includes(choice)) assert.ok(lines.length + loot.length > 0, `${run.level}${run.zone} ${JSON.stringify(beats)}`);
      }
      if (next.end === 'lost') { plain(defeat(last)); assert.doesNotMatch(defeat(last), /knocked out/); }
      run = next;
    }
  }
  for (const part of ['heavy blow', 'thorns', 'blood burns', 'bursts', 'bramble strikes', 'last breath', 'Chaos costs', 'vines', 'Toxic, and', 'grows back', 'gets up again', 'for this fight', 'rest of the cycle', 'Vulnerable now', 'something else comes', 'another Poacher', 'drink it in', 'gale costs', 'thorns cost', 'shell takes', 'get up again']) {
    assert.ok([...said].some((line) => line.includes(part)), `never said: ${part}`);
  }
});

/** Does one thing with these dice, and hands over what words.js gets. */
const did = (run, choice, ...dice) => { const roll = script(...dice); const { run: next, beats } = act(run, choice, roll); roll.done(); return { next, last: { choice, beats, before: run } }; };
/** In a zone as nobody in particular, against somebody with one Heart left. */
const facing = (id, enemy, more = {}, then = null) => {
  const run = { ...newRun('gil'), hero: 'nobody', level: Number(id[0]), zone: id[1], seen: [id], slot: 0, ...more };
  return { ...run, fight: { ...startFight({ power: run.power, hearts: run.hearts, full: 5 }, { ...enemy, hearts: 1 }), then } };
};

test('what a fight was good for, or did to you afterwards, is told as well', () => {
  const ELEMENTAL = { ...FIGHTS['4B'][0], level: 4 };
  const won = facing('3A', ELEMENTAL, { haul: { motes: 20 } }, { kind: 'entropy' });
  won.fight.enemy.rose = true;
  assert.ok(victory(did(won, 'attack', [200, 90], [200, 1], [300, 40]).last).lines.includes('Your 60 Motes become 120.'));
  // A Mimic holds two Treasures, and both can be poison.
  const mimic = (hearts) => facing('2A', mimicOn(2), { hearts, badges: { '2A': 'mimic' } }, { kind: 'mimic' });
  const twice = did(mimic(5), 'attack', [200, 90], [500, 1], [6, 1], [2, 1], [6, 1], [2, 1], [6, 5], [200, 1]);
  assert.deepEqual([twice.next.hearts, victory(twice.last).lines], [3, ['90 beats 1.', 'Poison: a 1 on 1d2.', 'You walk straight into poison, and it costs you 2 Hearts.']]);
  assert.deepEqual(momentsFor('attack', twice.last.beats, twice.last.before, twice.next).filter(({ beat }) => beat?.type === 'hurt').map(({ now }) => now.hearts), [4, 3]);
  const dead = did(mimic(1), 'attack', [200, 90], [500, 1], [6, 1], [2, 1]);
  assert.deepEqual([dead.next.end, defeat(dead.last)], ['lost', 'Mimic falls. Poison: a 1 on 1d2. You walk straight into poison, and it costs you a Heart.']);
});

test('harm that comes twice is told once, with all it cost', () => {
  const run = { ...newRun('gil'), hero: 'nobody', level: 4, zone: 'A', seen: ['4A'], difficulty: 2 };
  const passive = (first, second) => story(did(run, 'roll', [3, 2], [2, first], [2, second], [6, 4]).last).lines.filter((line) => line.includes('poison'));
  assert.deepEqual(passive(1, 1), ['The poison in the air costs you 2 Hearts.']);
  assert.deepEqual(passive(2, 1), ['The poison in the air costs you a Heart.']);
  assert.deepEqual(passive(2, 2), ['Poison Swamp: a 2 on 1d2. The poison in the air passes you by.']);
  const { lines } = blows(did({ ...facing('3B', { ...FIGHTS['3B'][0], level: 3 }), fight: startFight({ power: 200, hearts: 5 }, { ...FIGHTS['3B'][0], level: 3 }) }, 'attack', [200, 90], [200, 1], [4, 3], [200, 1], [80, 9], [200, 90], [80, 2], [200, 1], [80, 9]).last);
  assert.ok(lines.includes('The brambles strike back and cost you 2 Hearts.'), lines.join(' '));
});

test('every die outside a fight says whose it is, what its sides mean, and what came of it', () => {
  const chance = (why, sides, value, need = 1, more = {}) => rolled({ type: 'chance', why, sides, value, need, ...more }, 'C');
  assert.deepEqual(chance('passive', 4, 3), { name: 'Toxic Bog', rule: 'Rolling 1d4: a 1 costs you 2 Hearts.', value: 3, isHit: false, verdict: 'The bog lets you pass.' });
  assert.deepEqual([chance('cultivate', 4, 1).verdict, chance('cultivate', 4, 2).verdict], ['A flower blooms where you stand, and brings a Treasure.', 'No flower this time.']);
  for (const [why, sides, need, more] of [['find', 2, 1], ['find', 4, 1], ['plants', 2, 1], ['dare', 2, 1], ['dare', 4, 1], ['seed', 6, 4], ['poacher', 20, 8], ['elemental', 20, 4], ['season', 2, 1], ['coin', 2, 1], ['whirl', 2, 1, { what: 'fight' }], ['shell', 4, 1]]) {
    for (const value of [1, sides]) { const { name, rule, verdict } = chance(why, sides, value, need, more); assert.ok(name); plain(rule); plain(verdict); }
  }
});

test('nobody comes along: a support stays at the home base, and says what is left of it', () => {
  const run = (ally, more = {}) => ({ ...newRun('gil'), ally, ...more });
  const said = Object.values(ALLIES).map(({ says }) => says).join(' ') + story({ choice: 'belle', beats: [{ type: 'gift', what: 'ally', id: 'belle' }], before: { ...newRun('gil'), ask: { kind: 'ally', who: ['belle'] } } }).lines.join(' ');
  assert.doesNotMatch(said, /comes? along|goes? with/);
  assert.match(said, /Belle supports you from the home base\./);
  assert.match(supportLeft(run('jinney', { potion: 'rage' })), /^You have a potion of Rage\./);
  assert.deepEqual([supportLeft(run('jinney')), supportLeft(run('belle', { milk: 1 })), supportLeft(run('joyce')), supportLeft(run('joyce', { used: { tell: true } })), supportLeft(run('cherry'))], ['The potion is used up.', 'The bottle is still full.', 'Not used yet.', 'Used in this climb.', null]);
});

test('every enemy and every item has a picture that exists', () => {
  const art = readFileSync(new URL('../ui/art.js', import.meta.url), 'utf8');
  const file = (path) => existsSync(new URL(`../../../public/images/adventure/${path}.webp`, import.meta.url));
  for (const { name } of Object.values(FIGHTS).flat()) {
    const found = art.match(new RegExp(`(?:'${name}'|\\b${name}): enemy\\('(\\w+)'`));
    assert.ok(found && file(`enemies/${found[1]}`), name);
  }
  for (const [id, { art: picture }] of Object.entries(ITEMS)) assert.ok(file(`items/${picture}`), id);
  for (const level of [1, 2, 3, 4, 5]) for (const zone of 'ABC') assert.ok(file(`zones/small/${level}${zone}`));
  for (const other of ['zones/small/start', 'zones/small/goal', 'items/heart', 'badges/fight', 'badges/explore', 'badges/treasure', 'badges/clear', 'badges/full']) assert.ok(file(other), other);
});

test('an answer you can see has pictures that exist, and says how many', () => {
  const file = (path) => existsSync(new URL(`../../../public/images/adventure/${path}.webp`, import.meta.url));
  const run = { ...newRun('gil'), haul: { delc: 60, red_flower: 7, pet_food: 2 } };
  for (const place of Object.keys(FINDS.treasure)) for (let i = 1; i <= 6; i += 1) for (const [kind, id] of cardOf(`pick_${i}`, { ...run, ask: { kind: 'pick_treasure', place } }).pictures) assert.ok(file(`${kind}s/${id}`), `${place} ${id}`);
  for (const id of Object.keys(FIGHTS)) for (const at of [0, 1, 2]) assert.match(cardOf(`enemy_${at}`, { ...run, difficulty: 3, ask: { kind: 'opponent', level: id[0], zone: id[1] } }).note, /^\d+ Power\n\d Hearts?$/);
  const trade = (choice) => cardOf(choice, { ...run, ask: { kind: 'trader', zone: '2A' } });
  assert.deepEqual(trade('red_to_blue'), { pictures: [['item', 'red_flower'], ['item', 'blue_flower']], becomes: true, count: 7 });
  assert.equal(trade('leave'), null);
});

test('a level that does not let you go up says why, and one that does says nothing', () => {
  const run = (hero, more) => ({ ...newRun(hero, 4), level: 5, zone: 'A', seen: ['5A'], clear: 'clear', ...more });
  assert.equal(whyNotUp(run('gil')), null);
  assert.match(whyNotUp(run('gil', { difficulty: 1 })), /^The temple is shut.*level 4 or 5\.$/);
  assert.match(whyNotUp(run('gil', { difficulty: 1, seen: ['5A', '5B', '5C'] })), /no other zone here\.$/);
  assert.equal(whyNotUp(run('gil', { difficulty: 1, won: [4] })), null);
  assert.equal(whyNotUp(run('gil', { difficulty: 1, clear: null })), null);
  assert.equal(whyNotUp(run('gil', { difficulty: 1, level: 3, zone: 'A', seen: ['3A'] })), null);
  // Shiva's reason goes first: a fight won on level 5 opens the temple as well.
  assert.match(whyNotUp(run('shiva', { difficulty: 1 })), /^Shiva does not go up/);
  assert.match(whyNotUp(run('shiva', { level: 2, zone: 'A', seen: ['2A'], won: [1] })), /on this level\.$/);
  assert.equal(whyNotUp(run('shiva', { won: [5], difficulty: 1 })), null);
});

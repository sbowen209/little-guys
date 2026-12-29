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
import { TRADERS } from '../data/traders.js';
import { HERO_IDS, keptFor, newBook } from '../rules/book.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { startFight } from '../rules/fight.js';
import { act, beginRun, choices, newRun } from '../rules/run.js';
import { isBlow, showFor } from '../ui/moments.js';
import { cardOf } from '../ui/props.js';
import { blows, defeat, question, sayFind, supportLeft, titleOfFind, whyNotUp } from '../ui/words.js';
import { ALLIES } from '../data/allies.js';
import { read, script } from './script.mjs';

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
    let run = i % 2 ? beginRun(HERO_IDS[i % 5], 4, keptFor(newBook(), HERO_IDS[i % 5]), roll) : { ...newRun('shiva', 7), level: 4, zone: 'B', seen: ['4B'], clear: 'clear', power: 400, luck: 1, haul: { motes: 50, delc: 70, red_flower: 4 } };
    while (!run.end) {
      const all = choices(run);
      // Home now and then, or somebody who may not go up would talk to a trader for ever.
      const open = all.length > 1 && random() < 0.95 ? all.filter((choice) => choice !== 'home') : all;
      const choice = open[Math.floor(random() * open.length)];
      const { run: next, beats } = act(run, choice, roll);
      const last = { choice, beats, before: run };
      const { moments, page } = showFor(choice, beats, run, next);
      if (isBlow(choice)) {
        const { attack, lines } = blows(last);
        if (attack) assert.ok(attack.winner);
        assert.ok(lines.length > 0);
        lines.forEach((line) => { plain(line); said.add(line.replace(/\d+/g, '#')); });
        if (!next.fight && !next.end) assert.match(moments.find(({ kind }) => kind === 'won').page.title, / falls$/);
      }
      const names = [];
      for (const { title, text, why, lines = [], page: open_, wheel } of moments) {
        for (const line of [text, why, wheel?.rule, wheel?.verdict, ...lines, open_?.intro, ...(open_?.lines ?? [])]) if (line) plain(line);
        for (const name of [title, wheel?.title, open_?.title]) if (name !== undefined) { assert.match(name, /^[A-Z0-9+-].*[^.]$/, name); assert.doesNotMatch(name, /undefined|null|NaN/); names.push(name); }
        if (open_) assert.equal(new Set(open_.lines).size, open_.lines.length, open_.lines.join(' '));
      }
      // Never a die, and never a coin: chance is tokens (the friend, 29 December 2026).
      assert.doesNotMatch([...read(moments), ...names].join(' '), /\b(dice|die|coin|\d+d\d+)\b/i);
      // Whatever happens has something to read, or to see.
      if (!['leave', 'keep'].includes(choice)) assert.ok(moments.length || page || next.ask, `${choice} ${JSON.stringify(beats)}`);
      if (next.ask) { const asked = question(next, page); [...asked.lines, ...asked.just].forEach(plain); assert.equal(new Set([...asked.just, ...asked.lines]).size, asked.just.length + asked.lines.length); }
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

const shown = ({ next, last: { choice, beats, before } }) => showFor(choice, beats, before, next).moments;

test('what a fight was good for, or did to you afterwards, is told as well', () => {
  const ELEMENTAL = { ...FIGHTS['4B'][0], level: 4 };
  const won = facing('3A', ELEMENTAL, { haul: { motes: 20 } }, { kind: 'entropy' });
  won.fight.enemy.rose = true;
  const { page } = shown(did(won, 'attack', [200, 90], [200, 1], [300, 40])).find(({ waits }) => waits);
  assert.deepEqual([page.title, page.lines, page.loot], ['Entropy Elemental falls', ['Your 60 Motes become 120.'], [{ item: 'exp', n: 4 }, { item: 'motes', n: 40 }]]);
  // A Mimic holds three Treasures, and two of them can be poison.
  const mimic = (hearts) => facing('2A', mimicOn(2), { hearts, badges: { '2A': 'mimic' } }, { kind: 'mimic' });
  const twice = did(mimic(5), 'attack', [200, 90], [500, 1], [6, 1], [2, 1], [6, 1], [2, 1], [6, 5], [200, 1]);
  const all = shown(twice);
  assert.deepEqual([twice.next.hearts, all.filter(({ kind }) => kind === 'harm').map(({ now, text }) => [now.hearts, text])], [3, [[4, 'The poison costs you a Heart.'], [3, 'The poison costs you a Heart.']]]);
  assert.deepEqual([all.at(-1).page.loot, all.find(({ page }) => page?.kind === 'won').page.loot], [[{ item: 'motes', n: 1 }], [{ item: 'exp', n: 2 }]]);
  const dead = did(mimic(1), 'attack', [200, 90], [500, 1], [6, 1], [2, 1]);
  assert.deepEqual([dead.next.end, defeat(dead.last), shown(dead).at(-1).kind], ['lost', 'The poison costs you a Heart.', 'defeated']);
});

test('the danger of a zone that comes twice is shown twice, and says so', () => {
  const run = { ...newRun('gil'), hero: 'nobody', level: 4, zone: 'A', seen: ['4A'], difficulty: 2 };
  const passive = (first, second) => shown(did(run, 'roll', [3, 2], [2, first], [2, second], [6, 4])).filter(({ kind }) => ['banner', 'roulette', 'harm'].includes(kind)).map(({ title, wheel, text }) => text ?? title ?? wheel.rule);
  assert.deepEqual(passive(1, 1), ['Poison Swamp', '2 of 4: the poison costs you a Heart.', 'The poison in the air costs you a Heart.', 'Once more. 2 of 4: the poison costs you a Heart.', 'The poison in the air costs you a Heart.']);
  assert.deepEqual(passive(2, 1).length, 4);
  const { lines } = blows(did({ ...facing('3B', { ...FIGHTS['3B'][0], level: 3 }), fight: startFight({ power: 200, hearts: 5 }, { ...FIGHTS['3B'][0], level: 3 }) }, 'attack', [200, 90], [200, 1], [4, 3], [200, 1], [80, 9], [200, 90], [80, 2], [200, 1], [80, 9]).last);
  assert.ok(lines.includes('The brambles strike back and cost you 2 Hearts.'), lines.join(' '));
});

test('what a zone can have in store is said so that somebody can decide by it', () => {
  for (const [place, finds] of Object.entries(FINDS.explore)) finds.forEach((find, i) => {
    plain(sayFind(find));
    assert.ok(titleOfFind({ what: 'explore', place, pick: i + 1 }).length > 2, `${place} ${i}`);
    for (const { d, hurt } of find.does) { if (d) assert.ok(sayFind(find).includes(`1 to ${d}`), `${place} ${i}`); if (hurt) assert.match(sayFind(find), /Heart/); }
  });
});

test('nobody comes along: a support stays at the home base, and says what is left of it', () => {
  const run = (ally, more = {}) => ({ ...newRun('gil'), ally, ...more });
  const before = { ...newRun('gil', 1, { helpers: ['belle'] }), hero: 'nobody' };
  const said = Object.values(ALLIES).map(({ says }) => says).join(' ') + read(shown(did(before, 'support', [1, 1]))).join(' ');
  assert.doesNotMatch(said, /comes? along|goes? with/);
  assert.match(said, /Belle supports you from the home base\./);
  assert.match(supportLeft(run('jinney', { potion: 'rage' })), /^You have a potion of Rage\./);
  assert.deepEqual([supportLeft(run('jinney')), supportLeft(run('belle')), supportLeft(run('joyce')), supportLeft(run('joyce', { used: { tell: true } })), supportLeft(run('cherry'))], ['The potion is used up.', null, 'Not used yet.', 'Used in this climb.', null]);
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
  for (const place of Object.keys(FINDS.treasure)) for (let i = 1; i <= 6; i += 1) for (const [kind, id] of cardOf(`pick_${i}`, { ...run, ask: { kind: 'pick_treasure', place } }).pictures) assert.ok(file(`${kind === 'show' ? kind : `${kind}s`}/${id}`), `${place} ${id}`);
  for (const id of Object.keys(FIGHTS)) for (const at of [0, 1, 2]) assert.match(cardOf(`enemy_${at}`, { ...run, difficulty: 3, ask: { kind: 'opponent', level: id[0], zone: id[1] } }).note, /^\d+ Power\n\d Hearts?$/);
  assert.equal(cardOf('leave', { ...run, ask: { kind: 'where', ways: ['2A'] } }), null);
  for (const { art } of Object.values(TRADERS)) assert.ok(file(`folk/${art}`), art);
  assert.equal(new Set(Object.values(TRADERS).map(({ art }) => art)).size, 1, 'always the same man (the owner, 29 December 2026)');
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

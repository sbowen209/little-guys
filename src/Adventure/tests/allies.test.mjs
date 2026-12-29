/**
 * @file tests/allies.test.mjs
 * @description The ten allies, Jinney's potions, the fish and the Mimic: that they are the sheet's, word for word and number for number, and that
 * each does what it says.
 *   node --test src/Adventure/tests/allies.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { ALLIES, ALLY_IDS, POTIONS, POTION_IDS } from '../data/allies.js';
import { mimicOn } from '../data/badges.js';
import { BREAK, FISH, LURE, ROD } from '../data/fish.js';
import { ITEMS } from '../data/items.js';
import { during, isCycleOver, keptFor, newBook, nextCycle, record, standing } from '../rules/book.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { biteOf, castLine, hook, pairUp } from '../rules/fishing.js';
import { act, beginRun, choices, newRun } from '../rules/run.js';
import { mendBook, mendRun } from '../save/mend.js';
import { showFor } from '../ui/moments.js';
import { question } from '../ui/words.js';
import { read, script } from './script.mjs';

const step = (run, choice, ...dice) => { const roll = script(...dice); const next = act(run, choice, roll); roll.done(); return next; };
/** In a zone with this ally, as nobody in particular. */
const at = (id, ally, more = {}) => ({ ...newRun('gil'), hero: 'nobody', level: Number(id[0]), zone: id[1], seen: [id], ally, ...more });
const sheet = readFileSync(new URL('../../../docs/swamp/RULES.md', import.meta.url), 'utf8').replace(/\r/g, '');
const part = (title) => sheet.split(`\n## ${title}\n`)[1].split('\n## ')[0];
const file = (path) => existsSync(new URL(`../../../public/images/adventure/${path}.webp`, import.meta.url));

test('the ten allies are those of the sheet, word for word, and each has a picture', () => {
  const [people, potions] = part('Allies').split("Jinney's potions:");
  const told = people.split('\n- **').slice(1).map((text) => { const [name, ...lines] = text.trim().split('\n'); return [name.match(/^[^*]+/)[0], lines.map((line) => line.replace(/^ +- /, ''))]; });
  assert.deepEqual(Object.values(ALLIES).map(({ name, sheet: lines }) => [name, lines]), told);
  assert.equal(ALLY_IDS.length, 10);
  assert.deepEqual(Object.values(POTIONS).map(({ name, sheet: line }) => `${name}: ${line}`), [...potions.matchAll(/^\d\. (.+)$/gm)].map(([, line]) => line));
  for (const id of ALLY_IDS) { assert.ok(file(`folk/${id}`), id); for (const line of [ALLIES[id].says, ALLIES[id].brief]) assert.match(line, /^[A-Z].*\.$/); assert.ok(ALLIES[id].brief.length <= 78, id); }
  for (const id of [...POTION_IDS.map((potion) => `potion_${potion}`), 'milk']) assert.ok(file(`items/${id}`), id);
});

test('the fish, the rod and the Mimic have the numbers of the sheet', () => {
  const rows = [...part('Fishing').matchAll(/^\| (\d+) \| ([^|]+) \| (\d+) \| ([^|]+) \| ([^|]+) \|$/gm)].map(([, from, name, hp, dice, says]) => [Number(from), name, Number(hp), dice.split(', ').map((die) => Number(die.slice(2))), says]);
  assert.deepEqual(FISH.map(({ from, name, hp, dice, sheet: says }) => [from, name.replace('S. Bramble Balloonfish', 'S.Bramble B.Fish'), hp, dice, says]), rows);
  assert.ok(part('Fishing').includes(`has five dice: ${ROD.map((sides) => `1d${sides}`).join(', ')}. BREAK is ${BREAK} `) && part('Fishing').includes(`gets +${LURE} to its Maximum`));
  for (const { id, name } of FISH) assert.ok(ITEMS[id].one === name && file(`items/${id}`), id);
  const { power, hearts, ability, drop } = mimicOn(3);
  assert.ok(sheet.includes(`| Mimic | ${power} | ${hearts} | *none* | *x3 Treasure for corresponding zone* |`));
  assert.deepEqual([ability.id, drop], ['none', null]);
});

/** A climb that is about to begin, for somebody without passives. */
const fresh = (helpers) => ({ ...newRun('gil', 1, { helpers }), hero: 'nobody' });

test('chance decides who supports you, before anything else, and nobody does it twice in a cycle', () => {
  const run = fresh(ALLY_IDS);
  assert.deepEqual(choices(run), ['support']);
  const { run: after, beats } = step(run, 'support', [10, 1]);
  assert.deepEqual([after.ally, after.milk, after.helpers, choices(after), beats], ['belle', 1, null, ['advance'], [{ type: 'support', who: ALLY_IDS, pick: 0 }]]);
  // Nobody rolls that again.
  assert.equal(after.undo, null);
  // The book knows who it was the moment it is decided, so the next hero gets one of the others. A new cycle begins with all ten.
  let book = newBook();
  assert.equal(keptFor(book, 'gil').helpers.length, 10);
  const roll = diceFrom(seeded(9));
  const had = [];
  for (const id of Object.keys(book.heroes)) {
    const begun = beginRun(id, 5, keptFor(book, id), roll);
    assert.deepEqual([begun.helpers.length, begun.helpers.some((ally) => had.includes(ally))], [10 - had.length, false]);
    const { run: climbs } = act(begun, 'support', roll);
    book = during(book, climbs);
    had.push(climbs.ally);
    assert.deepEqual(Object.values(book.supported), had);
    ({ book } = record(book, { ...climbs, end: 'home' }, roll));
  }
  assert.equal(new Set(had).size, 5);
  assert.deepEqual(nextCycle(book).supported, {});
});

test('a climb that was asked for its ally when it was stored gets support by chance like everybody', () => {
  const old = { ...JSON.parse(JSON.stringify(newRun('gil', 5))), ask: { kind: 'ally', times: 0, who: ['belle', 'cherry', 'joyce'] }, badges: {} };
  delete old.helpers;
  const run = mendRun(old);
  assert.deepEqual([run.ask, choices(run), run.helpers.length], [null, ['support'], 10]);
  // Whoever had said no then has nobody, and goes on.
  const { helpers, ...alone } = { ...old, ask: null };
  assert.deepEqual([helpers, choices(mendRun(alone))], [undefined, ['advance']]);
  // And a book from before does not know who it was.
  const { supported, ...book } = JSON.parse(JSON.stringify(newBook()));
  assert.deepEqual([supported, mendBook(book).supported, mendBook({ ...book, supported: { gil: 'belle', dragon: 'belle', shiva: 'nobody' } }).supported], [{}, {}, { gil: 'belle' }]);
});

test('Belle: a bottle of milk, once, in the Woods, and only for who needs it', () => {
  const run = at('2B', 'belle', { milk: 1, hearts: 3 });
  assert.deepEqual(choices(run), ['roll', 'milk']);
  const { run: after } = step(run, 'milk');
  assert.deepEqual([after.hearts, after.milk, choices(after)], [4, 0, ['roll']]);
  assert.ok(!choices({ ...run, hearts: 5 }).includes('milk') && !choices({ ...run, zone: 'A' }).includes('milk'));
});

test('Akiza, Castalan and Averna: the first amount twice, and once what they know about', () => {
  // Flowers of any kind, and of what an enemy leaves behind too.
  let { run } = step(at('1A', 'akiza', { used: { steer: true } }), 'roll', [3, 3], [6, 3], [10, 2], [10, 7]);
  assert.deepEqual([run.haul, run.used.knack], [{ red_flower: 7 }, true]);
  ({ run } = step(run, 'roll', [3, 1], [3, 3]));
  run.fight.enemy.hearts = 1;
  ({ run } = step(run, 'attack', [200, 90], [120, 1], [10, 4]));
  assert.deepEqual(run.haul, { red_flower: 7, blue_flower: 4 });
  // A Treasure can be Flowers, where there are any.
  ({ run } = step(at('1A', 'akiza', { used: { knack: true } }), 'roll', [3, 3]));
  assert.deepEqual([run.ask.kind, choices(run)], ['steer', ['steer_3', 'steer_4', 'steer_0']]);
  assert.deepEqual([step(run, 'steer_4', [10, 9]).run.haul, step(run, 'steer_4', [10, 9]).run.used.steer, step(run, 'steer_4', [10, 9]).run.done], [{ blue_flower: 9 }, true, [2]]);
  const { run: rolled } = step(run, 'steer_0', [6, 5], [100, 50]);
  assert.deepEqual([rolled.haul, rolled.used.steer], [{ motes: 50 }, undefined]);
  assert.deepEqual(choices(step(at('3B', 'castalan'), 'roll', [3, 3]).run), ['steer_4', 'steer_0']);
  assert.equal(step(at('3A', 'castalan'), 'roll', [3, 3], [6, 5], [300, 9]).run.ask, null);
  ({ run } = step(at('4B', 'averna'), 'roll', [3, 2], [4, 4]));
  assert.deepEqual(choices(run), ['steer_3', 'steer_0']);
  assert.deepEqual(step(run, 'steer_3', [100, 20], [100, 60]).run.haul, { sigil_dust: 60 });
});

test('Jinney: one of five potions, and what each is good for', () => {
  POTION_IDS.forEach((id, i) => {
    const { run, beats } = step(fresh(['jinney']), 'support', [1, 1], [5, i + 1]);
    assert.deepEqual([run.potion, beats[1]], [id, { type: 'potion', who: POTION_IDS, pick: i }]);
  });
  // Rage: before the first blow, for one fight.
  let { run: raging } = step(at('1B', 'jinney', { potion: 'rage' }), 'roll', [3, 1], [3, 3]);
  assert.deepEqual(choices(raging), ['attack', 'rage']);
  ({ run: raging } = step(raging, 'rage'));
  assert.deepEqual([raging.fight.hero.power, raging.power, raging.potion, choices(raging)], [230, 200, null, ['attack']]);
  raging.fight.enemy.hearts = 1;
  assert.equal(step(raging, 'attack', [230, 90], [130, 1], [4, 1], [50, 3], [3, 1], [3, 1]).run.fight.hero.power, 200);
  // Protection: the first Heart outside a fight.
  const hurt = (more) => step(at('1C', 'jinney', { potion: 'protection', ...more }), 'roll', [3, 2], [4, 1], [6, 4]).run;
  assert.deepEqual([hurt().hearts, hurt().potion, hurt({ vulnerable: true }).hearts], [4, null, 3]);
  assert.equal(step(at('1A', 'jinney', { potion: 'protection' }), 'roll', [3, 3], [6, 1], [2, 1]).run.hearts, 5);
  // Intuition: the next zone.
  const { run: asked } = step(at('1A', 'jinney', { potion: 'intuition', clear: 'clear' }), 'guide');
  assert.deepEqual(choices(asked), ['to_1B', 'to_1C', 'to_2A', 'to_2B', 'to_2C', 'leave']);
  assert.deepEqual([step(asked, 'to_2C').run.level, step(asked, 'to_2C').run.zone, step(asked, 'to_2C').run.potion, step(asked, 'leave').run.potion], [2, 'C', null, 'intuition']);
  // Sensing: which Treasure, or how much of it. What the first one did is undone.
  const { run: found } = step(at('1A', 'jinney', { potion: 'sensing' }), 'roll', [3, 3], [6, 3], [10, 1]);
  assert.deepEqual(choices(found), ['roll', 'sense', 'sense_more']);
  assert.deepEqual([step(found, 'sense_more', [10, 9]).run.haul, step(found, 'sense', [6, 5], [100, 70]).run.haul], [{ red_flower: 9 }, { motes: 70 }]);
  assert.deepEqual([step(found, 'sense', [6, 5], [100, 70]).run.done, step(found, 'sense', [6, 5], [100, 70]).run.potion], [[2], null]);
  const { run: ill } = step(at('1A', 'jinney', { potion: 'sensing' }), 'roll', [3, 3], [6, 1], [2, 1]);
  assert.deepEqual([ill.hearts, choices(ill), step(ill, 'sense', [6, 6], [10, 2]).run.hearts], [4, ['roll', 'sense'], 5]);
  // Concealment: past a Fight, by a new roll. Luck does not help there.
  const { run: hidden } = step(at('1A', 'jinney', { potion: 'concealment', luck: 1 }), 'roll', [3, 1]);
  assert.deepEqual(choices(hidden), ['slip', 'face']);
  const { run: slipped } = step(hidden, 'slip', [3, 3], [6, 5], [100, 8]);
  assert.deepEqual([slipped.done, slipped.potion, slipped.haul], [[2], null, { motes: 8 }]);
  const { run: faced } = step(hidden, 'face', [3, 1]);
  assert.deepEqual([faced.fight.enemy.name, faced.potion], ['Bog Bug', 'concealment']);
});

test('Angela: a stack for every level below, the rest comes home, and nobody sits out', () => {
  const haul = { motes: 5, delc: 6, exp: 12, sigil: 1 };
  const { run, beats } = step(at('3C', 'angela', { hearts: 2, haul }), 'roll', [3, 2], [4, 1], [4, 1], [3, 1]);
  assert.deepEqual([run.end, run.saved, run.haul, run.lost], ['lost', true, { exp: 12, sigil: 1 }, { motes: 5, delc: 6 }]);
  assert.equal(beats.at(-1).type, 'end');
  const { book, news } = record(newBook(), { ...run, hero: 'gil' }, () => 5);
  assert.deepEqual([book.went, book.haul, news.exp, book.records.lost], [{ gil: 'saved' }, { exp: 12, sigil: 1 }, 12, 1]);
  const over = { ...book, went: { ...Object.fromEntries(Object.keys(book.heroes).map((id) => [id, 'home'])), gil: 'saved', shiva: 'lost' } };
  assert.deepEqual([isCycleOver(over), nextCycle(over).out, standing(nextCycle(over), 'gil')], [true, ['shiva'], 'ready']);
});

test('the Cat Prince: another Treasure than this one, once', () => {
  const { run } = step(at('1A', 'cat_prince', { done: [0] }), 'roll', [3, 3], [6, 2], [4, 1]);
  assert.deepEqual(choices(run), ['roll', 'fence']);
  // The five others: the second of them is the third of the six.
  const { run: after } = step(run, 'fence', [5, 2], [10, 6]);
  assert.deepEqual([after.haul, after.done, after.used.fence, choices(after)], [{ red_flower: 6 }, [0, 2], true, ['roll']]);
});

test('the Explorer chooses the way, and Joyce tells it, each once', () => {
  const { run } = step(at('5A', 'explorer', { clear: 'clear' }), 'guide');
  assert.deepEqual(choices(run), ['to_5B', 'to_5C', 'leave']);
  const { run: there } = step(run, 'to_5C');
  assert.deepEqual([there.zone, there.used.guide, choices({ ...there, clear: 'clear' }).includes('guide')], ['C', true, false]);
  // Nobody walks past Shiva's pride, or a shut temple.
  assert.deepEqual(choices(step({ ...at('2A', 'explorer', { clear: 'clear' }), hero: 'shiva' }, 'guide').run), ['to_2B', 'to_2C', 'leave']);
  const { run: told, beats } = step(at('1A', 'joyce', { clear: 'clear' }), 'tell', [3, 2], [3, 3], [3, 1]);
  assert.deepEqual([told.bound, beats[0]], ['2B', { type: 'foresee', zone: '2B', dice: [3, 1] }]);
  const { page, moments } = showFor('tell', beats, at('1A', 'joyce', { clear: 'clear' }), told);
  assert.equal(page, null);
  assert.deepEqual([moments.at(-1).page.title, moments.at(-1).page.lines, moments.at(-1).page.tokens], ['Joyce knows', ['Level 2 - Deep Woods: first Treasure, then Fight.'], ['treasure', 'fight']]);
  let { run: next, beats: came } = step(told, 'advance');
  assert.deepEqual([next.zone, came[0].known, choices(next)], ['B', ['treasure', 'fight'], ['roll']]);
  ({ run: next, beats: came } = step(next, 'roll', [6, 1]));
  assert.deepEqual([came[0].what, came[0].seen, next.foresight.dice], ['treasure', true, [1]]);
  // Somewhere else than she said is just somewhere else.
  assert.equal(step(told, 'across', [2, 2]).run.zone, 'C');
});

test('Cherry: to the water first, two more fish, and a stronger die', () => {
  const { run, beats } = step(at('3B', 'cherry'), 'roll', [4, 4], [6, 1], [100, 40]);
  assert.deepEqual([beats[0].what, beats[0].forced, run.ask.on.fish, run.ask.tries], ['explore', true, 'goop_grooper', 2]);
  assert.equal(step(at('3B', null), 'roll', [3, 2], [4, 4], [6, 1], [100, 40]).run.ask.tries, 0);
  // The third die gets 10 more.
  const { run: next } = step(run, 'cast', [5, 3], [13, 1], [45, 1], [76, 70], [101, 1], [101, 1], [60, 60], [100, 100]);
  assert.deepEqual([next.ask.on.hp, next.ask.on.breaks], [7, 1]);
  const { run: gone } = step(run, 'let_go', [100, 3]);
  assert.deepEqual([gone.ask.on.fish, gone.ask.tries, gone.haul], ['goop_guppy', 1, {}]);
});

test('a cast: each die of theirs by the lowest of yours that beats it', () => {
  const dice = (...values) => values.map((value) => ({ value }));
  assert.deepEqual(pairUp(dice(5, 40, 60, 90, 2), dice(50, 30, 95)), [2, 1, -1]);
  assert.deepEqual(pairUp(dice(9, 9), dice(9, 3)), [-1, 0]);
  assert.deepEqual([0, 29, 30, 64, 65, 94, 95, 99, 100, 104].map(biteOf), ['goop_guppy', 'goop_guppy', 'goop_grooper', 'toxic_trout', 'poison_puffer', 's_bramble_balloonfish', 'kankerous_koi', 'kankerous_koi', 'bramble_terror', 'bramble_terror']);
  const cast = (on, ...rolled) => { const roll = script(...rolled); const done = castLine(on, roll); roll.done(); return done; };
  const rod = (...values) => ROD.map((sides, i) => [sides, values[i]]);
  // The Guppy does not tire unless all three are beaten.
  assert.deepEqual([cast(hook('goop_guppy'), ...rod(13, 45, 66, 101, 101), [60, 50], [60, 50], [80, 80]).on.hp, cast(hook('goop_guppy'), ...rod(1, 1, 66, 101, 1), [60, 5], [60, 50], [80, 80]).on], [3, { ...hook('goop_guppy'), breaks: 1 }]);
  // The Grooper feeds on low rolls, the Trout sours your next cast.
  assert.deepEqual(cast(hook('goop_grooper'), ...rod(13, 45, 66, 90, 90), [60, 10], [100, 3]).on, { ...hook('goop_grooper'), hp: 10 });
  const { on: sour } = cast(hook('toxic_trout'), ...rod(1, 45, 66, 90, 90), [50, 10], [60, 3], [80, 5]);
  assert.deepEqual([sour.hp, sour.sour], [7, true]);
  const twice = cast(sour, ...ROD.flatMap((sides) => [[sides, 12], [sides, 9]]), [50, 50], [60, 60], [80, 80]);
  assert.deepEqual([twice.cast.mine[1], twice.cast.end, twice.on.sour], [{ sides: 45, rolls: [12, 9], value: 9 }, 'snapped', false]);
  // A Break of the Puffer numbs a die, and one of the Balloonfish tangles the line if that hurts it.
  const { on: numb } = cast(hook('poison_puffer'), ...rod(1, 1, 1, 1, 50), [80, 80], [80, 20]);
  assert.deepEqual([numb.numb, numb.hp, numb.breaks], [true, 4, 1]);
  assert.deepEqual(cast(numb, [5, 5], ...rod(1, 1, 1, 40).slice(0, 4), [80, 30], [80, 80]).cast.mine[4], { sides: 101, rolls: [], value: 0 });
  const { on: tangled } = cast(hook('bramble_balloonfish'), ...rod(1, 1, 50, 60, 1), [80, 80], [80, 20], [80, 20]);
  const again = cast(tangled, ...rod(1, 1, 60, 60, 60), [80, 10], [80, 10], [80, 10], ...rod(1, 1, 1, 1, 60));
  assert.deepEqual([tangled.tangled, again.cast.again.pairs.length, again.cast.beaten, again.cast.end], [true, 3, 1, 'snapped']);
  assert.equal(cast(tangled, ...rod(1, 1, 1, 1, 60), [80, 10], [80, 10], [80, 10]).cast.again, null);
});

test('the lake: wax once, the Koi lets you choose, and the great one remembers', () => {
  const lake = (more) => step(at('3B', null, more), 'roll', [3, 2], [4, 4], [6, 1], [100, 97]);
  let { run, beats } = lake({ wax: 4 });
  assert.deepEqual([run.ask.on.fish, run.wax, run.called, beats.find(({ type }) => type === 'bait').total], ['bramble_terror', 0, false, 101]);
  run.ask.on.hp = 3;
  ({ run } = step(run, 'let_go'));
  assert.deepEqual([run.scars, run.done, run.haul], [{ bramble_terror: 3 }, [1], {}]);
  const { book } = record(newBook(), { ...run, hero: 'gil', end: 'home' }, () => 1);
  assert.deepEqual(newRun('shiva', 7, keptFor(book, 'shiva')).scars, { bramble_terror: 3 });
  ({ run } = lake({ wax: 4, scars: { bramble_terror: 3 } }));
  assert.equal(run.ask.on.hp, 3);
  ({ run } = step(run, 'cast', ...[13, 45, 66, 101, 101].map((sides) => [sides, sides]), [80, 70], [80, 70], [80, 80], [80, 9], [80, 80]));
  assert.deepEqual([run.haul, run.scars, run.ask], [{ bramble_terror: 1 }, {}, null]);
  // The Koi, and then whichever you like.
  ({ run } = lake({}));
  assert.deepEqual([run.ask.on.fish, run.called], ['kankerous_koi', true]);
  ({ run } = step(run, 'let_go'));
  ({ run } = step({ ...run, done: [] }, 'roll', [3, 2], [4, 4], [6, 2]));
  assert.deepEqual([run.ask.kind, choices(run).length], ['call_fish', 8]);
  ({ run } = step(run, 'fish_3'));
  assert.deepEqual([run.ask.on.fish, run.called], ['poison_puffer', false]);
  // The lure makes one die 8 stronger.
  step(at('3B', null, { tamed: ['lure'], ask: { kind: 'catch', on: hook('kankerous_koi'), tries: 0 }, slot: 1 }), 'cast', [5, 1], [21, 21], [45, 1], [66, 1], [101, 1], [101, 1], [690, 500]);
});

test('whatever happens on the line has words, and no line is too long to read', () => {
  const roll = diceFrom(seeded(12));
  const said = new Set();
  for (let i = 0; i < 600; i += 1) {
    let run = at('3B', i % 3 ? 'cherry' : null, { ask: { kind: 'catch', on: hook(FISH[i % 8].id), tries: 1 }, slot: 1 });
    while (run.ask) {
      const choice = run.ask.kind === 'catch' ? 'cast' : `fish_${i % 8}`;
      const { run: next, beats } = act(run, choice, roll);
      const { moments, page } = showFor(choice, beats, run, next);
      for (const line of [...read(moments).filter((one) => /[.!?]$/.test(one)), ...(next.ask ? [...question(next, page).lines, ...question(next, page).just] : [])]) { assert.match(line, /^[A-Z0-9].*[.!?]$/); assert.doesNotMatch(line, /undefined|NaN/); assert.ok(line.length < 170, line); said.add(line.replace(/\d+/g, '#')); }
      run = next;
    }
  }
  for (const part_ of ['is yours', 'line snaps', 'tangles your line', 'back', 'a Break', 'does not tire']) assert.ok([...said].some((line) => line.includes(part_)), part_);
});

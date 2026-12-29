/**
 * @file tests/allies.test.mjs
 * @description The nine allies, Jinney's potions, Sigils, the fish and the Mimic: that they are the sheet's and the friend's notes', word for word and number
 * for number, and that each does what it says.
 *   node --test src/Adventure/tests/allies.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { ALLIES, ALLY_IDS, POTIONS, POTION_IDS } from '../data/allies.js';
import { mimicOn } from '../data/badges.js';
import { BREAK, FISH, LURE, LURES, MEETS, ROD } from '../data/fish.js';
import { ITEMS, caughtAs } from '../data/items.js';
import { COMMON, RARE, SIGILS, rollSigil } from '../data/sigils.js';
import { during, isCycleOver, keptFor, newBook, nextCycle, record, standing } from '../rules/book.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { biteOf, castLine, hook, pairUp } from '../rules/fishing.js';
import { newLog } from '../rules/angler.js';
import { luresOf } from '../rules/events.js';
import { act, beginRun, choices, newRun } from '../rules/run.js';
import { mendBook, mendRun } from '../save/mend.js';
import { castPlan, stateAt } from '../ui/casting.js';
import { showFor } from '../ui/moments.js';
import { question } from '../ui/words.js';
import { read, script } from './script.mjs';

const step = (run, choice, ...dice) => { const roll = script(...dice); const next = act(run, choice, roll); roll.done(); return next; };
/** In a zone with this ally, as nobody in particular. */
const at = (id, ally, more = {}) => ({ ...newRun('gil'), hero: 'nobody', level: Number(id[0]), zone: id[1], seen: [id], ally, ...more });
const sheet = readFileSync(new URL('../../../docs/swamp/RULES.md', import.meta.url), 'utf8').replace(/\r/g, '');
const part = (title) => sheet.split(`\n## ${title}\n`)[1].split('\n## ')[0];
const file = (path) => existsSync(new URL(`../../../public/images/adventure/${path}.webp`, import.meta.url));

test('the nine allies are those of the sheet and the notes, word for word, and each has a picture', () => {
  const [people, potions] = part('Allies').split("Jinney's potions:");
  const told = people.split('\n- **').slice(1).map((text) => { const [name, ...lines] = text.trim().split('\n'); return [name.match(/^[^*]+/)[0], lines.map((line) => line.replace(/^ +- /, ''))]; });
  assert.deepEqual(Object.values(ALLIES).map(({ name, sheet: lines }) => [name, lines]), told);
  assert.deepEqual([ALLY_IDS.length, ALLY_IDS.includes('explorer')], [9, false]);
  assert.deepEqual(Object.values(POTIONS).map(({ name, sheet: line }) => `${name}: ${line}`), [...potions.matchAll(/^\d\. (.+)$/gm)].map(([, line]) => line));
  for (const id of ALLY_IDS) { assert.ok(file(`folk/${id}`), id); for (const line of [ALLIES[id].says, ALLIES[id].brief]) assert.match(line, /^[A-Z].*\.$/); assert.ok(ALLIES[id].brief.length <= 78, id); }
  for (const id of POTION_IDS.map((potion) => `potion_${potion}`)) assert.ok(file(`items/${id}`), id);
});

test('the fish, the rod and the Mimic have the numbers of the sheet', () => {
  const rows = [...part('Fishing').matchAll(/^\| (\d+) \| ([^|]+) \| (\d+) \| ([^|]+) \| ([^|]+) \|$/gm)].map(([, from, name, hp, dice, says]) => [Number(from), name, Number(hp), dice.split(', ').map((die) => Number(die.slice(2))), says]);
  assert.deepEqual(FISH.map(({ from, name, hp, dice, sheet: says }) => [from, name.replace('S. Bramble Balloonfish', 'S.Bramble B.Fish'), hp, dice, says]), rows);
  assert.ok(part('Fishing').includes(`has five dice: ${ROD.map((sides) => `1d${sides}`).join(', ')}. BREAK is ${BREAK} `) && part('Fishing').includes(`gets +${LURE} to its Maximum`));
  for (const { name, sheet: words, art } of Object.values(LURES)) assert.ok(part('Fishing').includes(`${name}: ${words}`) && file(`items/${art}`), name);
  for (const { id, name } of FISH) assert.ok(ITEMS[id].one === name && ITEMS[caughtAs(id, 'f')].one === `${name} (F)` && ITEMS[caughtAs(id, 'm')].one === `${name} (M)` && file(`items/${id}`), id);
  const { power, hearts, ability, drop } = mimicOn(3);
  assert.ok(sheet.includes(`| Mimic | ${power} | ${hearts} | *none* | *x3 Treasure for corresponding zone* |`));
  assert.deepEqual([ability.id, drop], ['none', null]);
});

/** A climb that is about to begin, for somebody without passives. */
const fresh = (helpers) => ({ ...newRun('gil', 1, { helpers }), hero: 'nobody' });

test('chance decides who supports you, before anything else, and nobody does it twice in a cycle', () => {
  const run = fresh(ALLY_IDS);
  assert.deepEqual(choices(run), ['support']);
  const { run: after, beats } = step(run, 'support', [9, 1]);
  assert.deepEqual([after.ally, after.helpers, choices(after), beats], ['belle', null, ['advance'], [{ type: 'support', who: ALLY_IDS, pick: 0 }]]);
  // Nobody rolls that again.
  assert.equal(after.undo, null);
  // The book knows who it was the moment it is decided, so the next hero gets one of the others. A new cycle begins with all nine.
  let book = newBook();
  assert.equal(keptFor(book, 'gil').helpers.length, 9);
  const roll = diceFrom(seeded(9));
  const had = [];
  for (const id of Object.keys(book.heroes)) {
    const begun = beginRun(id, 5, keptFor(book, id), roll);
    assert.deepEqual([begun.helpers.length, begun.helpers.some((ally) => had.includes(ally))], [9 - had.length, false]);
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
  assert.deepEqual([run.ask, choices(run), run.helpers.length], [null, ['support'], 9]);
  // Whoever had said no then has nobody, and goes on.
  const { helpers, ...alone } = { ...old, ask: null };
  assert.deepEqual([helpers, choices(mendRun(alone))], [undefined, ['advance']]);
  // And a book from before does not know who it was.
  const { supported, ...book } = JSON.parse(JSON.stringify(newBook()));
  assert.deepEqual([supported, mendBook(book).supported, mendBook({ ...book, supported: { gil: 'belle', dragon: 'belle', shiva: 'nobody' } }).supported], [{}, {}, { gil: 'belle' }]);
});

test('whoever had the Explorer gets somebody else, or goes on alone if a fight or a question is going on', () => {
  const old = { ...newRun('gil', 9), ally: 'explorer', level: 1, zone: 'A', seen: ['1A'] };
  const run = mendRun(JSON.parse(JSON.stringify(old)));
  assert.deepEqual([run.ally, choices(run), run.helpers.length], [null, ['support'], 9]);
  const { run: met } = step({ ...old, ally: null }, 'roll', [3, 1], [3, 1]);
  const mended = mendRun(JSON.parse(JSON.stringify({ ...met, ally: 'explorer' })));
  assert.deepEqual([mended.ally, mended.helpers, choices(mended)], [null, null, ['attack', 'bloom']]);
  assert.deepEqual(mendRun(JSON.parse(JSON.stringify({ ...newRun('gil', 9, { helpers: ['explorer', 'joyce'] }) }))).helpers, ['joyce']);
});

test('Belle: a Heart at every Explore in the middle column, unless none is missing', () => {
  // The rest of the zone misses, then comes the milk, and then the find.
  const { run, beats } = step(at('2B', 'belle', { hearts: 3 }), 'roll', [3, 2], [4, 4], [6, 4]);
  assert.deepEqual([run.hearts, beats.map(({ type }) => type)], [4, ['land', 'chance', 'milk', 'find', 'power']]);
  // Every time, and nothing is used up.
  assert.equal(step({ ...run, done: [] }, 'roll', [3, 2], [4, 4], [6, 4]).run.hearts, 5);
  assert.ok(!step(at('2B', 'belle'), 'roll', [3, 2], [4, 4], [6, 4]).beats.some(({ type }) => type === 'milk'));
  assert.ok(!step(at('2A', 'belle', { hearts: 3 }), 'roll', [3, 2], [2, 2], [6, 3]).beats.some(({ type }) => type === 'milk'));
  assert.ok(!step(at('2B', 'joyce', { hearts: 3 }), 'roll', [3, 2], [4, 4], [6, 4]).beats.some(({ type }) => type === 'milk'));
  // The Fishing Hole is in the middle column too. If the zone itself fills the last Heart, there is no milk.
  assert.equal(step(at('3B', 'belle', { hearts: 3 }), 'roll', [3, 2], [4, 4], [6, 6], [4, 1]).run.hearts, 4);
  assert.ok(!step(at('2B', 'belle', { hearts: 4 }), 'roll', [3, 2], [4, 1], [6, 4]).beats.some(({ type }) => type === 'milk'));
  const { moments } = showFor('roll', beats, at('2B', 'belle', { hearts: 3 }), run);
  assert.deepEqual(moments.filter(({ kind }) => kind === 'milk').map(({ n, now }) => [n, now.hearts]), [[1, 4]]);
});

test('Akiza, Lady Castalan and Averna: every amount of theirs twice, and the higher counts', () => {
  // Flowers of any kind, and of what an enemy leaves behind too. Not only the first.
  let { run } = step(at('1A', 'akiza'), 'roll', [3, 3], [6, 3], [10, 2], [10, 7]);
  assert.deepEqual(run.haul, { red_flower: 7 });
  ({ run } = step(run, 'roll', [3, 1], [3, 3]));
  run.fight.enemy.hearts = 1;
  ({ run } = step(run, 'attack', [200, 90], [120, 1], [10, 4], [10, 1]));
  assert.deepEqual(run.haul, { red_flower: 7, blue_flower: 4 });
  assert.deepEqual(step(at('1A', 'akiza'), 'roll', [3, 3], [6, 5], [100, 50]).run.haul, { motes: 50 });
  assert.deepEqual(step(at('1B', 'castalan'), 'roll', [3, 3], [6, 6], [50, 9], [50, 40]).run.haul, { delc: 40 });
  assert.deepEqual(step(at('4B', 'averna'), 'roll', [3, 2], [4, 4], [6, 3], [100, 20], [100, 60]).run.haul, { sigil_dust: 60 });
});

test('a Sigil has a name, by one roll or two, and Averna rolls each of them twice', () => {
  const table = (text) => [...text.matchAll(/^\| (?:\d+-)?(\d+) \| ([A-Z][a-z]+) \|$/gm)].map(([, upTo, name]) => [Number(upTo), name]);
  const [first, second] = part('Sigils').split('And the other one:');
  assert.deepEqual([table(first), table(second)], [COMMON, RARE]);
  assert.equal(Object.keys(SIGILS).length, 32);
  const named = (...dice) => { const roll = script(...dice.map((value) => [20, value])); const { id } = rollSigil(roll, false); roll.done(); return SIGILS[id]; };
  assert.deepEqual([named(1), named(2), named(3), named(10), named(11), named(18), named(19, 1), named(20, 3), named(19, 20)], ['El', 'El', 'Eld', 'Eth', 'Ith', 'Shael', 'Dol', 'Hel', 'Cham']);
  assert.deepEqual(rollSigil(script([20, 4], [20, 19], [20, 5], [20, 2]), true), { id: 'sigil_lum', rolls: [[4, 19], [5, 2]] });
  // Wherever one is found.
  const { run, beats } = step(at('5B', 'averna'), 'roll', [3, 2], [4, 4], [6, 1], [20, 14], [20, 3]);
  assert.deepEqual([run.haul, beats.find(({ type }) => type === 'sigil').by], [{ sigil_ort: 1 }, 'averna']);
  assert.deepEqual(step(at('5B', null), 'roll', [3, 2], [4, 4], [6, 1], [20, 3]).run.haul, { sigil_eld: 1 });
  assert.ok(read(showFor('roll', beats, at('5B', 'averna'), run).moments).includes('Averna looks twice: 14 or 3. It is an Ort Sigil.'));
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
  // Nobody walks past Shiva's pride, or a shut temple.
  assert.deepEqual(choices(step({ ...at('2A', 'jinney', { clear: 'clear', potion: 'intuition' }), hero: 'shiva' }, 'guide').run), ['to_2B', 'to_2C', 'leave']);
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
  const haul = { motes: 5, delc: 6, pet_food: 12, sigil: 1 };
  const { run, beats } = step(at('3C', 'angela', { hearts: 2, haul, exp: 8 }), 'roll', [3, 2], [4, 1], [4, 1], [3, 1]);
  assert.deepEqual([run.end, run.saved, run.haul, run.lost], ['lost', true, { pet_food: 12, sigil: 1 }, { motes: 5, delc: 6 }]);
  assert.equal(beats.at(-1).type, 'end');
  const { book, news } = record(newBook(), { ...run, hero: 'gil' }, () => 5);
  assert.deepEqual([book.went, book.haul, news.exp, book.records.lost], [{ gil: 'saved' }, { pet_food: 12, sigil: 1, exp: 8 }, 8, 1]);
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

test('Joyce tells the way, once', () => {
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

/** At the lake with this on the line, and so many still to come. */
const onLine = (fish, more = {}, on = {}) => at('3B', null, { slot: 1, ask: { kind: 'catch', times: 0, tries: 0, of: MEETS, lure: 'none', prev: fish, got: {}, on: { ...hook(fish), ...on } }, ...more });
const lake = (more, ...dice) => step(at('3B', null, more), 'roll', [3, 2], [4, 4], [6, 1], ...dice);
/** The five of the rod. */
const rod = (...values) => ROD.map((sides, i) => [sides, values[i]]);

test('fishing: a lure first, which stays on, and then four fish one after the other', () => {
  let { run } = lake({});
  assert.deepEqual([run.ask.kind, run.ask.tries, choices(run)], ['lure', 4, ['lure_seres_sapphire', 'lure_none']]);
  // The other lure has to be whole first.
  assert.deepEqual(choices(lake({ tamed: ['lure'] }).run), ['lure_seres_sapphire', 'lure_maiev_bramblelure', 'lure_none']);
  assert.deepEqual([luresOf({ tamed: [] }), luresOf({ tamed: ['lure'] })], [['seres_sapphire'], ['seres_sapphire', 'maiev_bramblelure']]);
  let beats;
  ({ run, beats } = step(run, 'lure_none', [100, 3]));
  assert.deepEqual([beats[0].nth, beats[0].of, run.ask.on.fish, run.ask.tries, choices(run)], [1, 4, 'goop_guppy', 3, ['cast']]);
  // All four of them get away, and the same fish may come every time.
  const lost = [...rod(1, 1, 1, 1, 1), [60, 60], [60, 60], [80, 80]];
  const nths = [];
  for (let i = 2; i <= 4; i += 1) { ({ run, beats } = step(run, 'cast', ...lost, [100, 3])); nths.push(beats.find(({ type }) => type === 'bait').nth); assert.deepEqual([run.ask.on.fish, run.ask.lure], ['goop_guppy', 'none']); }
  ({ run, beats } = step(run, 'cast', ...lost));
  assert.deepEqual([nths, run.ask, run.done, beats.at(-1)], [[2, 3, 4], null, [1], { type: 'fished', got: {}, of: 4 }]);
});

test('the Seres Sapphire: the same fish never comes twice in a row', () => {
  const lost = [...rod(1, 1, 1, 1, 1), [60, 60], [60, 60], [80, 80]];
  const { run } = step(lake({}).run, 'lure_seres_sapphire', [100, 3]);
  // A Guppy again, and again, and then a Trout.
  const { run: next } = step(run, 'cast', ...lost, [100, 9], [100, 12], [100, 60]);
  assert.equal(next.ask.on.fish, 'toxic_trout');
  // After another one it may come back.
  assert.equal(step(next, 'cast', ...rod(1, 1, 1, 1, 1), [50, 50], [60, 60], [80, 80], [100, 5]).run.ask.on.fish, 'goop_guppy');
  // And over many hundreds of trips.
  const roll = diceFrom(seeded(31));
  for (let i = 0; i < 300; i += 1) {
    let it = act(lake({ power: 200 }).run, 'lure_seres_sapphire', roll).run;
    let before = it.ask.on.fish;
    while (it.ask) {
      const { run: after, beats } = act(it, choices(it)[0], roll);
      for (const { type, fish } of beats) if (type === 'bait') { assert.notEqual(fish, before); before = fish; }
      it = after;
    }
  }
});

test('Cherry: to the water first, two more fish, and a stronger die', () => {
  const { run, beats } = step(at('3B', 'cherry'), 'roll', [4, 4], [6, 1]);
  assert.deepEqual([beats[0].what, beats[0].forced, run.ask.tries], ['explore', true, 6]);
  const { run: on } = step(run, 'lure_none', [100, 40]);
  // The third die gets 10 more.
  const { run: next } = step(on, 'cast', [5, 3], [13, 1], [45, 1], [76, 70], [101, 1], [101, 1], [60, 60], [100, 100]);
  assert.deepEqual([next.ask.on.hp, next.ask.on.breaks], [7, 1]);
});

test('a cast: yours are laid so that as many of theirs are beaten as can be, and a tie is yours', () => {
  const dice = (...values) => values.map((value) => ({ value }));
  assert.deepEqual(pairUp(dice(5, 40, 60, 90, 2), dice(50, 30, 95)), [2, 1, -1]);
  assert.deepEqual([pairUp(dice(9, 9), dice(9, 3)), pairUp(dice(8, 9), dice(10, 9))], [[1, 0], [-1, 1]]);
  // It is really the most there can be: every way to lay them is tried.
  const random = diceFrom(seeded(3));
  const best = (mine, theirs) => (theirs.length ? Math.max(best(mine, theirs.slice(1)), ...mine.flatMap((one, i) => (one >= theirs[0] ? [1 + best(mine.filter((_, j) => j !== i), theirs.slice(1))] : []))) : 0);
  for (let i = 0; i < 400; i += 1) { const [mine, theirs] = [ROD.map(() => random(12)), Array.from({ length: 1 + (i % 5) }, () => random(12))]; assert.equal(pairUp(dice(...mine), dice(...theirs)).filter((at_) => at_ >= 0).length, best(mine, theirs)); }
  assert.deepEqual([0, 29, 30, 64, 65, 94, 95, 99, 100, 104].map(biteOf), ['goop_guppy', 'goop_guppy', 'goop_grooper', 'toxic_trout', 'poison_puffer', 's_bramble_balloonfish', 'kankerous_koi', 'kankerous_koi', 'bramble_terror', 'bramble_terror']);
  const cast = (on, ...rolled) => { const roll = script(...rolled); const done = castLine(on, roll); roll.done(); return done; };
  // The Guppy does not tire unless all three are beaten.
  assert.deepEqual([cast(hook('goop_guppy'), ...rod(13, 45, 66, 101, 101), [60, 50], [60, 50], [80, 80]).on.hp, cast(hook('goop_guppy'), ...rod(1, 1, 66, 101, 1), [60, 5], [60, 50], [80, 80]).on], [3, { ...hook('goop_guppy'), breaks: 1 }]);
  // The Grooper feeds on low rolls, the Trout sours your next cast.
  assert.deepEqual(cast(hook('goop_grooper'), ...rod(13, 45, 66, 90, 90), [60, 10], [100, 3]).on, { ...hook('goop_grooper'), hp: 10 });
  const { on: sour } = cast(hook('toxic_trout'), ...rod(1, 45, 66, 90, 90), [50, 10], [60, 3], [80, 5]);
  assert.deepEqual([sour.hp, sour.sour], [7, true]);
  const twice = cast(sour, ...ROD.flatMap((sides) => [[sides, 12], [sides, 9]]), [50, 50], [60, 60], [80, 80]);
  assert.deepEqual([twice.cast.mine[1], twice.cast.end, twice.on.sour], [{ sides: 45, rolls: [12, 9], value: 9 }, 'escaped', false]);
  // A Break of the Puffer numbs a die, and one of the Balloonfish makes you roll again if that hurts it.
  const { on: numb } = cast(hook('poison_puffer'), ...rod(1, 1, 1, 1, 50), [80, 80], [80, 20]);
  assert.deepEqual([numb.numb, numb.hp, numb.breaks], [true, 4, 1]);
  assert.deepEqual(cast(numb, [5, 5], ...rod(1, 1, 1, 40).slice(0, 4), [80, 30], [80, 80]).cast.mine[4], { sides: 101, rolls: [], value: 0 });
  const { on: tangled } = cast(hook('bramble_balloonfish'), ...rod(1, 1, 50, 60, 1), [80, 80], [80, 20], [80, 20]);
  const again = cast(tangled, ...rod(1, 1, 60, 60, 60), [80, 10], [80, 10], [80, 10], ...rod(1, 1, 1, 1, 60));
  assert.deepEqual([tangled.tangled, again.cast.again.pairs.length, again.cast.beaten, again.cast.end], [true, 3, 1, 'escaped']);
  assert.equal(cast(tangled, ...rod(1, 1, 1, 1, 60), [80, 10], [80, 10], [80, 10]).cast.again, null);
});

test('no HP is caught, no Breaks is gone, and both in one cast is gone', () => {
  const how = (hp, breaks, ...theirs) => { const { run, beats } = step(onLine('poison_puffer', {}, { hp, breaks }), 'cast', ...rod(1, 1, 1, 1, 50), ...theirs); return [beats[0].end, run.haul]; };
  assert.deepEqual(how(1, 1, [80, 80], [80, 50]), ['caught', { poison_puffer: 1 }]);
  assert.deepEqual(how(3, 2, [80, 80], [80, 50]), ['escaped', {}]);
  assert.deepEqual(how(1, 2, [80, 80], [80, 50]), ['escaped', {}]);
});

/** Nobody has a perfect Puffer in a fresh log, so that is a question of its own: here somebody has. */
const KNOWS = { ...newLog(), perfect: { goop_guppy: 1, poison_puffer: 1 } };
test('a perfect catch is male or female, one in two, and they are counted apart', () => {
  const caught = (sex) => step(onLine('poison_puffer', { haul: { poison_puffer_f: 1 }, fishing: KNOWS }, { hp: 1 }), 'cast', ...rod(13, 45, 66, 101, 101), [80, 1], [80, 1], [2, sex]);
  assert.deepEqual([caught(1).run.haul, caught(2).run.haul], [{ poison_puffer_f: 1, poison_puffer_m: 1 }, { poison_puffer_f: 2 }]);
  const { run, beats } = caught(2);
  assert.deepEqual(beats.slice(1), [{ type: 'sex', fish: 'poison_puffer', sex: 'f' }, { type: 'loot', item: 'poison_puffer_f', n: 1, quiet: true }, { type: 'fished', got: { poison_puffer_f: 1 }, of: 4 }]);
  const { moments } = showFor('cast', beats, onLine('poison_puffer', { haul: { poison_puffer_f: 1 }, fishing: KNOWS }, { hp: 1 }), run);
  assert.deepEqual(moments.map(({ kind, step: part_ }) => part_ ?? kind), ['cast', 'landed', 'roulette', 'mini', 'opens', 'reads']);
  const { tokens, pick } = moments[2].wheel.rows[0];
  assert.deepEqual([tokens[pick].say, tokens.filter(({ say }) => say === 'Female').length, moments.at(-1).page.loot], ['Female', 2, [{ item: 'poison_puffer_f', n: 1 }]]);
});

test('a new fish makes a random rod stronger for good, and the first perfect one a rod you choose', () => {
  // The log knows Guppy, Trout and Puffer, and only the Guppy is perfect: what the owner said.
  assert.deepEqual(newRun('gil').fishing, newLog());
  // New, with a Break before: the fourth rod, by 3. No sex, and no question.
  const one = step(onLine('goop_grooper', {}, { hp: 1, breaks: 1 }), 'cast', ...rod(13, 45, 66, 101, 101), [60, 20], [100, 20], [5, 4], [4, 3]);
  assert.deepEqual([one.run.fishing.rods, one.run.haul, one.beats.map(({ type }) => type)], [[13, 45, 66, 104, 101], { goop_grooper: 1 }, ['cast', 'rod', 'loot', 'fished']]);
  // Known, and perfect for the first time: you choose the second rod, and it gets 2.
  const two = step(onLine('toxic_trout', {}, { hp: 1 }), 'cast', ...rod(13, 45, 66, 101, 101), [50, 20], [60, 20], [80, 20], [2, 1]);
  assert.deepEqual([two.run.ask.kind, choices(two.run)], ['rod', ['rod_0', 'rod_1', 'rod_2', 'rod_3', 'rod_4']]);
  const chosen = step(two.run, 'rod_1', [4, 2]);
  assert.deepEqual([chosen.run.fishing.rods, chosen.run.fishing.perfect.toxic_trout, chosen.beats.map(({ type }) => type)], [[13, 47, 66, 101, 101], 1, ['rod', 'fished']]);
  // New and perfect at once: both.
  const both = step(onLine('goop_grooper', {}, { hp: 1 }), 'cast', ...rod(13, 45, 66, 101, 101), [60, 20], [100, 20], [5, 1], [4, 4], [2, 2]);
  assert.deepEqual([both.run.fishing.rods[0], both.run.ask.kind, both.run.ask.rods[0]], [17, 'rod', 17]);
  // The next cast rolls the stronger rod, and the log stays when the climb is lost.
  const { book } = record(newBook(), { ...one.run, hero: 'gil', end: 'lost' }, () => 1);
  assert.deepEqual([book.fishing.rods, book.fishing.caught.goop_grooper], [[13, 45, 66, 104, 101], 1]);
  assert.deepEqual(newRun('shiva', 5, keptFor(book, 'shiva')).fishing, book.fishing);
  // One that got away changes nothing.
  assert.deepEqual(step(onLine('goop_grooper', {}, { hp: 8, breaks: 2 }), 'cast', ...rod(1, 1, 1, 1, 1), [60, 20], [100, 20]).run.fishing, newLog());
});

test('a cast is told step by step: rolls from left to right, then one roll of the fish after the other', () => {
  const roll = diceFrom(seeded(44));
  for (let i = 0; i < 500; i += 1) {
    const on = { ...hook(FISH[i % 8].id), tangled: i % 3 === 0, sour: i % 5 === 0, numb: i % 4 === 0, breaks: i % 3 };
    const { cast, on: after } = castLine(on, roll);
    const it = { on, ...cast };
    const plan = castPlan(it);
    // "Slow down the game a bit" (the owner): between a quarter and a half longer than it was.
    assert.ok(plan.ms < 8200 && plan.shows.at(-1) < 1600, 'not too slow');
    const all = [...plan.shows, ...(plan.again?.shows ?? []), plan.lays, ...plan.tells];
    assert.deepEqual(all, [...all].sort((a, b) => a - b));
    // Nothing is decided before the last one, and then it is what the rules say.
    assert.deepEqual([stateAt(it, 0, plan).hp, stateAt(it, 0, plan).breaks, stateAt(it, 0, plan).shown], [on.hp, on.breaks, 0]);
    const end = stateAt(it, plan.ms, plan);
    assert.deepEqual([end.hp, Math.min(BREAK, end.breaks), end.told, end.isLaid], [after.hp, after.breaks, cast.theirs.length, true]);
    for (const at_ of plan.tells) { const { hp, breaks } = stateAt(it, at_ - 1, plan); assert.ok(hp >= 0 && breaks <= end.breaks); }
  }
});

test('the lake: wax once, the Koi lets you choose, and the great one remembers', () => {
  let { run, beats } = step(lake({ wax: 4 }).run, 'lure_none', [100, 97]);
  assert.deepEqual([run.ask.on.fish, run.wax, run.called, beats.find(({ type }) => type === 'bait').total], ['bramble_terror', 0, false, 101]);
  const terror = [[80, 80], [80, 80], [80, 80], [80, 9], [80, 9]];
  ({ run } = step(onLine('bramble_terror'), 'cast', ...rod(1, 1, 1, 90, 90), ...terror));
  assert.deepEqual([run.scars, run.done, run.haul], [{ bramble_terror: 18 }, [1], {}]);
  const { book } = record(newBook(), { ...run, hero: 'gil', end: 'home' }, () => 1);
  assert.deepEqual(newRun('shiva', 5, keptFor(book, 'shiva')).scars, { bramble_terror: 18 });
  ({ run } = step(lake({ wax: 4, scars: { bramble_terror: 3 } }).run, 'lure_none', [100, 97]));
  assert.equal(run.ask.on.hp, 3);
  ({ run } = step({ ...run, ask: { ...run.ask, tries: 0 } }, 'cast', ...rod(13, 45, 66, 101, 101), [80, 70], [80, 70], [80, 80], [80, 9], [80, 9], [5, 1], [4, 1]));
  assert.deepEqual([run.haul, run.scars, run.ask], [{ bramble_terror: 1 }, {}, null]);
  // The Koi, and then whichever you like, but not the Koi again with the Sapphire on.
  ({ run } = step(lake({}).run, 'lure_seres_sapphire', [100, 97]));
  assert.deepEqual([run.ask.on.fish, run.called], ['kankerous_koi', true]);
  ({ run } = step(run, 'cast', ...rod(1, 1, 1, 1, 1), [690, 600]));
  ({ run } = step(run, 'cast', ...rod(1, 1, 1, 1, 1), [690, 600]));
  ({ run } = step(run, 'cast', ...rod(1, 1, 1, 1, 1), [690, 600]));
  assert.deepEqual([run.ask.kind, choices(run).length, choices(run).includes('fish_6')], ['call_fish', 7, false]);
  ({ run, beats } = step(run, 'fish_3'));
  assert.deepEqual([run.ask.on.fish, run.called, beats[0].nth, run.ask.lure], ['poison_puffer', false, 2, 'seres_sapphire']);
  // The Bramblelure makes one die 8 stronger.
  step(onLine('kankerous_koi', { ask: { ...onLine('kankerous_koi').ask, lure: 'maiev_bramblelure' } }), 'cast', [5, 1], [21, 21], [45, 1], [66, 1], [101, 1], [101, 1], [690, 500]);
});

test('whatever happens on the line has words, and no line is too long to read', () => {
  const roll = diceFrom(seeded(12));
  const said = new Set();
  for (let i = 0; i < 700; i += 1) {
    let run = onLine(FISH[i % 8].id, { ally: i % 3 ? 'cherry' : null, luck: i % 2, tamed: ['lure'] });
    run.ask.tries = 1;
    while (run.ask) {
      const all = choices(run).filter((choice) => choice !== 'reroll');
      const choice = all[i % all.length];
      const { run: next, beats } = act(run, choice, roll);
      const { moments, page } = showFor(choice, beats, run, next);
      for (const line of [...read(moments).filter((one) => /[.!?]$/.test(one)), ...(next.ask ? [...question(next, page).lines, ...question(next, page).just] : [])]) { assert.match(line, /^[A-Z0-9].*[.!?]$/); assert.doesNotMatch(line, /undefined|NaN/); assert.ok(line.length < 170, line); said.add(line.replace(/\d+/g, '#')); }
      run = next;
    }
  }
  for (const part_ of ['is yours', 'gets away', 'made you roll again', 'back', 'one Break is gone', 'loses nothing', 'Male or female', 'fish came']) assert.ok([...said].some((line) => line.includes(part_)), part_);
});

/**
 * @file tests/chance.test.mjs
 * @description Chance is shown in one way only: a light that goes along tokens and stays on one. That it stays where the rules had decided, that the tokens
 * are as many as the sheet's chances, and that nothing tells beforehand what it will be. And what lies in the bottom left.
 *   node --test src/Adventure/tests/chance.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ALLY_IDS, POTION_IDS } from '../data/allies.js';
import { PRIZES } from '../data/finds.js';
import { HERO_IDS, keptFor, newBook } from '../rules/book.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { act, beginRun, choices, newRun } from '../rules/run.js';
import { belongings } from '../ui/belongings.js';
import { HERO_ICONS, ICONS, SUPPORT_ICONS } from '../ui/looks.js';
import { threeMs } from '../ui/moments.js';
import { STAYS, arrange, lightAt, lightPath } from '../ui/roulette.js';
import { checkOf, listOf, sexWheel, signOf, threeOf, titleOf, wheelOf } from '../ui/wheels.js';

const FOLDERS = { badge: 'badges', item: 'items', folk: 'folk', enemy: 'enemies', show: 'show' };
/** Everything on a token is there: its picture or its lines, and what it lies on. */
function isWhole({ medal, art }, what) {
  const file = (path) => existsSync(new URL(`../../../public/images/adventure/${path}.webp`, import.meta.url));
  if (!art || art[0] !== 'badge') assert.ok(file(`kit/medal-${medal}`), `${what} on ${medal}`);
  if (art?.[0] === 'icon') assert.ok(ICONS[art[1]] ?? HERO_ICONS[art[1]] ?? SUPPORT_ICONS[art[1]], `${what} ${art[1]}`);
  else if (art) assert.ok(file(`${FOLDERS[art[0]]}/${art[1]}`), `${what} ${art}`);
}

test('the light goes along all of them, slower and slower, and stays on the one that was decided', () => {
  for (const count of [2, 3, 4, 5, 6, 8, 9]) for (const ms of [1500, 2900, 5000]) for (let pick = 0; pick < count; pick += 1) {
    // Nine at once are only those who can support you, and that takes its time.
    if (count > 8 && ms < 4000) continue;
    const path = lightPath(ms, count, pick);
    assert.equal(path.steps.at(-1)[1], pick);
    assert.equal(path.steps[0][0], 0);
    assert.deepEqual([lightAt(ms * STAYS, path), lightAt(ms, path)], [{ on: pick, isStill: true }, { on: pick, isStill: true }]);
    assert.equal(lightAt(ms * STAYS * 0.9, path).isStill, false);
    path.steps.slice(1).forEach(([, on], i) => assert.equal(on, (path.steps[i][1] + 1) % count));
    const gaps = path.steps.slice(1).map(([at], i) => at - path.steps[i][0]);
    gaps.slice(1).forEach((gap, i) => assert.ok(gap >= gaps[i] - 1e-6, `${count} ${ms} ${pick}: ${gaps}`));
    assert.ok(gaps[0] > 30, 'nobody can follow a light that is quicker');
    assert.ok(path.steps.length >= Math.min(count, 4), 'it comes by most of them');
  }
});

test('the three giant tokens take longer on level 4, and longest on level 5', () => {
  assert.ok(threeMs(1) === threeMs(3) && threeMs(4) > threeMs(3) && threeMs(5) > threeMs(4));
});

test('where they lie tells nobody what it will be, and there are as many as there should be', () => {
  const random = seeded(4);
  const at = Array(4).fill(0);
  for (let i = 0; i < 4000; i += 1) {
    const { spots, pick } = arrange(4, 2, i % 2 === 0, random);
    assert.equal(spots.filter(Boolean).length, 2);
    assert.equal(spots[pick], i % 2 === 0);
    at[pick] += 1;
  }
  assert.ok(at.every((n) => n > 850 && n < 1150), at.join());
});

/** Every chance outside a fight as the rules tell it: [why, sides, need, how many tokens, how many of them count]. */
const OUTSIDE = [['passive', 2, 1, 4, 2, 'A'], ['passive', 4, 1, 4, 1, 'B'], ['passive', 4, 1, 4, 1, 'C'], ['find', 2, 1, 4, 2], ['find', 4, 1, 4, 1], ['plants', 2, 1, 4, 2], ['dare', 2, 1, 4, 2], ['dare', 4, 1, 4, 1], ['seed', 6, 4, 6, 4], ['season', 2, 1, 4, 2],
  ['coin', 2, 1, 4, 2], ['cultivate', 4, 1, 4, 1], ['shell', 4, 1, 4, 1], ...[4, 8, 12, 16, 20].flatMap((need) => [['poacher', 20, need, 5, need / 4], ['elemental', 20, need, 5, need / 4]])];

test('a chance has as many tokens as the sheet has chances, and lands on what the rules rolled', () => {
  for (const [why, sides, need, all, hits, zone = 'A'] of OUTSIDE) for (let value = 1; value <= sides; value += 1) {
    const { title, rule, rows: [{ tokens, pick }], verdict, isHit } = wheelOf({ why, sides, value, need, what: 'fight' }, zone, seeded(value));
    const token = JSON.stringify(tokens[pick]);
    const alike = tokens.filter((one) => JSON.stringify(one) === token).length;
    assert.equal(tokens.length, all, why);
    assert.equal(alike, value <= need ? hits : all - hits, `${why} ${value} of ${sides}`);
    assert.equal(isHit, value <= need);
    assert.ok(rule.startsWith(`${hits} of ${all}: `) && title && verdict, rule);
    tokens.forEach((one) => isWhole(one, why));
  }
});

test('and in a fight: one row for every Heart it is about', () => {
  for (const [why, sides] of [['poison', 2], ['toxic', 4], ['acid', 4], ['backlash', 4], ['last_breath', 2], ['chaos', 8], ['overgrowth', 4], ['overgrowth_heal', 4], ['rise', 4], ['regrow', 4], ['ambush', 4], ['leech', 4], ['gale', 4]]) {
    const { title, rule, rows, isHit } = checkOf({ why, sides, rolls: [1, sides, 1] }, seeded(2));
    assert.ok(title && /^\d of \d: .*\.$/.test(rule), why);
    assert.equal(rows.length, 3);
    assert.equal(isHit, true);
    const [first, second, third] = rows.map(({ tokens, pick }) => JSON.stringify(tokens[pick]));
    assert.ok(first === third && first !== second, why);
    assert.equal(rows[0].tokens.length, sides === 8 ? 8 : 4);
    for (const { tokens } of rows) tokens.forEach((one) => isWhole(one, why));
  }
  // The flower that bloomed is one token more for Gil's blade.
  const thorns = (bloomed) => checkOf({ why: 'bloom', sides: 4, rolls: [1], need: 1 + bloomed }, seeded(1)).rule;
  assert.deepEqual([thorns(0), thorns(1)], ['1 of 4: it loses 2 Hearts.', '2 of 4: it loses 2 Hearts.']);
});

test('whatever goes off in a fight without a roll of its own has a name and a sign', () => {
  for (const why of ['last_stand', 'rage_potion', 'second_life', 'shell', 'rage', 'wither', 'sap', 'toxic', 'vulnerable']) { assert.match(titleOf(why), /^[A-Z]/); isWhole(signOf(why), why); }
});

test('a catch is male or female: two tokens of four for each', () => {
  for (const sex of ['m', 'f']) for (let i = 0; i < 20; i += 1) {
    const { rows: [{ tokens, pick }], verdict } = sexWheel({ fish: 'goop_guppy', sex }, seeded(i));
    assert.deepEqual([tokens.length, tokens.filter(({ say }) => say === 'Male').length, tokens[pick].say], [4, 2, sex === 'm' ? 'Male' : 'Female']);
    assert.equal(verdict, `A ${sex === 'm' ? 'male' : 'female'} Goop Guppy.`);
    tokens.forEach((one) => isWhole(one, 'sex'));
  }
});

test('supports, potions and prizes: all of them lie there, with their names', () => {
  for (const [type, who] of [['support', ALLY_IDS], ['potion', POTION_IDS], ['prize', PRIZES]]) who.forEach((_, pick) => {
    const { rows, verdict } = listOf({ type, who, pick });
    assert.equal(rows[0].tokens.length, who.length);
    assert.equal(rows[0].pick, pick);
    assert.ok(verdict.length > 5 && rows[0].tokens.every(({ say }) => say));
    rows[0].tokens.forEach((one) => isWhole(one, type));
  });
});

test('a token that was done says Clear, and is grey', () => {
  const [fight, explore, treasure] = threeOf({ ...newRun('gil'), done: [1] }, '2A');
  assert.deepEqual([fight.art, explore.art, treasure.art], [['badge', 'fight'], ['badge', 'clear'], ['badge', 'treasure']]);
  assert.deepEqual([fight.isGone, explore.isGone, explore.say], [false, true, 'Explore']);
});

test('the bottom left: every thing has a picture and words, and can be used exactly when the rules allow it', () => {
  const random = seeded(77);
  const roll = diceFrom(random);
  const [seen, used] = [new Set(), new Set()];
  /** What is in the bottom left when it can be used. What an answer does lies with the question. */
  const USABLE = ['reroll', 'sacrifice', 'rage', 'guide', 'sense', 'sense_more', 'tell', 'fence', 'bloom', 'whirl', 'trader'];
  for (let i = 0; i < 2500; i += 1) {
    const id = HERO_IDS[i % 5];
    let run = { ...beginRun(id, 5, keptFor(newBook(), id), roll), ...(i % 2 ? { power: 420 } : {}) };
    while (!run.end) {
      const all = belongings(run);
      assert.equal(new Set(all.map((one) => one.id)).size, all.length, all.map((one) => one.id).join());
      for (const { id: what, name, says, token, uses } of all) {
        seen.add(what);
        isWhole(token, what);
        assert.match(says, /^[A-Z0-9].*\.$/);
        assert.doesNotMatch(`${name} ${says}`, /undefined|null|NaN/);
        for (const [choice, label] of uses ?? []) { used.add(choice); assert.ok(label); }
      }
      const open = choices(run);
      const offered = all.flatMap(({ uses }) => uses ?? []).map(([choice]) => choice);
      for (const choice of open.filter((one) => USABLE.includes(one))) assert.ok(offered.includes(choice), `${choice} can be used, and does not lie there`);
      const pool = open.length > 1 && random() < 0.9 ? open.filter((choice) => choice !== 'home') : open;
      ({ run } = act(run, pool[Math.floor(random() * pool.length)], roll));
    }
  }
  assert.deepEqual([...used].sort(), [...USABLE].sort());
  for (const sign of ['shell', 'rise', 'toxic', 'toxicNext', 'vulnerable', 'double', 'lost', 'immune', 'vaccine', 'mustFight', 'shuffle', 'abnormal', 'foresight', 'prizes', 'luck', 'potion']) assert.ok(seen.has(sign), sign);
});

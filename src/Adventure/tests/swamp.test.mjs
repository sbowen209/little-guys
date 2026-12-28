/**
 * @file tests/swamp.test.mjs
 * @description The numbers of the Swamp against docs/swamp/RULES.md, which is made from the sheet by a script.
 * The sheet's wording is turned into an ability here, on its own, and must be the one in the game.
 *   node --test src/Adventure/tests/swamp.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ABILITY_IDS, says } from '../data/abilities.js';
import { FINDS, PASSIVES, PRIZES, TEMPLE_CHEST } from '../data/finds.js';
import { HEROES, PASSIVES as HERO_PASSIVES } from '../data/heroes.js';
import { ITEMS, amount } from '../data/items.js';
import { FIGHTS } from '../data/swamp.js';

const sheet = readFileSync(new URL('../../../docs/swamp/RULES.md', import.meta.url), 'utf8');

const rows = [];
let zone = null;
for (const line of sheet.split(/\r?\n/)) {
  const head = line.match(/^### (\d[ABC]) /);
  if (head) [, zone] = head;
  const cells = line.split('|').map((cell) => cell.trim());
  if (zone && cells.length === 8 && /^[123]$/.test(cells[1])) rows.push({ zone, pick: Number(cells[1]), name: cells[2].replace(' (F)', ''), power: Number(cells[3]), hearts: Number(cells[4]), ability: cells[5], drop: cells[6] });
}

const WORDING = [
  [/^When inflicting dmg, target has a 50% chance to lose 1 Heart$/, () => ({ id: 'poison' })],
  [/^Gains Advantage on the first Attack$/, () => ({ id: 'first_strike' })],
  [/^When inflicting dmg, target loses (\d+) Power for the remainder of the Cycle$/, (n) => ({ id: 'wither', power: n })],
  [/^Inflicts Vulnerable, making the next source of dmg outside fight inflicts 1 more Heart$/, () => ({ id: 'vulnerable' })],
  [/^Gains \+(\d+) Power when at 1 Heart$/, (n) => ({ id: 'rage', power: n })],
  [/^When defeated, has a 1\/4 chance of another random Level 1 Encounter starting$/, () => ({ id: 'ambush' })],
  [/^Attacks inflict Toxic$/, () => ({ id: 'toxic' })],
  [/^Each turn has a 1\/4 chance of gaining (\d) Heart$/, (n) => ({ id: 'regrow', hearts: n })],
  [/^When rolling an Attack, rolls of (\d+)\+ automatically win and deal 2 dmg$/, (n) => ({ id: 'heavy', from: n })],
  [/^If dmged by a roll of (\d+) or less, attacker also loses 1 Heart$/, (n) => ({ id: 'thorns', upTo: n })],
  [/^When dmged, Attacker has a 25% chance to suffer 1 dmg$/, () => ({ id: 'acid' })],
  [/^Each time a Heart is lost, 25% chance to dmg player for each lost Heart \(capped at 1 dmg\)$/, () => ({ id: 'backlash' })],
  [/^When damaged, must also roll against 1d(\d) Brambles \(1d(\d+)s\)$/, (n, power) => ({ id: 'brambles', upTo: n, power })],
  [/^For each Heart lost, the player loses (\d+) Power \(for that fight\)$/, (n) => ({ id: 'sap', power: n })],
  [/^Each time this is dmged, Attacker loses (\d+) Power$/, (n) => ({ id: 'sap', power: n })],
  [/^When defeated, has a 50% chance to remove each Heart left for player$/, () => ({ id: 'last_breath' })],
  [/^When destroyed, must roll an Attack vs (\d+) Power for each Heart\. He then recovers for each success$/, (n) => ({ id: 'rise', power: n })],
  [/^When destroyed, has a 25% chance for each Heart to regenerate$/, () => ({ id: 'rise' })],
  [/^Once defeated, inflicts Toxic, then you must battle a Viralphage from previous Level$/, () => ({ id: 'plague' })],
  [/^Each turn, he has a 1\/8 chance for each Player Heart to destroy it$/, () => ({ id: 'chaos' })],
  [/^Each turn has 25% chance to Recover 1 HP and a 25% chance to inflict 1 dmg$/, () => ({ id: 'overgrowth' })],
];
const abilityFrom = (text) => {
  for (const [wording, make] of WORDING) {
    const found = text.match(wording);
    if (found) return make(...found.slice(1).map(Number));
  }
  return assert.fail(`No ability for "${text}"`);
};

/** "Monster Part Small" is a small Monster Part, and everything else has the same name in the game. */
const itemFrom = (text) => {
  const name = text.toLowerCase().replace(/monster part (\w+)/, '$1 monster part');
  const [id] = Object.entries(ITEMS).find(([, { one, many }]) => name.includes(many.toLowerCase()) || name.includes(one.toLowerCase())) ?? assert.fail(`No item for "${text}"`);
  return id;
};
const dropFrom = (text) => {
  const dice = [...text.matchAll(/1d(\d+)/g)].map(([, sides]) => Number(sides));
  if (!dice.length) return { item: itemFrom(text), n: 1 };
  return { item: itemFrom(text), d: dice[0], ...(dice[1] ? { dare: dice[1] } : {}) };
};

test('the sheet has 15 zones with 3 fights each, and so does the game', () => {
  assert.equal(rows.length, 45);
  assert.deepEqual(Object.keys(FIGHTS).sort(), [...new Set(rows.map((row) => row.zone))].sort());
  for (const fights of Object.values(FIGHTS)) assert.equal(fights.length, 3);
});

for (const row of rows) {
  test(`${row.zone} ${row.pick}: ${row.name}`, () => {
    const { viralphage, ...fight } = FIGHTS[row.zone][row.pick - 1];
    assert.deepEqual(fight, { name: row.name, power: row.power, hearts: row.hearts, ability: abilityFrom(row.ability), drop: dropFrom(row.drop) });
    assert.equal(Boolean(viralphage), row.name.includes('Viralphage'));
  });
}

/** The effects a line of the sheet stands for, or null if the sheet only names it. Those are tested one by one in events.test.mjs. */
const effectsFrom = (text) => {
  if (text === 'Nothing') return [];
  if (/^Poisoned \(50% chance to lose 1 Heart\)$/.test(text)) return [{ hurt: 1, chance: 2 }];
  if (/^Toxic - 25% chance to lose 2 Hearts$/.test(text)) return [{ hurt: 2, chance: 4 }];
  let found = text.match(/^Gain (\d) Hearts?$/);
  if (found) return [{ heal: Number(found[1]) }];
  found = text.match(/^(Gain|Lose) (\d+) Power$/);
  if (found) return [{ power: found[1] === 'Gain' ? Number(found[2]) : -Number(found[2]) }];
  if (text === 'Red or Blue Seed') return [{ oneOf: ['red_seed', 'blue_seed'] }];
  if (text === 'Red and Blue Seed') return [{ loot: 'red_seed', n: 1 }, { loot: 'blue_seed', n: 1 }];
  if (text === 'Yellow Seed') return [{ loot: 'yellow_seed', n: 1 }];
  found = text.match(/^(\d+) (EXP|Sigil)$/);
  if (found) return [{ loot: found[2].toLowerCase(), n: Number(found[1]) }];
  const parts = text.split(' + ').map((part) => part.match(/^(?:1d(\d+) ([A-Z][\w ]+)|([A-Z][\w ]+?)(?: -)? 1d(\d+)|([A-Z][\w ]+) - 1d(\d+))$/));
  if (parts.some((part) => !part)) return null;
  return parts.map(([, a, one, two, b, three, c]) => ({ loot: itemFrom(one ?? two ?? three), d: Number(a ?? b ?? c) }));
};

const finds = [];
zone = null;
for (const line of sheet.split(/\r?\n/)) {
  const head = line.match(/^### (\d[ABC]) /);
  if (head) [, zone] = head;
  const cells = line.split('|').map((cell) => cell.trim());
  if (zone && cells.length === 5 && /^[1-6]$/.test(cells[1])) finds.push({ zone, pick: Number(cells[1]), explore: cells[2], treasure: cells[3] });
}

test('all 90 results of Explore and of Treasure are those of the sheet', () => {
  assert.equal(finds.length, 90);
  for (const what of ['explore', 'treasure']) {
    for (const row of finds) {
      const find = FINDS[what][row.zone][row.pick - 1];
      const effects = effectsFrom(row[what]);
      const place = `${row.zone} ${what} ${row.pick}: ${row[what]}`;
      if (effects) assert.deepEqual(find.does, effects, place);
      else { assert.equal(find.sheet, row[what], place); assert.ok(find.does.length, place); assert.match(find.says, /^[A-Z].+\.$/, place); }
    }
    for (const table of Object.values(FINDS[what])) assert.equal(table.length, 6);
  }
});

test('passives, the temple and its prizes are those of the sheet', () => {
  assert.match(sheet, /Poison Swamp\*\*: When exploring in this zone, has a 50% chance to lose 1 Heart/);
  assert.match(sheet, /Toxic Bog\*\*: When exploring in this zone, has a 25% chance to lose 2 Hearts/);
  assert.match(sheet, /R and R\*\*: When exploring in this zone, has a 25% chance to recover 1 Heart/);
  assert.deepEqual(Object.values(PASSIVES).map(({ does }) => does), [[{ hurt: 1, chance: 2 }], [{ heal: 1, chance: 4 }], [{ hurt: 2, chance: 4 }]]);
  const chest = sheet.slice(sheet.indexOf('## Final Treasure'));
  const lines = [...chest.matchAll(/^- (1 Black Flower|1 Sigil|1d\d+ \w+)$/gm)].map(([, text]) => text.match(/^1(?:d(\d+))? (.+)$/)).map(([, d, name]) => ({ loot: itemFrom(name), ...(d ? { d: Number(d) } : { n: 1 }) }));
  assert.deepEqual(TEMPLE_CHEST, lines);
  assert.deepEqual(PRIZES.map((id) => ITEMS[id].one), [...chest.matchAll(/^[1-6]\. (.+)$/gm)].slice(0, 6).map(([, name]) => name));
});

test('amounts read well', () => {
  assert.deepEqual([amount('red_flower', 1), amount('red_flower', 7), amount('motes', 1200), amount('delc', 1)], ['1 Red Flower', '7 Red Flowers', '1,200 Motes', '1 Delc']);
});

test('every hero has the Hearts and Power of the sheet', () => {
  const found = [...sheet.matchAll(/^- \*\*(.+)\*\*: (\d) Hearts, Power by level ([\d, ]+)$/gm)].map(([, name, hearts, power]) => ({ name, hearts: Number(hearts), power: power.split(', ').map(Number) }));
  assert.equal(found.length, 5);
  assert.deepEqual(Object.values(HEROES), found);
});

test('every passive of every hero is one of the sheet, word for word', () => {
  const heroes = [...sheet.slice(sheet.indexOf('## Heroes'), sheet.indexOf('## Difficulty')).matchAll(/^- \*\*(.+)\*\*.*\n((?: {2}- .+\n?)+)/gm)];
  assert.equal(heroes.length, 5);
  for (const [, name, lines] of heroes) {
    const id = Object.keys(HEROES).find((key) => HEROES[key].name === name);
    assert.deepEqual(HERO_PASSIVES[id].map(({ sheet: words }) => words), lines.trim().split('\n').map((line) => line.replace(/^\s*- /, '').trim()), name);
  }
});

test('every ability is used, and says what it does', () => {
  const fights = Object.values(FIGHTS).flat();
  assert.deepEqual([...new Set(fights.map(({ ability }) => ability.id))].sort(), [...ABILITY_IDS].sort());
  for (const { ability } of fights) assert.doesNotMatch(says(ability), /undefined|NaN/);
});

test('the Adventure uses nothing from the pets, the Squad Battler or racing', () => {
  const folder = new URL('../', import.meta.url);
  const files = readdirSync(folder, { recursive: true }).map(String).filter((file) => /\.(js|jsx|mjs|css)$/.test(file));
  assert.ok(files.length > 8);
  for (const file of files) {
    const code = readFileSync(new URL(file.replaceAll('\\', '/'), folder), 'utf8');
    for (const [, from] of code.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)) assert.doesNotMatch(from, /Pets|SquadBattler|Racing/, `${file} uses ${from}`);
  }
});

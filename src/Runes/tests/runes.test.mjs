/**
 * @file tests/runes.test.mjs
 *   node --test src/Runes/tests/*.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { CHANCE, RUNES } from '../data/runes.js';
import { KINDS, RUNEWORDS, WORD } from '../data/runewords.js';
import { OWNED, TARGETS } from '../data/saved.js';
import { haveEach, missing, readRow, takesFrom } from '../rules/match.js';

const names = (words) => words.map((word) => word.name);

test('33 runes, and one roll always brings one of them', () => {
  assert.equal(RUNES.length, 33);
  assert.equal(new Set(RUNES).size, 33);
  assert.ok(Math.abs(Object.values(CHANCE).reduce((sum, n) => sum + n, 0) - 1) < 1e-9);
  assert.equal(CHANCE.Tir, 0.1);
  assert.ok(Math.abs(CHANCE.Hel - 0.005) < 1e-9);
  assert.equal(CHANCE.Zod, 0);
});

test('99 runewords, each with real runes and a place to go', () => {
  assert.equal(RUNEWORDS.length, 99);
  assert.equal(Object.keys(WORD).length, 99);
  for (const word of RUNEWORDS) {
    assert.ok(word.runes.length >= 2 && word.runes.length <= 6, word.name);
    for (const rune of word.runes) assert.ok(RUNES.includes(rune), `${word.name}: ${rune}`);
    assert.ok(word.kinds.length && word.kinds.every((kind) => KINDS.includes(kind)), word.name);
    assert.ok(word.level > 0 && word.does, word.name);
  }
});

test('what is saved exists', () => {
  for (const rune of Object.keys(OWNED)) assert.ok(RUNES.includes(rune), rune);
  for (const name of TARGETS) assert.ok(WORD[name], name);
});

test('with one each of ten runes only Smoke can be made, and fifteen are one rune short', () => {
  const ten = Object.fromEntries('El Eld Nef Ral Amn Dol Lum Fal Ohm Lo'.split(' ').map((rune) => [rune, 1]));
  const short = (n) => names(RUNEWORDS.filter((word) => missing(word.runes, ten).length === n));
  assert.deepEqual(short(0), ['Smoke']);
  assert.deepEqual(short(1), ['Chaos', 'Fortitude', "King's Grace", 'Leaf', 'Lionheart', 'Myth', 'Nadir', 'Principle', 'Ritual', 'Splendor', 'Steel', 'Strength', 'Vigilance', 'White', 'Wind']);
  assert.deepEqual(['Lionheart', 'Wind', "King's Grace"].flatMap((name) => missing(WORD[name].runes, ten)), ['Hel', 'Sur', 'Thul']);
});

test('a rune that is needed twice has to be there twice', () => {
  assert.deepEqual(haveEach(['Sol', 'Um', 'Um'], { Sol: 1, Um: 1 }), [true, true, false]);
  assert.deepEqual(missing(WORD['Last Wish'].runes, { Jah: 2, Mal: 1, Sur: 1, Ber: 1 }), ['Jah']);
});

test('Smoke takes the Lum of Lionheart, unless there are two', () => {
  assert.deepEqual(takesFrom(WORD.Smoke, { Nef: 1, Lum: 1 }, ['Lionheart', 'Wind']), [{ rune: 'Lum', targets: ['Lionheart'] }]);
  assert.deepEqual(takesFrom(WORD.Smoke, { Nef: 1, Lum: 2 }, ['Lionheart', 'Wind']), []);
  assert.deepEqual(takesFrom(WORD.Lionheart, { Lum: 1 }, ['Lionheart']), []);
  assert.deepEqual(takesFrom(WORD.Smoke, { Nef: 1 }, ['Lionheart']), [], 'what we do not have cannot be taken');
});

test('the order of the runes counts', () => {
  assert.deepEqual(names(readRow(['Hel', 'Lum', 'Fal']).made), ['Lionheart']);
  assert.deepEqual(names(readRow(['Fal', 'Lum', 'Hel']).made), []);
  assert.deepEqual(names(readRow(['Fal', 'Lum', 'Hel']).mixed), ['Lionheart']);
  assert.deepEqual(names(readRow(['Shael', 'Ko', 'Eld']).made), ['Hysteria', 'Mania']);
  assert.deepEqual(names(readRow(['Amn', 'Ral']).next), ['Call to Arms', "King's Grace"]);
  assert.deepEqual(readRow([]), { made: [], next: [], mixed: [] });
});

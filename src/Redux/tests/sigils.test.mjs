/** Sigils and runes are one thing, counted in one place (the owner, 2 January 2027). node --test src/Redux/tests/sigils.test.mjs */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ALL_SIGILS, idOf } from '../../Adventure/data/sigils.js';
import { ITEMS } from '../../Adventure/data/items.js';
import { RUNES } from '../../Runes/data/runes.js';
import { OWNED } from '../../Runes/data/saved.js';
import { addStock, mend, newBook, record, sigilsOf } from '../rules/book.js';

const row = (haul, isLost = false) => ({ hero: 'marinska', end: isLost ? 'lost' : 'home', haul, exp: 0, zone: 3, wins: 1, isLost });
const { sigils: _, ...before } = newBook();

test('every rune is a Sigil in the store, under the same name', () => {
  assert.deepEqual(new Set(Object.values(ALL_SIGILS)), new Set(RUNES));
  for (const name of RUNES) assert.equal(ALL_SIGILS[idOf(name)], name);
  for (const art of ['sigil_stone', 'sigil_pieces']) assert.ok(existsSync(`public/images/adventure/items/${art}.webp`), art);
  assert.notEqual(ITEMS.sigil_dust.art, ITEMS.sigil.art, 'Sigil Dust can be told from a Sigil');
});
test('what was on the list of runes is added to the store, once', () => {
  const now = mend({ ...before, haul: { sigil_dust: 75, motes: 3 } });
  assert.deepEqual(sigilsOf(now), OWNED);
  assert.deepEqual([now.haul.sigil_dust, now.haul.motes], [75, 3], 'and nothing else changes');
  assert.deepEqual(mend(now).haul, now.haul);
  const without = { ...now, haul: { motes: 3 } };
  assert.deepEqual(mend(without).haul, { motes: 3 }, 'what was taken out after that stays out');
});
test('the Sigil of an old run is there, whether or not somebody took it out of the store', () => {
  const past = [{ cycle: 4, rows: [row({ sigil_gul: 1, motes: 9 }), row({ sigil_ber: 1 }, true)] }];
  for (const haul of [{}, { sigil_gul: 1 }]) assert.deepEqual(sigilsOf(mend({ ...before, past, haul })), { ...OWNED, Gul: 1 }, 'and one that was lost is not');
  assert.equal(sigilsOf(mend({ ...before, past: [{ cycle: 1, rows: [row({ sigil_el: 1 })] }], haul: { sigil_el: 1 } })).El, 2, 'one from before, and one from the swamp');
});
test('a Sigil that a run brings home counts at once, and so does one added by hand', () => {
  const book = mend({ ...before, stage: 'run' });
  const run = { hero: 'marinska', end: 'home', exp: 0, zone: 3, wins: 1, log: book.log, taming: {}, haul: { sigil_hel: 1 } };
  const { book: after } = record(book, run);
  assert.deepEqual(sigilsOf(after), { ...OWNED, Hel: 1 });
  assert.equal(sigilsOf(addStock(after, idOf('Zod'), 1)).Zod, 1);
  assert.equal(sigilsOf(addStock(after, idOf('Hel'), -1)).Hel, undefined);
});

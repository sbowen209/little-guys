/**
 * @file tests/save.test.mjs
 * @description What stays on the device: that it comes back as it went, and that something old or damaged never locks anybody out.
 *   node --test src/Adventure/tests/save.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { HERO_IDS, during, isCycleOver, keptFor, newBook, nextCycle, record, standing } from '../rules/book.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { act, beginRun, choices, newRun } from '../rules/run.js';
import { mendBook, mendRun } from '../save/mend.js';

const again = (value) => JSON.parse(JSON.stringify(value));
/** Many runs, and every state they come through. `see` gets the run and the book. */
function everyState(runs, seed, see) {
  const random = seeded(seed);
  const roll = diceFrom(random);
  let book = newBook();
  for (let i = 0; i < runs; i += 1) {
    if (isCycleOver(book)) book = nextCycle(book);
    const id = HERO_IDS.find((hero) => standing(book, hero) === 'ready');
    let run = beginRun(id, book.heroes[id].level, keptFor(book, id), roll);
    while (!run.end) {
      see(run, book);
      const open = choices(run);
      const pool = open.length > 1 && random() < 0.9 ? open.filter((choice) => choice !== 'home') : open;
      ({ run } = act(run, pool[Math.floor(random() * pool.length)], roll));
      book = during(book, run);
    }
    ({ book } = record(book, run, roll));
    see(run, book);
  }
}

test('a run and a book come back exactly as they were stored, in every state', () => {
  everyState(400, 5, (run, book) => {
    assert.deepEqual(mendRun(again(run)), run);
    // The book grows with every cycle, and in the middle of a climb hardly changes: later on once for each climb is enough.
    if (run.end || book.past.length < 4) assert.deepEqual(mendBook(again(book)), book);
  });
});

test('a run from before the game knew something goes on all the same', () => {
  const roll = diceFrom(seeded(6));
  const keep = ['hero', 'level', 'zone', 'power', 'hearts'];
  let tried = 0;
  everyState(40, 7, (run) => {
    if (run.end || tried > 400) return;
    for (const key of Object.keys(run)) {
      if (keep.includes(key)) continue;
      const old = again(run);
      delete old[key];
      const mended = mendRun(old);
      const open = choices(mended);
      assert.ok(open.length, `${key} is missing, and nothing can be chosen`);
      act(mended, open[0], roll);
      // The wrong kind of thing is as good as nothing, where there should always be something.
      if (newRun(run.hero)[key] !== null) { old[key] = 'broken'; act(mendRun(old), choices(mendRun(old))[0], roll); }
    }
    tried += 1;
  });
});

test('what cannot be a run is none, and what nobody knows falls out of a haul', () => {
  const run = { ...newRun('gil'), level: 2, zone: 'A', seen: ['2A'] };
  for (const bad of [null, 5, 'run', [], {}, { ...run, hero: 'nobody' }, { ...run, level: 9 }, { ...run, zone: null }, { ...run, hearts: null }]) assert.equal(mendRun(bad), null, JSON.stringify(bad)?.slice(0, 60));
  const { haul, lost, stash } = mendRun({ ...run, haul: { motes: 5, moonstone: 2, delc: null, exp: -1 }, lost: { moonstone: 1 }, stash: { delc: 3, moonstone: 1 } });
  assert.deepEqual([haul, lost, stash], [{ motes: 5 }, {}, { delc: 3 }]);
});

test('a climb and a book from before the notes of 29 December 2026 go on with the new rules', () => {
  const old = again({ ...newRun('gil', 9), level: 2, zone: 'B', seen: ['2B'], slot: 1, haul: { motes: 5, exp: 9, goop_guppy: 1 }, milk: 1 });
  delete old.exp;
  delete old.offers;
  // EXP was in the haul, and is safe now. A fish without a sex stays as it was.
  assert.deepEqual([mendRun(old).exp, mendRun(old).haul], [9, { motes: 5, goop_guppy: 1 }]);
  assert.equal(mendRun(again(mendRun(old))).exp, 9);
  // Questions that are asked in another way now are over, and the roll that brought them is done.
  const roll = diceFrom(seeded(3));
  for (const ask of [{ kind: 'trader', times: 0, zone: '2B' }, { kind: 'catch', times: 0, on: { fish: 'goop_guppy', hp: 3, breaks: 1 }, tries: 0 }, { kind: 'call_fish', times: 0, tries: 1 }, { kind: 'steer', times: 0, what: 'treasure', place: '2B', picks: [2] }]) {
    const run = mendRun({ ...old, ask, traders: ask.kind === 'trader' ? ['2B'] : [] });
    assert.deepEqual([run.ask, run.slot, run.done], [null, null, ask.kind === 'steer' ? [] : [1]], ask.kind);
    assert.equal(choices(run).includes('trader'), ask.kind === 'trader');
    act(run, 'roll', roll);
    if (ask.kind === 'trader') assert.equal(act(run, 'trader', roll).run.ask.offer.from, 'motes');
  }
  // Shiva goes from level 7 to 5, once, and keeps what she has learned since.
  const book = again({ ...newBook(), heroes: { ...newBook().heroes, shiva: { level: 8, power: 246, exp: 4 } }, past: [{ cycle: 1, went: { gil: 'home' }, haul: { motes: 3 }, wins: 1, cleared: 1 }] });
  delete book.made;
  const mended = mendBook(book);
  assert.deepEqual([mended.heroes.shiva, mendBook(again(mended)).heroes.shiva, mended.heroes.gil], [{ level: 6, power: 239, exp: 4 }, { level: 6, power: 239, exp: 4 }, newBook().heroes.gil]);
  assert.deepEqual([mended.past[0].rows, mended.past[0].haul], [undefined, { motes: 3 }]);
});

test('a book that is damaged in one place keeps everything else', () => {
  const book = { ...newBook(), cycle: 7, haul: { motes: 900, moonstone: 1 }, difficulty: 3, chosen: 9, taming: { sap_sipper: 4, dragon: 2 }, tamed: ['lure', 'dragon'], went: { gil: 'home', dragon: 'home', shiva: 'asleep' }, out: ['marinska', 'dragon'], rows: [{ hero: 'gil', end: 'home', haul: { motes: 5 } }, null, { hero: 'dragon' }], past: [null, { cycle: 1, went: {} }] };
  book.heroes.shiva = { level: 9, power: null, exp: 3 };
  book.heroes.gil = { level: 11, power: 260, exp: 3 };
  delete book.records;
  const mended = mendBook(again(book));
  assert.deepEqual([mended.heroes.gil, mended.heroes.shiva], [book.heroes.gil, newBook().heroes.shiva]);
  assert.deepEqual([mended.cycle, mended.haul, mended.difficulty, mended.chosen], [7, { motes: 900 }, 3, 3]);
  assert.deepEqual([mended.taming, mended.tamed, mended.went, mended.out], [{ sap_sipper: 4 }, ['lure'], { gil: 'home' }, ['marinska']]);
  assert.deepEqual([mended.rows.map(({ hero }) => hero), mended.past.length, mended.records], [['gil'], 1, newBook().records]);
  for (const bad of [null, 'book', [], 5]) assert.deepEqual(mendBook(bad), newBook());
});

test('a book that cannot be read is put aside, not written over', async () => {
  const kept = new Map([['adventure_book_v1', '{"cycle": 4, "haul'], ['adventure_run_v2', 'x']]);
  globalThis.localStorage = { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value), removeItem: (key) => kept.delete(key) };
  const { loadBook, loadRun, storeBook, storeRun } = await import('../save/device.js');
  assert.deepEqual([loadBook(), loadRun()], [newBook(), null]);
  storeBook(newBook());
  assert.equal(kept.get('adventure_book_unread'), '{"cycle": 4, "haul');
  storeRun(null);
  assert.equal(kept.has('adventure_run_v2'), false);
  delete globalThis.localStorage;
});

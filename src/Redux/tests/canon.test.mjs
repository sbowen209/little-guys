/** The canon save (src/Redux/save/canon.js) against a pretend cloud with the rules of supabase/migrations/20261231200000_canon_saves.sql: nothing that was played may get lost. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../../Pets/engine/rng.js';
import { assign, beginCycle, confirmArmies, newBook, nextCycle, record, sendOff, setStock } from '../rules/book.js';
import { openPond } from '../rules/pond.js';
import { aboutOf, createCanon } from '../save/canon.js';
import { anyBook, play, rollFrom } from '../tools/bot.mjs';

const CODE = 'CANON';
const text = (game) => JSON.stringify(game);

function pretendCloud() {
  const cloud = {
    row: { save: null, revision: 0 }, copies: [], down: false, loseAnswer: false, writes: 0, before: null,
    load: async (code, known) => { cloud.check(); return code === CODE ? { revision: cloud.row.revision, save: known === cloud.row.revision ? null : cloud.row.save, quiet: 5 } : null; },
    write: async (code, revision, save, keepCopy) => {
      cloud.check();
      const first = cloud.before;
      cloud.before = null;
      await first?.();
      if (code !== CODE) return null;
      if (revision !== cloud.row.revision) return { ok: false, ...cloud.row, quiet: 5 };
      if (keepCopy) cloud.copies.push(cloud.row.save);
      cloud.row = { save, revision: revision + 1 };
      cloud.writes += 1;
      if (cloud.loseAnswer) { cloud.loseAnswer = false; throw new Error('lost'); }
      return { ok: true, revision: revision + 1 };
    },
    check: () => { if (cloud.down) throw new Error('down'); },
    game: () => { const { book, run } = JSON.parse(cloud.row.save); return { book, run }; },
  };
  return cloud;
}

/** One browser. `reopen` is the same one loading the page again. */
function device(api, { link = null, game = null } = {}) {
  const d = { link, game, state: null, aside: [], adopted: 0 };
  d.canon = createCanon({ api, code: CODE, link, game, storeLink: (one) => { d.link = JSON.parse(text(one)); }, adopt: (one) => { d.game = one; d.adopted += 1; }, setAside: (one, why) => d.aside.push({ ...one, why }), onState: (state) => { d.state = state; } });
  d.play = (next) => { d.canon.changed(next); d.game = next; return d.canon.sync(); };
  d.reopen = () => device(api, { link: d.link, game: d.game });
  return d;
}

/** A cycle played from beginning to end, for every hero. */
function cycled(seed, from = null) {
  const rng = createRng(seed);
  const roll = rollFrom(rng);
  let book = confirmArmies(beginCycle(from ?? anyBook(roll), roll));
  for (const id of Object.keys(book.biomes)) book = assign(book, id, 'swamp');
  while (book.stage !== 'over') { const sent = sendOff(book, roll); book = record(sent.book, play(sent.run, rng), roll).book; }
  return book;
}
const ONE = nextCycle(cycled(3), rollFrom(createRng(4)));
const game = (delc = 0, run = null) => ({ book: setStock(ONE, 'delc', 100 + delc), run });
const delcOf = ({ book }) => book.haul.delc - 100;

async function made(first = game()) {
  const cloud = pretendCloud();
  const mine = device(cloud);
  assert.ok(await mine.canon.make(first));
  mine.game = first;
  return { cloud, mine };
}
const friendOf = async (cloud) => { const friend = device(cloud); await friend.canon.sync(true); return friend; };

test('a whole cycle becomes the canon save, and another device gets every bit of it', async () => {
  const first = game();
  const before = text(first);
  const { cloud, mine } = await made(first);
  assert.equal(text(first), before, 'the game it was made from is untouched');
  assert.ok(mine.canon.isMaker());
  const friend = await friendOf(cloud);
  assert.ok(!friend.canon.isMaker(), 'so it reads the warning');
  assert.deepEqual(friend.game.book, JSON.parse(text({ ...first.book, battle: undefined })));
  assert.equal(friend.game.book.past[0].rows.length, ONE.past[0].rows.length);
  assert.deepEqual(await friend.canon.look(), { status: 'there', about: { cycle: 2, runs: 5, hero: null, zone: null }, quiet: 5 });
});

test('a run in the middle goes to the other device too', async () => {
  const rng = createRng(9);
  const roll = rollFrom(rng);
  let book = confirmArmies(beginCycle(ONE, roll));
  for (const id of Object.keys(book.biomes)) book = assign(book, id, 'swamp');
  const { book: sent, run } = sendOff(book, roll);
  const { cloud, mine } = await made();
  await mine.play({ book: sent, run });
  const friend = await friendOf(cloud);
  assert.deepEqual(friend.game.run, JSON.parse(text(run)));
  assert.equal(aboutOf(friend.game).hero, run.hero);
});

test('only the first game can be made the canon one', async () => {
  const { cloud } = await made(game(1));
  const other = device(cloud);
  assert.equal(await other.canon.make(game(2)), false);
  assert.equal(delcOf(cloud.game()), 1);
  assert.equal(other.link, null, 'and that device is not linked to it');
});

test('making it works when only the answer is lost, and changes nothing when the cloud is down', async () => {
  const cloud = pretendCloud();
  cloud.loseAnswer = true;
  const mine = device(cloud);
  assert.ok(await mine.canon.make(game(7)));
  assert.equal(mine.link.revision, 1);
  const down = pretendCloud();
  down.down = true;
  assert.equal(await device(down).canon.make(game()), false);
  assert.equal(down.row.save, null);
});

test('taking turns: each device gets what the other did, and nothing has to be asked', async () => {
  const { cloud, mine } = await made();
  const friend = await friendOf(cloud);
  await friend.play(game(1));
  await mine.canon.sync(true);
  assert.equal(delcOf(mine.game), 1);
  await mine.play(game(2));
  await friend.canon.sync(true);
  assert.equal(delcOf(friend.game), 2);
  assert.deepEqual([mine.state.status, friend.state.status, mine.aside.length + friend.aside.length], ['saved', 'saved', 0]);
});

test('playing on both at once writes over nobody: somebody is asked, and the other game is kept', async () => {
  for (const which of ['mine', 'theirs']) {
    const { cloud, mine } = await made();
    const friend = await friendOf(cloud);
    await friend.play(game(1));
    await mine.play(game(2));
    assert.equal(mine.state.status, 'clash');
    assert.equal(delcOf(cloud.game()), 1, 'the first one there stays until somebody has said so');
    await mine.canon.sync(true);
    assert.equal(delcOf(cloud.game()), 1, 'looking again does not decide it');
    await mine.canon.settle(which);
    assert.equal(mine.state.status, 'saved');
    assert.equal(delcOf(cloud.game()), which === 'mine' ? 2 : 1);
    assert.equal(delcOf(mine.game), which === 'mine' ? 2 : 1);
    assert.equal(delcOf(mine.aside[0]), which === 'mine' ? 1 : 2);
    if (which === 'mine') assert.equal(delcOf(JSON.parse(cloud.copies[0])), 1, 'the cloud keeps the one that was replaced');
    await friend.canon.sync(true);
    assert.equal(delcOf(friend.game), which === 'mine' ? 2 : 1);
  }
});

test('the other device writes between our look and our write', async () => {
  const { cloud, mine } = await made();
  const friend = await friendOf(cloud);
  cloud.before = () => friend.play(game(1));
  await mine.play(game(2));
  assert.equal(mine.state.status, 'clash');
  assert.equal(delcOf(cloud.game()), 1);
});

test('without a connection it goes on here, and is sent later, also after the page was closed', async () => {
  const { cloud, mine } = await made();
  cloud.down = true;
  await mine.play(game(1));
  await mine.play(game(2));
  assert.equal(mine.state.status, 'offline');
  const later = mine.reopen();
  cloud.down = false;
  await later.canon.sync(true);
  assert.equal(delcOf(cloud.game()), 2);
  assert.equal(later.adopted, 0);
});

test('a write whose answer was lost is not taken for somebody else', async () => {
  const { cloud, mine } = await made();
  cloud.loseAnswer = true;
  await mine.play(game(1));
  assert.equal(mine.state.status, 'offline');
  for (const now of [mine, mine.reopen()]) {
    await now.canon.sync(true);
    assert.equal(now.state.status, 'saved');
    assert.equal(delcOf(cloud.game()), 1);
  }
  await mine.play(game(2));
  assert.deepEqual([mine.state.status, delcOf(cloud.game())], ['saved', 2]);
});

test('an empty book never gets into the canon save', async () => {
  const { cloud, mine } = await made();
  assert.throws(() => mine.canon.changed({ book: newBook(), run: null }), /cannot go back/);
  await mine.canon.sync(true);
  assert.equal(cloud.row.revision, 1);
  // A browser that kept the link but lost the game fetches it all again.
  const emptied = device(cloud, { link: mine.link, game: null });
  assert.ok(!emptied.canon.isLinked());
  await emptied.canon.sync(true);
  assert.equal(emptied.game.book.past.length, 1);
});

test('an old page leaves a save from a newer version alone', async () => {
  for (const change of [(file) => { file.book.made += 1; }, (file) => { file.run = { hero: 'shiva', support: 'angela', army: [{ id: 'nobody_yet' }] }; }]) {
    const { cloud, mine } = await made();
    const file = JSON.parse(cloud.row.save);
    change(file);
    cloud.row = { save: JSON.stringify({ ...file, stamp: 'newer' }), revision: 2 };
    await mine.play(game(1));
    assert.equal(mine.state.status, 'old');
    await mine.canon.sync(true);
    assert.equal(cloud.row.revision, 2);
    assert.equal(mine.adopted, 0);
  }
});

test('what counts for nothing stays on the device: free battles and practice', async () => {
  const { cloud, mine } = await made();
  const { writes } = cloud;
  const { book } = game();
  await mine.play({ book: { ...book, battle: { ...book.battle, changed: true } }, run: null });
  await mine.play({ book: { ...book, pond: openPond(book, 'practice', { fish: 'goop_guppy' }) }, run: null });
  assert.equal(cloud.writes, writes);
  await mine.play({ book: { ...book, pond: openPond(book, 'canon') }, run: null });
  assert.equal(cloud.writes, writes + 1);
});

test('many changes in a row: the last one is what arrives', async () => {
  const { cloud, mine } = await made();
  for (let n = 1; n <= 30; n += 1) mine.canon.changed(game(n));
  await mine.canon.sync();
  assert.equal(delcOf(cloud.game()), 30);
  assert.ok(cloud.writes < 6, 'and not every one is sent by itself');
});

test('a hundred cycles fit', () => {
  const rows = ONE.past[0].rows;
  const most = Math.max(...rows.map((row) => text(row).length));
  // A long run, with three times as much in it as the longest of these.
  assert.ok(100 * 5 * Math.max(most * 3, 900) < 2000000, `${most} bytes for one run`);
});

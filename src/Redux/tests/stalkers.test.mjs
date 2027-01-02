/** What the owner asked for in the night of 31 December 2026 (docs/swamp-redux/NOTES.md), but for fishing (notes31.test.mjs) and Remielle (src/SquadBattler/tests/heroes.test.mjs). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createRng } from '../../Pets/engine/rng.js';
import { ITEMS } from '../../Adventure/data/items.js';
import { ALL_SIGILS } from '../../Adventure/data/sigils.js';
import { PET_IDS } from '../../SquadBattler/data/pets.js';
import { cellOf, sizeOf } from '../../SquadBattler/rules/formation.js';
import { isApart } from '../../SquadBattler/rules/builder.js';
import { simulate } from '../../SquadBattler/rules/simulate.js';
import { TUNING as T } from '../../SquadBattler/rules/tuning.js';
import { CREATURES } from '../data/creatures.js';
import { TEMPLE, TREASURES, dropsOf } from '../data/finds.js';
import { HEROES, READY } from '../data/heroes.js';
import { STOCK, stockOf } from '../data/stock.js';
import { GAME } from '../data/things.js';
import { armyOf, benchOf, boundTo, dealArmies, whyNot, withMate } from '../rules/army.js';
import { addExp, addStock, beginCycle, choose, dealAgain, expOf, keepHome, letOut, levelOf, mend, newBook, nextCycle, petLevel, record, restingOf, sendOff, setArmies, setExp, setStock, confirmArmies } from '../rules/book.js';
import { act, newRun } from '../rules/run.js';
import { rollFrom } from '../tools/bot.mjs';

const dice = (seed) => rollFrom(createRng(seed));

/* ── THE MIRE MAN ────────────────────────────────────────────────── */

test('whoever is under with a Mire Man as the last of his side falls gets out: a hero loses a quarter, a pet has 1 left, and nobody falls', () => {
  const seen = { hero: 0, floor: 0, pet: 0 };
  for (const hp of [null, 90]) for (let seed = 1; seed < 160; seed += 1) {
    const f = simulate({ teamA: [{ id: 'garou', cell: 8, level: 5, captain: true, ...(hp && { carry: { hp } }) }, { id: 'fuzzy', cell: 5, level: 9 }], teamB: [{ id: 'mire_man', cell: 2, level: 1, carry: { charge: 100 } }, { id: 'bramble', cell: 8, level: 1 }], seed, swamp: true });
    const i = f.beats.findIndex((beat) => beat.name === 'Gone for good');
    if (i < 0) continue;
    const [before, now] = [f.beats[i - 1], f.beats[i]];
    const was = before.units.find((u) => u.side === 0 && u.away);
    const one = now.units.find((u) => u.uid === was.uid);
    assert.ok(one.alive && !one.away && f.winner === 0, 'the fight is won');
    assert.ok(now.units.filter((u) => u.side === 1).every((u) => !u.alive));
    if (one.id === 'garou') { assert.equal(one.hp, Math.max(1, was.hp - Math.round(was.maxHp * T.MIRE_TOLL))); seen[one.hp === 1 ? 'floor' : 'hero'] += 1; } else { assert.equal(one.hp, 1); seen.pet += 1; }
  }
  assert.ok(seen.hero > 5 && seen.floor > 5 && seen.pet > 5, JSON.stringify(seen));
});

test('and the run goes on to the next zone', () => {
  const run = { ...newRun({ hero: 'garou', level: 5, cells: { 8: 'garou', 5: 'fuzzy' }, helpers: ['belle'], taming: {}, log: newBook().log }, () => 1), zone: 2, next: 3, phase: 'zone', here: { kind: 'combat', level: 1, ground: 'poison', stage: 'setup', gifts: {}, against: {}, herrings: [], puddles: [], foes: [{ id: 'mire_man', cell: 2, level: 1, carry: { charge: 100 } }] } };
  let gone = 0;
  for (let seed = 1; seed < 60; seed += 1) {
    const { run: after, show } = act(run, 'fight', { seed }, dice(seed));
    if (!show.fight.beats.some((beat) => beat.name === 'Gone for good')) continue;
    gone += 1;
    assert.ok(after.phase === 'zone' && after.here.result.won && after.army.every(({ alive }) => alive));
    assert.notEqual(act(after, 'go', {}, dice(seed)).run.zone, 2);
  }
  assert.ok(gone > 10, `${gone}`);
});

test('a Contagion Strain that floats onto a sea mine does not stop the game', () => {
  let blown = 0;
  for (let seed = 1; seed < 500; seed += 1) {
    const { beats, winner } = simulate({ teamA: [{ id: 'renekton', cell: 8, level: 6, captain: true }], teamB: [{ id: 'phage_contagion', cell: 1, level: 2, carry: { charge: 100 } }, { id: 'bog_bug', cell: 5, level: 1, phage: 'phage_germ', carry: { hp: 20 } }, { id: 'swamp_dragon', cell: 9, level: 1, phage: 'phage_scourge', carry: { hp: 20 } }], seed, swamp: true });
    assert.ok(winner !== null);
    beats.forEach((beat, i) => { if (beat.name === 'Floats over' && beats[i + 1].name === 'Sea Mine') blown += 1; });
  }
  assert.ok(blown > 0, 'it happens');
});

test('whoever is wrapped up and has a last turn hits somebody else with it, also from right in front of them', () => {
  let last = 0;
  for (let seed = 1; seed < 260; seed += 1) {
    // While Squash is there everybody who falls has a last turn, and the Blightmaw in the back has whoever it pulled over right in front of it.
    const { beats } = simulate({ teamA: [{ id: 'fruit_punch', cell: 5, level: 4 }, { id: 'fuzzy', cell: 8, level: 2, carry: { hp: 150 } }], teamB: [{ id: 'blightmaw', cell: 2, level: 4, carry: { charge: 100 } }], seed, swamp: true });
    for (const beat of beats) if (beat.type === 'windup' && beat.units.find(({ uid }) => uid === beat.actor)?.wrapped) { last += 1; assert.notEqual(beat.target, beat.actor); }
  }
  assert.ok(last > 0, 'it happens');
});

test('Celery, wrapped up in the middle of the X with nobody else in it, throws a fit on the last turn and does not stop the game', () => {
  let fits = 0;
  for (let seed = 1; seed < 200; seed += 1) {
    const { beats, winner } = simulate({ teamA: [{ id: 'celery', cell: 8, level: 1, carry: { charge: 100, hp: 60 } }, { id: 'fruit_punch', cell: 5, level: 1 }, { id: 'syrup', cell: 2, level: 1 }], teamB: [{ id: 'blightmaw', cell: 8, level: 4, carry: { charge: 100 } }], seed, swamp: true });
    assert.ok(winner !== null);
    for (const beat of beats) if (beat.type === 'fit' && beat.units.find(({ uid }) => uid === beat.actor)?.wrapped) fits += 1;
  }
  assert.ok(fits > 0, 'it happens');
});

/* ── WHOSE TURN IT IS ────────────────────────────────────────────── */

test('turns come in any order in the swamp, and one side after the other in the Squad Battler', () => {
  const team = (ids) => ids.map((id, i) => ({ id, cell: [8, 7, 9, 5][i], level: 3 }));
  const share = (swamp) => {
    let [same, all] = [0, 0];
    for (let seed = 1; seed < 160; seed += 1) {
      const { beats } = simulate({ teamA: team(['fuzzy', 'syrup', 'peanut', 'celery']), teamB: team(['fuzzy', 'syrup', 'peanut', 'celery']), seed, swamp });
      const turns = beats.filter((beat) => beat.round === 1 && ['windup', 'stunned', 'miss'].includes(beat.type) && !beat.again).map((beat) => beat.actor);
      const order = [...new Set(turns)];
      for (let i = 1; i < order.length; i += 1) { all += 1; same += Number(order[i][0] === order[i - 1][0]); }
    }
    return same / all;
  };
  const [swamp, pets] = [share(true), share(false)];
  // Out of eight, the next one is of the same side 3 times in 7.
  assert.ok(Math.abs(swamp - 3 / 7) < 0.06, `${swamp}`);
  assert.ok(pets < 0.03, `${pets}`);
});

test('whoever always goes first, leads its team or is Slowed still does', () => {
  const first = (teamA, teamB, seed) => simulate({ teamA, teamB, seed, swamp: true }).beats.filter((beat) => beat.round === 1 && beat.type === 'windup').map(({ actor }) => actor);
  const foes = [{ id: 'bog_bug', cell: 8, level: 3 }, { id: 'swamp_dragon', cell: 5, level: 3 }, { id: 'mire_man', cell: 7, level: 3 }];
  for (let seed = 1; seed < 60; seed += 1) {
    assert.equal(first([{ id: 'balto', cell: 8, level: 3 }, { id: 'fuzzy', cell: 5, level: 3 }], foes, seed)[0], 'a8', 'always first');
    const led = first([{ id: 'ice_mane', cell: 8, level: 3 }, { id: 'fuzzy', cell: 5, level: 3 }], foes, seed);
    const own = led.findLastIndex((uid) => uid[0] === 'a'); const others = led.findIndex((uid) => uid[0] === 'b');
    assert.ok(others < 0 || own < others, `${led}`);
    const slow = first([{ id: 'fuzzy', cell: 8, level: 3, gifts: { slow: 1 } }, { id: 'syrup', cell: 5, level: 3 }], foes, seed);
    assert.ok(!slow.includes('a8') || slow.indexOf('a8') === new Set(slow).size - 1 || slow.slice(slow.indexOf('a8')).every((uid) => uid === 'a8'), `${slow}`);
  }
});

test('whoever comes out of a cage has a square of its own, also when it came down in the place of somebody who was knocked away', () => {
  let seen = 0;
  for (let seed = 1; seed < 120; seed += 1) {
    const cage = { id: 'cage', cell: 5, level: 1, holds: { id: 'felightning', level: 2 } };
    const run = { ...newRun({ hero: 'garou', level: 30, cells: { 8: 'garou', 7: 'fuzzy', 9: 'celery', 5: 'syrup' }, helpers: ['belle'], taming: {}, log: newBook().log }, () => 1), zone: 2, next: 3, phase: 'zone', here: { kind: 'combat', level: 1, ground: 'poison', stage: 'setup', gifts: {}, against: {}, herrings: [], puddles: [], foes: [cage, { id: 'beast_tamer', cell: 8, level: 1 }, { id: 'renekton', cell: 7, level: 2 }] } };
    const { army } = act(run, 'fight', { seed }, dice(seed)).run;
    const up = army.filter(({ alive }) => alive);
    assert.equal(new Set(up.map(({ cell }) => cell)).size, up.length, JSON.stringify(up.map(({ id, cell }) => [id, cell])));
    const one = up.find(({ id }) => id === 'felightning');
    if (one && one.cell !== one.ended) seen += 1;
  }
  assert.ok(seen > 0, 'it happens');
});

/* ── KEEPING PETS AT HOME ────────────────────────────────────────── */

test('any pet can be kept at home, and one that was drawn has another in its place who stays instead', () => {
  let [swapped, empty] = [0, 0];
  for (let seed = 1; seed < 200; seed += 1) {
    const roll = dice(seed);
    let book = beginCycle(choose(choose(newBook(), 'garou'), 'marinska'), roll);
    const hero = READY.find((id) => book.armies[id]);
    const [id] = boundTo(book.armies[hero]);
    const gone = withMate(id);
    const { book: next, came } = keepHome(book, id, roll);
    assert.deepEqual(restingOf(next).toSorted(), gone.toSorted());
    for (const one of gone) assert.equal(armyOf(next.armies, one), null);
    assert.deepEqual(boundTo(next.armies[hero]).toSorted(), [...boundTo(book.armies[hero]).filter((one) => !gone.includes(one)), ...came].toSorted());
    for (const one of came) { assert.ok(armyOf(next.armies, one) === hero && !isApart(one, hero) && benchOf(book.armies).includes(one)); }
    if (came.length) swapped += 1; else empty += 1;
    const all = Object.values(next.armies).flatMap(({ cells }) => Object.values(cells));
    assert.equal(new Set(all).size, all.length, 'nobody is there twice');
    // Nobody draws them again in this cycle, and in the next one they are back.
    for (let i = 0; i < 5; i += 1) assert.ok(gone.every((one) => !armyOf(dealAgain(next, roll).armies, one)));
    assert.deepEqual(restingOf(nextCycle({ ...next, stage: 'over', went: {} }, roll)), []);
    // Unless you let them go, or put them in an army yourself.
    assert.deepEqual(restingOf(letOut(next, id)), []);
    book = setArmies(next, book.armies);
    assert.deepEqual(restingOf(book), []);
  }
  assert.ok(swapped > 150, `${swapped} ${empty}`);
  const book = beginCycle(newBook(), dice(1));
  assert.ok(keepHome(book, 'shiva', dice(1)).why, 'a hero leads');
  assert.deepEqual(restingOf(mend({ ...newBook(), resting: undefined })), [], 'a book from before');
});

test('with many of them at home the others are shared out so that the armies can go', () => {
  for (const heroes of [READY, READY.slice(0, 3), ['shiva', 'garou']]) for (let left = 0; left <= PET_IDS.length; left += 1) for (let seed = 1; seed < 40; seed += 1) {
    const roll = dice(seed * 31 + left);
    const farm = PET_IDS.toSorted(() => roll(3) - 2).slice(0, left);
    const armies = dealArmies([], roll, heroes, {}, farm);
    assert.equal(whyNot(armies), null, `${left} pets for ${heroes.length}: ${Object.values(armies).map(({ cells }) => sizeOf(cells))}`);
    for (const [hero, { fixed, cells }] of Object.entries(armies)) { assert.ok(fixed.length <= 2 && fixed.every((id) => cellOf(cells, id) && !isApart(id, hero))); assert.ok(!fixed.some((id) => withMate(id).some((one) => farm.includes(one) && !fixed.includes(one)))); }
    const all = Object.values(armies).flatMap(({ fixed }) => fixed);
    assert.equal(new Set(all).size, all.length);
  }
});

test('with every hero who fell one random pet of their squad sits out, whoever put it there, and the others can go', () => {
  const met = new Set();
  for (let seed = 1; seed < 160; seed += 1) {
    const roll = dice(seed);
    let book = beginCycle(newBook(), roll);
    const squad = { shiva: ['fuzzy', 'peanut', 'celery'], garou: ['syrup', 'fluffy'], renekton: ['lovey', 'dovey'], marinska: ['birthday_phoenix', 'fish_sticks'], remielle: ['fruit_punch', 'honey_buddy_bear'] };
    // Celery was not drawn for Shiva, but put there by hand.
    book = confirmArmies({ ...book, armies: Object.fromEntries(READY.map((id) => [id, { fixed: squad[id].slice(0, 2), cells: Object.fromEntries([[HEROES[id].stands, id], ...squad[id].map((pet, i) => [[1, 3, 4][i], pet])]) }])) });
    const ends = { shiva: 'lost', garou: 'home', renekton: 'lost', marinska: 'lost', remielle: 'home' };
    for (let i = 0; i < READY.length; i += 1) {
      const { book: sent, run } = sendOff(book, roll);
      book = record(sent, { ...run, end: ends[run.hero], ...(run.hero === 'marinska' && { saved: true }) }, roll).book;
      // It is known at once, for the page at the end of the run.
      if (run.hero === 'shiva') assert.equal(book.sits.shiva.length, 1);
    }
    const next = nextCycle(book, roll);
    assert.deepEqual([next.out.toSorted(), Object.keys(next.kept).toSorted(), next.sits], [['renekton', 'shiva'], ['renekton', 'shiva'], {}], 'nobody for whoever was saved');
    assert.deepEqual(next.kept.shiva, book.sits.shiva);
    assert.ok(next.kept.shiva.length === 1 && squad.shiva.includes(next.kept.shiva[0]));
    met.add(next.kept.shiva[0]);
    assert.deepEqual(next.kept.renekton.toSorted(), ['dovey', 'lovey'], 'those two only go together');
    const { armies } = beginCycle(next, roll);
    assert.deepEqual(Object.values(armies.shiva.cells).toSorted(), ['shiva', ...next.kept.shiva].toSorted());
    const free = [...benchOf(armies), ...['garou', 'marinska', 'remielle'].flatMap((id) => boundTo(armies[id]))];
    for (const pet of squad.shiva) assert.equal(free.includes(pet), !next.kept.shiva.includes(pet), pet);
  }
  assert.equal(met.size, 3, 'any of them');
  // A book from before, with two who sit out: only the first still does, and what had been dealt for that cycle is dealt anew.
  const old = { ...newBook(), made: 1, stage: 'armies', out: ['shiva'], kept: { shiva: ['peanut', 'fuzzy'] }, armies: dealArmies(['shiva'], dice(2), READY, { shiva: ['peanut', 'fuzzy'] }) };
  assert.deepEqual([mend(old).kept, mend(old).stage, mend(old).armies], [{ shiva: ['peanut'] }, 'lobby', null]);
  assert.deepEqual(mend({ ...old, stage: 'run' }).stage, 'run', 'but not once somebody has set out');
});

/* ── WHAT IS AT HOME ─────────────────────────────────────────────── */

test('everything that can come home is on the list, with a picture, and nothing twice', () => {
  const listed = STOCK.flatMap(({ of }) => of);
  assert.equal(new Set(listed).size, listed.length);
  for (const id of listed) { assert.ok(ITEMS[id], id); assert.ok(existsSync(`public/images/adventure/items/${ITEMS[id].art}.webp`), ITEMS[id].art); }
  const finds = [...Object.values(TREASURES).flat(2), ...TEMPLE.flat(), ...Object.keys(CREATURES).flatMap((id) => [1, 2, 3, 4].flatMap((level) => dropsOf({ id, level, phage: 'phage_apocalypse' })))].flatMap(({ loot, oneOf }) => loot ?? oneOf);
  for (const item of new Set(finds)) if (!['exp', 'sigil', 'high_sigil'].includes(item)) assert.ok(listed.includes(item), item);
  for (const id of Object.keys(ALL_SIGILS)) assert.deepEqual([listed.includes(id), ITEMS[id].art], [true, 'sigil_stone'], 'every Sigil is the same stone');
  // Whole runs, whatever the bot comes home with.
  assert.deepEqual(stockOf({ delc: 3 }), STOCK);
  assert.deepEqual(stockOf({ green_flower: 3, exp: 2 }).at(-1), { name: 'From before', of: ['green_flower'] });
});

test('plus, minus and a number: never less than none, and none is not kept', () => {
  let book = newBook();
  book = addStock(addStock(book, 'motes', 1), 'motes', 1);
  assert.deepEqual(book.haul, { motes: 2 });
  book = setStock(book, 'delc', '250');
  assert.deepEqual(addStock(book, 'delc', -1).haul, { motes: 2, delc: 249 });
  assert.deepEqual(addStock(setStock(book, 'delc', 0), 'motes', -5).haul, {});
  assert.equal(setStock(book, 'delc', 'nonsense').haul.delc, undefined);
  assert.equal(setStock(book, 'delc', 1e12).haul.delc, 999999);
});

test('EXP can be changed by hand for every hero and pet, and the level goes along, up and down', () => {
  let book = newBook();
  for (const id of [...READY, ...PET_IDS]) {
    const [began, cost] = [levelOf(book, id), HEROES[id] ? 100 : 50];
    assert.equal(expOf(book, id), 0);
    book = setExp(book, id, String(cost * 2 + 7));
    assert.deepEqual([levelOf(book, id), expOf(book, id)], [began + 2, cost * 2 + 7], id);
    book = addExp(setExp(book, id, cost * 2), id, -1);
    assert.deepEqual([levelOf(book, id), expOf(book, id)], [began + 1, cost * 2 - 1], 'one less, and that level is gone again');
    assert.equal(levelOf(addExp(book, id, 1), id), began + 2);
    assert.deepEqual([levelOf(addExp(book, id, -9999), id), expOf(addExp(book, id, -9999), id)], [began, 0]);
  }
  assert.equal(petLevel(book, 'fuzzy'), levelOf(book, 'fuzzy'));
  // It is the same EXP a run brings, and the level somebody fights at.
  const roll = dice(3);
  const { book: sent, run } = sendOff(confirmArmies(beginCycle(book, roll)), roll);
  for (const { id, level } of run.army) assert.equal(level, levelOf(book, id), id);
  const { book: after } = record(sent, { ...run, end: 'home', exp: 1, learned: { fuzzy: 1 } });
  assert.deepEqual([expOf(after, run.hero), expOf(after, 'fuzzy')], [200, 100]);
});

test('every hero begins at level 5, and a book from before has them set back to that, once', () => {
  for (const id of READY) assert.deepEqual([HEROES[id].level, newBook().heroes[id]], [5, { level: 5, exp: 0 }], id);
  const { made, ...before } = setExp(setStock({ ...newBook(), sigils: true }, 'delc', 40), 'fuzzy', 70);
  for (const old of [before, { ...before, made: 1 }]) {
    const now = mend({ ...old, cycle: 4, heroes: { ...before.heroes, shiva: { level: 8, exp: 60 }, marinska: { level: 4, exp: 12 } } });
    for (const id of READY) assert.deepEqual([levelOf(now, id), expOf(now, id)], [5, 0], id);
    // Nothing else: what is at home, the cycle, and what the pets have learned.
    assert.deepEqual([now.haul, now.cycle, expOf(now, 'fuzzy'), now.made], [{ delc: 40 }, 4, 70, made]);
    // And what they earn from then on stays, however often the page is opened.
    const later = mend(JSON.parse(JSON.stringify(setExp(now, 'shiva', 130))));
    assert.deepEqual([levelOf(later, 'shiva'), expOf(later, 'shiva')], [6, 130]);
  }
});

test('the game is called Dark Stalkers, and every hero has a picture', () => {
  assert.equal(GAME, 'Dark Stalkers');
  for (const { art } of Object.values(HEROES)) assert.ok(existsSync(`public${art}`));
  for (const id of ['sorrows_son', 'sorrows_daughter']) assert.ok(existsSync(`public/images/heroes/${id}.webp`) && existsSync(`public/images/small/heroes/${id}.webp`));
});

/** Free battles: anybody on either side, by the rules of the Squad Battler's builder, and nothing of them counts. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../../Pets/engine/rng.js';
import { PET_IDS } from '../../SquadBattler/data/pets.js';
import { levelIn } from '../../SquadBattler/data/enemies.js';
import { PICKABLE, moveTo, putIn, setLevel, shiftLevels, spotFor, takeOff } from '../../SquadBattler/rules/builder.js';
import { sizeOf } from '../../SquadBattler/rules/formation.js';
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { TUNING as T } from '../../SquadBattler/rules/tuning.js';
import { FIGHTERS } from '../data/creatures.js';
import { TAMES } from '../data/finds.js';
import { HEROES, READY } from '../data/heroes.js';
import { BOSSES } from '../data/teams.js';
import { ENCOUNTERS, FIGHT_IDS, canLead, change, cleanBattle, clear, drawFoes, drawOwn, fight, isReady, kindOf } from '../rules/battle.js';
import { mend, newBook } from '../rules/book.js';
import { rollFrom } from '../tools/bot.mjs';

const dice = (seed) => rollFrom(createRng(seed));
/** Adds somebody as a press in the list does. */
const add = (book, side, id) => { const team = book.battle.sides[side]; return change(book, side, putIn(team, id, spotFor(team, id))); };

test('everybody can be chosen: heroes, farm pets, all of the swamp, and every pet of the Squad Battler', () => {
  for (const id of [...READY, ...PET_IDS, ...FIGHTERS, ...Object.keys(TAMES), ...PICKABLE]) assert.ok(FIGHT_IDS.includes(id), id);
  assert.equal(new Set(FIGHT_IDS).size, FIGHT_IDS.length);
  for (const id of FIGHT_IDS) { const def = unitDef(id); assert.ok(!def.decoy && !def.minion && !def.shelved && def.role, id); assert.ok(kindOf(def)); }
});

test('whoever is added stands somewhere, at a level that makes sense, and a hero is never the Ace', () => {
  let book = newBook();
  assert.ok(!isReady(book));
  book = { ...book, heroes: { ...book.heroes, garou: { level: 7, exp: 0 } } };
  book = add(book, 0, 'garou');
  assert.equal(book.battle.sides[0].ace, null);
  book = add(add(book, 0, 'fluffy'), 0, 'bog_bug');
  const [yours] = book.battle.sides;
  assert.deepEqual(['garou', 'fluffy', 'bog_bug'].map((id) => levelIn(yours, id)), [7, unitDef('fluffy').level, yours.level]);
  assert.equal(yours.ace, 'fluffy');
  assert.ok(!canLead('garou') && canLead('fluffy'));
  // A level that was chosen stays, also when somebody moves.
  const cell = Number(Object.keys(yours.cells).find((at) => yours.cells[at] === 'garou'));
  book = change(book, 0, setLevel(book.battle.sides[0], 'garou', 1));
  book = change(book, 0, moveTo(book.battle.sides[0], cell, 3));
  assert.equal(levelIn(book.battle.sides[0], 'garou'), 1);
  // Without the Ace somebody else is, but not the hero.
  for (const id of ['fluffy', 'bog_bug']) { const team = book.battle.sides[0]; book = change(book, 0, takeOff(team, Object.keys(team.cells).find((at) => team.cells[at] === id))); }
  assert.equal(book.battle.sides[0].ace, null);
  // One Little Guy to a team, as in the Squad Battler, and five at most.
  book = add(book, 0, 'shiva');
  assert.deepEqual(Object.values(book.battle.sides[0].cells), ['shiva']);
  for (const id of ['mimic', 'mimic', 'mimic', 'mimic']) book = add(book, 1, id);
  book = add(book, 1, 'cerberus');
  // Fish Sticks will not go with Shiva, on either side. A team from before that has both loses Fish Sticks.
  for (const side of [0, 1]) { const shes = add(clear(book, side), side, 'shiva').battle.sides[side]; assert.equal(putIn(shes, 'fish_sticks', spotFor(shes, 'fish_sticks')), null); }
  assert.deepEqual(cleanBattle({ sides: [{ cells: { 8: 'shiva', 5: 'fish_sticks', 7: 'fluffy' } }, {}] }).sides[0].cells, { 7: 'fluffy', 8: 'shiva' });
  const team = book.battle.sides[1];
  assert.equal(sizeOf(team.cells), T.MAX_SQUAD);
  assert.equal(putIn(team, 'lovey', [1, 2, 3, 4, 5, 6, 7, 8, 9].find((at) => !team.cells[at])), null);
  assert.equal(sizeOf(clear(book, 1).battle.sides[1].cells), 0);
});

test('a random team of yours is a hero with three farm pets, and Lovey and Dovey come together', () => {
  const heroes = new Set();
  let pairs = 0;
  for (let seed = 1; seed <= 300; seed += 1) {
    const [team] = drawOwn(newBook(), dice(seed)).battle.sides;
    const ids = Object.values(team.cells);
    const [hero, ...others] = ids.filter((id) => HEROES[id]);
    heroes.add(hero);
    assert.equal(others.length, 0);
    assert.equal(team.cells[HEROES[hero].stands], hero);
    assert.equal(new Set(ids).size, 4);
    assert.ok(ids.every((id) => HEROES[id] || PET_IDS.includes(id)) && canLead(team.ace) && ids.includes(team.ace));
    assert.equal(ids.includes('lovey'), ids.includes('dovey'));
    pairs += ids.includes('lovey');
  }
  assert.equal(heroes.size, READY.length);
  assert.ok(pairs > 30);
});

test('random enemies are teams as you meet them, with an Ace a level higher', () => {
  for (const { id } of ENCOUNTERS) for (let seed = 1; seed <= 60; seed += 1) {
    const [, team] = drawFoes(newBook(), id, dice(seed)).battle.sides;
    const [level, grade] = id.split('-');
    if (Number(level)) {
      assert.equal(sizeOf(team.cells), Object.values(team.cells).some((one) => BOSSES.includes(one)) ? 3 : { easy: 2, medium: 3, hard: 4 }[grade] + Number(grade === 'easy' && Object.values(team.cells).includes('beast_tamer')));
      assert.equal(team.level, Number(level));
      assert.equal(levelIn(team, team.ace), team.level + 1);
      assert.equal(Object.values(team.cells).filter((one) => one === team.ace).length, 1);
    }
    assert.ok(Object.values(team.cells).every((one) => FIGHT_IDS.includes(one)));
  }
  const one = (id) => Object.values(drawFoes(newBook(), id, dice(1)).battle.sides[1].cells).toSorted();
  assert.deepEqual([one('mimic'), one('entropy')], [['mimic'], ['entropy_elemental', 'lesser_entropy', 'lesser_entropy']]);
});

test('anybody can fight anybody, on either side, and somebody always wins', () => {
  for (let seed = 1; seed <= 400; seed += 1) {
    const roll = dice(seed);
    let book = newBook();
    for (const side of [0, 1]) for (let n = roll(5); n > 0; n -= 1) { const id = FIGHT_IDS[roll(FIGHT_IDS.length) - 1]; const team = book.battle.sides[side]; const cell = spotFor(team, id); if (cell && putIn(team, id, cell)) book = add(book, side, id); }
    for (const side of [0, 1]) for (let n = roll(6); n > 0; n -= 1) book = change(book, side, shiftLevels(book.battle.sides[side], 1));
    assert.ok(isReady(book));
    const { winner, beats } = fight(book, seed);
    assert.ok([0, 1].includes(winner));
    const last = beats.at(-1).units;
    const hero = last.find(({ id, side }) => side === 0 && HEROES[id]);
    // As in a run: nobody wins without their hero.
    if (hero && winner === 0) assert.ok(hero.alive || hero.egg, `${hero.id} in fight ${seed}`);
  }
});

test('the teams stay in the book, nothing else in it changes, and whoever is gone from the game leaves a gap', () => {
  const before = mend(newBook());
  const book = drawFoes(drawOwn(before, dice(3)), '2-hard', dice(4));
  const { battle, ...rest } = book;
  const { battle: old, ...was } = before;
  assert.notDeepEqual(battle, old);
  assert.deepEqual(rest, was);
  assert.deepEqual(mend(JSON.parse(JSON.stringify(book))), book);
  const { battle: gone, ...older } = book;
  assert.deepEqual(mend(older).battle, old, 'a book from before there were free battles');
  const [yours, theirs] = book.battle.sides;
  assert.deepEqual(mend({ ...book, battle: { sides: [{ ...yours, cells: { 5: 'nobody', 8: 'shiva', 7: 'garou', 9: 'fuzzy' }, ace: 'shiva' }, theirs] } }).battle.sides[0].cells, { 7: 'garou', 9: 'fuzzy' });
  assert.deepEqual(mend({ ...book, battle: { sides: 'broken' } }).battle, old);
  assert.ok(gone);
});

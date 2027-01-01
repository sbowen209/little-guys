/** What everybody did in a run, and in all of them (rules/tally.js). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../../Pets/engine/rng.js';
import { BOSSES, bossTeam } from '../data/teams.js';
import { act, mendRun, newRun } from '../rules/run.js';
import { mend, newBook, record } from '../rules/book.js';
import { BOSS_IDS, addUp, bestAt, careerOf, newTally, ranked, sumOf, tallyOf } from '../rules/tally.js';
import { play, rollFrom } from '../tools/bot.mjs';

const CELLS = { 8: 'shiva', 5: 'fuzzy', 2: 'syrup', 7: 'lovey' };
const fresh = (roll, level = 5) => newRun({ hero: 'shiva', level, cells: CELLS, helpers: ['belle'], taming: {}, log: newBook().log }, roll);
const KEYS = ['damage', 'healing', 'shielding', 'taken', 'kos'];

test('a run counts what its fights say, and nothing else', () => {
  let bosses = 0;
  for (let seed = 1; seed <= 40; seed += 1) {
    const rng = createRng(seed);
    const fights = [];
    const run = play(fresh(rollFrom(rng), 40), rng, { stopTired: false, onAct: ({ before, show }) => { if (show?.fight) fights.push({ fight: show.fight, here: before.here }); } });
    for (const key of KEYS) {
      const real = fights.reduce((n, { fight }) => n + fight.stats.filter(({ side }) => side === 0).reduce((m, row) => m + row[key], 0), 0);
      const kept = Object.values(run.tally.units).reduce((n, did) => n + did[key], 0);
      assert.ok(Number.isInteger(kept) && Math.abs(real - kept) <= fights.length * 9, `${key}: ${real} and ${kept}`);
    }
    assert.equal(run.tally.units.shiva?.fights ?? 0, fights.filter(({ fight }) => fight.rounds > 0).length);
    assert.equal(sumOf(run.tally.bosses) > 0, Boolean(run.isClear) || Object.values(run.fights).some(({ boss, won }) => boss && won));
    bosses += sumOf(run.tally.bosses);
    assert.equal(run.tally.units.shiva?.falls ?? 0, Number(run.end === 'lost' && fights.length > 0 && !fights.at(-1).fight.after.find(({ id, side }) => id === 'shiva' && side === 0).alive));
  }
  assert.ok(bosses > 5, `${bosses} bosses`);
});

test('a boss counts when the fight is won, and plants are no fight', () => {
  const { foes } = bossTeam(BOSSES[0], 4, () => 1);
  const row = (id, side, more) => ({ id, side, alive: true, damage: 10, healing: 0, shielding: 0, taken: 4, kos: 1, ...more });
  const fight = (more) => ({ rounds: 3, winner: 0, after: [], stats: [row('shiva', 0), row(BOSSES[0], 1, { alive: false })], ...more });
  assert.deepEqual(tallyOf(fight(), { foes, champions: ['fire', 'ice', 'fire'] }), { units: { shiva: { damage: 10, healing: 0, shielding: 0, taken: 4, kos: 1, falls: 0, fights: 1 } }, foes: { [BOSSES[0]]: 1 }, bosses: { [BOSSES[0]]: 1 }, champions: { fire: 2, ice: 1 } });
  assert.deepEqual(tallyOf(fight(), { foes, champion: 'fire' }).champions, { fire: 1 }, 'one from before 2027');
  assert.deepEqual(tallyOf(fight({ winner: 1 }), { foes, champion: 'fire' }).bosses, {});
  const spat = tallyOf(fight({ rounds: 0, winner: null }), { foes: [] });
  assert.deepEqual([spat.units.shiva.fights, spat.units.shiva.taken, spat.bosses], [0, 4, {}]);
  // Sprinkles in her egg gets up after it.
  assert.equal(tallyOf(fight({ stats: [row('birthday_phoenix', 0, { alive: false })], after: [{ side: 0, id: 'birthday_phoenix', alive: false, egg: true }] }), { foes }).units.birthday_phoenix.falls, 0);
  assert.equal(new Set(BOSS_IDS).size, 7);
});

test('the book keeps it with the run, also a lost one, and adds all of them up', () => {
  const one = addUp(newTally(), { units: { shiva: { damage: 5, kos: 1 }, syrup: { damage: 9, kos: 0 } }, foes: { bog_bug: 2 }, bosses: { hydra: 1 }, champions: {} });
  const over = (more) => ({ ...fresh(() => 1), phase: 'end', zone: 3, wins: 2, ...more });
  let { book } = record(newBook(), over({ end: 'lost', tally: one }));
  assert.deepEqual(book.rows[0].tally, one);
  book = { ...book, past: [{ cycle: 1, rows: [{ hero: 'garou', end: 'home', haul: {}, exp: 1, zone: 4, wins: 3, isLost: false }, { ...book.rows[0] }] }] };
  const career = careerOf(mend(JSON.parse(JSON.stringify(book))));
  assert.deepEqual([career.runs, career.older, career.wins, career.units.shiva.damage, career.foes.bog_bug, career.bosses.hydra], [3, 1, 7, 10, 4, 2]);
  assert.deepEqual(ranked(career).map(({ id }) => id), ['syrup', 'shiva']);
  assert.equal(bestAt(career, 'kos').id, 'shiva');
  assert.equal(bestAt(newTally(), 'kos'), null);
  assert.deepEqual(careerOf(newBook()).units, {});
});

test('a run from before it was counted goes on, and is counted from there', () => {
  const rng = createRng(5);
  const { tally, ...old } = act(fresh(rollFrom(rng), 30), 'embark', {}, rollFrom(rng)).run;
  assert.ok(tally);
  const run = play(mendRun(JSON.parse(JSON.stringify(old))), rng, { stopTired: false });
  assert.ok(run.wins === 0 || run.tally.units.shiva.fights >= run.wins);
  assert.ok(!record(newBook(), { ...old, phase: 'end', end: 'home' }).book.rows[0].tally);
});

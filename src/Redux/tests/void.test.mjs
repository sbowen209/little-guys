/** What the owner asked for late on 1 January 2027: the Void Level, and six smaller things (docs/swamp-redux/NOTES.md). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../../Pets/engine/rng.js';
import { MINIONS } from '../../SquadBattler/data/minions.js';
import { statsAt } from '../../SquadBattler/rules/levels.js';
import { simulate, unitDef } from '../../SquadBattler/rules/simulate.js';
import { TUNING as T } from '../../SquadBattler/rules/tuning.js';
import { poseOf } from '../../SquadBattler/ui/poses.js';
import { CREATURES } from '../data/creatures.js';
import { LAST, SIXTH } from '../data/finds.js';
import { BOSSES, GRADE_DIE, gradeFor } from '../data/teams.js';
import { BOSS_LIFT, FROM, HARDER, liftOf } from '../data/void.js';
import { fullOf, healthOf, raiseBy } from '../rules/army.js';
import { beginCycle, mend, newBook, record, sendOff, setVoid, voidLevelOf, confirmArmies, assign } from '../rules/book.js';
import { emblemsOf } from '../data/things.js';
import { act, captainOf, isOverdue, newRun, theirEmblems, voidOf } from '../rules/run.js';
import { headOf, linesOf } from '../ui/words.js';
import { shownFoe } from '../ui/looks.js';
import { anyBook, play, rollFrom } from '../tools/bot.mjs';

const dice = (seed) => { const rng = createRng(seed); return { rng, roll: rollFrom(rng) }; };
const CELLS = { 8: 'renekton', 5: 'fuzzy', 2: 'syrup', 7: 'lovey' };
const runWith = (more = {}, hero = 'renekton') => ({ ...newRun({ hero, level: 5, cells: { ...CELLS, 8: hero }, helpers: ['belle'], taming: {}, log: newBook().log }, () => 1), ...more });
/** In front of a zone, with nothing known of it. */
const before = (zone, more = {}, hero) => ({ ...runWith({}, hero), zone: zone - 1, next: zone, phase: 'zone', count: 5, here: { kind: 'treasure', level: 1, ground: 'poison', stage: 'done', result: {} }, rested: [3, 6, 9], ...more });
const arrive = (run, seed) => act(run, 'go', {}, dice(seed).roll).run;
const setup = (run, foes, more = {}) => ({ ...run, phase: 'zone', zone: 2, next: 3, here: { kind: 'combat', level: 1, grade: 'medium', name: 'Test', stage: 'setup', gifts: {}, against: {}, herrings: [], puddles: [], ground: 'poison', foes, ...more } });
const foe = (id, cell, level = 1, more = {}) => ({ id, cell, level, ...more });
const sweetened = (run, times) => ({ ...run, army: run.army.map((one) => raiseBy(one, 'sweet', T.SWEET, times)) });
const honeyOf = (one) => (one.raised ?? []).filter(([by]) => by === 'sweet').length;

/* ── THE SMALL ONES ──────────────────────────────────────────────── */

test('every campfire takes all honey off, and the health that came with it', () => {
  const run = sweetened(runWith({ zone: 3, next: 4, phase: 'rest', here: { kind: 'rest', at: 3, ground: 'poison', stage: 'asks' } }), 10);
  const hurt = { ...run, army: run.army.map((one, i) => (i ? one : { ...one, hp: 40 })) };
  const { run: rested } = act(hurt, 'rest', {}, () => 1);
  for (const [i, one] of rested.army.entries()) {
    assert.equal(honeyOf(one), 0);
    assert.ok(honeyOf(run.army[i]) === 10 && fullOf(one) < fullOf(run.army[i]) && healthOf(one) <= fullOf(one));
  }
  assert.ok(healthOf(rested.army[0]) > 40 && healthOf(rested.army[0]) < fullOf(rested.army[0]), 'and it heals as before');
  assert.equal(rested.here.result.sobered, true);
  // Nothing is said where there was none, and a Shiva who has come back transformed stays so.
  assert.equal(act({ ...run, army: runWith().army }, 'rest', {}, () => 1).run.here.result.sobered, undefined);
  const shiva = sweetened({ ...run, army: runWith({}, 'shiva').army.map((one) => (one.captain ? { ...one, falls: 2, raised: [['risen', T.RISEN]] } : one)) }, 3);
  assert.deepEqual(captainOf(act(shiva, 'rest', {}, () => 1).run).raised, [['risen', T.RISEN]]);
});

test("Sorrow's Children have 90 health", () => assert.deepEqual(['sorrows_son', 'sorrows_daughter'].map((id) => MINIONS[id].hp), [90, 90]));

test('a Corpse Flower never has more than 5 Ingrain, however many fall', () => {
  let most = 0; let plants = 0;
  for (let seed = 1; seed <= 120; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'garou', cell: 8, level: 6, captain: true }, { id: 'fuzzy', cell: 7, level: 8 }], teamB: [foe('corpse_flower', 2, 6), foe('bog_bug', 8), foe('bog_bug', 7), foe('bog_bat', 9), foe('bramble', 4)], seed, swamp: true });
    for (const beat of beats) { if (beat.name === 'Corpse Plant') plants += 1; for (const unit of beat.units) if (unit.id === 'corpse_flower') most = Math.max(most, unit.status.ingrain ?? 0); }
  }
  assert.ok(plants > 100, `${plants}`);
  assert.equal(most, 5);
});

test('the Entropy Elemental attacks in the same turn in which it calls up two', () => {
  let calls = 0;
  for (let seed = 1; seed <= 60; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'renekton', cell: 8, level: 8, captain: true }, { id: 'lovey', cell: 5, level: 8 }], teamB: [foe('entropy_elemental', 8, 3)], seed, swamp: true });
    beats.forEach((beat, i) => {
      if (beat.name !== 'Entropy Unleashed' || !beat.hits.some(({ statuses }) => statuses.includes('summoned') || statuses.includes('joined'))) return;
      const next = beats.slice(i + 1).find(({ type }) => ['windup', 'stunned', 'roundEnd', 'end', 'miss'].includes(type));
      // It can be over before that: whoever it calls up can land on a mine of Renekton's, and that knocks it out.
      if (next.type === 'end' || !next.units.find(({ uid }) => uid === beat.actor).alive) return;
      calls += 1;
      assert.deepEqual([next.type, next.actor, Boolean(next.special)], ['windup', beat.actor, false]);
    });
  }
  assert.ok(calls > 30, `${calls}`);
  assert.ok(CREATURES.entropy_elemental.tall > 1 && CREATURES.decay.tall > 1);
});

/* ── THE VOID LEVEL ──────────────────────────────────────────────── */

const LEVELS = [0, 1, 2, 3, 4, 5, 7];
test('it is one for every run that has come all the way, from before too, and can be changed by hand', () => {
  const row = (more) => ({ hero: 'shiva', end: 'home', haul: {}, exp: 3, zone: 6, wins: 1, isLost: false, ...more });
  const { deeper, ...old } = { ...newBook(), past: [{ cycle: 1, rows: [row(), row({ isClear: true })] }, { cycle: 2, rows: [row({ isClear: true })] }] };
  assert.equal(deeper, 0);
  let book = mend(old);
  assert.equal(voidLevelOf(book), 2);
  book = confirmArmies(beginCycle(book, dice(4).roll));
  for (const id of Object.keys(book.biomes)) book = assign(book, id, 'swamp');
  const { book: out, run } = sendOff(book, dice(4).roll);
  assert.equal(voidOf(run), 2);
  // Whoever sets out after a clear in the same cycle meets the next one. A run that is going on stays as it is.
  const { book: later } = record(out, { ...run, phase: 'end', end: 'home', isClear: true, zone: LAST });
  assert.deepEqual([voidLevelOf(later), later.rows.at(-1).void, voidOf(sendOff(later, dice(5).roll).run)], [3, 2, 3]);
  assert.equal(voidLevelOf(record(out, { ...run, phase: 'end', end: 'home', zone: 6 }).book), 2, 'only all the way counts');
  const byHand = setVoid(later, 1);
  assert.deepEqual([voidLevelOf(byHand), voidLevelOf(setVoid(byHand, -4)), voidLevelOf(setVoid(byHand, 'x'))], [1, 0, 0]);
  assert.equal(voidLevelOf(record({ ...byHand, went: {} }, { ...run, phase: 'end', end: 'home', isClear: true, zone: LAST }).book), 2, 'and a clear still adds one');
  const { void: none, ...older } = run;
  assert.ok(none === 2 && voidOf(older) === 0);
});

test('as many times as the level somebody on the other side is a level higher, at random, and the same one can be again', () => {
  const foes = [foe('bog_bug', 8, 2), foe('mire_man', 7, 3, { ace: true }), foe('bog_bat', 2, 2, { phage: 'phage_germ' }), foe('bramble', 9, 2), foe('cage', 1, 2, { holds: { id: 'scruffy', level: 2 } })];
  const picks = {}; let twice = 0;
  for (const level of LEVELS) for (let seed = 1; seed <= 60; seed += 1) {
    const { show, run } = act(setup(runWith({ void: level }), foes), 'fight', { seed: seed * 10 + level }, () => 1);
    const { beats } = show.fight;
    const at = beats.findIndex(({ name }) => name === 'Void Level');
    if (!level) { assert.equal(at, -1); continue; }
    const beat = beats[at];
    assert.ok(beat.round === 1 && beats.slice(0, at).every(({ type }) => ['start', 'round'].includes(type)), 'before anything else');
    const lucky = beat.units.filter(({ status }) => status.void);
    assert.equal(lucky.reduce((n, { status }) => n + status.void, 0), level);
    assert.deepEqual(beat.hits.map(({ uid }) => uid).sort(), lucky.map(({ uid }) => uid).sort());
    for (const unit of lucky) {
      const { id, level: from, ace = false } = foes.find((one) => one.cell === unit.cell);
      const was = beats[at - 1].units.find(({ uid }) => uid === unit.uid);
      const [now, then] = [from + unit.status.void, from].map((n) => statsAt(unitDef(id), n, ace).hp);
      assert.equal(unit.firstHp, now, 'its card says the new level');
      assert.ok(unit.hp === unit.maxHp && Math.abs(unit.maxHp / was.maxHp - now / then) < 0.01);
      assert.equal(poseOf(unit, beat), 'voided');
      if (unit.status.void > 1) twice += 1;
      picks[id] = (picks[id] ?? 0) + unit.status.void;
    }
    assert.ok(run.here.stage === 'done' || run.phase === 'end');
  }
  assert.deepEqual(Object.keys(picks).sort(), ['bog_bat', 'bog_bug', 'mire_man'], 'no Bramble, no cage, and nobody who lives in somebody');
  const even = Object.values(picks).reduce((a, b) => a + b) / 3;
  assert.ok(twice > 50 && Object.values(picks).every((n) => Math.abs(n / even - 1) < 0.15), JSON.stringify(picks));
});

test('what the Void Level does is an emblem behind the other side, once for each level, and only in a fight (the owner, 2 January 2027)', () => {
  assert.deepEqual([0, 1, 3].map((level) => theirEmblems(runWith({ void: level }))), [[], ['void'], ['void', 'void', 'void']]);
  assert.deepEqual(theirEmblems({ ...runWith({ void: 1 }), here: { legend: 'decay' } }), ['decay', 'void'], 'next to that of one Vex hunts');
  const [teamA, teamB] = [[{ id: 'garou', cell: 8, level: 6, captain: true }], [foe('bog_bug', 8, 2), foe('mire_man', 7, 2)]];
  const raised = (emblems) => simulate({ teamA, teamB, seed: 4, swamp: true, emblems }).beats.find(({ name }) => name === 'Void Level')?.units.filter(({ status }) => status.void).map(({ side }) => side) ?? [];
  // It is the emblem that does it: without one nobody is raised, and whoever it stands behind is.
  assert.deepEqual([raised(null), raised([emblemsOf(['ram']), null]), raised([null, emblemsOf(['void'])]), raised([emblemsOf(['void']), null])], [[], [], [1], [0]]);
  // Plants are no fight.
  const bog = { ...runWith({ void: 3 }), phase: 'zone', zone: 2, next: 3, here: { kind: 'explore', id: 'poison_bog', level: 1, ground: 'poison', stage: 'waits', foes: [{ id: 'poison_plant', cell: 5, level: 2 }] } };
  assert.ok(!act(bog, 'meet', { seed: 1 }, () => 1).show.fight.beats.some(({ name, units }) => name === 'Void Level' || units.some(({ status }) => status.void)));
});

test('a few fights fewer are easy with every level', () => {
  const share = (level, easies = 0) => Array.from({ length: GRADE_DIE }, (_, i) => gradeFor({ level: 1, easies, harder: HARDER * level }, (n) => (n === GRADE_DIE ? i + 1 : 1))).filter((grade) => grade === 'easy').length / GRADE_DIE;
  assert.deepEqual(LEVELS.map((level) => share(level).toFixed(2)), LEVELS.map((level) => (0.5 - 0.02 * level).toFixed(2)));
  assert.ok(share(40) === 0 && share(0, 2).toFixed(2) === '0.17' && share(1, 2) < share(0, 2));
});

test('Void Level 1: with no fight in zones 1 to 5 there is one in zone 6, unless something else has decided about it', () => {
  const kinds = (run) => new Set(Array.from({ length: 40 }, (_, seed) => arrive(run, seed + 1).here.kind));
  const quiet = (level, more = {}) => before(SIXTH, { void: level, fought: [], ...more });
  assert.ok(kinds(quiet(0)).size > 1);
  assert.deepEqual([...kinds(quiet(1))], ['combat']);
  assert.deepEqual([...kinds(quiet(5))], ['combat']);
  for (const fought of [[1], [2]]) assert.ok(!isOverdue(quiet(1, { fought }), SIXTH) && kinds(quiet(1, { fought })).size > 1, 'there has been one');
  assert.deepEqual([...kinds(quiet(1, { fate: { [SIXTH]: 'treasure' } }))], ['treasure'], 'a sign goes first');
  assert.deepEqual([...kinds(quiet(1, { support: 'cherry' }))], ['explore'], 'and so does a support');
  assert.ok(kinds(before(5, { void: 1, fought: [] })).size > 1 && !isOverdue(quiet(1), 9), 'only zone 6');
});

test('Void Levels 2 and 4: the boss has 5% and then 10% more of every stat', () => {
  assert.deepEqual(LEVELS.map(liftOf), [0, 0, 1, 1, 2, 2, 2].map((n) => n * BOSS_LIFT));
  for (const level of LEVELS) for (let seed = 1; seed <= 12; seed += 1) {
    const run = arrive(before(LAST, { void: level }), seed);
    const [chief, ...court] = run.here.foes;
    assert.ok(BOSSES.includes(chief.id) && court.every(({ lift }) => !lift));
    assert.equal(chief.lift ?? 0, liftOf(level));
    assert.equal(/The Void gives it/.test(headOf(run.here).line), level > 1);
    const { lift, ...plain } = chief;
    const at = (one) => simulate({ teamA: [{ id: 'renekton', cell: 8, level: 5, captain: true }], teamB: [one], seed, swamp: true }).beats[0].units.find(({ side }) => side === 1);
    assert.ok(Math.abs(at(chief).maxHp / at(plain).maxHp - 1 - (lift ?? 0)) < 0.002);
    assert.equal(shownFoe(chief).maxHp, at(chief).maxHp, 'as it says before the fight');
  }
});

test('Void Level 3: one more enemy in every fight that is easy, medium or hard, and not at the boss', () => {
  const sizes = {};
  for (const level of [2, 3, 5]) for (const zone of [2, 5, 8, 11]) for (let seed = 1; seed <= 150; seed += 1) {
    const { here } = arrive(before(zone, { void: level, fate: { [zone]: 'combat' } }), seed);
    const foes = here.foes.filter(({ id }) => !['bramble', 'cage'].includes(id));
    assert.equal(new Set(here.foes.map(({ cell }) => cell)).size, here.foes.length, 'each in a cell of their own');
    assert.equal(foes.filter(({ ace }) => ace).length, 1);
    // With a tamer in an easy one there is one more, as always.
    const usual = { easy: 2, medium: 3, hard: 4 }[here.grade] + Number(here.grade === 'easy' && foes.some(({ id }) => id === 'beast_tamer'));
    assert.equal(foes.length, usual + Number(level >= FROM.crowd), `${level} ${here.grade}: ${foes.map(({ id }) => id)}`);
    (sizes[level] ??= new Set()).add(foes.length);
  }
  assert.ok(sizes[3].has(5) && !sizes[2].has(5));
  const bosses = (level) => Array.from({ length: 20 }, (_, seed) => arrive(before(LAST, { void: level }), seed + 1).here.foes.length).join();
  assert.equal(bosses(2), bosses(3));
  // The camp of the poachers is a fight like that too.
  const camp = (level) => { const run = before(5, { void: level, haul: { a: 1, b: 2, c: 3 } }); for (let seed = 1; ; seed += 1) { const now = arrive({ ...run, fate: { 5: 'explore' } }, seed); if (now.here.id === 'poacher_camp' && now.here.grade === 'hard') return now.here.foes.filter(({ id }) => id !== 'cage').length; } };
  assert.deepEqual([camp(0), camp(3)], [4, 5]);
});

test('Void Level 5: after every fight buffs, honey and shields are gone, and debuffs, emblems and a transformed Shiva stay', () => {
  const strong = (level, hero) => { const run = sweetened(runWith({ void: level, emblems: ['ram'] }, hero), 3); return setup({ ...run, army: run.army.map((one) => ({ ...one, level: 30, shield: 90, status: { strength: { amount: 3, power: 1 }, soul: { amount: 2, power: 1 }, heart: { amount: 1, power: 1 }, quills: { amount: 2, power: 1 } }, ...(hero === 'shiva' && one.captain && { falls: 2, raised: [['risen', T.RISEN], ...one.raised] }) })) }, [foe('bog_bug', 8)]); };
  for (const level of [4, 5, 6]) for (const hero of ['renekton', 'shiva']) {
    const { run } = act(strong(level, hero), 'fight', { seed: 3 }, () => 1);
    assert.equal(run.here.result.won, true);
    const isGone = level >= FROM.fades;
    assert.equal(Boolean(run.here.result.faded), isGone);
    assert.equal(linesOf(run).some((line) => /The Void has taken/.test(line)), isGone);
    for (const one of run.army) {
      assert.deepEqual([honeyOf(one), one.shield > 0, Boolean(one.status.soul)], isGone ? [0, false, false] : [3, true, true], `${level} ${one.id}`);
      assert.ok(one.status.quills && healthOf(one) <= fullOf(one));
      if (hero === 'shiva' && one.captain) assert.ok(one.raised.some(([by]) => by === 'risen'));
    }
    assert.deepEqual(run.emblems.slice(0, 1), ['ram']);
  }
  // With nothing to take it says nothing, and plants are no fight.
  const plain = act(setup({ ...runWith({ void: 5 }), army: runWith().army.map((one) => ({ ...one, level: 40 })).filter(({ id }) => id !== 'lovey') }, [foe('bramble', 8)]), 'fight', { seed: 2 }, () => 1).run;
  assert.equal(plain.here.result.won, true);
  const spat = sweetened({ ...runWith({ void: 5 }), phase: 'zone', zone: 2, next: 3, here: { kind: 'explore', id: 'brambles', level: 1, ground: 'bramble', stage: 'waits', foes: [foe('bramble', 5)] } }, 2);
  assert.ok(act(spat, 'meet', { seed: 1 }, () => 1).run.army.every((one) => honeyOf(one) === 2));
});

test('whole runs go through at any level', () => {
  const ends = new Set();
  for (const level of [1, 3, 5, 8]) for (let seed = 1; seed <= 12; seed += 1) {
    const { rng, roll } = dice(seed * 31 + level);
    const { run } = sendOff(confirmArmies(beginCycle(setVoid(anyBook(roll), level), roll)), roll);
    assert.equal(voidOf(run), level);
    const over = play({ ...run, army: run.army.map((one) => ({ ...one, level: one.level + 9 })) }, rng);
    assert.equal(over.phase, 'end');
    ends.add(over.isClear ? 'clear' : over.end);
  }
  assert.ok(ends.has('clear') && ends.size > 1, [...ends].join());
});

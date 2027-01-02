/** What the friend's guide of 30 December 2026 added: docs/swamp-redux/GUIDE.md. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../../Pets/engine/rng.js';
import { PET_STATS } from '../../SquadBattler/data/stats.js';
import { ENEMIES } from '../../SquadBattler/data/enemies.js';
import { simulate, unitDef } from '../../SquadBattler/rules/simulate.js';
import { depthOf, footprint, rowOf } from '../../SquadBattler/rules/grid.js';
import { isDebuff } from '../../SquadBattler/data/statuses.js';
import { TUNING as T } from '../../SquadBattler/rules/tuning.js';
import { poseOf, seenAs, seenIn } from '../../SquadBattler/ui/poses.js';
import { FISH } from '../../Adventure/data/fish.js';
import { CREATURES, GOONS } from '../data/creatures.js';
import { MEETS, EXPLORES, PITY, TREASURES, poolFor, tierOf } from '../data/finds.js';
import { BOSS, BOSSES, CATCHES, CHAMPIONS, GIANTS, LEGENDS, RANKS, asMet, bossTeam, isBulky, outlandTeam, teamFor } from '../data/teams.js';
import { emblemsOf } from '../data/things.js';
import { fullOf, healthOf } from '../rules/army.js';
import { newBook, record, sendOff, beginCycle, confirmArmies } from '../rules/book.js';
import { act, captainOf, choices, living, mendRun, newRun } from '../rules/run.js';
import { fishOn, leavePond, openPond } from '../rules/pond.js';
import * as water from '../rules/water.js';
import { anyBook, play, rollFrom } from '../tools/bot.mjs';
import { headOf, linesOf } from '../ui/words.js';

const dice = (seed) => { const rng = createRng(seed); return { rng, roll: rollFrom(rng) }; };
const CELLS = { 8: 'shiva', 5: 'fuzzy', 2: 'syrup', 7: 'lovey' };
const runWith = (more = {}) => ({ ...newRun({ hero: 'shiva', level: 5, cells: CELLS, helpers: ['belle'], taming: {}, log: newBook().log }, () => 1), ...more });
const at = (run, id, zone = 2, more = {}) => ({ ...run, zone, next: zone + 1, phase: 'zone', here: { kind: 'explore', id, level: Math.ceil(zone / 3), ground: 'poison', stage: 'waits', ...more } });
const meet = (run, roll = () => 1, seed = 1) => act(run, 'meet', { seed }, roll).run;
const one = (run, id) => run.army.find((member) => member.id === id);
const setup = (run, foes, more = {}) => ({ ...run, phase: 'zone', here: { kind: 'combat', level: 1, stage: 'setup', gifts: {}, against: {}, herrings: [], puddles: [], ground: 'poison', foes, ...more } });
const teams = (level, grade, n = 500) => Array.from({ length: n }, (_, seed) => teamFor(level, grade, dice(seed * 7 + level).roll));
const HUMANS = ['poacher_bruiser', 'beast_tamer', 'sharpshooter'];
const TAMERS = ['beast_tamer', 'beast_master'];

/* ── WHO YOU FIGHT ───────────────────────────────────────────────── */

/** Everybody is at the level of the zone, and from level 3 on the weakest ones a level higher. */
const isAtLevel = ({ id, level: is, ace }, level) => is === level + Number(Boolean(ace)) || (level > 2 && !ace && RANKS[0].includes(id) && is === level + 1);
test('teams of 2, 3 and 4 in cells of their own, with one Ace a level higher', () => {
  for (const level of [1, 2, 3, 4]) for (const [grade, size] of [['easy', 2], ['medium', 3], ['hard', 4]]) if (level < 4 || grade !== 'easy') for (const { name, foes } of teams(level, grade, 200)) {
    assert.ok(name);
    // With a tamer in an easy fight there is one more of them (the friend).
    assert.equal(foes.length, size + Number(grade === 'easy' && foes.some(({ id }) => TAMERS.includes(id))));
    const cells = foes.flatMap(({ id, cell }) => footprint(unitDef(id).spans, cell));
    assert.equal(new Set(cells).size, cells.length);
    for (const foe of foes) assert.ok(isAtLevel(foe, level), `${foe.id} ${foe.level} on ${level}`);
    assert.equal(foes.filter(({ ace }) => ace).length, 1);
  }
});

test('poachers keep to themselves, with a pet of tier B or below for every tamer, before or behind him', () => {
  const caught = new Set();
  for (const level of [1, 2, 3]) for (const grade of ['easy', 'medium', 'hard']) for (const { foes } of teams(level, grade)) {
    const humans = foes.filter(({ id }) => HUMANS.includes(id));
    if (!humans.length) continue;
    const pets = foes.filter(({ id }) => ENEMIES[id]);
    assert.equal(humans.length + pets.length, foes.length, 'no swamp creature among them');
    assert.equal(pets.length, humans.filter(({ id }) => id === 'beast_tamer').length);
    assert.ok(foes.every(({ phage }) => !phage));
    for (const pet of pets) {
      caught.add(pet.id);
      const tamer = foes.find(({ id, cell }) => id === 'beast_tamer' && rowOf(cell) === rowOf(pet.cell));
      assert.ok(tamer, 'in his row');
      assert.equal(depthOf(pet.cell) > depthOf(tamer.cell), isBulky(pet.id));
    }
  }
  assert.deepEqual([...caught].sort(), CATCHES.toSorted());
  for (const id of CATCHES) assert.ok(PET_STATS[id].power < 7);
  for (const id of ['cockatrice', 'cerberus', 'royal_grouse']) assert.ok(!CATCHES.includes(id), id);
});

test('the poachers always have an Ace, and nearly always it is the strongest pet one of them has tamed', () => {
  let [pets, humans, alone] = [0, 0, 0];
  for (const level of [1, 2, 3]) for (const grade of ['easy', 'medium', 'hard']) for (let seed = 1; seed < 400; seed += 1) {
    const { foes } = outlandTeam(level, grade, dice(seed * 11 + level).roll);
    const [ace, ...more] = foes.filter((foe) => foe.ace);
    assert.ok(ace && !more.length);
    assert.equal(ace.level, level + 1);
    const tamed = foes.filter(({ id }) => ENEMIES[id]);
    if (!tamed.length) alone += 1; else if (ENEMIES[ace.id]) { pets += 1; assert.equal(PET_STATS[ace.id].power, Math.max(...tamed.map(({ id }) => PET_STATS[id].power))); } else humans += 1;
  }
  assert.ok(Math.abs(pets / (pets + humans) - 0.9) < 0.03 && alone > 100, `${pets} pets, ${humans} humans, ${alone} without a pet`);
});

test('none of the four bosses is met in a zone on the way, and at the end of it each has its own', () => {
  for (const level of [1, 2, 3, 4]) for (const grade of ['easy', 'medium', 'hard']) for (const { foes } of teams(level, grade)) assert.ok(!foes.some(({ id }) => BOSSES.includes(id) || id === 'lesser_entropy'), `level ${level}`);
  const WITH = { hydra: ['swamp_dragon', 'viralmander', 'snapdragon'], entropy_elemental: ['lesser_entropy', 'bramble'], corpse_garden: ['corpse_flower'], vile_wurm: ['bog_bug', 'mire_mantis', 'willow_wasp'] };
  for (const id of [...BOSSES, ...Object.keys(LEGENDS)]) for (let seed = 1; seed < 40; seed += 1) {
    const [boss, ...others] = bossTeam(id, 4, dice(seed).roll).foes;
    assert.deepEqual([boss.id, boss.level, boss.ace], [id, 5, true]);
    // Each is far more than a pet here, and those Vex hunts 30% and 15% more than that (the friend).
    const more = GIANTS[LEGENDS[id] ?? id];
    assert.deepEqual(boss.boss, LEGENDS[id] ? { ...more, health: more.health * BOSS.health, dealt: more.dealt * BOSS.dealt } : more);
    assert.ok(others.length >= 3 && others.every((one_) => WITH[LEGENDS[id] ?? id].includes(one_.id)), id);
    const cells = [boss, ...others].flatMap((one_) => footprint(unitDef(one_.id).spans, one_.cell));
    assert.ok(cells.every(Boolean) && new Set(cells).size === cells.length, id);
  }
});

test('Viralphages: none on level 1, each strain where it belongs, on top of the team and never in an elemental', () => {
  const where = {};
  for (const level of [1, 2, 3, 4]) for (const grade of ['easy', 'medium', 'hard']) for (const { foes } of teams(level, grade)) for (const { id, phage } of foes) {
    // The Contagion Strain stands there by itself, and there are always two others that live in somebody (the friend).
    if (id === 'phage_contagion') { assert.ok(level > 2 && grade !== 'easy' && foes.filter((one_) => one_.phage).length >= 2); continue; }
    assert.ok(!CREATURES[id]?.host, 'none of the others is one of the team itself');
    if (!phage) continue;
    assert.ok(!CREATURES[id].elemental);
    (where[phage] ??= new Set()).add(`${level} ${grade}`);
  }
  const has = (phage, place) => where[phage].has(place);
  for (const places of Object.values(where)) assert.ok(![...places].some((place) => place.startsWith('1')));
  assert.ok(has('phage_germ', '2 easy') && has('phage_scourge', '2 hard') && !has('phage_scourge', '2 medium') && has('phage_pandemic', '3 easy') && !has('phage_pandemic', '2 hard'));
  assert.deepEqual([...where.phage_apocalypse].filter((place) => place.startsWith('3')), ['3 hard']);
});

test('everyone who has a kit can be met, stronger ones seldom early, and no late team is all weak ones', () => {
  const met = {};
  for (const level of [1, 2, 3, 4]) for (const [grade, n] of [['easy', 900], ['medium', 600], ['hard', 300]]) for (const { foes } of teams(level, grade, n)) for (const { id } of foes) { met[id] ??= [0, 0, 0, 0]; met[id][level - 1] += 1; }
  for (const id of [...RANKS.flat(), ...HUMANS, 'beast_master', 'phage_contagion']) assert.ok(met[id], id);
  for (const id of RANKS[2]) assert.ok(met[id][0] < met[id][1] / 3, `${id} ${met[id]}`);
  for (const id of RANKS[3]) assert.ok(!met[id][0] && !met[id][1] && met[id][2] > 0 && met[id][3] > met[id][2], `${id} ${met[id]}: only on levels 3 and 4`);
  for (const grade of ['easy', 'medium', 'hard']) for (const { foes } of teams(3, grade)) if (foes.every(({ id }) => RANKS.flat().includes(id))) assert.ok(foes.some(({ id }) => !RANKS[0].includes(id)));
});

/* ── WHAT THEY DO ────────────────────────────────────────────────── */

const foe = (id, cell = 5, level = 3, more = {}) => ({ id, cell, level, ...more });
const yours = (level = 5) => [{ id: 'garou', cell: 8, level, captain: true }, { id: 'fuzzy', cell: 7, level }, { id: 'syrup', cell: 2, level }, { id: 'peanut', cell: 9, level }];
const fights = (teamB, n, more = {}) => Array.from({ length: n }, (_, i) => simulate({ teamA: yours(), teamB, seed: i + 1, swamp: true, ...more }));
const beatsOf = (list) => list.flatMap((fight) => fight.beats);

test('a Viralphage raises its host by a quarter, comes out where the host falls, and moves in again', () => {
  let [out, back] = [0, 0];
  for (const { beats } of fights([foe('mire_man', 8, 1, { phage: 'phage_germ' }), foe('viralmander', 7, 12), foe('viralmander', 9, 12)], 120, { teamA: yours(2) })) {
    const [mire, rider] = ['mire_man', 'phage_germ'].map((id) => beats[0].units.find((unit) => unit.id === id));
    assert.equal(mire.maxHp, Math.round(mire.firstHp * 1.25));
    assert.deepEqual([mire.phage, rider.away], ['phage_germ', 'host']);
    beats.forEach((beat, i) => {
      const gone = beat.hits.find(({ statuses }) => statuses.includes('emerged'));
      if (gone) { out += 1; const now = beat.units.find(({ uid }) => uid === gone.uid); assert.ok(!now.away && beat.units.some((unit) => unit.side === 1 && unit.uid !== now.uid && !unit.alive && unit.cell === now.cell)); }
    });
  }
  // One that is out and has charged up.
  for (const { beats } of fights([foe('phage_germ', 5, 12), foe('viralmander', 8, 12), foe('bramble_elemental', 7, 12)], 60, { teamA: yours(2) })) {
    beats.forEach((beat, i) => {
      if (beat.name === undefined && beat.move?.incubates && beat.type === 'impact' && beat.target !== beat.actor) { back += 1; assert.equal(beat.units.find(({ uid }) => uid === beat.target).id, 'viralmander', 'never an elemental'); assert.equal(beats[i + 1].actor ?? beat.target, beat.target, 'and that one acts at once'); }
    });
  }
  assert.ok(out > 30 && back > 5, `${out} out, ${back} back`);
});

test('what each strain does for its host', () => {
  const blows = (phage) => beatsOf(fights([foe('poacher_bruiser', 8, 3, { phage })], 60)).filter((beat) => beat.type === 'impact' && !beat.special && beat.units.find(({ uid }) => uid === beat.actor)?.id === 'poacher_bruiser');
  for (const { hits } of blows('phage_germ')) for (const hit of hits) assert.ok(hit.ko || hit.statuses.some((word) => ['toxic', 'dodged'].includes(word)));
  const side = blows('phage_pandemic').filter(({ hits }) => hits.length > 1);
  assert.ok(side.length > 10);
  for (const { hits, target } of side) { const main = hits.find(({ uid }) => uid === target); for (const hit of hits) if (hit !== main && !main.ko && !hit.ko) assert.ok(Math.abs(hit.damage + hit.blocked - (main.damage + main.blocked) / 2) <= 1); }
  // The weakest, although somebody stands before her.
  let far = 0;
  for (const { beats } of fights([foe('poacher_bruiser', 8, 3, { phage: 'phage_scourge' })], 60)) beats.forEach((beat, i) => {
    if (beat.type !== 'windup' || beat.special || beat.again || beat.units.find(({ uid }) => uid === beat.actor).id !== 'poacher_bruiser' || !beat.units.some(({ phage }) => phage)) return;
    const mine = beats[i - 1].units.filter(({ side: s, alive, decoy, away }) => s === 0 && alive && !decoy && !away);
    assert.equal(mine.find(({ uid }) => uid === beat.target).hp, Math.min(...mine.map(({ hp }) => hp)));
    if (beat.target === 'a2') far += 1;
  });
  assert.ok(far > 5, `${far}`);
});

test('whoever fells the Apocalypse loses a quarter of their health', () => {
  const deadly = beatsOf(fights([foe('phage_apocalypse', 8), foe('viralmander', 7)], 60)).filter(({ name }) => name === 'Deadly');
  assert.ok(deadly.length > 30);
  for (const { hits, units } of deadly) { const [{ uid, damage, blocked, ko }] = hits; const { maxHp } = units.find((unit) => unit.uid === uid); assert.ok(ko || damage + blocked === Math.round(maxHp * 0.25)); }
});

test('the Mimic: first in the first round with double damage, nothing sticks to it, and one of nine chests', () => {
  let [found, sprung] = [0, 0];
  for (const { beats } of fights([foe('mimic', 5, 3)], 120)) {
    const first = beats.find(({ type }) => type === 'windup');
    assert.equal(first.units.find(({ uid }) => uid === first.actor).id, 'mimic');
    beats.forEach((beat, i) => {
      const mimic = beat.units.find(({ id }) => id === 'mimic');
      assert.ok(Object.keys(mimic.status).every((key) => !isDebuff(key)), Object.keys(mimic.status).join());
      const chests = beat.units.filter(({ id, alive }) => id === 'mimic_chest' && alive);
      if (beat.type === 'impact' && beat.move.hides) assert.equal(chests.length, 8);
      if (beat.name === 'Found out') { found += 1; assert.equal(chests.length, 0); }
      if (beat.name === 'Springs out') sprung += 1;
      const hit = beat.hits.find(({ uid }) => uid === mimic.uid);
      if (hit?.statuses.includes('unmasked') && beat.type === 'impact' && beat.swing === 0 && beats[i - 1].units.find(({ id }) => id === 'mimic').status.masked) assert.equal(hit.damage, 0);
    });
  }
  assert.ok(found > 15 && sprung > 1, `${found} found, ${sprung} sprung`);
  // "Roughly 200 per level", where you meet it.
  const health = (level) => simulate({ teamA: yours(), teamB: [asMet(foe('mimic', 5, level))], seed: 1 }).beats[0].units.find(({ id }) => id === 'mimic').maxHp;
  assert.ok(Math.abs(health(4) - health(3) - 200) <= 25);
});

test('on the field nothing tells a hidden Mimic from the chests round it, whoever fights it', () => {
  /** All that is drawn of somebody, but for who and where they are. */
  const looksOf = ({ uid, cell, hidden, firstHp, acted, ...rest }) => rest;
  let looked = 0;
  for (const [i, pair] of [['shiva', 'garou'], ['renekton', 'marinska'], ['remielle', 'syrup']].entries()) for (let seed = 1; seed <= 40; seed += 1) {
    const { beats } = simulate({ teamA: pair.map((id, n) => ({ id, cell: 4 + n, level: 5 })), teamB: [foe('mimic', 5, 3, { ace: true })], seed: seed + i * 100, swamp: true });
    beats.forEach((beat, n) => {
      const real = beat.units.find(({ status }) => status.masked);
      if (!real) { assert.equal(seenIn(beat), beat); return; }
      const seen = seenIn(beat);
      const [it, chest] = [seen.units.find(({ uid }) => uid === real.uid), seen.units.find(({ id, uid, alive }) => id === 'mimic_chest' && alive && uid !== real.uid)];
      if (!chest) return;
      looked += 1;
      assert.deepEqual(looksOf(it), looksOf(chest));
      assert.equal(poseOf(it, seen), 'idle', `${beat.type} ${beat.name ?? ''}, beat ${n}`);
      assert.notEqual(seen.actor, real.uid);
      // Whoever goes for it is seen to go for that square, as for any chest.
      if (beat.actor !== real.uid) assert.equal(seen.target, beat.target);
      assert.equal(seenAs(real).id, 'mimic_chest');
    });
  }
  assert.ok(looked > 300, `${looked}`);
});

test('the Entropy Elemental opens with ten beams, and small ones look after it', () => {
  let shields = 0;
  const aimed = [[], []];
  // Where you meet him his basic attack is twice the 180 it began with (the owner), and his beams do no more than they did then.
  const { atk, special } = CREATURES.entropy_elemental;
  const met = atk * GIANTS.entropy_elemental.dealt;
  assert.ok(met >= 2 * 180 && met < 2 * 190 && met * special.power <= 180 * 44);
  for (const { beats } of fights([foe('entropy_elemental', 8), foe('lesser_entropy', 5, 3, { gifts: { heart: 2 } }), foe('lesser_entropy', 4, 3, { gifts: { heart: 2 } })], 60, { teamA: yours(1) })) {
    const first = beats.find(({ type }) => type === 'windup');
    assert.deepEqual([first.special, first.move.name], [true, 'Entropy Beams']);
    const at_ = beats.indexOf(first);
    const beams = beats.slice(at_).filter((beat) => beat.beam && beat.round === 1 && beat.actor === first.actor);
    assert.ok(beams.length === 10 || beats.at(-1).round === 1);
    // The first and the last go for a square with somebody in it (the owner, 2 January 2027), and those in between for any.
    for (const beat of beats) if (beat.beam && beat.move.name === 'Entropy Beams') { const isEnd = beat.swing === 0 || beat.swing === 9; aimed[Number(isEnd)].push(Boolean(beat.target)); }
    for (const beat of beats) if (beat.type === 'hearts') { assert.equal(beat.units.find(({ uid }) => uid === beat.target).id, beat.units.some(({ id, alive }) => id === 'entropy_elemental' && alive) ? 'entropy_elemental' : beat.units.find(({ uid }) => uid === beat.target).id); shields += Number(beat.hits.some(({ shield }) => shield > 0)); }
  }
  assert.ok(shields > 0);
  const hit = aimed.map((all) => all.filter(Boolean).length / all.length);
  assert.ok(aimed[1].length > 100 && hit[1] === 1 && hit[0] < 0.6, hit.join());
});

test('a tamer has his beast attack twice, and without one he only attacks', () => {
  const alone = beatsOf(fights([foe('beast_tamer', 8)], 40));
  assert.ok(!alone.some(({ special, actor, units }) => special && units.find(({ uid }) => uid === actor)?.id === 'beast_tamer'));
  const both = fights([foe('beast_tamer', 5), foe('balto', 8)], 60);
  let calls = 0;
  for (const { beats } of both) beats.forEach((beat, i) => {
    if (!beat.move?.commands || beat.type !== 'impact') return;
    calls += 1;
    const after = beats.slice(i + 1).findIndex(({ called }) => !called);
    const strikes = beats.slice(i + 1, i + 1 + after).filter(({ type }) => type === 'windup');
    assert.ok(strikes.length <= 2 && strikes.every(({ special }) => !special));
  });
  assert.ok(calls > 10);
});

test('a Poacher has one last turn, and two with Squash there', () => {
  const lasts = (teamA) => { const all = []; for (let seed = 1; seed < 60; seed += 1) { const { beats } = simulate({ teamA, teamB: [foe('poacher_bruiser', 8, 1), foe('viralmander', 7, 5)], seed, swamp: true }); const i = beats.findIndex(({ rises, units, actor }) => rises && units.find(({ uid }) => uid === actor).id === 'poacher_bruiser'); if (i >= 0) { const end = beats.findIndex((beat, n) => n > i && beat.name === 'Down for good'); if (end > i) all.push(beats.slice(i, end).filter(({ type, actor, again }) => type === 'windup' && actor === beats[i].actor && !again).length); } } return all; };
  const [without, withSquash] = [lasts(yours(8)), lasts([...yours(8).slice(0, 3), { id: 'fruit_punch', cell: 9, level: 8 }])];
  assert.ok(without.length > 20 && Math.max(...without) === 1);
  assert.ok(withSquash.length > 20 && Math.max(...withSquash) === 2);
});

test('the Bog Bat takes to its backline, leaves puddles and breathes them in', () => {
  const all = fights([foe('bog_bat', 8), foe('viralmander', 9, 5)], 80);
  for (const { beats } of all) { const start = beats.find(({ type }) => type === 'windup'); assert.equal(depthOf(start.units.find(({ id }) => id === 'bog_bat').cell), 0); }
  const beats = beatsOf(all);
  assert.ok(beats.some(({ name, puddles }) => name === 'Snot Glob' && puddles?.length));
  const breath = beats.filter(({ name }) => name === 'Breathes it all in');
  assert.ok(breath.length > 5);
  for (const { puddles } of breath) assert.ok(!puddles?.some(({ side, kind, small }) => side === 0 && kind === 'poison' && !small));
});

test('a Corpse Flower takes root once a round at most, and loses it all when it is moved', () => {
  let moved = 0;
  for (const { beats } of fights([foe('corpse_flower', 5), ...[7, 8, 9].map((cell) => foe('bramble', cell, 1))], 150)) {
    const rounds = beats.filter(({ name }) => name === 'Corpse Plant').map(({ round }) => round);
    assert.equal(new Set(rounds).size, rounds.length);
    beats.forEach((beat, i) => {
      if (!i || beat.name === 'Corpse Plant') return;
      const [before, now] = [beats[i - 1], beat].map(({ units }) => units.find(({ id }) => id === 'corpse_flower'));
      if (before.status.ingrain && now.alive && now.cell !== before.cell) { moved += 1; assert.ok(!now.status.ingrain); }
    });
  }
  assert.ok(moved > 5, `${moved}`);
});

/* ── ON THE WAY ──────────────────────────────────────────────────── */

test('every Explore comes up where it may and nowhere else, and what has stayed away for long gets likelier', () => {
  const what = { run: runWith({ zone: 5, haul: { a: 1, b: 1 } }), zone: 5, free: 5, pets: 3 };
  for (const id of ['poison_poppy', 'bramble_bush', 'tox_spewer']) assert.deepEqual([1, 2, 3, 4].map((level) => poolFor(level, what).includes(id)), [true, true, false, false], id);
  for (const id of ['poison_thistlevine', 'toxic_thistlevine']) assert.deepEqual([1, 2, 3, 4].map((level) => poolFor(level, what).includes(id)), [false, true, true, true], id);
  for (const id of ['face_melter', 'purple_death']) assert.deepEqual([1, 2, 3, 4].map((level) => poolFor(level, what).includes(id)), [false, false, false, true], id);
  // Nothing that is about later zones in the last ones.
  const late = poolFor(4, { ...what, run: { ...what.run, zone: 11 }, zone: 11 });
  assert.deepEqual(['vex', 'no_rest', 'skip_ahead', 'champion_fire'].map((id) => late.includes(id)), [true, false, false, false]);
  assert.deepEqual([poolFor(1, what).includes('doubling_season'), poolFor(4, what).includes('abnormality'), poolFor(1, { ...what, zone: 1 }).includes('lost')], [false, false, false]);
  for (const { of } of Object.values(PITY)) for (const id of of) assert.ok(EXPLORES[id], id);
  // Along many runs, one after the other: how many Explores there are between two of a tier.
  const met = [];
  let pity = {};
  for (let seed = 1; seed < 500; seed += 1) {
    const { rng, roll } = dice(seed);
    const { run } = sendOff({ ...confirmArmies(beginCycle(anyBook(roll), roll)), pity }, roll);
    let last = -1;
    const end = play(run, rng, { stopTired: false, onAct: ({ run: now }) => { if (now.phase === 'zone' && now.count !== last && EXPLORES[now.here.id] && !now.here.detour) { last = now.count; met.push(now.here.id); } } });
    pity = end.pity;
  }
  const every = (tier) => met.length / met.filter((id) => tierOf(id) === tier).length;
  const often = (is) => met.length / met.filter(is).length;
  // The six champions and the Sphinx are of the same tier as fishing now (the friend, 31 December 2026).
  const [fishing, sphinx, champions] = [often((id) => id === 'fishing_hole'), often((id) => id === 'sphinx'), often((id) => EXPLORES[id].champion)];
  assert.ok(fishing > 6 && fishing < 15 && sphinx < 28 && champions < 12, `fishing every ${fishing.toFixed(1)}, the Sphinx ${sphinx.toFixed(1)}, champions ${champions.toFixed(1)}`);
  assert.ok(every('high') < every('medium') && every('medium') < every('low'));
  // What is only there in the last three zones is seldom met by somebody who plays like this.
  const missing = Object.keys(EXPLORES).filter((id) => !met.includes(id) && EXPLORES[id].levels?.join() !== '4');
  assert.deepEqual(missing, [], 'and all of them have been there');
  // It goes on from hero to hero and into the next cycle.
  const book = record({ ...newBook(), stage: 'run' }, { ...runWith({ pity: { high: 7, medium: 1, low: 3 } }), phase: 'end', end: 'lost' }).book;
  assert.deepEqual(book.pity, { high: 7, medium: 1, low: 3 });
});

test('a champion: a medium fight, its Ace two levels up with 30% more health, and an orb and an emblem for beating it', () => {
  for (const [name, { type, brands, orb, emblem }] of Object.entries(CHAMPIONS)) {
    const said = meet(at(runWith(), `champion_${name}`, 1));
    assert.deepEqual(said.marks.champions, [name]);
    let run = null;
    for (let seed = 1; run?.here.kind !== 'combat'; seed += 1) run = act({ ...said, fate: { 2: 'combat' } }, 'go', {}, dice(seed).roll).run;
    assert.deepEqual([run.here.grade, run.here.champions, run.marks.champions], ['medium', [name], []]);
    const ace = run.here.foes.find((one_) => one_.ace);
    assert.equal(ace.level, 3);
    const strong = { ...run, army: run.army.map((member) => ({ ...member, level: 40 })) };
    const { run: after, show } = act(strong, 'fight', { seed: 3 }, () => 1);
    const [champion] = show.fight.beats[0].units.filter((unit) => unit.champion);
    assert.equal(champion.champion, type);
    assert.equal(champion.maxHp / champion.firstHp > 1.29, true);
    assert.deepEqual([after.haul[orb], after.emblems, after.here.result.emblems], [1, [emblem], [emblem]]);
    const { brands: own } = emblemsOf([emblem, emblem]);
    // For your hero there are a few conditions more: not on top of a Paralyze, a Block or a special that is lost already (the friend).
    assert.deepEqual([own[0].status, own[0].amount, Boolean(own[0].own)], [brands[0].status, 2, Boolean(brands[0].own)]);
  }
});

test('several champion events before a fight: an Ace for each of them in that one fight, every one with its own orb', () => {
  /** The next fight after these events, for a dice. */
  const after = (names, seed, zone = 1) => { const said = names.reduce((run, name) => meet(at(run, `champion_${name}`, zone)), runWith()); return act({ ...said, fate: { [zone + 1]: 'combat' } }, 'go', {}, dice(seed).roll).run; };
  const sorts = new Set();
  for (const zone of [1, 4, 7, 10]) for (const names of [['fire', 'ice'], ['storm', 'storm'], ['earth', 'shadow', 'spirit'], ['ice', 'fire', 'storm', 'earth']]) for (let seed = 1; seed <= 40; seed += 1) {
    const run = after(names, seed, zone);
    const { foes, champions, grade, level } = run.here;
    const aces = foes.filter(({ ace }) => ace);
    sorts.add(run.here.name === 'Poachers' ? 'poachers' : foes.some(({ id }) => id === 'phage_contagion') ? 'contagion' : 'swamp');
    assert.equal(grade, 'medium');
    // Every one of them is there, or waits for the fight after when there is nobody left to be one.
    assert.deepEqual([...champions, ...run.marks.champions], names);
    const could = foes.filter(({ id }) => !['cage', 'bramble'].includes(id) && !CREATURES[id]?.host);
    assert.equal(champions.length, Math.min(names.length, could.length));
    assert.ok(champions.length >= 2);
    assert.deepEqual(aces.map(({ champion }) => champion.type).sort(), champions.map((name) => CHAMPIONS[name].type).sort());
    for (const ace of aces) assert.ok(ace.level === level + 2 && could.includes(ace));
    assert.deepEqual(run.fights[zone + 1].champions, champions);
    assert.match(headOf(run.here).line, new RegExp(`There are ${champions.length} Aces: a champion of `));
  }
  assert.equal(sorts.size, 3, [...sorts].join());
  // In the fight each of them is a champion of its own, and beating them brings an orb and an emblem for each.
  const run = after(['fire', 'ice'], 3);
  const { run: won, show } = act({ ...run, army: run.army.map((member) => ({ ...member, level: 40 })) }, 'fight', { seed: 3 }, () => 1);
  const there = show.fight.beats[0].units.filter((unit) => unit.champion);
  assert.deepEqual(there.map(({ champion }) => champion).sort(), [CHAMPIONS.fire.type, CHAMPIONS.ice.type].sort());
  for (const one_ of there) assert.ok(one_.ace && one_.maxHp / one_.firstHp > 1.29);
  assert.deepEqual([won.haul.orb_fire, won.haul.orb_frost, won.emblems, won.here.result.emblems, won.tally.champions], [1, 1, ['fire', 'frost'], ['fire', 'frost'], { fire: 1, ice: 1 }]);
  assert.equal(linesOf(won).filter((line) => line.startsWith('Emblem of')).length, 2);
  // Two of a kind are two Aces, and both of their orbs are yours.
  const same = after(['storm', 'storm'], 5);
  const { run: twice } = act({ ...same, army: same.army.map((member) => ({ ...member, level: 40 })) }, 'fight', { seed: 3 }, () => 1);
  assert.deepEqual([twice.haul.orb_thunder, twice.emblems, twice.tally.champions], [2, ['thunder', 'thunder'], { storm: 2 }]);
  // One that was met before there could be more than one still counts.
  const { champions, ...old } = after(['fire'], 3).here;
  const { run: older } = act({ ...run, here: { ...old, champion: champions[0] }, army: run.army.map((member) => ({ ...member, level: 40 })) }, 'fight', { seed: 3 }, () => 1);
  assert.deepEqual([older.haul.orb_fire, older.emblems, older.fights[2].champions], [1, ['fire'], ['fire']]);
});

test('emblems: 5% more damage for all, half of Poison and Toxic, and what the basic attacks of the hero add', () => {
  const one_ = { teamA: [{ id: 'garou', cell: 8, level: 5, captain: true }], teamB: [{ id: 'viralmander', cell: 8, level: 5 }], seed: 5, swamp: true };
  const [plain, more] = [null, [emblemsOf(['ram', 'ram']), null]].map((emblems) => simulate({ ...one_, emblems }).beats.find(({ type, actor }) => type === 'impact' && actor === 'a8').hits[0].damage);
  assert.ok(Math.abs(more / plain - 1.1) < 0.02, `${plain} ${more}`);
  const ill = (emblems) => { const { beats } = simulate({ teamA: [{ id: 'lovey', cell: 5, level: 3, carry: { status: { toxic: { amount: 4, power: 1 } } } }], teamB: [{ id: 'lovey', cell: 5, level: 9 }], seed: 4, swamp: true, emblems }); return beats.find(({ type }) => type === 'roundEnd').hits.find(({ uid }) => uid === 'a5').damage; };
  assert.equal(ill([emblemsOf(['resist']), null]), Math.round(ill(null) / 2));
  const burnt = simulate({ ...one_, emblems: [emblemsOf(['fire']), null] }).beats.filter(({ type, actor, special }) => type === 'impact' && actor === 'a8' && !special);
  for (const { hits } of burnt) assert.ok(hits.some(({ statuses, ko }) => ko || statuses.includes('burn')));
  for (const [id, emblem] of Object.entries({ turtles_blessing: 'turtle', whiteolopes_blessing: 'antelope', battys_blessing: 'bat', weasels_blessing: 'weasel' })) assert.deepEqual(meet(at(runWith(), id)).emblems, [emblem]);
  assert.deepEqual(meet(at(runWith(), 'poison_resistant')).emblems, ['resist']);
});

test('signs lock the next two zones, but not what a support has decided', () => {
  for (const [id, kind] of [['danger_ahead', 'combat'], ['thicket_ahead', 'explore'], ['treasure_ahead', 'treasure']]) assert.deepEqual(meet(at(runWith(), id, 2)).fate, { 3: kind, 4: kind });
  assert.deepEqual(meet(at(runWith(), 'caution_ahead', 2, { locks: 'treasure' })).fate, { 3: 'treasure', 4: 'treasure' });
  assert.deepEqual(meet(at(runWith({ support: 'cherry' }), 'danger_ahead', 4)).fate, { 5: 'combat', 6: 'explore' });
  assert.deepEqual(meet(at(runWith(), 'danger_ahead', 10)).fate, { 11: 'combat' }, 'and nothing about the last zone, which is always the same');
});

test('an Abnormality makes the next zone one of level 4, and only that one', () => {
  const odd = meet(at(runWith(), 'abnormality', 1));
  const next = act({ ...odd, fate: { 2: 'combat' } }, 'go', {}, dice(3).roll).run;
  assert.equal(next.here.level, 4);
  assert.ok(next.here.foes.every((one_) => one_.level >= 4));
  assert.equal(next.marks.abnormal, undefined);
  assert.equal(act({ ...next, here: { ...next.here, stage: 'done' } }, 'go', {}, dice(4).roll).run.here.level, 1);
});

test('a detour goes on for one to four places, by 20, 40 and 80%, and the way at the top stands still', () => {
  const lengths = {};
  for (let seed = 1; seed < 900; seed += 1) {
    const { roll } = dice(seed);
    let run = meet(at({ ...runWith(), army: runWith().army.map((member) => ({ ...member, level: 60 })) }, 'detour', 2));
    let n = 0;
    while (run.detour) { run = act(run, 'go', {}, roll).run; assert.equal(run.zone, 2); assert.ok(['poison_bog', 'toxic_swamp', 'brambles'].includes(run.here.id)); run = act(run, 'meet', { seed }, roll).run; n += 1; assert.ok(run.phase === 'zone'); }
    lengths[n] = (lengths[n] ?? 0) + 1;
    assert.equal(act(run, 'go', {}, () => 1).run.zone, 3);
  }
  for (const [n, share] of [[1, 0.2], [2, 0.32], [3, 0.384], [4, 0.096]]) assert.ok(Math.abs(lengths[n] / 899 - share) < 0.05, `${n}: ${lengths[n]}`);
});

test('Doubling Season, a disaster, and all of one stack to double another', () => {
  const haul = { motes: 10, delc: 5, red_flower: 3 };
  let rolls = [1, 2, 1];
  const season = meet(at(runWith({ haul }), 'doubling_season', 5), () => rolls.shift());
  assert.deepEqual(season.haul, { motes: 20, red_flower: 6 });
  assert.deepEqual(season.here.result.taken, [{ item: 'delc', n: 5 }]);
  const gone = meet(at(runWith({ haul, exp: 4 }), 'disaster', 5));
  assert.deepEqual([gone.haul, gone.exp], [{}, 4], 'EXP is never lost');
  const offer = meet(at(runWith({ haul }), 'merchant_two', 5));
  assert.deepEqual(offer.here.offers[0], { from: 'motes', n: 10, to: 'delc', m: 5 });
  assert.deepEqual(act(offer, 'trade', { at: 0 }, () => 1).run.haul, { delc: 10, red_flower: 3 });
  assert.deepEqual(act(offer, 'leave', {}, () => 1).run.haul, haul);
});

test('poachers: walk on, or fight them for whoever is in the cage', () => {
  const foes = [foe('poacher_bruiser', 8, 1)];
  const waits = at(runWith(), 'poachers', 5, { level: 2, foes, puddles: [], gifts: {}, against: {}, herrings: [] });
  const asked = meet(waits);
  assert.deepEqual(choices(asked), ['stand', 'leave']);
  assert.equal(act(asked, 'leave', {}, () => 1).run.here.stage, 'done');
  const won = act({ ...act(asked, 'stand', {}, () => 1).run }, 'fight', { seed: 2 }, () => 1).run;
  const { joined, tamed } = won.here.result;
  assert.equal(tamed.id, joined);
  assert.equal(won.taming[joined], tamed.to);
  assert.deepEqual([one(won, joined).level, one(won, joined).guest], [3, true], 'a level above that of the encounter');
});

test('three Goose Goons join, stand where they like, and cannot be moved', () => {
  const run = meet(at(runWith(), 'goon_squad', 5, { level: 2 }));
  assert.equal(living(run).length, 7);
  for (const id of GOONS.slice(0, 3)) assert.deepEqual([one(run, id).level, unitDef(id).name], [2, 'Goose Goon']);
  const ready = setup(run, [foe('bramble', 5, 1)]);
  const goon = one(ready, GOONS[0]);
  assert.equal(act(ready, 'place', { id: GOONS[0], cell: 1 }, () => 1).run, ready);
  assert.equal(act(ready, 'place', { id: 'shiva', cell: goon.cell }, () => 1).run, ready);
  const { run: after, show } = act(ready, 'fight', { seed: 1 }, () => 1);
  assert.equal(show.fight.beats[0].units.filter(({ id }) => GOONS.includes(id)).length, 3);
  assert.equal(new Set(living(after).map(({ id }) => id)).size, living(after).length);
  assert.ok(!poolFor(2, { run, zone: 5, free: 5, pets: 6 }).includes('goon_squad'), 'and no more of them while one is there');
});

test('the spring heals a pet all the way and never the hero, and a mote is worth 50 for each zone', () => {
  const ill = { ...runWith(), army: runWith().army.map((member) => ({ ...member, hp: 20, status: { poison: { amount: 3, power: 1 } } })) };
  const asked = meet(at(ill, 'secret_spring'));
  assert.equal(act(asked, 'pet', { id: 'shiva' }, () => 1).run, asked);
  const bathed = act(asked, 'pet', { id: 'fuzzy' }, () => 1).run;
  assert.deepEqual([healthOf(one(bathed, 'fuzzy')), one(bathed, 'fuzzy').status, one(bathed, 'syrup').hp], [fullOf(one(bathed, 'fuzzy')), {}, 20]);
  assert.equal(meet(at(runWith(), 'natures_bounty', 7)).haul.motes, 350);
});

test('the Mimic is a chest on the way, and drops three treasures', () => {
  let run = null;
  for (let seed = 1; run?.here.id !== 'mimic'; seed += 1) run = act({ ...runWith(), phase: 'start' }, 'embark', {}, dice(seed).roll).run;
  assert.deepEqual([run.trail[1], run.here.stage, run.here.foes.map(({ id }) => id)], ['treasure', 'waits', ['mimic']]);
  const opened = meet(run);
  assert.equal(opened.here.stage, 'setup');
  const strong = { ...opened, army: opened.army.map((member) => ({ ...member, level: 60 })) };
  const { run: won } = act(strong, 'fight', { seed: 1 }, (n) => Math.min(n, 2));
  assert.ok(won.here.result.won && won.here.result.loot.length > 0);
});

test('a card has two treasures, or nothing if the first is nothing, and orbs only go where all of them is of use', () => {
  const singles = new Set(Object.values(TREASURES).flat().map((does) => JSON.stringify(does)));
  let [double, empty] = [0, 0];
  for (let seed = 1; seed < 500; seed += 1) {
    const { roll } = dice(seed);
    const hurtRun = { ...runWith(), fate: { 1: 'treasure' }, army: runWith().army.map((member) => ({ ...member, hp: Math.round(fullOf(member) * 0.93), charge: 90 })) };
    const chest = act({ ...hurtRun, phase: 'start' }, 'embark', {}, roll).run;
    assert.equal(chest.here.cards.length, 3);
    for (const card of chest.here.cards) if (!card.length) empty += 1; else if (!singles.has(JSON.stringify(card))) double += 1;
    const open = meet(chest, roll);
    const { red, blue } = open.here.orbs;
    assert.ok(red.length >= 1 && red.length <= 10 && blue.length >= 1 && blue.length <= 10);
    for (const member of living(open)) {
      const before = one(chest, member.id);
      const [reds, blues] = [red, blue].map((list) => list.filter((id) => id === member.id).length);
      assert.equal(member.hp, before.hp + reds * Math.round(fullOf(member) * 0.02));
      assert.equal(member.charge, before.charge + blues * 5);
      assert.ok(member.charge <= T.CHARGE_MAX && member.hp <= fullOf(member));
      if (member.id === 'shiva') assert.equal(blues, 0, 'who has no use for charge');
    }
  }
  assert.ok(double > 1000 && empty > 40, `${double} double, ${empty} empty`);
});

test('there is one stack of everything, also when a support has it rolled twice, and from several cards at once', () => {
  let merged = 0;
  for (let seed = 1; seed < 300; seed += 1) {
    const { roll } = dice(seed);
    let run = act({ ...runWith({ support: 'akiza', items: { lucky_coin: 1 }, marks: {} }), fate: { 1: 'treasure' }, phase: 'start' }, 'embark', {}, roll).run;
    const cards = run.here.cards;
    run = act(meet(run, roll), 'use', { thing: 'lucky_coin' }, roll).run;
    for (const at_ of [0, 1, 2]) run = act(run, 'card', { at: at_ }, roll).run;
    const { taken, result } = run.here;
    for (const { loot } of [...taken, result]) assert.equal(new Set(loot.map(({ item }) => item)).size, loot.length);
    for (const { item, n } of result.loot) if (item !== 'exp') assert.equal(run.haul[item], n);
    for (const { at: at_, loot } of taken) { assert.ok(loot.length <= 4); if (loot.length < cards[at_].length) merged += 1; }
  }
  assert.ok(merged > 40, `${merged}`);
});

test('a Bog Bully throws its clusters one after the other, and each does its harm', () => {
  let throws = 0;
  for (const { beats } of fights([foe('bog_bully', 5, 3, { carry: { charge: 100 } }), foe('viralmander', 9)], 60)) {
    const at_ = beats.findIndex((beat) => beat.move?.flings && beat.type === 'windup');
    if (at_ < 0) continue;
    const there = beats[at_].units.filter(({ id, alive }) => id === 'toxic_cluster' && alive).length;
    const flung = beats.slice(at_).filter((beat) => beat.flung && beat.round === beats[at_].round);
    assert.ok(there > 0 && flung.length > 0);
    assert.equal(flung.flatMap(({ from }) => from).length, there, 'all of them');
    for (const beat of flung) { throws += 1; const [hit] = beat.hits.filter(({ uid }) => uid === beat.target); assert.ok(hit.damage || hit.blocked || hit.statuses.length); assert.ok(!beat.units.some(({ id, alive, cell }) => id === 'toxic_cluster' && alive && beat.from.includes(cell))); }
  }
  assert.ok(throws > 100, `${throws}`);
});

test('a Red Herring stands in a free square and distracts them', () => {
  const ready = setup({ ...runWith(), items: { red_herring: 1 } }, [foe('viralmander', 8, 1)]);
  const put = act(ready, 'use', { thing: 'red_herring', on: null }, () => 1).run;
  assert.equal(put.here.herrings.length, 1);
  assert.ok(!living(put).some(({ cell }) => cell === put.here.herrings[0]));
  const { show, run } = act(put, 'fight', { seed: 1 }, () => 1);
  assert.ok(show.fight.beats.some(({ name }) => name === 'Red Herring'));
  assert.equal(run.army.length, put.army.length, 'and it is gone after the fight');
});

test('an old run goes on under the new rules', () => {
  const { emblems, pity, detour, ...old } = runWith({ used: { 1: [], 2: [] } });
  assert.deepEqual([emblems, pity, detour], [[], {}, null]);
  const { rng } = dice(5);
  const end = play(mendRun({ ...old, zone: 5, next: 6, rested: [4], phase: 'zone', here: { kind: 'explore', id: 'lucky_coin', ground: 'poison', stage: 'done', result: {} } }), rng, { stopTired: false });
  assert.equal(end.phase, 'end');
  assert.ok(captainOf(end));
});

/* ── FREE FISHING ────────────────────────────────────────────────── */

const fishAll = (book, roll) => { let now = book; const seen = []; for (let i = 0; i < 4000 && !now.pond.isOver; i += 1) { const [what] = water.choices(now.pond.here.fishing); const args = { lure: { id: 'seres_sapphire' }, fish: { id: 'goop_guppy' }, rod: { at: 0 } }[what]; const { book: next, show } = fishOn(now, what, args, roll); now = next; seen.push(show); } return { book: now, seen }; };
test('practice writes nothing down, with any lure and any fish', () => {
  for (const { id } of FISH) for (const lure of ['none', 'seres_sapphire', 'maiev_bramblelure']) {
    const book = newBook();
    const { book: after, seen } = fishAll({ ...book, pond: openPond(book, 'practice', { lure, fish: id }) }, dice(id.length * 13).roll);
    assert.deepEqual([after.log, after.haul, after.scars], [book.log, {}, {}]);
    assert.ok(after.pond.isOver && after.pond.here.fishing.got.length <= 1);
    for (const { water: shown } of seen) if (shown?.landed) assert.deepEqual(Object.keys(shown.landed).sort(), ['fish', 'perfect']);
  }
});

test('fishing in earnest: three fish, which go home and in the log, and make the rods stronger', () => {
  let grown = 0;
  for (let seed = 1; seed < 60; seed += 1) {
    const book = newBook();
    const { book: after } = fishAll({ ...book, pond: openPond(book, 'canon') }, dice(seed).roll);
    const { got, of } = after.pond.here.fishing;
    assert.equal(of, MEETS);
    assert.equal(Object.values(after.haul).reduce((n, one_) => n + one_, 0), got.length);
    const caught = (log) => Object.values(log.caught).reduce((n, one_) => n + one_, 0);
    assert.equal(caught(after.log) - caught(book.log), got.length);
    const sum = (log) => log.rods.reduce((a, b) => a + b, 0);
    if (Object.keys(after.log.caught).length > Object.keys(book.log.caught).length) { grown += 1; assert.ok(sum(after.log) > sum(book.log)); }
    assert.equal(leavePond(after).pond, null);
    assert.throws(() => fishOn(after, 'cast', {}, () => 1));
  }
  assert.ok(grown > 5);
});

/** The friend's notes of 31 December 2026 (docs/swamp-redux/NOTES.md), one test for each thing that can be tried without a screen. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createRng } from '../../Pets/engine/rng.js';
import { depthOf } from '../../SquadBattler/rules/grid.js';
import { simulate, unitDef } from '../../SquadBattler/rules/simulate.js';
import { TUNING as T } from '../../SquadBattler/rules/tuning.js';
import { ENEMIES } from '../../SquadBattler/data/enemies.js';
import { isDebuff } from '../../SquadBattler/data/statuses.js';
import { BEFORE, WAVE_STEP, ridesOf, waveAt } from '../../SquadBattler/ui/winds.js';
import { holdFor } from '../../SquadBattler/ui/timing.js';
import { FISH } from '../../Adventure/data/fish.js';
import { CREATURES } from '../data/creatures.js';
import { CAMP, EXPLORES, HOOKED, MEETS, PITY, TREASURES, tierOf, treasureOn } from '../data/finds.js';
import { GIANTS, TROPHIES, asMet, bossTeam, outlandTeam } from '../data/teams.js';
import { EMBLEMS, SUPPORTS, THINGS, emblemsOf } from '../data/things.js';
import { RATES, TRADERS, TRADER_DIE, offerFor, traderOf } from '../data/trade.js';
import { act, mendRun, newRun } from '../rules/run.js';
import { newBook } from '../rules/book.js';
import * as water from '../rules/water.js';
import { rollFrom } from '../tools/bot.mjs';
import { isMystery } from '../ui/words.js';

const dice = (seed) => rollFrom(createRng(seed));
const CELLS = { 8: 'shiva', 5: 'fuzzy', 2: 'syrup', 7: 'lovey' };
const runWith = (more = {}) => ({ ...newRun({ hero: 'shiva', level: 5, cells: CELLS, helpers: ['belle'], taming: {}, log: newBook().log }, () => 1), ...more });
const at = (run, id, zone = 2, more = {}) => ({ ...run, zone, next: zone + 1, phase: 'zone', here: { kind: 'explore', id, level: Math.ceil(zone / 3), ground: 'poison', stage: 'waits', ...more } });
const go = (run, what, args = {}, roll = () => 1) => act(run, what, args, roll).run;
const swamp = (teamA, teamB, seed, more = {}) => simulate({ teamA, teamB, seed, swamp: true, ...more });
const ill = (status) => ({ carry: { status } });
const some = (n, of) => Array.from({ length: n }, (_, i) => of(i + 1));

/* ── IN A FIGHT ──────────────────────────────────────────────────── */

test('what goes off as a round starts does so in any order, and in the Squad Battler as it always did', () => {
  const first = { swamp: [0, 0], pets: [0, 0] };
  for (const [where, on] of [['swamp', true], ['pets', false]]) for (let seed = 1; seed < 60; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'marinska', cell: 2, level: 7, captain: true, carry: { charge: 100 } }, { id: 'fuzzy', cell: 8, level: 5 }], teamB: bossTeam('vile_wurm', 4, () => 1).foes, seed, swamp: on });
    for (const round of new Set(beats.map((beat) => beat.round))) {
      const list = beats.filter((beat) => beat.round === round);
      const [grub, rain] = [list.findIndex(({ name }) => name === 'Grub'), list.findIndex(({ type }) => type === 'storm')];
      if (grub >= 0 && rain >= 0) first[where][Number(rain < grub)] += 1;
    }
  }
  assert.ok(first.swamp.every((n) => n > 25), `${first.swamp}`);
  assert.equal(first.pets[1], 0);
});

test('the Wurm brings one, two or three Grubs a round', () => {
  const seen = {};
  for (let seed = 1; seed < 60; seed += 1) for (const { name, cells } of swamp([{ id: 'renekton', cell: 8, level: 8, captain: true }], [asMet({ id: 'vile_wurm', cell: 8, level: 5 })], seed).beats) if (name === 'Grub') seen[cells.length] = (seen[cells.length] ?? 0) + 1;
  assert.deepEqual(Object.keys(seen), ['1', '2', '3']);
  assert.ok(seen[3] > 10, JSON.stringify(seen));
});

test('a hero who is down does not win because the Wurm falls after her, with a Grub still there', () => {
  let [seen, beaten] = [0, 0];
  for (let seed = 1; seed < 700; seed += 1) {
    const dying = ill({ poison: { amount: 9, power: 1 }, burn: { amount: 9, power: 1 } });
    const { beats, winner } = swamp([{ id: 'marinska', cell: 2, level: 4, captain: true, carry: { ...dying.carry, hp: 25 } }, { id: 'fruit_punch', cell: 8, level: 4, carry: { ...dying.carry, hp: 25 } }], [{ id: 'vile_wurm', cell: 8, level: 4, carry: { ...dying.carry, hp: 60 } }], seed);
    // Both were down in the same moment, and a Grub was not.
    const last = beats.at(-1).units;
    const before = beats.at(-2);
    const [hero, wurm] = ['marinska', 'vile_wurm'].map((id) => before.units.find((unit) => unit.id === id));
    if (!hero.fading || !wurm.fading || !before.units.some(({ id, alive }) => id === 'grub' && alive)) continue;
    seen += 1;
    beaten += Number(winner === 1);
    assert.ok(!last.find(({ id }) => id === 'marinska').alive);
  }
  assert.ok(seen > 3 && beaten === seen, `${beaten} of ${seen}`);
});

test('whatever Marinska has no need for, an ally gets half of', () => {
  let most = 0;
  for (let seed = 1; seed < 50; seed += 1) for (const { lances, hits, units } of swamp([{ id: 'marinska', cell: 2, level: 6, captain: true, carry: { charge: 100 } }, { id: 'ironback_badger', cell: 8, level: 12, carry: { hp: 400 } }], [7, 8, 9].map((cell) => ({ id: 'mire_man', cell, level: 4 })), seed).beats) {
    if (!lances) continue;
    const [her, ally] = ['a2', 'a8'].map((uid) => hits.find((hit) => hit.uid === uid)?.heal ?? 0);
    const harm = hits.filter(({ uid }) => uid.startsWith('b')).reduce((n, hit) => n + hit.damage, 0);
    if (!ally || her || units.find(({ uid }) => uid === 'a2').hp !== units.find(({ uid }) => uid === 'a2').maxHp) continue;
    most = Math.max(most, ally / harm);
  }
  // Half of what she draws out of them is hers, and half of that goes on.
  assert.ok(most > 0.2 && most < 0.27, `${most}`);
});

test('two tornadoes are one Stun Counter', () => {
  let twice = 0;
  for (let seed = 1; seed < 80; seed += 1) {
    const { beats } = swamp([{ id: 'garou', cell: 8, level: 3, captain: true }], [asMet({ id: 'hydra', cell: 8, level: 5 }), { id: 'mire_man', cell: 4, level: 5 }], seed);
    for (const round of new Set(beats.map((beat) => beat.round))) {
      const winds = beats.filter((beat) => beat.round === round && beat.name === 'Master of the Winds');
      for (const uid of ['b8', 'b4']) { const hits = winds.flatMap((beat) => beat.hits.filter((hit) => hit.uid === uid)); if (hits.length > 1) twice += 1; assert.ok(hits.filter(({ statuses }) => statuses.includes('counter') || statuses.includes('stun')).length <= 1); }
    }
  }
  assert.ok(twice > 10, `${twice}`);
});

test('what a Willow Wasp lays: 1 to 3 Wasplings when it is over, one for each stack when it is cleansed, and three more in the next fight', () => {
  const counts = new Set();
  for (let seed = 1; seed < 160; seed += 1) {
    const { beats } = swamp([{ id: 'renekton', cell: 8, level: 9, captain: true }, { id: 'ironback_badger', cell: 7, level: 9 }], [{ id: 'willow_wasp', cell: 5, level: 4, carry: { charge: 100 } }, { id: 'mire_man', cell: 8, level: 4 }], seed);
    beats.forEach((beat, i) => {
      if (beat.name !== 'Hatchlings') return;
      const [then, had] = [beats[i - 1].units, beats.slice(0, i).findLast(({ type }) => type !== 'roundEnd').units].map((units) => units.find(({ id }) => id === 'ironback_badger'));
      if (beats[i - 1].type === 'roundEnd' && then.alive && had.status.brood === 1) counts.add(beat.cells.length);
    });
  }
  assert.deepEqual([...counts].sort(), [1, 2, 3]);
  // Remielle cleans it off her neighbour, if it is the one debuff that she takes, and as many come out as there were stacks.
  let washed = 0;
  for (let seed = 1; seed < 200; seed += 1) {
    const { beats } = swamp([{ id: 'remielle', cell: 8, level: 5, captain: true }, { id: 'fuzzy', cell: 7, level: 9 }], [{ id: 'willow_wasp', cell: 5, level: 3, carry: { charge: 100 } }, { id: 'bog_bat', cell: 2, level: 3 }], seed);
    beats.forEach((beat, i) => {
      const brood = (at, uid) => beats[at].units.find((unit) => unit.uid === uid).status.brood ?? 0;
      const stacks = i && beat.name === 'Head Maid' && Math.max(...beat.hits.map(({ uid }) => (brood(i, uid) ? 0 : brood(i - 1, uid))));
      if (!stacks) return;
      washed += 1;
      const next = beats.slice(i + 1, i + 3).find(({ name }) => name === 'Hatchlings');
      assert.equal(next?.cells.length, stacks);
    });
  }
  assert.ok(washed > 5, `${washed}`);
  // It goes along to the next fight, and there it hatches in the first round.
  for (let seed = 1; seed < 12; seed += 1) {
    const { beats } = swamp([{ id: 'renekton', cell: 8, level: 6, captain: true }, { id: 'fuzzy', cell: 7, level: 5, ...ill({ brood: { amount: 2, power: 1 } }) }], [{ id: 'mire_man', cell: 8, level: 3 }], seed);
    const [first] = beats.filter(({ name }) => name === 'Hatchlings');
    assert.deepEqual([first.round, first.cells.length, first.cellSide, first.units.filter(({ id, side }) => id === 'waspling' && side === 1).length, first.units.find(({ id }) => id === 'fuzzy').status.brood], [1, T.BROOD_LATE, 1, T.BROOD_LATE, undefined]);
  }
});

test('Remielle washes one debuff off with all its stacks, and a pet next to her goes first (the owner, 1 January 2027)', () => {
  const sick = { toxic: { amount: 4, power: 1 }, bleed: { amount: 3, power: 1 } };
  const first = (own, seed) => {
    const { beats } = swamp(own, [{ id: 'mire_man', cell: 8, level: 1 }], seed);
    const i = beats.findIndex(({ name }) => name === 'Head Maid');
    const on = (beat, id) => beat.units.find((unit) => unit.id === id)?.status ?? {};
    return i < 0 || beats[i].round > 1 ? null : { was: (id) => on(beats[i - 1], id), now: (id) => on(beats[i], id) };
  };
  const gone = new Set();
  let cleaned = 0;
  for (let seed = 1; seed < 40; seed += 1) {
    // By herself: all 4 Toxic or all 3 Bleed, and never both.
    const alone = first([{ id: 'remielle', cell: 8, level: 9, captain: true, ...ill(sick) }], seed);
    const [was, now] = [alone.was('remielle'), alone.now('remielle')];
    const washed = Object.keys(was).filter((key) => isDebuff(key) && !now[key]);
    assert.equal(washed.length, 1);
    assert.ok(Object.keys(now).every((key) => now[key] === was[key]), 'the others keep all their stacks');
    gone.add(washed[0]);
    // With one debuff on the pet next to her and two on herself, it is the pet.
    const both = first([{ id: 'remielle', cell: 8, level: 9, captain: true, ...ill(sick) }, { id: 'fuzzy', cell: 5, level: 9, ...ill({ toxic: { amount: 4, power: 1 } }) }], seed);
    if (both && both.was('fuzzy').toxic) { assert.deepEqual(both.now('remielle'), both.was('remielle')); cleaned += 1; }
    // A pet that does not stand next to her has to wait.
    const far = first([{ id: 'remielle', cell: 9, level: 9, captain: true, ...ill(sick) }, { id: 'fuzzy', cell: 1, level: 9, ...ill({ toxic: { amount: 4, power: 1 } }) }], seed);
    if (far) assert.equal(far.now('fuzzy').toxic, far.was('fuzzy').toxic);
  }
  assert.ok(gone.has('toxic') && gone.has('bleed'), 'which of them is drawn');
  assert.ok(cleaned > 20, `${cleaned}`);
});

test('Deadly Last Whisper finds somebody more often than one draw would, and only its Toxic ticks', () => {
  let [all, hit] = [0, 0];
  for (let seed = 1; seed < 500; seed += 1) {
    const { beats } = swamp([{ id: 'renekton', cell: 8, level: 9, captain: true }, { id: 'fuzzy', cell: 7, level: 9, ...ill({ burn: { amount: 3, power: 1 } }) }, { id: 'peanut', cell: 9, level: 9 }], [{ id: 'snapdragon', cell: 8, level: 1 }, { id: 'mire_man', cell: 5, level: 3 }], seed);
    for (const beat of beats) if (beat.name === 'Deadly Last Whisper') { all += 1; const [struck] = beat.hits; if (struck) { hit += 1; assert.ok(!struck.statuses.includes('burn')); } }
  }
  // Three of nine cells are taken: 1 - (2/3)^2 of the time one of two draws has somebody in it.
  const share = hit / all;
  assert.ok(all > 200 && Math.abs(share - 5 / 9) < 0.08, `${hit} of ${all}`);
});

test('the Hydra drinks the toxic puddles in the column it bites, and heals', () => {
  let drunk = 0;
  for (let seed = 1; seed < 40; seed += 1) {
    const { beats } = swamp([{ id: 'renekton', cell: 8, level: 12, captain: true }, { id: 'ironback_badger', cell: 2, level: 12 }], [asMet({ id: 'hydra', cell: 8, level: 5 })], seed);
    beats.forEach((beat, i) => {
      if (beat.name !== 'Laps it up') return;
      const bite = beats.slice(0, i).findLast(({ type }) => type === 'impact');
      assert.ok(!bite.special && beat.cells.every((cell) => bite.cells.includes(cell)) && new Set(bite.cells.map(depthOf)).size === 1);
      assert.ok(!(beat.puddles ?? []).some(({ side, cell }) => side === 0 && beat.cells.includes(cell)), 'and they are gone');
      drunk += Number(beat.hits.some(({ heal }) => heal > 0));
    });
  }
  assert.ok(drunk > 3, `${drunk}`);
  assert.ok(CREATURES.hydra.passives.includes('king_of_the_swamps') && CREATURES.red_death.passives.includes('king_of_the_swamps'));
});

test('the Hydra, the Garden and the Wurm hit far harder where you meet them, and so do those Vex hunts', () => {
  for (const [id, had] of Object.entries({ hydra: 1.33 * 2, corpse_garden: 1.9 * 1.5, vile_wurm: 3.5 * 1.6 })) assert.ok(Math.abs(GIANTS[id].dealt - had) < 1e-9, id);
  for (const id of ['hydra', 'corpse_garden', 'vile_wurm', 'red_death', 'end_times']) {
    const { boss } = asMet({ id });
    assert.equal(boss.spc, 25, id);
    const beats = some(12, (seed) => swamp([{ id: 'renekton', cell: 8, level: 14, captain: true }], [asMet({ id, cell: 8, level: 5 })], seed).beats).flat();
    const rolls = beats.filter(({ charging, actor }) => charging && actor === 'b8').map(({ charging }) => Math.max(...charging.rolls ?? [charging.kept]));
    assert.ok(Math.max(...rolls) > unitDef(id).spc && Math.max(...rolls) <= boss.spc, `${id}: ${rolls}`);
  }
});

test('Beast Masters: only on level 4, with one of the three strongest pets, and two Strength for it', () => {
  let masters = 0;
  for (const level of [1, 2, 3, 4]) for (let seed = 1; seed < 400; seed += 1) {
    const { foes } = outlandTeam(level, 'hard', dice(seed));
    const [men, trophies] = [foes.filter(({ id }) => id === 'beast_master'), foes.filter(({ id }) => TROPHIES.includes(id))];
    assert.equal(men.length, trophies.length);
    assert.ok(level === 4 || !men.length);
    masters += men.length;
  }
  assert.ok(masters > 60, `${masters}`);
  for (const key of ['hp', 'atk', 'physDef', 'affDef', 'spc']) assert.ok(CREATURES.beast_master[key] > CREATURES.beast_tamer[key], key);
  assert.ok(TROPHIES.every((id) => ENEMIES[id]) && existsSync(new URL('../../../public/images/redux/units/beast_master.webp', import.meta.url)));
  let told = 0;
  for (let seed = 1; seed < 20; seed += 1) for (const beat of swamp([{ id: 'renekton', cell: 8, level: 9, captain: true }], [{ id: 'cerberus', cell: 8, level: 4 }, { id: 'beast_master', cell: 5, level: 4, carry: { charge: 100 } }], seed).beats) if (beat.type === 'impact' && beat.move.commands) { told += 1; assert.ok(beat.units.find(({ id }) => id === 'cerberus').status.strength >= 2); }
  assert.ok(told > 5);
});

test('a Contagion Strain adds the weaker strains more often', () => {
  const added = {};
  for (let seed = 1; seed < 260; seed += 1) {
    const { beats } = swamp([{ id: 'renekton', cell: 8, level: 14, captain: true }], [{ id: 'phage_contagion', cell: 2, level: 5, carry: { charge: 100 } }, { id: 'mire_man', cell: 8, level: 5, phage: 'phage_scourge' }], seed);
    const one = beats.flatMap(({ units }) => units).find(({ strains }) => strains?.length)?.strains[0];
    if (one) added[one] = (added[one] ?? 0) + 1;
  }
  assert.ok(added.phage_germ > added.phage_pandemic && added.phage_pandemic > added.phage_apocalypse, JSON.stringify(added));
});

test('the emblem of the fish: one of its own every round, at any square', () => {
  const flags = [emblemsOf(['fish', 'fish']), null];
  assert.equal(flags[0].flings.length, 2);
  const { beats } = swamp([{ id: 'renekton', cell: 8, level: 5, captain: true }], [{ id: 'ironback_badger', cell: 8, level: 5 }], 4, { emblems: flags });
  const thrown = beats.filter(({ name }) => name === 'Flying Fish');
  assert.ok(thrown.length >= 2 * (beats.at(-1).round - 1));
  for (const beat of thrown) { assert.ok(FISH.some(({ id }) => id === beat.fish) && beat.cellSide === 1 && holdFor(beat) > 900); assert.equal(beat.hits.length > 0, beat.cells[0] === beat.units.find(({ side }) => side === 1).cell); for (const { damage } of beat.hits) assert.ok(damage > 0 && damage < 60, `${damage}`); }
});

test('a mine starts to move when the wave is there, as fast as the wave', () => {
  let ridden = 0;
  for (let seed = 1; seed < 40; seed += 1) {
    const { beats } = swamp([{ id: 'renekton', cell: 8, level: 5, captain: true, carry: { charge: 100 } }], [{ id: 'mire_man', cell: 8, level: 5 }, { id: 'bog_bug', cell: 2, level: 5 }], seed);
    const rides = ridesOf(beats);
    beats.forEach((beat, i) => {
      if (beat.name !== 'Carried by the tide') return;
      const wave = beats.slice(0, i).findLastIndex(({ flow }) => flow);
      for (let k = wave; k <= i; k += 1) assert.deepEqual(rides.get(k).map(({ id, cell }) => [id, cell]), beat.mines.map(({ id, cell }) => [id, cell]), 'where it leaves them, from the wave on');
      for (const { id, ride } of rides.get(wave)) { const from = beats[wave].mines.find((mine) => mine.id === id).cell; assert.ok(Math.abs(ride.late - (BEFORE + waveAt(beats[wave].flow, from)) * WAVE_STEP) < 0.06); ridden += 1; }
    });
  }
  assert.ok(ridden > 10, `${ridden}`);
});

/* ── ON THE WAY ──────────────────────────────────────────────────── */

test('EXP is for everybody who went into the fight, also when they fell in it', () => {
  let fell = 0;
  for (let seed = 1; seed < 60 && fell < 3; seed += 1) {
    const run = runWith();
    const frail = { ...run, army: run.army.map((member) => (member.captain ? { ...member, level: 40 } : member.id === 'fuzzy' ? { ...member, hp: 1 } : member)) };
    const { run: after } = act(at(frail, null, 5, { kind: 'combat', stage: 'setup', gifts: {}, against: {}, herrings: [], puddles: [], foes: [{ id: 'mire_man', cell: 8, level: 3 }, { id: 'bog_bug', cell: 5, level: 3 }] }), 'fight', { seed }, dice(seed));
    if (after.army.find(({ id }) => id === 'fuzzy').alive || !after.here.result?.won) continue;
    fell += 1;
    assert.deepEqual(after.learned, { fuzzy: 2, syrup: 2, lovey: 2 });
  }
  assert.equal(fell, 3);
});

test('three fish, six with Cherry, the last one 1 time in 100, and never when the Koi asks', () => {
  assert.deepEqual([MEETS, water.begin(null).of, water.begin(SUPPORTS.cherry.angler).of], [3, 3, 6]);
  assert.match(SUPPORTS.cherry.says, /3 more fish/);
  assert.ok(!water.CALLED.includes('bramble_terror') && water.CALLED.length === FISH.length - 1);
  const asked = { ...at(runWith(), 'fishing_hole', 5), here: { kind: 'explore', id: 'fishing_hole', level: 2, stage: 'asks', fishing: { ...water.begin(null), nth: 1, step: 'fish', lure: 'none' } } };
  assert.throws(() => go(asked, 'fish', { id: 'bramble_terror' }));
  assert.equal(go(asked, 'fish', { id: 'kankerous_koi' }).here.fishing.on.fish, 'kankerous_koi');
  // Also with the lure that never brings the same fish twice in a row.
  for (const lure of ['none', 'seres_sapphire']) for (const prev of ['goop_guppy', 'kankerous_koi']) {
    const roll = dice(lure.length * 7 + prev.length);
    const bites = some(12000, () => go({ ...asked, here: { ...asked.here, fishing: { ...asked.here.fishing, step: 'landed', nth: 1, lure, prev } } }, 'reel', {}, roll).here.fishing.on?.fish).filter(Boolean);
    const share = bites.filter((id) => id === 'bramble_terror').length / bites.length;
    assert.ok(share > 0.006 && share < 0.014, `${lure} after ${prev}: ${share}`);
  }
});

test('now and then a treasure comes up instead of a fish, and more seldom an emblem, and that was that fish', () => {
  // Before the last of them: whatever comes now is the third.
  const line = at(runWith(), 'fishing_hole', 5, { stage: 'asks', fishing: { ...water.begin(null), nth: MEETS - 1, step: 'landed', lure: 'none', prev: 'goop_guppy' } });
  const caught = { plain: 0, treasure: 0, emblem: 0 };
  for (let seed = 1; seed < 6000; seed += 1) {
    const roll = dice(seed);
    const { run, show } = act(line, 'reel', {}, roll);
    const { hooked, nth } = show.water;
    const { fishing } = run.here;
    caught[hooked?.emblem ? 'emblem' : hooked ? 'treasure' : 'plain'] += 1;
    assert.equal(fishing.nth, MEETS, 'it counts either way');
    if (!hooked) { assert.ok(fishing.step === 'line' && fishing.on.fish); continue; }
    assert.deepEqual([fishing.step, fishing.on, nth, fishing.got], ['landed', null, MEETS, []], 'and no fish comes with it');
    if (hooked.emblem) assert.deepEqual(run.emblems, ['fish']); else assert.ok(hooked.loot.length && hooked.loot.every(({ item, n }) => item === 'exp' || run.haul[item] >= n));
    const end = go(run, 'reel', {}, roll);
    assert.equal(end.here.result.emblem, hooked.emblem);
    for (const { item } of hooked.loot ?? []) assert.ok(end.here.result.loot.some((one) => one.item === item));
    assert.deepEqual([end.here.result.caught, end.here.result.fished, end.here.result.others], [0, MEETS - 1, 1]);
  }
  // With one left, the next one comes right after it. And what the Koi calls is always a fish.
  const early = { ...line, here: { ...line.here, fishing: { ...line.here.fishing, nth: 1 } } };
  const first = some(400, (seed) => go(early, 'reel', {}, dice(seed))).find((run) => !run.here.fishing.on);
  assert.deepEqual([go(first, 'reel', {}, () => 50).here.fishing.nth, go(first, 'reel', {}, () => 50).here.fishing.step], [3, 'line']);
  assert.ok(some(300, (seed) => go({ ...line, here: { ...line.here, fishing: { ...line.here.fishing, step: 'fish', called: false } } }, 'fish', { id: 'goop_guppy' }, dice(seed))).every((run) => run.here.fishing.on.fish === 'goop_guppy'));
  const all = caught.plain + caught.treasure + caught.emblem;
  assert.ok(Math.abs(caught.treasure / all - HOOKED.treasure / 100) < 0.02 && caught.emblem > 5 && caught.emblem < caught.treasure, JSON.stringify(caught));
});

test('the merchant deals in what a chest can hold, and once in a blue moon he is five levels too kind', () => {
  const inChests = new Set(Object.values(TREASURES).flat(2).map(({ loot }) => loot));
  assert.ok(Object.keys(RATES).every((item) => inChests.has(item)) && !RATES.green_flower && !RATES.yellow_flower && !RATES.sigil);
  assert.equal(offerFor({ green_flower: 3 }, 'basic', () => 1), null);
  const kinds = {};
  for (let value = 1; value <= TRADER_DIE; value += 1) kinds[traderOf(value)] = (kinds[traderOf(value)] ?? 0) + 1;
  assert.deepEqual(kinds, { basic: 119, advanced: 60, rare: 19, great: 2 });
  const { worth, gives, to } = offerFor({ delc: 25 }, 'great', dice(2));
  assert.ok(Math.abs(gives - worth - 5) < 1e-9 && RATES[to] && TRADERS.great.more === 5);
});

test('whole Sigils are rare in a chest, and high ones hardly ever there', () => {
  const roll = dice(11);
  const found = some(60000, () => treasureOn(4, roll)[0]?.loot);
  const share = (item) => found.filter((one) => one === item).length / found.length;
  assert.ok(share('sigil') < share('delc') / 3 && share('high_sigil') < share('sigil') / 3 && share('high_sigil') > 0, `${share('delc')} ${share('sigil')} ${share('high_sigil')}`);
});

test('the poachers want two stacks, name a third for their pet, and an old run still has its one', () => {
  let seen = 0;
  for (let seed = 1; seed < 4000 && seen < 5; seed += 1) {
    const run = runWith({ zone: 4, next: 5, phase: 'zone', haul: { delc: 9, motes: 80, red_seed: 1, blue_seed: 2 }, fate: { 5: 'explore' }, here: { kind: 'explore', id: 'lucky_coin', stage: 'done', result: {} } });
    const { here } = go(run, 'go', {}, dice(seed));
    if (here.id !== 'poacher_camp') continue;
    seen += 1;
    const names = [...here.price.items, here.price.more].map(({ item }) => item);
    assert.deepEqual([here.price.items.length, new Set(names).size], [CAMP.wants, CAMP.sells]);
    assert.ok(!TROPHIES.includes(here.foes.find(({ holds }) => holds).holds.id) && here.foes.find(({ holds }) => holds).holds.level === here.level);
  }
  assert.equal(seen, 5);
  const old = mendRun({ ...at(runWith({ haul: { delc: 9 } }), 'poacher_camp', 5, { stage: 'asks', foes: [], price: { item: 'delc', n: 9 } }) });
  assert.deepEqual(go(old, 'pay').haul, {});
});

test('the way at the top knows how hard every fight was, and who stood there', () => {
  let run = { ...runWith(), fate: { 1: 'combat' } };
  run = go(run, 'embark', {}, dice(6));
  const [fight] = Object.values(run.fights);
  assert.deepEqual([fight.grade, fight.level, fight.name, fight.foes.length, fight.won], [run.here.grade, 1, run.here.name, run.here.foes.length, undefined]);
  const strong = { ...run, army: run.army.map((member) => ({ ...member, level: 60 })) };
  assert.equal(go(strong, 'fight', { seed: 2 }, dice(1)).fights[1].won, true);
});

test('champions and the fallen hero stand there themselves, instead of a question mark', () => {
  for (const [id, { champion, art }] of Object.entries(EXPLORES)) if (champion || id === 'fallen_banner') {
    assert.ok(!isMystery({ kind: 'explore', id }), id);
    assert.ok(existsSync(new URL(`../../../public/images/${champion ? 'adventure/items' : 'redux'}/${art}.webp`, import.meta.url)), art);
    if (champion) assert.equal(tierOf(id), 'high');
  }
  assert.deepEqual(['fishing_hole', 'sphinx'].map(tierOf), ['high', 'high']);
  assert.ok(PITY.high.step > PITY.medium.step);
  assert.notEqual(EMBLEMS.spirit.sign, 'distracted', 'that one is a question mark');
  for (const id of ['bribe_bag', 'smoke_bomb', 'forge_hammer', 'bandaid', 'itinerary']) assert.ok(existsSync(new URL(`../../../public${THINGS[id].art}`, import.meta.url)), id);
});

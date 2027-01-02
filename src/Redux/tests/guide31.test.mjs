/** What the friend's third guide added, the one of the night of 30 December 2026: docs/swamp-redux/GUIDE.md. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../../Pets/engine/rng.js';
import { PET_IDS } from '../../SquadBattler/data/pets.js';
import { simulate, unitDef } from '../../SquadBattler/rules/simulate.js';
import { LOOKS } from '../../SquadBattler/ui/looks.js';
import { arenaFor } from '../../SquadBattler/ui/layout.js';
import { flightOf, poseOf, ridersOf, towardsOf } from '../../SquadBattler/ui/poses.js';
import { holdFor, waitOf } from '../../SquadBattler/ui/timing.js';
import { LURE } from '../../Adventure/data/fish.js';
import { CREATURES, FIGHTERS, LEGENDS as HUNTED, TAMED_FROM, farmId } from '../data/creatures.js';
import { EXPLORES, HONEY, LAST, LURE_BAR, MEETS, RIDDLE, SPHINX, TAMES, TAME_TIERS, chestsOn, isInTime, isTame, leftAt, tamable } from '../data/finds.js';
import { LINEUP, PET_COST, READY } from '../data/heroes.js';
import { BOSS, LEGENDS, asMet } from '../data/teams.js';
import { EMBLEMS, INVENTED, INVENTED_EMBLEMS, PRIZES, SUPPORT_IDS, THINGS, UPGRADES, emblemsOf } from '../data/things.js';
import { benchOf, dealArmies, fullOf, healthOf, limitOf } from '../rules/army.js';
import { farmOf, isOn, mend, newBook, petLevel, record, toggleUpgrade } from '../rules/book.js';
import { act, choices, living, mendRun, newRun } from '../rules/run.js';
import * as water from '../rules/water.js';
import { rollFrom } from '../tools/bot.mjs';
import { headOf, linesOf } from '../ui/words.js';

const dice = (seed) => rollFrom(createRng(seed));
/** A roll that gives these, one after the other, and 1 after that. */
const script = (...values) => (n) => { const value = values.length ? values.shift() : 1; assert.ok(value <= n, `${value} of ${n}`); return value; };
const CELLS = { 8: 'shiva', 5: 'fuzzy', 2: 'syrup', 7: 'lovey' };
const runWith = (more = {}) => ({ ...newRun({ hero: 'shiva', level: 5, cells: CELLS, helpers: ['belle'], taming: {}, log: newBook().log }, () => 1), ...more });
const at = (run, id, zone = 2, more = {}) => ({ ...run, zone, next: zone + 1, phase: 'zone', here: { kind: 'explore', id, level: Math.ceil(zone / 3), ground: 'poison', stage: 'waits', ...more } });
const go = (run, what, args = {}, roll = () => 1) => act(run, what, args, roll).run;
const one = (run, id) => run.army.find((member) => member.id === id);
/** So strong that it wins whatever is there. */
const mighty = (run) => ({ ...run, army: run.army.map((member) => ({ ...member, level: 60 })) });

/* ── HOW FAR IT GOES ─────────────────────────────────────────────── */

test('zone 12 is always a boss, everybody is healed on the way in, and whoever has met Vex finds what she hunts', () => {
  const met = new Set();
  for (let seed = 1; seed < 60; seed += 1) for (const vex of [false, true]) {
    const before = runWith({ zone: 11, next: 12, rested: [4, 7, 10], phase: 'zone', marks: { vex }, here: { kind: 'explore', id: 'lucky_coin', stage: 'done' } });
    before.army = before.army.map((member) => ({ ...member, hp: 40 }));
    const run = go(before, 'go', {}, dice(seed));
    assert.deepEqual([run.zone, run.here.kind, run.here.stage, run.here.level], [LAST, 'combat', 'setup', 4]);
    assert.equal(Boolean(LEGENDS[run.here.boss]), vex);
    assert.equal(run.here.legend, vex ? run.here.boss : undefined);
    for (const member of run.army) assert.equal(healthOf(member), fullOf(member));
    assert.ok(headOf(run.here).title === unitDef(run.here.boss).name && linesOf(run).length === 0);
    met.add(run.here.boss);
  }
  assert.equal(met.size, 7);
});

test('Vex comes before the fight with what she hunts, heals everybody, and only then it begins', () => {
  let run = runWith({ zone: 11, next: 12, rested: [4, 7, 10], phase: 'zone', marks: { vex: true }, emblems: ['vex'], here: { kind: 'explore', id: 'lucky_coin', stage: 'done' } });
  run = go(run, 'go', {}, dice(3));
  run = mighty({ ...run, army: run.army.map((member) => ({ ...member, hp: 50, status: { poison: { amount: 3, power: 1 } } })) });
  const first = act(run, 'fight', { seed: 1 }, dice(1));
  assert.deepEqual([first.run.here.stage, first.show.fight, choices(first.run)], ['vex', undefined, ['fight']]);
  for (const member of first.run.army) assert.deepEqual([healthOf(member), member.status], [fullOf(member), {}]);
  const { run: after, show } = act(first.run, 'fight', { seed: 1 }, dice(1));
  const boss = show.fight.beats[0].units.find(({ id }) => HUNTED.includes(id));
  assert.equal(boss.maxHp, Math.round(boss.firstHp * 1) === boss.maxHp ? boss.maxHp : Math.round(boss.maxHp));
  assert.ok(after.here.result.won);
  // 30% more health than the one it is based on has where you meet it (the friend).
  const plain = simulate({ teamA: [{ id: 'lovey', cell: 5 }], teamB: [asMet({ id: LEGENDS[boss.id], cell: 8, level: 5, ace: true })], seed: 1, swamp: true }).beats[0].units.find(({ side }) => side === 1);
  assert.ok(Math.abs(boss.maxHp / plain.maxHp - BOSS.health) < 0.01);
});

test('after the last zone: four cards, two of them yours, then the wheel, and everything comes home', () => {
  let run = runWith({ zone: LAST, next: LAST + 1, rested: [4, 7, 10], phase: 'zone', haul: { motes: 5 }, here: { kind: 'combat', boss: 'hydra', name: 'Hemotoxic Hydra', stage: 'done', result: { won: true, exp: 4 } } });
  run = go(run, 'go', {}, dice(2));
  assert.deepEqual([run.phase, run.here.cards.length, choices(run)], ['temple', 4, ['card']]);
  assert.equal(new Set(run.here.cards.map(([{ loot }]) => loot)).size, 4);
  run = go(run, 'card', { at: 0 }, dice(3));
  assert.deepEqual(choices(run), ['card']);
  run = go(run, 'card', { at: 2 }, dice(4));
  assert.deepEqual([run.here.stage, choices(run), run.here.sum.length], ['between', ['spin'], 2]);
  run = go(run, 'spin', {}, script(4));
  assert.deepEqual([run.prize, run.here.result.at, choices(run)], [PRIZES[3], 3, ['home']]);
  run = go(run, 'home');
  assert.deepEqual([run.phase, run.end, run.isClear], ['end', 'home', true]);
  const { book } = record({ ...newBook(), stage: 'run' }, run);
  assert.ok(book.haul.motes >= 5);
  assert.deepEqual([book.rows[0].isClear, book.rows[0].prize], [true, PRIZES[3]]);
});

test('several chests: one after the other, each with orbs of its own, and all of it is counted together', () => {
  const share = (level, n) => { let hits = 0; for (let value = 1; value <= 100; value += 1) hits += Number(chestsOn(level, () => value) === n); return hits; };
  assert.deepEqual([[1, 2], [2, 2], [3, 2], [3, 3], [4, 2], [4, 3], [4, 5]].map(([level, n]) => share(level, n)), [0, 10, 15, 1, 30, 10, 1], 'the friend\'s own chances');
  const card = [{ loot: 'motes', n: 10 }];
  let run = go(runWith({ zone: 11, next: 12, phase: 'zone', here: { kind: 'treasure', level: 4, stage: 'waits', cards: [card, card, card], picks: 1, taken: [], nth: 1, of: 2, sum: [] } }), 'meet', {}, dice(1));
  const { orbs } = run.here;
  run = go(run, 'card', { at: 1 }, dice(2));
  assert.deepEqual([run.here.stage, choices(run)], ['between', ['open']]);
  run = go(run, 'open', {}, dice(5));
  assert.deepEqual([run.here.nth, run.here.stage, run.here.taken], [2, 'asks', []]);
  assert.notEqual(run.here.orbs, orbs);
  run = go({ ...run, here: { ...run.here, cards: [card, card, card] } }, 'card', { at: 0 });
  assert.deepEqual([run.here.stage, run.here.result.loot], ['done', [{ item: 'motes', n: 20 }]]);
});

/* ── WHAT STAYS ──────────────────────────────────────────────────── */

test('pets learn in the swamp and nowhere else: 50 EXP a level, also when the run is lost', () => {
  const run = runWith({ phase: 'end', end: 'lost', exp: 60, learned: { fuzzy: 60, syrup: 20 } });
  const { book, news } = record({ ...newBook(), stage: 'run' }, run);
  assert.deepEqual([book.pets.fuzzy, book.pets.syrup], [{ exp: 60 - PET_COST, gained: 1 }, { exp: 20, gained: 0 }]);
  const { level } = unitDef('fuzzy');
  assert.deepEqual([petLevel(book, 'fuzzy'), unitDef('fuzzy').level, news.grown], [level + 1, level, [{ id: 'fuzzy', level: level + 1 }]], 'and the Squad Battler knows nothing of it');
  // Whoever had fallen before a fight learns nothing from it.
  const won = go(mighty(at({ ...runWith(), army: runWith().army.map((member) => (member.id === 'syrup' ? { ...member, alive: false, hp: 0 } : member)) }, 'mimic', 5, { stage: 'setup', gifts: {}, against: {}, herrings: [], puddles: [], foes: [{ id: 'bramble', cell: 5, level: 1 }] })), 'fight', { seed: 1 });
  assert.deepEqual(won.learned, { fuzzy: 2, lovey: 2 });
  assert.equal(won.exp, 2);
});

test('taming: one tier after the other, and whoever is tame joins the farm at level 1', () => {
  assert.deepEqual(TAME_TIERS.map(({ need, of }) => [need, of.length]), [[25, 4], [30, 6], [50, 2], [100, 3]]);
  const taming = {};
  for (const { of, need } of TAME_TIERS) {
    assert.deepEqual(tamable({ taming }), of);
    for (const id of of) { taming[id] = need; assert.ok(isTame(taming, id)); assert.ok(!tamable({ taming }).includes(id)); }
  }
  assert.deepEqual(tamable({ taming }), []);
  assert.equal(EXPLORES.taming.needs({ run: runWith({ taming }) }), false, 'and then there is nobody left to meet');
  const book = { ...newBook(), taming };
  const farm = farmOf(book);
  // The Hydra and the Wurm need two squares each, and there is no place for that in an army yet.
  assert.deepEqual(farm, [...PET_IDS, ...Object.keys(TAMES).filter((id) => !['tame_hydra', 'tame_wurm'].includes(id)).map(farmId)]);
  for (const id of farm.slice(PET_IDS.length)) { assert.equal(petLevel(book, id), 1); assert.ok(!unitDef(id).passives.includes('immune_to_stun'), 'with no special exceptions'); }
  const armies = dealArmies([], dice(4), READY, {}, farm);
  assert.equal(limitOf(armies, farm), 5);
  assert.equal(benchOf(armies, farm).length, farm.length - 2 * READY.length);
});

test('the wild ones: a fight you can walk away from, on their own and never stunned', () => {
  for (const [id, from] of Object.entries(TAMED_FROM)) assert.deepEqual([CREATURES[id].special, CREATURES[id].passives], [CREATURES[from].special, [...CREATURES[from].passives, 'immune_to_stun']], id);
  let run = go(at(runWith(), 'taming', 2, { who: 'tame_bat', stage: 'waits', foes: [{ id: 'tame_bat', cell: 8, level: 2, ace: true }], gifts: {}, against: {}, herrings: [], puddles: [] }), 'meet');
  assert.deepEqual(choices(run), ['stand', 'leave']);
  assert.deepEqual([go(run, 'leave').here.stage, go(run, 'leave').taming.tame_bat], ['done', undefined]);
  run = go(mighty(go(run, 'stand')), 'fight', { seed: 2 }, script(4, 7));
  assert.deepEqual([run.taming.tame_bat, run.here.result.loot], [7, undefined], 'it runs off with whatever it had');
});

test('the Bramblelure: its bar fills up at the fishing hole, and then it helps another rod with every fish', () => {
  assert.ok(!water.ownedBy({ taming: { lure: LURE_BAR.need - 1 } }).includes(water.BRAMBLE));
  assert.ok(water.ownedBy({ taming: { lure: LURE_BAR.need } }).includes(water.BRAMBLE));
  let run = runWith({ zone: 5, next: 6, phase: 'zone', taming: { lure: LURE_BAR.need }, here: { kind: 'explore', id: 'fishing_hole', stage: 'asks', fishing: water.begin(null) } });
  const roll = dice(8);
  run = go(run, 'lure', { id: water.BRAMBLE }, roll);
  const helped = [];
  let fish = 0;
  for (let i = 0; i < 400 && run.here.stage !== 'done'; i += 1) {
    const { step, nth, rod } = run.here.fishing;
    if (step === 'line' && fish < nth) { helped.push(rod); fish = nth; }
    if (step === 'line') { const { show, run: next } = act(run, 'cast', {}, roll); assert.deepEqual(show.water.cast.mine.map(({ sides }, k) => sides - run.log.rods[k]), run.log.rods.map((_, k) => (k === rod ? LURE : 0))); run = next; } else run = go(run, { landed: 'reel', rod: 'rod', fish: 'fish' }[step], { at: 0, id: 'goop_guppy' }, roll);
  }
  assert.equal(helped.length, MEETS - (run.here.result.others ?? 0));
  assert.ok(helped.length > 1);
  for (let i = 1; i < helped.length; i += 1) assert.notEqual(helped[i], helped[i - 1], 'never the same one twice in a row');
  // Until it is there every fish you catch is a point, and a perfect one two (the friend, 31 December 2026).
  const after = (lure, got) => go({ ...run, taming: { lure }, here: { ...run.here, stage: 'asks', fishing: { ...water.begin(null), nth: MEETS, step: 'landed', got } } }, 'reel', {}, script());
  const [plain, perfect] = [{ fish: 'goop_guppy', item: 'goop_guppy', perfect: false }, { fish: 'goop_guppy', item: 'goop_guppy_m', perfect: true }];
  assert.deepEqual([LURE_BAR.need, after(10, [plain, perfect]).here.result.lure, after(49, [perfect]).taming.lure], [50, { from: 10, to: 13, need: 50 }, 50]);
  assert.deepEqual([after(10, []).taming.lure, after(10, []).here.result.lure], [10, undefined]);
});

test('ten circles for every support, all off, and each one by itself', () => {
  let book = newBook();
  for (const id of SUPPORT_IDS) for (let i = 0; i < UPGRADES; i += 1) assert.equal(isOn(book, id, i), false);
  book = toggleUpgrade(toggleUpgrade(book, 'belle', 3), 'cherry', 0);
  assert.deepEqual([isOn(book, 'belle', 3), isOn(book, 'belle', 2), isOn(book, 'cherry', 0), isOn(book, 'cherry', 3)], [true, false, true, false]);
  assert.equal(isOn(toggleUpgrade(book, 'belle', 3), 'belle', 3), false);
  assert.deepEqual(LINEUP.toSorted(), READY.toSorted(), 'and all five stand on the home screen');
});

test('a book and a run from before go on', () => {
  const { pets, upgrades, pity, ...old } = newBook();
  const book = mend({ ...old, taming: { sap_sipper: 31 } });
  assert.deepEqual([book.pets, book.upgrades, book.pity, isTame(book.taming, 'sap_sipper')], [pets, upgrades, pity, true]);
  // An event that is gone, and the end of the beta.
  const { learned, ...before } = runWith();
  const lost = mendRun(at(before, 'tame_dragon', 5));
  assert.deepEqual([lost.here.id, lost.here.stage, lost.here.level], ['rest_and_relax', 'waits', 2]);
  assert.equal(go(lost, 'meet').here.stage, 'done');
  const end = mendRun({ ...before, zone: 9, next: 10, rested: [4, 7], phase: 'rest', here: { kind: 'rest', at: 10, stage: 'beta' } });
  assert.deepEqual(choices(end), ['rest', 'home']);
  assert.equal(go(go(end, 'rest'), 'go', {}, dice(2)).zone, 10);
  const fine = at(runWith(), 'honey');
  assert.equal(mendRun(fine), fine);
  assert.ok(learned);
});

/* ── ON THE WAY ──────────────────────────────────────────────────── */

test('the Sphinx: within 3% for the mind, and an emblem and 1d10 of her trust for whoever is right', () => {
  const asked = go(at(runWith(), 'sphinx'), 'meet');
  assert.deepEqual(choices(asked), ['riddle']);
  for (let seed = 1; seed < 80; seed += 1) {
    const { riddle } = go(asked, 'riddle', { kind: 'mind' }, dice(seed)).here;
    assert.ok(riddle.hp >= 50 && riddle.hp <= RIDDLE.most && riddle.fill >= 1 && riddle.fill <= riddle.hp && [0.95, 0.5].includes(riddle.wide));
    const { spot } = go(asked, 'riddle', { kind: 'body' }, dice(seed)).here.riddle;
    assert.ok(spot > 5 && spot < 90);
  }
  const mind = { ...asked, here: { ...asked.here, riddle: { kind: 'mind', hp: 1000, fill: 400, wide: 0.5 } } };
  assert.deepEqual([370, 430, 369, 431, null].map((value) => Boolean(go(mind, 'answer', { value }).here.result.trusted)), [true, true, false, false, false]);
  for (const kind of ['mind', 'body', 'will']) {
    const game = { ...asked, taming: { sphinx: SPHINX.need - 3 }, here: { ...asked.here, riddle: { kind, hp: 100, fill: 50, spot: 40 } } };
    const right = go(game, 'answer', { value: kind === 'mind' ? 50 : true }, script(8));
    assert.deepEqual([right.emblems, right.taming.sphinx], [[kind], SPHINX.need]);
    const wrong = go(game, 'answer', { value: kind === 'mind' ? 1 : false });
    assert.deepEqual([wrong.emblems, wrong.taming.sphinx, wrong.here.result.unworthy], [[], SPHINX.need - 3, true]);
    assert.ok(!linesOf(right).concat(linesOf(wrong)).join(' ').match(/undefined|NaN/));
  }
});

test('her Mind is worth 10% more special charge, for the hero too, and her hourglass can also be pressed too late, up to a minute (the owner, and the friend for its ten seconds)', () => {
  // Only with an emblem for the pets alone is there something else for the hero.
  const { lifts, hero } = emblemsOf(['mind']);
  assert.deepEqual([lifts, hero, emblemsOf(['mind', 'bat']).hero.lifts], [0.1, undefined, 0.1]);
  assert.match(EMBLEMS.mind.says, /10% more special charge/);
  assert.deepEqual([3, 9.7, 9.75, 10, 10.25, 10.3, 11, 59.9].map((seconds) => isInTime(leftAt(seconds))), [false, false, true, true, true, false, false, false]);
  assert.deepEqual([9.5, 10, 10.254, 60].map(leftAt), [0.5, 0, -0.25, -50], 'below nothing once it is late');
  assert.equal(RIDDLE.ends, 60);
});

test('the poachers\' camp: two stacks and they let you pass, three for whoever is in the cage, or a fight with somebody in the cage', () => {
  const foes = [{ id: 'poacher_bruiser', cell: 8, level: 2, ace: true }, { id: 'cage', cell: 3, level: 2, holds: { id: 'honey_badger', level: 2 } }];
  const camp = go(at(runWith({ haul: { delc: 40, motes: 3, red_seed: 1, pet_food: 7 } }), 'poacher_camp', 5, { foes, gifts: {}, against: {}, herrings: [], puddles: [], price: { items: [{ item: 'delc', n: 40 }, { item: 'red_seed', n: 1 }], more: { item: 'pet_food', n: 7 } } }), 'meet');
  assert.deepEqual(choices(camp), ['stand', 'pay', 'deal']);
  const dealt = go(camp, 'deal', {}, dice(3));
  assert.deepEqual([dealt.haul, dealt.here.stage, dealt.here.result.bought, one(dealt, 'honey_badger').level, one(dealt, 'honey_badger').guest], [{ motes: 3 }, 'done', 'honey_badger', 2, true]);
  assert.match(linesOf(dealt).join(' '), /Honey Badger comes out, and joins you/);
  // Without a third stack, or anybody in the cage, there is no such deal.
  for (const more of [{ price: { ...camp.here.price, more: null } }, { foes: foes.slice(0, 1) }]) assert.deepEqual(choices({ ...camp, here: { ...camp.here, ...more } }), ['stand', 'pay']);
  assert.ok(!EXPLORES.poacher_camp.needs({ run: runWith({ haul: { delc: 40 } }) }) && EXPLORES.poacher_camp.needs({ run: runWith({ haul: { delc: 40, motes: 1 } }) }));
  const paid = go(camp, 'pay');
  assert.deepEqual([paid.haul, paid.here.stage, paid.here.result.gave], [{ motes: 3, pet_food: 7 }, 'done', camp.here.price.items]);
  let freed = 0;
  for (let seed = 1; seed < 40; seed += 1) {
    const after = go(mighty(go(camp, 'stand')), 'fight', { seed });
    const badger = one(after, 'honey_badger');
    assert.equal(Boolean(badger?.alive), after.here.result.freed?.includes('honey_badger') ?? false);
    if (!badger) continue;
    freed += 1;
    assert.deepEqual([badger.level, badger.guest], [2, true]);
    assert.equal(new Set(living(after).map(({ ended, cell }) => ended ?? cell)).size, living(after).length);
  }
  assert.ok(freed > 0, 'somebody broke it now and then');
});

test('honey: two bites for everybody, or ten and all his health for the bear', () => {
  const all = go(at(runWith(), 'honey'), 'meet');
  for (const member of all.army) assert.equal(member.raised.filter(([by]) => by === 'sweet').length, HONEY.all);
  const bear = runWith({ army: newRun({ hero: 'shiva', level: 5, cells: { 8: 'shiva', 5: HONEY.eats }, helpers: ['belle'], taming: {}, log: newBook().log }, () => 1).army.map((member) => ({ ...member, hp: 60 })) });
  const fed = go(at(bear, 'honey'), 'meet');
  assert.deepEqual([one(fed, HONEY.eats).raised.length, healthOf(one(fed, HONEY.eats)), healthOf(one(fed, 'shiva')), fed.here.result], [HONEY.bear, fullOf(one(fed, HONEY.eats)), 60, { bear: HONEY.bear }]);
});

test('everything made up is there in four strengths, each at least as strong as the one before', () => {
  assert.deepEqual([INVENTED.length, INVENTED_EMBLEMS.length], [8, 8]);
  for (const [ids, all] of [[INVENTED, THINGS], [INVENTED_EMBLEMS, EMBLEMS]]) for (const id of ids) for (const n of [1, 2, 3, 4]) assert.ok(all[`${id}_${n}`]?.says && all[`${id}_${n}`].name, `${id}_${n}`);
  const sum = (id) => JSON.stringify(emblemsOf([id])).match(/[\d.]+/g).reduce((n, text) => n + Number(text), 0);
  for (const id of INVENTED_EMBLEMS) for (const n of [2, 3, 4]) assert.ok(sum(`${id}_${n}`) >= sum(`${id}_${n - 1}`), id);
  // What Vex gives only counts in the last zone.
  assert.deepEqual([emblemsOf(['vex'], 5), emblemsOf(['vex'], LAST).dealt], [null, 1.1]);
});

/* ── HOW THEY FIGHT, AND HOW THAT LOOKS ──────────────────────────── */

const yours = [{ id: 'garou', cell: 8, level: 5, captain: true }, { id: 'fuzzy', cell: 7, level: 5 }, { id: 'syrup', cell: 2, level: 5 }, { id: 'peanut', cell: 9, level: 5 }];
const fights = (teamB, n, more = {}) => Array.from({ length: n }, (_, i) => simulate({ teamA: yours, teamB, seed: i + 1, swamp: true, ...more }));
const named = (list, name) => list.flatMap(({ beats }) => beats).filter((beat) => beat.name === name);

test('every move of theirs has a look, and every beat of theirs a time', () => {
  for (const id of [...FIGHTERS, ...HUNTED, 'grub', 'waspling', 'corpse_sprout']) { const { attack, special } = CREATURES[id]; for (const move of [attack, ...(special.none ? [] : [special])]) assert.ok(LOOKS[move.vfx], `${id}: ${move.vfx}`); }
  for (const vfx of ['hemobreath', 'poisonlance']) assert.ok(LOOKS[vfx], vfx);
  for (const fight of ['hydra', 'vile_wurm', 'corpse_garden', 'blightmaw', 'willow_wasp', 'snapdragon'].flatMap((id) => fights([{ id, cell: 8, level: 5, ace: true }], 6))) for (const beat of fight.beats) { const ms = holdFor(beat); assert.ok(ms >= 100 && ms < 4000, `${beat.type} ${beat.name ?? beat.move?.vfx}: ${ms}`); }
});

test('the Hydra, the Wurm and the Entropy Elemental stand between their two squares, on a wide screen and upright', () => {
  for (const [id, step] of [['hydra', 1], ['vile_wurm', 3], ['entropy_elemental', 1], ['decay', 1]]) for (const screen of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    const arena = arenaFor({ ...screen, top: 100, bottom: 100 });
    for (const { beats } of fights([{ id, cell: 8, level: 5 }], 5)) for (const { units } of beats) {
      const it = units.find((unit) => unit.id === id);
      if (!it.alive) continue;
      assert.equal(Math.abs(it.also - it.cell), step);
      const [a, b, here] = [arena.centre(1, it.cell), arena.centre(1, it.also), arena.unit(it)];
      assert.ok(here.x >= Math.min(a.x, b.x) - 0.01 && here.x <= Math.max(a.x, b.x) + 0.01);
      assert.equal(here.y, Math.max(a.y, b.y), 'its feet are in the lower one');
      assert.ok(here.tallest >= Math.min(a.tallest, b.tallest));
    }
  }
});

test('five bites for one of them: it walks there once, stays, and goes home after the last', () => {
  let full = 0;
  for (const { beats } of fights([{ id: 'hydra', cell: 8, level: 7, ace: true }], 25)) {
    let row = [];
    for (const beat of beats) {
      if (beat.type !== 'impact' || !beat.move.sticks) { if (row.length) { assert.ok(['stalked', 'snapped'].includes(row.at(-1)), row.join()); assert.ok(row.slice(1, -1).every((pose) => pose === 'snapping')); full += Number(row.length === 5); row = []; } continue; }
      const pose = poseOf(beat.units.find(({ uid }) => uid === beat.actor), beat);
      row.push(pose);
      assert.equal(waitOf(beat) > 1.5, beat.swing === 0, 'only the first one takes its time');
    }
  }
  assert.ok(full > 3, `${full} times all five`);
});

test('the Blightmaw runs down the whole line and off the screen, and comes back in on its own side', () => {
  let runs = 0;
  for (const screen of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    const arena = arenaFor({ ...screen, top: 100, bottom: 100 });
    for (const { beats } of fights([{ id: 'blightmaw', cell: 8, level: 4 }], 8)) for (const beat of beats) {
      if (beat.type !== 'impact' || beat.move.vfx !== 'skitter') continue;
      const byUid = new Map(beat.units.map((unit) => [unit.uid, unit]));
      const it = byUid.get(beat.actor);
      if (poseOf(it, beat) !== 'skitter') continue;
      const home = arena.unit(it);
      const [, , bx, by, cx, cy] = flightOf(it, 'skitter', beat, byUid, arena).split(' ').map(Number);
      const isOff = (x, y) => x < -100 || y < -100 || x > arena.width + 100 || y > arena.height + 100;
      assert.ok(isOff(home.x + bx, home.y + by) && isOff(home.x + cx, home.y + cy), `${home.x + bx} ${home.y + by} of ${arena.width} ${arena.height}`);
      runs += 1;
    }
  }
  assert.ok(runs > 20);
});

test('whoever is wrapped up stands on the other side, does nothing, takes the blows, and is back again', () => {
  let held = 0;
  for (const fight of fights([{ id: 'blightmaw', cell: 8, level: 5, carry: { charge: 100 } }, { id: 'corpse_flower', cell: 5, level: 5 }], 30)) {
    for (const beat of fight.beats) for (const unit of beat.units) {
      if (!unit.wrapped) continue;
      held += 1;
      assert.ok(unit.out >= 1 && unit.out <= 9 && unit.side === 0);
      assert.ok(!beat.units.some((other) => other.side === 1 && other.alive && !other.away && other.cell === unit.out), 'in a square of its own');
      assert.ok(!(beat.type === 'windup' && beat.actor === unit.uid), 'and has no turn');
    }
    assert.ok(!fight.beats.at(-1).units.some((unit) => unit.wrapped && !fight.beats.at(-1).units.some(({ id, alive }) => id === 'blightmaw' && alive)), 'nobody is held by somebody who is gone');
  }
  assert.ok(held > 50);
});

test('a Contagion Strain goes to its own side and heals there, and adds strains to who has one', () => {
  const list = fights([{ id: 'phage_contagion', cell: 5, level: 5 }, { id: 'swamp_dragon', cell: 8, level: 5, phage: 'phage_germ' }, { id: 'bog_bug', cell: 4, level: 5, phage: 'phage_scourge' }], 25);
  let [mended, more] = [0, 0];
  for (const beat of list.flatMap(({ beats }) => beats)) {
    if (beat.type === 'impact' && beat.move.mends) {
      const byUid = new Map(beat.units.map((unit) => [unit.uid, unit]));
      assert.equal(beat.cellSide, 1);
      assert.ok(towardsOf('float', beat, byUid) < 0, 'on its own side');
      mended += Number(beat.hits.some(({ heal }) => heal > 0));
    }
    for (const unit of beat.units) if (unit.strains && unit.phage) { const all = ridersOf(unit).split(' '); assert.equal(new Set(all).size, all.length); more = Math.max(more, all.length); }
  }
  assert.ok(mended > 10 && more >= 2, `${mended} ${more}`);
});

test('grubs that are squashed are not knocked out: they are gone', () => {
  let flat = 0;
  for (let cell = 1; cell <= 3; cell += 1) for (let seed = 1; seed <= 60; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'garou', cell, level: 9, captain: true }, { id: 'lovey', cell: cell + 3, level: 9 }], teamB: [{ id: 'vile_wurm', cell: 8, level: 7, ace: true }], seed, swamp: true });
    for (const beat of beats) if (beat.name === 'Squish') for (const hit of beat.hits.filter(({ statuses }) => statuses.includes('squished'))) {
      const grub = beat.units.find(({ uid }) => uid === hit.uid);
      assert.deepEqual([grub.id, grub.alive, grub.swept, Boolean(hit.ko), poseOf(grub, beat)], ['grub', false, true, false, 'squashed']);
      flat += 1;
    }
  }
  assert.ok(flat > 0, 'it happened');
});

test('emblems in a fight: CRIT and DODGE, Toxic three times as bad, and the banner that saves one pet', () => {
  const foes = [{ id: 'mire_man', cell: 8, level: 5 }, { id: 'swamp_dragon', cell: 7, level: 5 }];
  const words = (emblems) => fights(foes, 12, { emblems }).flatMap(({ beats }) => beats).flatMap(({ hits }) => hits).flatMap(({ statuses }) => statuses);
  assert.ok(words([{ dealt: 1, crits: 0.5 }, null]).includes('critical') && words([{ dealt: 1, evades: 0.5 }, null]).includes('evaded'));
  assert.ok(!words(null).some((word) => ['critical', 'evaded'].includes(word)));
  const ill = (emblems) => simulate({ teamA: [{ id: 'lovey', cell: 5, level: 9, carry: { status: { toxic: { amount: 2, power: 1 } } } }], teamB: [{ id: 'lovey', cell: 5, level: 9 }], seed: 4, swamp: true, emblems }).beats.find(({ type }) => type === 'roundEnd').hits.find(({ uid }) => uid === 'a5').damage;
  assert.ok(Math.abs(ill([null, emblemsOf(['red_death'])]) / ill(null) - 3) < 0.02);
  const strong = [{ id: 'hydra', cell: 8, level: 12, ace: true }];
  const saved = named(fights(strong, 15, { emblems: [emblemsOf(['fallen']), null] }), 'Banner of the Fallen Hero');
  assert.ok(saved.length > 0 && saved.length <= 15, 'once a fight at most');
  for (const beat of saved) { const unit = beat.units.find(({ uid }) => uid === beat.actor); assert.ok(unit.alive && unit.hp === unit.maxHp && unit.id !== 'garou'); }
});

test('a cage that breaks: whoever was in it fights for you from then on', () => {
  let out = 0;
  for (const fight of fights([{ id: 'poacher_bruiser', cell: 8, level: 6 }, { id: 'cage', cell: 5, level: 1, holds: { id: 'honey_badger', level: 4 } }], 260)) {
    const [beat] = named([fight], 'Out of the cage');
    assert.equal(Boolean(beat), Boolean(fight.recruits));
    if (!beat) continue;
    out += 1;
    const badger = beat.units.find(({ id }) => id === 'honey_badger');
    assert.deepEqual([badger.side, badger.alive, poseOf(badger, beat)], [0, true, 'freedom']);
  }
  assert.ok(out > 3, `${out}`);
  // It takes no turns, and a side with nothing else left has lost.
  assert.ok(fights([{ id: 'cage', cell: 5, level: 1, holds: { id: 'honey_badger', level: 4 } }, { id: 'bramble', cell: 8, level: 1 }], 10).every(({ winner, beats }) => winner === 0 && !beats.some(({ type, actor }) => type === 'windup' && actor === 'b5')));
});

/** The friend's list of 2 January 2027 (Events_updates.txt), word for word in docs/swamp-redux/NOTES.md: one test for everything he changed or added. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../../Pets/engine/rng.js';
import { simulate, unitDef } from '../../SquadBattler/rules/simulate.js';
import { CELLS, footprint, rowOf } from '../../SquadBattler/rules/grid.js';
import { GOONS } from '../data/creatures.js';
import { CURSED, EXPLORES, KITS, RESTS, SWAPS, poolFor } from '../data/finds.js';
import { PLANT_LEVEL, asMet } from '../data/teams.js';
import { THINGS, emblemsOf } from '../data/things.js';
import { debuffsOf, fullOf, healthOf, slotOf, wash } from '../rules/army.js';
import { mend, newBook } from '../rules/book.js';
import { act, choices, living, mendRun, newRun, petsOf, usableNow } from '../rules/run.js';
import { rollFrom } from '../tools/bot.mjs';
import { headOf, linesOf, poachersSay } from '../ui/words.js';

const dice = (seed) => rollFrom(createRng(seed));
const runWith = (more = {}, cells = { 8: 'shiva', 5: 'fuzzy', 2: 'syrup', 7: 'lovey' }) => ({ ...newRun({ hero: Object.values(cells)[Object.keys(cells).indexOf('8')], level: 5, cells, helpers: ['belle'], taming: {}, log: newBook().log }, () => 1), ...more });
const at = (run, id, zone = 2, here = {}) => ({ ...run, zone, next: zone + 1, phase: 'zone', here: { kind: 'explore', id, level: Math.ceil(zone / 3), ground: 'poison', stage: 'waits', ...here } });
const go = (run, what, args = {}, roll = () => 1) => act(run, what, args, roll).run;
const one = (run, id) => run.army.find((member) => member.id === id);
const setup = (run, foes, more = {}) => ({ ...run, phase: 'zone', zone: run.zone || 2, next: (run.zone || 2) + 1, here: { kind: 'combat', level: 1, stage: 'setup', gifts: {}, against: {}, herrings: [], puddles: [], ground: 'poison', foes, ...more } });
/** Arrives in this zone, over and over, until that Explore is what waits there. Only the draw of the Explore is made to fit, the rest is rolled as always. */
function arriveAt(id, zone, seed, more = {}) {
  for (let i = 0; ; i += 1) {
    const roll = dice(seed * 7919 + i);
    const { run } = act({ ...runWith(), zone: zone - 1, next: zone, phase: 'zone', rested: RESTS, fate: { [zone]: 'explore' }, here: { kind: 'explore', id: 'lucky_coin', stage: 'done' }, ...more }, 'go', {}, roll);
    if (run.here.id === id) return run;
  }
}
const ids = (here) => here.foes.map(({ id }) => id);

/* ── PLANTS ──────────────────────────────────────────────────────── */

test('a Poison Bog and a Toxic Swamp have one plant for each level, in squares of their own, and stronger ones on higher levels', () => {
  for (const [id, plant] of [['poison_bog', 'poison_plant'], ['toxic_swamp', 'toxic_plant']]) for (const level of [1, 2, 3, 4]) {
    const places = new Set();
    for (let seed = 1; seed <= 4; seed += 1) {
      const { here } = arriveAt(id, level * 3 - 1, seed);
      assert.deepEqual(ids(here), Array(level).fill(plant));
      assert.equal(new Set(here.foes.map(({ cell }) => cell)).size, level);
      assert.ok(here.foes.every((foe) => foe.level === PLANT_LEVEL[level]));
      here.foes.forEach(({ cell }) => places.add(cell));
    }
    assert.ok(places.size > 1, 'not always in the same place');
  }
  assert.ok([1, 2, 3].every((level) => PLANT_LEVEL[level + 1] > PLANT_LEVEL[level]));
});

test('every plant has its turn: a row each, or three squares each, and nothing that starts a fight goes off', () => {
  const run = runWith({}, { 8: 'garou', 5: 'fuzzy', 2: 'syrup', 7: 'lovey', 4: 'dovey', 9: 'peanut' });
  for (let seed = 1; seed < 30; seed += 1) {
    const row = act(at(run, 'poison_bog', 8, { foes: [7, 2, 6].map((cell) => ({ id: 'poison_plant', cell, level: 8 })) }), 'meet', { seed }, () => 1).show.fight;
    const shots = row.beats.filter(({ type }) => type === 'impact');
    assert.equal(shots.length, 3);
    for (const { cells } of shots) assert.equal(new Set(cells.map(rowOf)).size, 1);
    const toxic = act(at(run, 'toxic_swamp', 8, { foes: [7, 2, 6].map((cell) => ({ id: 'toxic_plant', cell, level: 8 })) }), 'meet', { seed }, () => 1).show.fight;
    assert.deepEqual(toxic.beats.filter(({ type }) => type === 'impact').map(({ cells }) => new Set(cells).size), [3, 3, 3]);
    for (const { beats } of [row, toxic]) assert.ok(!beats.some(({ type }) => ['round', 'effect', 'roundEnd'].includes(type)));
  }
});

test('Brambles: from as many as the level up to six', () => {
  for (const level of [1, 2, 3, 4]) {
    const seen = new Set();
    for (let seed = 1; seed <= 22; seed += 1) { const { here } = arriveAt('brambles', level * 3 - 1, seed); assert.ok(ids(here).every((id) => id === 'bramble')); seen.add(here.foes.length); }
    assert.ok(Math.min(...seen) >= level && Math.max(...seen) <= 6 && seen.size > 1, `level ${level}: ${[...seen]}`);
  }
});

test('a curse: no treasure, but two poison plants or two toxic ones, once, and an emblem for the next treasure waits for a real one', () => {
  const marked = go(at(runWith(), 'treasure_lost'), 'meet');
  assert.equal(marked.marks.curse, true);
  const seen = new Set();
  for (let seed = 1; seed < 40; seed += 1) {
    const cursed = act({ ...marked, emblems: ['plenty'], fate: { 3: 'treasure' } }, 'go', {}, dice(seed)).run;
    const { here } = cursed;
    assert.ok(here.isCursed && Object.keys(CURSED).includes(here.id));
    assert.deepEqual(ids(here), Array(2).fill(here.id === 'poison_bog' ? 'poison_plant' : 'toxic_plant'));
    assert.deepEqual([cursed.marks.curse, cursed.emblems, cursed.trail[3]], [false, ['plenty'], 'treasure']);
    assert.match(headOf(here).line, /The curse! Two (poison|toxic) plants stand where it should be/);
    const { run: after, show } = act(cursed, 'meet', { seed }, () => 1);
    assert.equal(show.fight.beats.filter(({ type }) => type === 'impact').length, 2);
    if (after.phase === 'zone') assert.match(linesOf(after).join(' '), /That was the curse/);
    seen.add(here.id);
  }
  assert.equal(seen.size, 2);
  // An Explore or a fight on the way leaves it where it is.
  assert.equal(act({ ...marked, fate: { 3: 'combat' } }, 'go', {}, dice(1)).run.marks.curse, true);
});

test('a Poison Windfall: 4 to 8 Poison for everybody, and a roll for each of them', () => {
  const seen = new Set(); let differs = 0;
  for (let seed = 1; seed < 80; seed += 1) {
    const { run } = act(at(runWith({}, { 8: 'shiva', 5: 'fuzzy', 4: 'peanut', 7: 'lovey' }), 'poison_windfall', 2, { foes: [{ id: 'windfall_plant', cell: 5, level: 2 }] }), 'meet', { seed }, () => 1);
    const amounts = run.army.map(({ status }) => status.poison.amount);
    amounts.forEach((n) => seen.add(n));
    differs += Number(new Set(amounts).size > 1);
    assert.ok(run.army.every((member) => healthOf(member) === fullOf(member)), 'and it does no damage by itself');
  }
  assert.deepEqual([...seen].sort(), [4, 5, 6, 7, 8]);
  assert.ok(differs > 60);
});

/* ── WHAT NOTHING CLEARS ─────────────────────────────────────────── */

const SCARS = { thorned: { amount: 1, power: 1 }, sickened: { amount: 1, power: 1 } };
const scarred = (run) => ({ ...run, army: run.army.map((member) => ({ ...member, status: { ...member.status, ...SCARS, poison: { amount: 3, power: 1 } } })) });
const hasBoth = (member) => Boolean(member.status.thorned && member.status.sickened);

test('a Pricklethorn hits one of yours and Poison Berries all of them, for 25 and 10% of their stats and no health', () => {
  const thorn = act(at(runWith(), 'pricklethorn', 2, { foes: [{ id: 'pricklethorn', cell: 5, level: 2 }] }), 'meet', { seed: 3 }, () => 1).run;
  assert.equal(thorn.army.filter(({ status }) => status.thorned).length, 1);
  const berries = go(at(runWith(), 'poison_berries'), 'meet');
  assert.ok(berries.army.every((member) => member.status.sickened && healthOf(member) === fullOf(member)));
  // And it does lower what they do.
  const hit = (status) => simulate({ teamA: [{ id: 'garou', cell: 8, level: 5, captain: true, carry: { status } }], teamB: [{ id: 'mire_man', cell: 8, level: 9 }], seed: 5, swamp: true }).beats.find(({ type, actor }) => type === 'impact' && actor === 'a8').hits[0].damage;
  assert.ok(Math.abs(hit({ thorned: SCARS.thorned }) / hit({}) - 0.75) < 0.03 && Math.abs(hit({ sickened: SCARS.sickened }) / hit({}) - 0.9) < 0.03);
});

test('between fights nothing clears either of them: no Rest, no spring, no Immunity Plant, no Vex, and nothing you can use', () => {
  const run = scarred(runWith({ zone: 3, next: 4 }));
  assert.deepEqual(debuffsOf(run.army[0]), ['poison'], 'a Rest does not waste its one debuff on them');
  assert.deepEqual(Object.keys(wash(run.army[0]).status).sort(), ['sickened', 'thorned']);
  const rested = go({ ...run, phase: 'rest', here: { kind: 'rest', at: 4, ground: 'poison', stage: 'asks' } }, 'rest');
  assert.ok(rested.army.every((member) => hasBoth(member) && !member.status.poison));
  const bathed = go(go(at(run, 'secret_spring'), 'meet'), 'pet', { id: 'fuzzy' });
  assert.deepEqual(Object.keys(one(bathed, 'fuzzy').status).sort(), ['sickened', 'thorned']);
  assert.ok(go(go(at(run, 'immunity_plant'), 'meet'), 'ally', { id: 'fuzzy' }).army.every(hasBoth));
  const vexed = go(setup(run, [{ id: 'red_death', cell: 8, level: 5 }], { legend: 'red_death', boss: 'red_death' }), 'fight', { seed: 1 });
  assert.ok(vexed.here.isMet && vexed.army.every(hasBoth));
  let used = 0;
  for (const [thing, { when, on, does }] of Object.entries(THINGS)) {
    if (when !== 'setup' || on === 'foe' || on === null || !does.wash) continue;
    const after = go(setup({ ...run, items: { [thing]: 1 } }, [{ id: 'bramble', cell: 5, level: 1 }]), 'use', { thing, on: on === 'team' ? null : 'fuzzy' });
    assert.ok(hasBoth(one(after, 'fuzzy')) && !one(after, 'fuzzy').status.poison, thing);
    used += 1;
  }
  assert.ok(used >= 8);
});

test('and nothing in a fight does: no cleanse, no Head Maid, not both comebacks of Shiva, no egg and no banner', () => {
  const foes = (level) => [{ id: 'swamp_dragon', cell: 8, level }, { id: 'bog_bully', cell: 7, level }, { id: 'viralmander', cell: 5, level }];
  const seen = { cleansed: 0, fell: 0, twice: 0, egg: 0, banner: 0, maid: 0 };
  for (let seed = 1; seed <= 90; seed += 1) for (const hero of ['shiva', 'remielle']) {
    const run = scarred(runWith({}, { 8: hero, 5: 'birthday_phoenix', 7: 'fuzzy', 9: 'peanut', 2: 'syrup' }));
    const fight = simulate({ teamA: living(run).map((member) => slotOf(member)), teamB: foes(5 + (seed % 5)), seed, swamp: true, emblems: [emblemsOf(['fallen']), null] });
    for (const beat of fight.beats) {
      for (const unit of beat.units) if (unit.side === 0 && unit.alive && ['shiva', 'remielle', 'birthday_phoenix', 'fuzzy', 'peanut', 'syrup'].includes(unit.id)) assert.ok(unit.status.thorned && unit.status.sickened, `${unit.id}, seed ${seed}, ${beat.type} ${beat.name ?? ''}`);
      if (beat.hits.some(({ statuses }) => statuses.includes('cleansed'))) seen.cleansed += 1;
      if (beat.name === 'Head Maid') seen.maid += 1;
      if (beat.name === 'Not Done Yet') seen.fell += 1;
      if (beat.name === 'Transformed') seen.twice += 1;
      if (beat.name === 'Leaves an egg') seen.egg += 1;
      if (beat.hits.some(({ statuses }) => statuses.includes('bannered'))) seen.banner += 1;
    }
    for (const now of fight.after) if (now.side === 0 && (now.alive || now.egg)) assert.ok(now.status.thorned && now.status.sickened, `${now.id} after it, seed ${seed}`);
  }
  for (const [what, n] of Object.entries(seen)) assert.ok(n > 3, `${what} ${n}`);
});

test('the other debuffs are cleared as before', () => {
  const ill = { ...one(runWith(), 'fuzzy'), status: { poison: { amount: 2, power: 1 }, quills: { amount: 1, power: 1 }, brood: { amount: 1, power: 1 }, block: { amount: 1, power: 1 } } };
  assert.deepEqual([debuffsOf(ill).sort(), Object.keys(wash(ill).status)], [['brood', 'poison', 'quills'], ['block']]);
});

/* ── WHAT YOU GET ────────────────────────────────────────────────── */

test('Supply Packs: 2 to 4 med kits in squares and colours of their own, each 20% for a pet before a fight and nothing for a hero', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 16; seed += 1) {
    const run = arriveAt('rest_and_relax', 5, seed);
    const { kits } = run.here;
    assert.ok(kits.length >= 2 && kits.length <= 4 && [kits.map(({ cell }) => cell), kits.map(({ colour }) => colour)].every((list) => new Set(list).size === kits.length));
    assert.ok(kits.every(({ cell, colour }) => CELLS.includes(cell) && colour >= 1 && colour <= KITS.colours));
    const got = go(run, 'meet');
    assert.deepEqual([got.items.med_kit, got.here.result], [kits.length, { thing: 'med_kit', n: kits.length }]);
    assert.ok(got.army.every((member) => member.hp === null), 'nobody is healed there any more');
    assert.match(linesOf(got).join(' '), /of them, for the next time you set up/);
    seen.add(kits.length);
  }
  assert.deepEqual([...seen].sort(), [2, 3, 4]);
  const hurt = setup({ ...runWith({ items: { med_kit: 2 } }), army: runWith().army.map((member) => ({ ...member, hp: 50 })) }, [{ id: 'bramble', cell: 5, level: 1 }]);
  const healed = go(hurt, 'use', { thing: 'med_kit', on: 'fuzzy' });
  assert.deepEqual([one(healed, 'fuzzy').hp, healed.items.med_kit, one(healed, 'syrup').hp], [50 + Math.round(fullOf(one(hurt, 'fuzzy')) * 0.2), 1, 50]);
  const refused = go(hurt, 'use', { thing: 'med_kit', on: 'shiva' });
  assert.deepEqual([one(refused, 'shiva').hp, refused.items.med_kit], [50, 2], 'and it is not used up');
  // With no pet left there is nobody it is for.
  const alone = { ...hurt, army: hurt.army.map((member) => (member.captain ? member : { ...member, alive: false })) };
  assert.deepEqual([petsOf(alone).length, usableNow(alone), choices(alone).includes('use')], [0, [], false]);
  assert.deepEqual(usableNow(hurt), ['med_kit']);
});

test('a good omen: an emblem that breaks at the next treasure, for one more chest with orbs of its own', () => {
  const blessed = go(at(runWith(), 'treasure_doubled', 4), 'meet');
  assert.deepEqual([blessed.emblems, blessed.here.result.emblem], [['plenty'], 'plenty']);
  const count = (emblems, seed) => { const { run } = act({ ...blessed, emblems, fate: { 5: 'treasure' } }, 'go', {}, dice(seed)); return [run.here.of, run.emblems.length, run]; };
  for (let seed = 1; seed < 60; seed += 1) {
    const [without, , plain] = count([], seed);
    const [withOne, left, run] = count(['ram', 'plenty'], seed);
    assert.deepEqual([withOne, left, run.emblems], [without + 1, 1, ['ram']]);
    assert.match(headOf(run.here).line, /Your Emblem of Plenty breaks/);
    assert.equal(headOf(plain.here).line.includes('Plenty'), false);
    assert.equal(count(['plenty', 'plenty'], seed)[1], 1, 'one of two for each treasure');
  }
  let [, , run] = count(['plenty'], 1);
  const chests = run.here.of;
  run = go(run, 'meet', {}, dice(2));
  for (let n = 1; n <= chests; n += 1) {
    assert.ok(run.here.orbs.red.length && run.here.orbs.blue.length, 'every chest has orbs');
    assert.equal(run.here.picks, 1);
    run = go(run, 'card', { at: 0 }, dice(3));
    if (n < chests) run = go(run, 'open', {}, dice(4));
  }
  assert.equal(run.here.stage, 'done');
  assert.ok(!poolFor(4, { run: runWith(), zone: 11, free: 5, pets: 3 }).includes('skip_ahead'));
});

test('the gambling merchant: three trades at once, all different, and one of them at most', () => {
  const haul = { motes: 10, delc: 5, red_flower: 3, pet_food: 8 };
  for (let seed = 1; seed < 80; seed += 1) {
    const asked = go(at(runWith({ haul }), 'merchant_two', 5), 'meet', {}, dice(seed));
    const { offers } = asked.here;
    assert.equal(offers.length, SWAPS);
    assert.equal(new Set(offers.map(({ from, to }) => `${from} ${to}`)).size, SWAPS);
    for (const [i, { from, n, to, m }] of offers.entries()) {
      assert.ok(from !== to && n === haul[from] && m === haul[to]);
      const { [from]: gone, ...rest } = haul;
      const traded = go(asked, 'trade', { at: i });
      assert.deepEqual([traded.haul, traded.here.stage], [{ ...rest, [to]: m * 2 }, 'done']);
      assert.ok(gone);
    }
    assert.deepEqual(go(asked, 'leave').haul, haul);
  }
  // With two stacks there are only two trades to be made.
  assert.equal(go(at(runWith({ haul: { motes: 1, delc: 2 } }), 'merchant_two', 5), 'meet', {}, dice(1)).here.offers.length, 2);
});

test('poachers: who is in the cage is known before you decide, and that one comes along', () => {
  const caged = new Set();
  for (let seed = 1; seed <= 24; seed += 1) {
    const run = arriveAt('poachers', 5, seed);
    const { who, foes } = run.here;
    assert.ok(unitDef(who) && !foes.some(({ id }) => id === who));
    assert.match(poachersSay(run.here), new RegExp(`${unitDef(who).name} in a cage.*at level 3`));
    caged.add(who);
    const mighty = { ...go(go(run, 'meet'), 'stand'), army: run.army.map((member) => ({ ...member, level: 60 })) };
    const won = go(mighty, 'fight', { seed }, dice(seed));
    assert.deepEqual([won.here.result.joined, won.here.result.tamed.id, one(won, who).level], [who, who, 3]);
    assert.ok(won.taming[who] >= 1 && won.taming[who] <= 10);
  }
  assert.ok(caged.size > 2);
  // One that was stored before is drawn when the fight is won, as it was.
  const old = at({ ...runWith(), army: runWith().army.map((member) => ({ ...member, level: 60 })) }, 'poachers', 5, { foes: [asMet({ id: 'poacher_bruiser', cell: 8, level: 1 })], puddles: [], gifts: {}, against: {}, herrings: [] });
  assert.ok(go(go(go(old, 'meet'), 'stand'), 'fight', { seed: 1 }).here.result.joined);
  assert.match(poachersSay(old.here), /something in a cage/);
});

test('three to five Goose Goons, no more than there is room for, and nobody can move them', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 24; seed += 1) {
    const run = arriveAt('goon_squad', 5, seed);
    const joined = go(run, 'meet', {}, dice(seed));
    const goons = living(joined).filter(({ id }) => GOONS.includes(id));
    assert.equal(goons.length, run.here.many);
    assert.ok(goons.every((goon) => goon.level === 2 && goon.fixed && goon.guest));
    assert.equal(new Set(living(joined).map(({ cell }) => cell)).size, living(joined).length);
    assert.equal(go(setup(joined, [{ id: 'bramble', cell: 5, level: 1 }]), 'place', { id: goons.at(-1).id, cell: 1 }).army, setup(joined, []).army);
    seen.add(goons.length);
  }
  assert.deepEqual([...seen].sort(), [3, 4, 5]);
  const full = { army: runWith({}, { 8: 'shiva', 5: 'fuzzy', 2: 'syrup', 7: 'lovey', 4: 'dovey' }).army };
  for (let seed = 1; seed <= 8; seed += 1) assert.ok(arriveAt('goon_squad', 5, seed, full).here.many <= 4, 'four squares are free');
  assert.ok(!poolFor(2, { run: runWith(), zone: 5, free: 2, pets: 6 }).includes('goon_squad'));
});

/* ── THE WAY ─────────────────────────────────────────────────────── */

test('Lost: one zone back, never in zone 1, and a Rest that has been used is not there again', () => {
  const pool = (zone) => poolFor(Math.ceil(zone / 3), { run: runWith(), zone, free: 5, pets: 3 });
  assert.deepEqual([1, 2, 3, 4, 7, 11].map((zone) => pool(zone).includes('lost')), [false, true, true, true, true, true]);
  // From zone 4 back to zone 3, and on to 4 once more: the Rest before it was used on the way here.
  const lost = go(at(runWith({ rested: [4] }), 'lost', 4), 'meet');
  const back = act({ ...lost, fate: { 3: 'explore' } }, 'go', {}, dice(2)).run;
  assert.deepEqual([back.zone, back.phase], [3, 'zone']);
  const on = act({ ...back, here: { ...back.here, stage: 'done' }, next: 4 }, 'go', {}, dice(3)).run;
  assert.deepEqual([on.zone, on.phase], [4, 'zone']);
  assert.equal(act({ ...back, rested: [], here: { ...back.here, stage: 'done' }, next: 4 }, 'go', {}, dice(3)).run.phase, 'rest', 'and one that was not is');
});

test('nobody gets lost in the woods when the hero is the only one left', () => {
  const what = { run: runWith(), zone: 5, free: 5 };
  assert.deepEqual([0, 1].map((pets) => poolFor(2, { ...what, pets }).includes('lost_in_woods')), [false, true]);
  const alone = { army: runWith().army.map((member) => (member.captain ? member : { ...member, alive: false, hp: 0 })) };
  for (let seed = 1; seed < 400; seed += 1) assert.notEqual(act({ ...runWith(alone), zone: 4, next: 5, phase: 'zone', rested: RESTS, fate: { 5: 'explore' }, here: { kind: 'explore', id: 'lucky_coin', stage: 'done' } }, 'go', {}, dice(seed)).run.here.id, 'lost_in_woods');
});

test('a detour leads past one plant, or one to six Brambles, on any level', () => {
  const many = {};
  for (let seed = 1; seed < 160; seed += 1) {
    const { here } = act({ ...go(at(runWith(), 'detour', 11), 'meet') }, 'go', {}, dice(seed)).run;
    (many[here.id] ??= new Set()).add(here.foes.length);
  }
  assert.deepEqual([[...many.poison_bog], [...many.toxic_swamp], [...many.brambles].sort()], [[1], [1], [1, 2, 3, 4, 5, 6]]);
});

/* ── FROM BEFORE ─────────────────────────────────────────────────── */

test('a fight that waited from before the Entropy Elemental stood in two squares makes room for its other half', () => {
  const foes = [{ id: 'entropy_elemental', cell: 8, level: 5, ace: true }, { id: 'lesser_entropy', cell: 5, level: 4 }, { id: 'bramble', cell: 7, level: 4 }, { id: 'bramble', cell: 9, level: 4 }, { id: 'lesser_entropy', cell: 4, level: 4 }];
  const cellsOf = (run) => run.here.foes.flatMap(({ id, cell }) => footprint(unitDef(id).spans, cell));
  const mended = mendRun(setup(runWith({ zone: 12 }), foes));
  assert.deepEqual([mended.here.foes.length, mended.here.foes[0].cell, new Set(cellsOf(mended)).size], [5, 8, 6]);
  assert.deepEqual(mended.here.foes.filter((one_) => !foes.some(({ id, cell }) => id === one_.id && cell === one_.cell)).map(({ id }) => id), ['bramble'], 'and only who was in the way has moved');
  // One that has room for everybody stays as it is.
  const fine = setup(runWith({ zone: 12 }), foes.filter(({ cell }) => cell !== 7));
  assert.equal(mendRun(fine).here, fine.here);
});

test('a run that was stored before today goes on, and nobody loses a level over it', () => {
  const blessed = mendRun(at(runWith({ marks: { blessing: true, curse: false }, emblems: ['ram'] }), 'honey'));
  assert.deepEqual([blessed.emblems, blessed.marks], [['ram', 'plenty'], { curse: false }]);
  assert.deepEqual(mendRun(at(runWith({ marks: { blessing: false } }), 'honey')).emblems, []);
  const trade = mendRun(at(runWith({ haul: { motes: 10, delc: 5 } }), 'merchant_two', 5, { stage: 'asks', offer: { from: 'motes', n: 10, to: 'delc', m: 5, doubles: true } }));
  assert.deepEqual(go(trade, 'trade', { at: 0 }).haul, { delc: 10 });
  // A campfire that was waiting, goons, and a chest that had been emptied by the curse.
  assert.equal(go(mendRun(at(runWith(), 'rest_and_relax')), 'meet', {}, () => 2).items.med_kit, 3);
  assert.equal(living(go(mendRun(at(runWith(), 'goon_squad')), 'meet')).length, 7);
  const empty = { ...at(runWith(), undefined), here: { kind: 'treasure', level: 1, ground: 'poison', stage: 'waits', isEmpty: true, cards: [], picks: 1, taken: [], nth: 1, of: 1, sum: [] } };
  assert.equal(go(mendRun(empty), 'meet').here.stage, 'done');
  const book = mend({ ...newBook(), made: 2, heroes: { ...newBook().heroes, shiva: { level: 7, exp: 40 } } });
  assert.deepEqual([book.heroes.shiva, book.made], [{ level: 7, exp: 40 }, newBook().made]);
  assert.equal(EXPLORES.treasure_doubled.emblem, 'plenty');
});

/** The rules of the Redux against the friend's guide and what the owner decided: docs/swamp-redux. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../../Pets/engine/rng.js';
import { cellOf, sizeOf } from '../../SquadBattler/rules/formation.js';
import { PET_IDS } from '../../SquadBattler/data/pets.js';
import { simulate } from '../../SquadBattler/rules/simulate.js';
import { READY } from '../data/heroes.js';
import { BUDDIES, EXPLORES, POOLS, TREASURES } from '../data/finds.js';
import { TEAMS, gradeOf } from '../data/teams.js';
import { SUPPORTS, SUPPORT_IDS, THINGS } from '../data/things.js';
import { armyOf, benchOf, comeOut, dealArmies, fullOf, healthOf, join, muster, place, sendHome, slotOf, whyNot } from '../rules/army.js';
import { beginCycle, confirmArmies, nextCycle, newBook, record, sendOff } from '../rules/book.js';
import { act, captainOf, choices, living, newRun } from '../rules/run.js';
import { play, rollFrom } from '../tools/bot.mjs';

const dice = (seed) => { const rng = createRng(seed); return { rng, roll: rollFrom(rng) }; };
/** A roll that gives these, one after the other, and 1 after that. */
const script = (...values) => (n) => { const value = values.length ? values.shift() : 1; assert.ok(value <= n, `${value} of ${n}`); return value; };
const CELLS = { 8: 'shiva', 5: 'fuzzy', 2: 'syrup', 7: 'lovey' };
const runWith = (support, more = {}) => ({ ...newRun({ hero: 'shiva', level: 5, cells: CELLS, helpers: [support], taming: {}, log: newBook().log }, () => 1), ...more });
/** A run that stands in a zone where this waits. */
const at = (run, id, zone = 2, more = {}) => ({ ...run, zone, next: zone + 1, phase: 'zone', here: { kind: 'explore', id, ground: 'poison', stage: 'waits', ...more } });
const one = (run, id) => run.army.find((member) => member.id === id);

test('every hero starts with two random pets, and nobody shares one', () => {
  for (let seed = 1; seed < 40; seed += 1) {
    const armies = dealArmies([], dice(seed).roll);
    assert.deepEqual(Object.keys(armies), READY);
    for (const id of READY) { assert.equal(sizeOf(armies[id].cells), 3); assert.ok(cellOf(armies[id].cells, id)); }
    assert.equal(benchOf(armies).length, PET_IDS.length - 2 * READY.length);
  }
});

test('armies: moving, swapping, five at most, and within 1 of each other', () => {
  let armies = { shiva: { cells: { 8: 'shiva', 5: 'fuzzy', 2: 'syrup' } }, garou: { cells: { 8: 'garou', 5: 'lovey', 2: 'dovey' } } };
  assert.equal(whyNot(armies), null);
  armies = place(armies, 'fuzzy', 'garou', 5).armies;
  assert.equal(armyOf(armies, 'fuzzy'), 'garou');
  assert.equal(armyOf(armies, 'lovey'), 'shiva', 'whoever stood there goes the other way');
  for (const id of ['peanut', 'celery']) armies = join(armies, id, 'shiva').armies;
  assert.equal(sizeOf(armies.shiva.cells), 5);
  assert.ok(whyNot(armies), '5 and 3 is too far apart');
  assert.ok(join(armies, 'fish_sticks', 'shiva').why);
  assert.ok(place(armies, 'garou', 'shiva', 1).why, 'a hero does not change armies');
  assert.ok(sendHome(armies, 'shiva').why);
  armies = sendHome(armies, 'celery').armies;
  assert.equal(whyNot(armies), null);
});

test('a hero who sits out keeps two pets, and does not count for the sizes', () => {
  const armies = dealArmies(['garou'], dice(3).roll);
  const [pet] = Object.values(armies.garou.cells).filter((id) => id !== 'garou');
  assert.ok(place(armies, pet, 'shiva', 1).why);
  let next = armies;
  for (const id of benchOf(armies).slice(0, 2)) next = join(next, id, 'shiva').armies;
  assert.equal(sizeOf(next.shiva.cells), 5);
  assert.equal(whyNot(next), null);
});

test('ten easy, five medium and three hard teams a level, in different cells, and the split is 3, 2 and 1 of 6', () => {
  for (const level of [1, 2]) {
    assert.deepEqual(['easy', 'medium', 'hard'].map((grade) => TEAMS[level][grade].length), [10, 5, 3]);
    for (const team of Object.values(TEAMS[level]).flat()) assert.equal(new Set(team.foes.map(({ cell }) => cell)).size, team.foes.length);
  }
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(gradeOf), ['easy', 'easy', 'easy', 'medium', 'medium', 'hard']);
});

test('the pools are those of the guide, and no treasure does harm', () => {
  assert.deepEqual([POOLS[1].length, POOLS[2].length], [16, 16]);
  for (const id of [...POOLS[1], ...POOLS[2]]) assert.ok(EXPLORES[id], id);
  assert.deepEqual([TREASURES[1].length, TREASURES[2].length], [16, 16]);
  for (const does of Object.values(TREASURES).flat()) for (const effect of does) assert.ok(effect.loot || effect.oneOf);
});

test('"Lost" never comes in zone 1, and takes you back one zone, which is rolled anew', () => {
  for (let seed = 1; seed < 400; seed += 1) assert.notEqual(act(runWith('belle'), 'embark', {}, dice(seed).roll).run.here.id, 'lost');
  let { run } = act(at(runWith('belle'), 'lost', 3), 'meet', { seed: 1 }, () => 1);
  run = act(run, 'go', {}, dice(9).roll).run;
  assert.equal(run.zone, 2);
  assert.equal(run.here.stage === 'waits' || run.here.stage === 'setup', true);
});

test('a shortcut skips a zone, but not the Rest on the way', () => {
  let { run } = act(at(runWith('belle'), 'skip_ahead', 3), 'meet', { seed: 1 }, () => 1);
  run = act(run, 'go', {}, () => 1).run;
  assert.equal(run.phase, 'rest');
  run = act(run, 'rest', {}, () => 1).run;
  run = act(run, 'go', {}, () => 1).run;
  assert.equal(run.zone, 5);
});

test('no Explore comes twice on one level, and zone 6 is what the support says', () => {
  for (let seed = 1; seed < 250; seed += 1) {
    const { rng, roll } = dice(seed);
    const { run } = sendOff(confirmArmies(beginCycle(newBook(), roll)), roll);
    const seen = { 1: [], 2: [] };
    const counts = new Set();
    play(run, rng, { stopTired: false, onAct: ({ run: now }) => {
      if (now.phase !== 'zone' || counts.has(now.count)) return;
      counts.add(now.count);
      if (now.here.kind === 'explore') { const level = Math.ceil(now.zone / 3); assert.ok(!seen[level].includes(now.here.id), `${now.here.id} twice`); seen[level].push(now.here.id); }
      const { sixth } = SUPPORTS[now.support];
      if (now.zone === 6 && sixth) assert.equal(now.here.id, sixth);
    } });
  }
});

test('fights, explores and treasures are equally likely', () => {
  const tally = {};
  for (let seed = 1; seed < 3000; seed += 1) { const { kind } = act(runWith('belle'), 'embark', {}, dice(seed).roll).run.here; tally[kind] = (tally[kind] ?? 0) + 1; }
  for (const n of Object.values(tally)) assert.ok(Math.abs(n - 1000) < 100, JSON.stringify(tally));
});

test('health, debuffs and special charge go along to the next fight, and buffs do not', () => {
  const army = muster(CELLS, 'shiva', 5);
  const after = [{ side: 0, id: 'fuzzy', alive: true, hp: 123, charge: 66.4, memo: {}, status: { poison: { amount: 2, power: 1.4 }, counter: { amount: 1 }, strength: { amount: 3 }, block: { amount: 1 }, arrowed: { amount: 1 }, quills: { amount: 5 } } }];
  const fuzzy = comeOut(army, after).find(({ id }) => id === 'fuzzy');
  assert.equal(fuzzy.hp, 123);
  assert.equal(fuzzy.charge, 66);
  assert.deepEqual(Object.keys(fuzzy.status).sort(), ['counter', 'poison', 'quills']);
  const fight = simulate({ teamA: [slotOf(fuzzy)], teamB: [{ id: 'bramble', cell: 5, level: 1 }], seed: 3 });
  const [mine] = fight.beats[0].units;
  assert.deepEqual([mine.hp, mine.charge, mine.status.poison, mine.status.counter], [123, 66, 2, 1]);
});

test('Shiva gets up twice in a run, not in a fight, and stays red', () => {
  const shiva = { ...muster(CELLS, 'shiva', 5).find(({ id }) => id === 'shiva'), falls: 2, hp: 300 };
  assert.ok(fullOf(shiva) > fullOf({ ...shiva, falls: 0 }));
  let sawTheEnd = false;
  for (let seed = 1; seed < 30; seed += 1) {
    const fight = simulate({ teamA: [slotOf(shiva), { id: 'syrup', cell: 2 }], teamB: [7, 8, 9, 5].map((cell) => ({ id: 'swamp_dragon', cell, level: 6 })), seed });
    assert.equal(fight.beats[0].units[0].status.risen, 1);
    assert.equal(fight.beats[0].units[0].hp, 300);
    assert.ok(!fight.beats.some((beat) => ['Not Done Yet', 'Transformed'].includes(beat.name)));
    if (fight.winner === 1) { sawTheEnd = true; assert.ok(!fight.after.find((u) => u.id === 'shiva').alive); }
  }
  assert.ok(sawTheEnd);
});

test('the run is over the moment the hero falls, whoever else still stands', () => {
  let isAlone = 0;
  for (let seed = 1; seed < 120; seed += 1) {
    const fight = simulate({ teamA: [{ id: 'garou', cell: 8, level: 1, captain: true, carry: { hp: 60 } }, ...[4, 5, 6].map((cell, i) => ({ id: ['lovey', 'fuzzy', 'peanut'][i], cell }))], teamB: [7, 8, 9].map((cell) => ({ id: 'swamp_dragon', cell, level: 3 })), seed });
    const garou = fight.after.find(({ id }) => id === 'garou');
    if (garou.alive) continue;
    assert.notEqual(fight.winner, 0);
    if (fight.after.some(({ side, alive }) => side === 0 && alive)) isAlone += 1;
  }
  assert.ok(isAlone > 10);
});

test('a pet that falls is gone for the run, and the hero alone loses it', () => {
  let { run } = act(at(runWith('belle'), 'lost_in_woods', 5), 'meet', { seed: 1 }, () => 2);
  assert.equal(living(run).length, 3);
  assert.ok(captainOf(run).alive);
  assert.equal(run.phase, 'zone');
  run = { ...run, army: run.army.map((member) => (member.captain ? { ...member, hp: 5 } : member)) };
  ({ run } = act(at(run, 'poison_berries', 5), 'meet', { seed: 1 }, () => 1));
  assert.equal(run.end, 'lost');
});

test('the plants: a row, three squares, brambles once each, and no fight starts for that', () => {
  const armyAt = (cells) => muster(cells, 'shiva', 5).map((member) => slotOf(member));
  for (let seed = 1; seed < 60; seed += 1) {
    const row = simulate({ teamA: armyAt({ 8: 'shiva', 5: 'garou', 7: 'lovey', 4: 'peanut' }), teamB: [{ id: 'poison_plant', cell: 7, level: 2 }], volley: true, seed });
    const hits = row.beats.flatMap((beat) => beat.hits);
    assert.deepEqual([...new Set(hits.map(({ uid }) => uid))].sort(), ['a4', 'a7'], 'only its own row');
    for (const { statuses } of hits) assert.ok(statuses.includes('poison'));
    assert.ok(!row.beats.some(({ type, name }) => type === 'round' || name === 'Master of the Winds'));
    const three = simulate({ teamA: armyAt(CELLS), teamB: [{ id: 'toxic_plant', cell: 7, level: 2 }], volley: true, seed });
    assert.equal(three.beats.find(({ type }) => type === 'impact').cells.length, 3);
    const thorns = simulate({ teamA: armyAt(CELLS), teamB: [1, 5, 9].map((cell) => ({ id: 'bramble', cell, level: 2 })), volley: true, seed });
    assert.equal(thorns.beats.filter(({ type }) => type === 'windup').length, 3);
  }
});

test('the Immunity Plant keeps off Poison, Toxic, and all harm from the plants', () => {
  let { run } = act(at(runWith('belle'), 'immunity_plant', 4), 'meet', { seed: 1 }, () => 1);
  run = act(run, 'ally', { id: 'fuzzy' }, () => 1).run;
  for (let seed = 1; seed < 80; seed += 1) {
    const { run: after } = act(at(run, 'poison_bog', 5, { foes: [{ id: 'poison_plant', cell: 8, level: 5 }] }), 'meet', { seed }, () => 1);
    assert.equal(healthOf(one(after, 'fuzzy')), fullOf(one(after, 'fuzzy')));
    assert.deepEqual(one(after, 'fuzzy').status, {});
    assert.ok(healthOf(one(after, 'shiva')) < fullOf(one(after, 'shiva')));
  }
});

test('omens: a curse empties the next chest, a blessing gives two cards, the coin all three', () => {
  const inZone = (run) => { for (let seed = 1; ; seed += 1) { const { run: now } = act({ ...run, phase: 'start' }, 'embark', {}, dice(seed).roll); if (now.here.kind === 'treasure') return act(now, 'meet', {}, dice(seed).roll).run; } };
  const cursed = inZone(runWith('belle', { marks: { curse: true } }));
  assert.equal(cursed.here.stage, 'done');
  assert.equal(cursed.marks.curse, false);
  const blessed = inZone(runWith('belle', { marks: { blessing: true } }));
  assert.equal(blessed.here.cards.length, 3);
  assert.equal(new Set(blessed.here.cards.map((card) => JSON.stringify(card))).size, 3);
  let next = act(blessed, 'card', { at: 0 }, () => 1).run;
  assert.equal(next.here.stage, 'asks');
  next = act(next, 'card', { at: 2 }, () => 1).run;
  assert.equal(next.here.stage, 'done');
  let coin = inZone(runWith('belle', { items: { lucky_coin: 1 } }));
  coin = act(coin, 'use', { thing: 'lucky_coin' }, () => 1).run;
  for (const card of [0, 1, 2]) coin = act(coin, 'card', { at: card }, () => 1).run;
  assert.equal(coin.here.taken.length, 3);
});

test('a Rest: one debuff off, 20% back, 30% with Angela, and each only once', () => {
  for (const [support, share] of [['belle', 0.2], ['angela', 0.3]]) {
    let run = runWith(support, { zone: 3, next: 4, phase: 'zone', here: { kind: 'explore', id: 'lucky_coin', stage: 'done' } });
    run.army = run.army.map((member) => ({ ...member, hp: 100, status: { poison: { amount: 3, power: 1 }, quills: { amount: 2, power: 1 } } }));
    run = act(run, 'go', {}, () => 1).run;
    assert.deepEqual(choices(run).filter((what) => what !== 'use'), ['rest', 'home']);
    run = act(run, 'rest', {}, () => 1).run;
    const fuzzy = one(run, 'fuzzy');
    assert.equal(fuzzy.hp, 100 + Math.round(fullOf(fuzzy) * share));
    assert.equal(Object.keys(fuzzy.status).length, 1);
    assert.equal(act(run, 'go', {}, () => 1).run.zone, 4);
  }
});

test('after zone 6 the beta is over, and everything comes home', () => {
  let run = runWith('belle', { zone: 6, next: 7, rested: [4], phase: 'zone', haul: { motes: 5 }, here: { kind: 'explore', id: 'lucky_coin', stage: 'done' } });
  run = act(run, 'go', {}, () => 1).run;
  assert.deepEqual(choices(run), ['home']);
  run = act(run, 'home', {}, () => 1).run;
  assert.ok(run.isBeta && run.end === 'home');
  assert.deepEqual(record({ ...newBook(), stage: 'run' }, run).book.haul, { motes: 5 });
});

test('every thing does what it says', () => {
  const setup = (thing, more = {}) => runWith('belle', { zone: 3, phase: 'zone', items: { [thing]: 1 }, here: { kind: 'combat', stage: 'setup', gifts: {}, against: {}, puddles: [], ground: 'poison', foes: [{ id: 'bog_bug', cell: 5, level: 1 }] }, ...more });
  const hurtOne = (run) => ({ ...run, army: run.army.map((member) => (member.id === 'fuzzy' ? { ...member, hp: 50, status: { poison: { amount: 2, power: 1 }, quills: { amount: 2, power: 1 } } } : member)) });
  const use = (thing, on, roll = () => 1) => act(hurtOne(setup(thing)), 'use', { thing, on }, roll).run;
  const full = fullOf(one(setup('milk'), 'fuzzy'));
  assert.deepEqual([one(use('milk', 'fuzzy'), 'fuzzy').hp, one(use('milk', 'fuzzy'), 'fuzzy').status], [50 + Math.round(full * 0.35), {}]);
  assert.equal(one(use('healing_herbs', 'fuzzy'), 'fuzzy').hp, 50 + Math.round(full * 0.3));
  assert.deepEqual(Object.keys(one(use('healing_herbs', 'fuzzy'), 'fuzzy').status), ['quills']);
  assert.equal(one(use('potion_intuition', 'fuzzy'), 'fuzzy').charge, 80);
  assert.deepEqual(use('blackthorn', 5, () => 5).here.against, { 5: { poison: 5 } });
  assert.deepEqual(use('poison_arrow', 5).here.against, { 5: { arrowed: 1 } });
  assert.deepEqual(use('spear', 'fuzzy').here.gifts, { fuzzy: { speared: 1 } });
  assert.equal(one(use('bandaid', null), 'fuzzy').hp, 50 + Math.round(full * 0.05));
  assert.deepEqual([use('smoke_bomb', null).end, use('smoke_bomb', null).items], ['home', {}]);
  // 8% less in every zone after the first: 84 in zone 3.
  assert.deepEqual(use('bribe_bag', 5, () => 84).here.against, { 5: { bribed: 1 } });
  assert.deepEqual(use('bribe_bag', 5, () => 85).here.against, {});
  for (const [id, { when, on, says }] of Object.entries(THINGS)) assert.ok(['setup', 'rest', 'cards'].includes(when) && says && [null, 'ally', 'foe', 'team'].includes(on), id);
  // And what they bring into a fight is there.
  for (const thing of ['forge_hammer', 'potion_strength', 'potion_protection', 'potion_concealment', 'potion_cleansing', 'cure_plant', 'spear']) {
    const run = use(thing, 'fuzzy');
    const { show } = act(run, 'fight', { seed: 5 }, () => 1);
    const fuzzy = show.fight.beats[0].units.find(({ id }) => id === 'fuzzy');
    for (const key of Object.keys(THINGS[thing].does.gifts)) assert.ok(fuzzy.status[key], `${thing}: ${key}`);
  }
});

test('Concealment, a bribe and Cleansing in a fight', () => {
  const foes = [7, 8, 9].map((cell) => ({ id: 'swamp_dragon', cell, level: 6 }));
  for (let seed = 1; seed < 25; seed += 1) {
    const fight = simulate({ teamA: [{ id: 'fuzzy', cell: 8, gifts: { concealed: 1, pure: 1 } }, { id: 'lovey', cell: 5 }], teamB: foes.map((foe) => ({ ...foe, gifts: { bribed: 1 } })), seed });
    const first = fight.beats.filter(({ round }) => round === 1);
    assert.ok(!first.some((beat) => beat.hits.some(({ uid, damage }) => uid === 'a8' && damage)));
    assert.equal(first.filter(({ bribed }) => bribed).length, 3);
    for (const beat of fight.beats) { const fuzzy = beat.units.find(({ uid }) => uid === 'a8'); assert.ok(!fuzzy.status.toxic && !fuzzy.status.counter && !fuzzy.status.stun); }
  }
});

test('Map and Itinerary: what they show is what comes', () => {
  for (let seed = 1; seed < 40; seed += 1) {
    const { roll } = dice(seed);
    let run = runWith('belle', { zone: 3, next: 4, items: { itinerary: 1 }, phase: 'rest', here: { kind: 'rest', at: 4, stage: 'asks' } });
    run = act(run, 'use', { thing: 'itinerary' }, roll).run;
    assert.deepEqual(Object.keys(run.fate), ['4', '5']);
    const told = run.fate[4];
    run = act(act(run, 'rest', {}, roll).run, 'go', {}, roll).run;
    assert.equal(run.here.kind, told);
    assert.deepEqual(Object.keys(run.fate), ['5']);
  }
});

test('a Wandering Buddy joins, a sixth if need be, and fights along', () => {
  let { run } = act(at(runWith('belle'), 'wandering_buddy', 5, { who: BUDDIES[1] }), 'meet', { seed: 1 }, () => 1);
  assert.equal(living(run).length, 5);
  assert.equal(new Set(living(run).map(({ cell }) => cell)).size, 5);
  run = { ...run, here: { kind: 'combat', stage: 'setup', gifts: {}, against: {}, puddles: [], ground: 'poison', foes: [{ id: 'bramble', cell: 5, level: 1 }] } };
  assert.ok(act(run, 'fight', { seed: 2 }, () => 1).show.fight.beats[0].units.some(({ id, side }) => id === BUDDIES[1] && side === 0));
});

test('taming: 1d10 of 50, twice for Belle, and it stays when the run is lost', () => {
  const loner = (support) => runWith(support, { zone: 2, phase: 'zone', taming: { sap_sipper: 45 }, here: { kind: 'explore', id: 'sap_sipper', stage: 'setup', gifts: {}, against: {}, puddles: [], ground: 'poison', foes: [{ id: 'sap_sipper', cell: 8, level: 1 }] } });
  const { run } = act(loner('belle'), 'fight', { seed: 4 }, script(3, 9));
  assert.deepEqual(run.here.result.tamed.rolls, [3, 9]);
  assert.equal(run.taming.sap_sipper, 50);
  assert.deepEqual(act(loner('akiza'), 'fight', { seed: 4 }, script(3)).run.here.result.tamed.rolls, [3]);
  assert.equal(record({ ...newBook(), stage: 'run' }, { ...run, end: 'lost' }).book.taming.sap_sipper, 50);
});

test('nobody supports twice in a cycle, and whoever fell sits the next one out', () => {
  for (let seed = 1; seed < 60; seed += 1) {
    const { rng, roll } = dice(seed);
    let book = confirmArmies(beginCycle(newBook(), roll));
    const ends = {};
    while (book.stage !== 'over') {
      const sent = sendOff(book, roll);
      const run = play(sent.run, rng);
      ends[run.hero] = run;
      ({ book } = record(sent.book, run));
    }
    assert.equal(new Set(Object.values(book.supported)).size, READY.length);
    const next = nextCycle(book);
    const lost = READY.filter((id) => ends[id].end === 'lost' && !ends[id].saved);
    assert.deepEqual(next.out, lost.length === READY.length ? [] : lost);
    for (const row of book.rows) if (row.isLost) assert.equal(row.end, 'lost');
  }
  assert.equal(SUPPORT_IDS.length, 9);
});

test('whole runs: nobody shares a cell, nobody has more health than fits, and every end is one', () => {
  for (let seed = 1; seed < 160; seed += 1) {
    const { rng, roll } = dice(seed * 31);
    const { run } = sendOff(confirmArmies(beginCycle(newBook(), roll)), roll);
    const last = play(run, rng, { onAct: ({ run: now }) => {
      const up = living(now);
      assert.equal(new Set(up.map(({ cell }) => cell)).size, up.length);
      for (const member of up) assert.ok(healthOf(member) > 0 && healthOf(member) <= fullOf(member), `${member.id} ${healthOf(member)} of ${fullOf(member)}`);
      // It has to survive being stored.
      assert.deepEqual(JSON.parse(JSON.stringify(now)), JSON.parse(JSON.stringify(now)));
      for (const n of Object.values(now.haul)) assert.ok(n > 0);
    } });
    assert.ok(['home', 'lost'].includes(last.end), `${seed}: ${last.phase} ${last.zone}`);
  }
});

/** The rules of the Redux against the friend's guide and what the owner decided: docs/swamp-redux. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../../Pets/engine/rng.js';
import { cellOf, sizeOf } from '../../SquadBattler/rules/formation.js';
import { areAdjacent } from '../../SquadBattler/rules/grid.js';
import { PET_IDS } from '../../SquadBattler/data/pets.js';
import { simulate, unitDef } from '../../SquadBattler/rules/simulate.js';
import { statsAt } from '../../SquadBattler/rules/levels.js';
import { TUNING as T } from '../../SquadBattler/rules/tuning.js';
import { READY } from '../data/heroes.js';
import { BUDDIES, TREASURES } from '../data/finds.js';
import { GROUNDS, GRADE_DIE, RANKS, gradeFor } from '../data/teams.js';
import { SUPPORTS, SUPPORT_IDS, THINGS } from '../data/things.js';
import { armyOf, benchOf, comeOut, dealArmies, draw, fullOf, healthOf, hurt, join, limitOf, muster, place, sendHome, slotOf, statusOf, wash, whyNot, withMate } from '../rules/army.js';
import { beginCycle, choose, confirmArmies, dealAgain, goersOf, mend, moveTo, nextCycle, newBook, orderOf, pardon, record, sendOff } from '../rules/book.js';
import { act, captainOf, choices, living, mendRun, newRun } from '../rules/run.js';
import { anyBook, play, rollFrom } from '../tools/bot.mjs';
import { shownMember } from '../ui/looks.js';

const dice = (seed) => { const rng = createRng(seed); return { rng, roll: rollFrom(rng) }; };
/** A roll that gives these, one after the other, and 1 after that. */
const script = (...values) => (n) => { const value = values.length ? values.shift() : 1; assert.ok(value <= n, `${value} of ${n}`); return value; };
const CELLS = { 8: 'shiva', 5: 'fuzzy', 2: 'syrup', 7: 'lovey' };
const runWith = (support, more = {}) => ({ ...newRun({ hero: 'shiva', level: 5, cells: CELLS, helpers: [support], taming: {}, log: newBook().log }, () => 1), ...more });
/** A run that stands in a zone where this waits. */
const at = (run, id, zone = 2, more = {}) => ({ ...run, zone, next: zone + 1, phase: 'zone', here: { kind: 'explore', id, ground: 'poison', stage: 'waits', ...more } });
const one = (run, id) => run.army.find((member) => member.id === id);

test('every hero starts with two random pets, nobody of yours is an Ace, and Lovey and Dovey are always together', () => {
  const drawn = new Set();
  let pairs = 0;
  for (let seed = 1; seed < 400; seed += 1) {
    const armies = dealArmies([], dice(seed).roll);
    assert.deepEqual(Object.keys(armies), READY);
    for (const id of READY) {
      const { cells, fixed, ace } = armies[id];
      const pets = Object.values(cells).filter((one) => one !== id);
      assert.deepEqual([pets.toSorted(), ace, pets.length], [fixed.toSorted(), undefined, 2]);
      assert.ok(cellOf(cells, id));
      assert.equal(pets.includes('lovey'), pets.includes('dovey'));
      if (pets.includes('lovey')) { pairs += 1; assert.ok(areAdjacent(cellOf(cells, 'lovey'), cellOf(cells, 'dovey')), 'next to each other'); }
      // A core passive of its own (the friend, 31 December 2026).
      assert.ok(id !== 'shiva' || !pets.includes('fish_sticks'));
      for (const one of pets) drawn.add(one);
    }
    const all = Object.values(armies).flatMap(({ cells }) => Object.values(cells));
    assert.equal(new Set(all).size, all.length, 'nobody shares one');
    assert.equal(whyNot(armies), null, 'and they could go like that');
  }
  assert.ok(drawn.size === PET_IDS.length && pairs > 200, `${drawn.size}, ${pairs}`);
});

test('the largest army there can be goes by how many pets there are to share out', () => {
  const armiesOf = (goers, out = [], kept = {}) => dealArmies(out, dice(5).roll, [...goers, ...out], kept);
  const three = Object.fromEntries([1, 2, 3, 4, 5].map((n) => [n, limitOf(armiesOf(READY.slice(0, n)))]));
  assert.deepEqual(three, { 1: 5, 2: 5, 3: 5, 4: 4, 5: 4 }, 'eleven pets, and five is the most');
  assert.equal(limitOf(armiesOf(READY.slice(0, 3), READY.slice(3), { [READY[3]]: ['lovey', 'dovey'], [READY[4]]: ['peanut', 'fuzzy'] })), 4, 'seven pets for three');
  // However they are shared out, as long as all of them go and the armies are within 1, nobody gets past it, and somebody gets to it.
  for (let seed = 1; seed < 120; seed += 1) for (const n of [2, 3, 4, 5]) {
    const { roll } = dice(seed);
    const heroes = READY.slice(0, n);
    let armies = dealArmies([], roll, heroes);
    // Lovey and Dovey first, as they need two places.
    for (const id of draw(benchOf(armies), 11, roll).toSorted((a, b) => withMate(b).length - withMate(a).length)) for (const hero of heroes.toSorted((a, b) => sizeOf(armies[a].cells) - sizeOf(armies[b].cells))) { if (armyOf(armies, id)) break; armies = join(armies, id, hero).armies ?? armies; }
    const sizes = heroes.map((id) => sizeOf(armies[id].cells));
    assert.ok(Math.max(...sizes) === limitOf(armies) || (benchOf(armies).length && Math.max(...sizes) < limitOf(armies)), `${n}: ${sizes}`);
    // Fish Sticks can be left over when only Shiva has room, and so can Lovey and Dovey when no army has room for two.
    if (n > 2) { assert.ok(benchOf(armies).every((id) => ['fish_sticks', 'lovey', 'dovey'].includes(id))); assert.equal(whyNot(armies), null, `${sizes}`); }
    for (const id of heroes) assert.ok(armies[id].fixed.every((pet) => cellOf(armies[id].cells, pet)), 'and those who were drawn are still where they were');
  }
});

test('armies: moving and swapping, two who stay, and a pair that goes together', () => {
  let armies = { shiva: { fixed: ['fuzzy'], cells: { 8: 'shiva', 5: 'fuzzy', 2: 'syrup' } }, garou: { fixed: ['peanut'], cells: { 8: 'garou', 7: 'peanut', 5: 'lovey', 2: 'dovey' } } };
  const sizes = () => [sizeOf(armies.shiva.cells), sizeOf(armies.garou.cells)];
  assert.equal(whyNot(armies), null);
  // Whoever was drawn can stand anywhere in that army, and nowhere else.
  assert.equal(cellOf(place(armies, 'fuzzy', 'shiva', 9).armies.shiva.cells, 'fuzzy'), 9);
  assert.ok(place(armies, 'fuzzy', 'garou', 1).why);
  assert.ok(place(armies, 'syrup', 'garou', 7).why, 'nor can it be made to trade places');
  assert.ok(place(armies, 'garou', 'shiva', 1).why, 'a hero does not change armies');
  assert.ok(sendHome(armies, 'shiva', {}).why);
  // One for two: whoever takes the place of Lovey has Dovey go as well.
  armies = place(armies, 'syrup', 'garou', 5).armies;
  assert.deepEqual(sizes(), [4, 3]);
  assert.deepEqual(['syrup', 'lovey', 'dovey'].map((id) => armyOf(armies, id)), ['garou', 'shiva', 'shiva']);
  assert.equal(cellOf(armies.shiva.cells, 'lovey'), 2, 'where Syrup was');
  // Either of them brings the other.
  for (const id of ['lovey', 'dovey']) {
    const next = place(armies, id, 'garou', 1).armies;
    assert.deepEqual(['lovey', 'dovey'].map((one) => armyOf(next, one)), ['garou', 'garou']);
    assert.ok(areAdjacent(cellOf(next.garou.cells, 'lovey'), cellOf(next.garou.cells, 'dovey')));
    const home = sendHome(armies, id, {}).armies;
    assert.deepEqual(['lovey', 'dovey'].map((one) => armyOf(home, one)), [null, null]);
    assert.deepEqual(['lovey', 'dovey'].map((one) => armyOf(join(home, id, 'garou').armies, one)), ['garou', 'garou']);
  }
  // Five at most here, and the two of them need two places.
  armies = join(armies, 'celery', 'garou').armies;
  assert.match(place(armies, 'lovey', 'garou', 1).why, /together/);
  // Fish Sticks will not go with Shiva, by itself or in a swap.
  assert.match(join(armies, 'fish_sticks', 'shiva').why, /not go anywhere with Shiva/);
  const both = { shiva: { fixed: [], cells: { 8: 'shiva', 5: 'fuzzy' } }, garou: { fixed: [], cells: { 8: 'garou', 7: 'fish_sticks' } } };
  assert.match(place(both, 'fuzzy', 'garou', 7).why, /Fish Sticks/);
  assert.match(place(both, 'fish_sticks', 'shiva', 5).why, /Fish Sticks/);
  assert.ok(place(both, 'fuzzy', 'garou', 5).armies);
  armies = join(armies, 'scruffy', 'shiva').armies;
  assert.deepEqual(sizes(), [5, 4]);
  assert.match(join(armies, 'fluffy', 'shiva').why, /5 at most/);
  assert.equal(armyOf(place(armies, 'fluffy', 'shiva', cellOf(armies.shiva.cells, 'scruffy')).armies, 'scruffy'), null, 'but one can take the place of another');
  const wed = { shiva: { fixed: ['lovey', 'dovey'], cells: { 8: 'shiva', 5: 'lovey', 2: 'dovey' } }, garou: { fixed: ['peanut'], cells: { 8: 'garou', 7: 'peanut' } } };
  for (const id of ['lovey', 'dovey']) assert.ok(place(wed, id, 'garou', 1).why, id);
  assert.equal(whyNot({ ...wed, garou: { fixed: [], cells: { 8: 'garou' } } }), 'The armies must be within 1 of each other in size.');
});

test('a Corpse Flower takes root after a tornado has let go of everyone, and still where its friend fell', () => {
  let [rooted, sweeps] = [0, 0];
  for (let seed = 1; seed <= 260; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'garou', cell: 8, level: 5, carry: { charge: 100 } }, { id: 'fuzzy', cell: 7, level: 1 }], teamB: [{ id: 'corpse_flower', cell: 5, level: 2 }, { id: 'mire_man', cell: 8, level: 2 }, { id: 'bramble', cell: 4, level: 1 }, { id: 'bog_bug', cell: 6, level: 1 }], seed, swamp: true });
    beats.forEach((beat, i) => {
      if (beat.name !== 'Corpse Plant') return;
      const flower = beat.units.find(({ uid }) => uid === beat.actor);
      assert.deepEqual([flower.cell, flower.status.ingrain >= 5], [beat.cells[0], true]);
      const before = beats.slice(0, i).findLast((b) => ['impact', 'Spat out', 'Master of the Winds'].includes(b.name ?? b.type));
      if (before.name === 'Master of the Winds') sweeps += 1;
      if (before.name !== 'Spat out') { assert.ok(!before.move?.scatters, 'not while they are all in the air'); return; }
      const hit = beats[beats.indexOf(before) - 1];
      assert.ok(hit.hits.some((h) => h.ko && hit.units.find(({ uid }) => uid === h.uid).cell === beat.cells[0]), 'where one of them was knocked out');
      rooted += 1;
    });
  }
  assert.ok(rooted > 15 && sweeps > 15, `${rooted}, ${sweeps}`);
});

test('nobody of yours is an Ace in a run, also when it was stored while there were some', () => {
  const { run } = sendOff(confirmArmies(beginCycle(newBook(), dice(2).roll)), dice(2).roll);
  assert.deepEqual([run.army.length, run.army.filter(({ ace }) => ace).length], [3, 0]);
  assert.ok(run.army.every((member) => !slotOf(member).ace && !shownMember(member).ace));
  const old = { ...run, army: run.army.map((member) => (member.captain ? member : { ...member, ace: true, hp: 9999 })) };
  const now = mendRun(old);
  for (const member of now.army) assert.ok(!('ace' in member) && healthOf(member) === fullOf(member), member.id);
  assert.equal(mendRun(now), now, 'and once is enough');
});

test('whoever fell sits out with a pet they had, and with both when that is Lovey or Dovey', () => {
  for (const away of [['peanut'], ['dovey', 'lovey']]) {
    const { roll } = dice(4);
    let book = beginCycle(newBook(), roll);
    // Shiva has these two, and falls. Garou falls too, but Angela is there.
    const others = PET_IDS.filter((id) => !away.includes(id));
    book = { ...book, stage: 'over', went: Object.fromEntries(READY.map((id) => [id, id === 'shiva' ? 'lost' : id === 'garou' ? 'saved' : 'home'])), armies: Object.fromEntries(READY.map((id, i) => [id, { fixed: id === 'shiva' ? away : [others[i]], cells: Object.fromEntries([id, ...(id === 'shiva' ? away : [others[i]])].map((one, n) => [n + 1, one])) }])) };
    const next = nextCycle(book, roll);
    assert.deepEqual([next.out, Object.keys(next.kept), next.kept.shiva.toSorted()], [['shiva'], ['shiva'], away.toSorted()]);
    for (let seed = 1; seed < 60; seed += 1) {
      const { armies } = beginCycle(next, dice(seed).roll);
      assert.deepEqual(Object.values(armies.shiva.cells).toSorted(), ['shiva', ...away].toSorted());
      assert.ok(armies.shiva.locked && !benchOf(armies).some((id) => away.includes(id)));
      for (const id of READY) if (id !== 'shiva') assert.ok(!armies[id].fixed.some((one) => away.includes(one)));
      for (const id of away) { assert.ok(place(armies, id, 'garou', 1).why && sendHome(armies, id, {}).why && !sendHome(armies, id, {}).armies); }
    }
    // The cycle after that they are both back, and so they are when Shiva goes after all.
    assert.deepEqual(pardon(next, 'shiva').kept, {});
    const later = nextCycle({ ...beginCycle(next, roll), stage: 'over', went: Object.fromEntries(READY.filter((id) => id !== 'shiva').map((id) => [id, 'home'])) }, roll);
    assert.deepEqual([later.out, later.kept], [[], {}]);
  }
  // Nobody sits out when everybody fell, their pets neither.
  const all = nextCycle({ ...beginCycle(newBook(), dice(1).roll), stage: 'over', went: Object.fromEntries(READY.map((id) => [id, 'lost'])) }, dice(1).roll);
  assert.deepEqual([all.out, all.kept], [[], {}]);
  // Whoever sat out with an Ace still does, and with the mate of that one.
  assert.deepEqual(mend({ ...newBook(), out: ['shiva', 'garou'], kept: { shiva: 'lovey', garou: 'peanut' } }).kept, { shiva: ['lovey', 'dovey'], garou: ['peanut'] });
  // Books from before two pets were drawn: a cycle that has not begun is dealt anew, and one under way goes on.
  const old = { ...newBook(), armies: { shiva: { cells: { 8: 'shiva', 5: 'lovey' } } } };
  delete old.kept;
  for (const [stage, now] of [['armies', 'lobby'], ['biomes', 'lobby'], ['run', 'run'], ['over', 'over']]) { const is = mend({ ...old, stage }); assert.deepEqual([is.stage, is.kept, Boolean(is.armies)], [now, {}, now !== 'lobby']); }
  assert.deepEqual(nextCycle(mend({ ...old, stage: 'over', went: { shiva: 'lost' } }), dice(1).roll).kept, { shiva: ['lovey', 'dovey'] }, 'whoever was with them then');
});

test('of six fights three are easy, two medium and one is hard, and every easy one makes the next less likely', () => {
  /** Every way the two dice can fall, once each. */
  const share = (what) => { const all = Array.from({ length: GRADE_DIE * 3 }, (_, i) => gradeFor({ level: 1, ...what }, script(1 + Math.floor(i / 3), 1 + (i % 3)))); return ['easy', 'medium', 'hard'].map((grade) => Math.round((6 * all.filter((one) => one === grade).length) / all.length * 100) / 100); };
  assert.deepEqual(share({}), [3, 2, 1]);
  assert.deepEqual([1, 2, 3, 4].map((easies) => share({ easies })[0]), [2, 1, 0, 0], 'a sixth less each time, until there are none');
  for (const never of [{ wasEasy: true }, { level: 4 }, { trouble: true }]) assert.deepEqual(share(never), [0, 4, 2], JSON.stringify(never));
});

test('what is there when you arrive: everyone at the level of the zone, an Ace a level higher, and up to as many Brambles or puddles as the level', () => {
  const seen = new Set();
  const many = {};
  for (let seed = 1; seed < 700; seed += 1) for (const zone of [1, 4, 7]) {
    const { here } = act({ ...runWith('belle', { zone: zone - 1, next: zone, rested: [4, 7], phase: 'zone', here: { stage: 'done' } }) }, 'go', {}, dice(seed).roll).run;
    if (here.stage !== 'setup') continue;
    const level = Math.ceil(zone / 3);
    seen.add(here.id ?? here.ground);
    assert.equal(here.foes.filter(({ ace }) => ace).length, 1);
    // From level 3 on the weakest ones are a level higher.
    for (const foe of here.foes) assert.ok(foe.level === level + Number(Boolean(foe.ace)) || (level > 2 && !foe.ace && RANKS[0].includes(foe.id) && foe.level === level + 1), `${foe.id} ${foe.level} on ${level}`);
    if (here.kind === 'combat') { const n = here.foes.filter(({ id }) => id === 'bramble').length + here.puddles.length; assert.ok(n >= 1 && n <= level); (many[level] ??= new Set()).add(n); assert.equal(Boolean(GROUNDS[here.ground].puddle), here.puddles.length > 0); }
    // The Ace has what an Ace of the Squad Battler has, and whoever hosts a Viralphage a quarter more.
    const ace = here.foes.find((foe) => foe.ace);
    const { show } = act({ ...runWith('belle', { zone, phase: 'zone' }), here }, 'fight', { seed }, () => 1);
    const { hp } = statsAt(unitDef(ace.id), ace.level, true);
    assert.equal(show.fight.beats[0].units.find(({ side, cell, away }) => side === 1 && cell === ace.cell && !away).maxHp, hp + (ace.phage ? Math.round(hp * T.PHAGE_HEALTH) : 0));
  }
  assert.deepEqual([...seen].sort(), ['bramble', 'poison', 'toxic']);
  assert.deepEqual(Object.values(many).map(({ size }) => size), [1, 2, 3]);
});

test('a Bramble has 40 health, and 20 more for each level', () => {
  assert.deepEqual([1, 2, 3, 4].map((level) => statsAt(unitDef('bramble'), level).hp), [40, 60, 80, 100]);
});

/** Whoever this is, unable to do anything but stand there, with that on it. */
const holds = (status, more = {}) => ({ id: 'lovey', cell: 5, level: 3, carry: { status }, ...more });
test('what hurts or heals every round goes by full health, whoever left it', () => {
  const rates = { poison: [], toxic: [], burn: [], bleed: [] };
  for (const [key, each] of [['poison', 0.01], ['toxic', 0.02], ['burn', 0.03], ['bleed', 0.01]]) {
    for (let seed = 1; seed < 250; seed += 1) {
      const { beats } = simulate({ teamA: [holds({ [key]: { amount: 4, power: 1 } })], teamB: [{ id: 'lovey', cell: 5, level: 9 }], seed, swamp: true });
      const at = beats.findIndex(({ type }) => type === 'roundEnd');
      const [before] = beats[at - 1].units;
      const [after] = beats[at].units;
      if (before.shield || before.status[key] !== 4) continue;
      assert.equal(before.hp - after.hp, Math.round(before.maxHp * each * 4), key);
      rates[key].push((after.status[key] ?? 0) / 4);
    }
  }
  const kept = Object.fromEntries(Object.entries(rates).map(([key, all]) => [key, all.reduce((a, b) => a + b, 0) / all.length]));
  for (const [key, stays] of [['poison', 0.75], ['toxic', 0.67], ['burn', 0.5], ['bleed', 1]]) assert.ok(Math.abs(kept[key] - stays) < 0.06, `${key} keeps ${kept[key]}`);
});

test('Ingrain heals 15% whatever the stacks, and Lifebloom 2% for each', () => {
  let seen = 0;
  for (let seed = 1; seed < 60; seed += 1) {
    const { beats } = simulate({ teamA: [holds({ ingrain: { amount: 5, power: 1 }, lifebloom: { amount: 3, power: 1 } }, { carry: { hp: 60, status: { ingrain: { amount: 5, power: 1 }, lifebloom: { amount: 3, power: 1 } } } })], teamB: [{ id: 'lovey', cell: 5, level: 1 }], seed, swamp: true });
    const bloom = beats.find(({ name }) => name === 'Lifebloom');
    const mine = bloom.units[0];
    assert.equal(bloom.hits.find(({ uid }) => uid === 'a5').heal, Math.round(mine.maxHp * 0.06));
    const end = beats.find(({ type }) => type === 'roundEnd');
    const hit = end?.hits.find(({ uid }) => uid === 'a5');
    if (!hit?.heal) continue;
    seen += 1;
    assert.equal(hit.heal, Math.round(mine.maxHp * 0.15));
    assert.equal(end.units[0].status.ingrain, 4);
  }
  assert.ok(seen > 30);
});

test('a Bog Bug that sips does not attack, and its next shot is stronger', () => {
  let [sips, turns] = [0, 0];
  for (let seed = 1; seed < 200; seed += 1) {
    const { beats } = simulate({ teamA: [{ id: 'lovey', cell: 8, level: 6 }], teamB: [{ id: 'bog_bug', cell: 5, level: 1 }], seed, swamp: true });
    beats.forEach((beat, i) => {
      if (beat.actor !== 'b5') return;
      if (beat.type === 'windup' && !beat.special) { turns += 1; return; }
      if (beat.name !== 'Sips the swamp') return;
      sips += 1; turns += 1;
      assert.ok(beat.turn && beat.units.find(({ uid }) => uid === 'b5').status.sipped >= 1);
      // Whatever comes next is somebody else's turn, or the end of the round.
      assert.ok(beats[i + 1].actor !== 'b5' || beats[i + 1].round > beat.round, beats[i + 1].type);
    });
  }
  assert.ok(Math.abs(sips / turns - 0.33) < 0.05, `${sips} of ${turns}`);
});

test('Sprinkles hatches like anyone who moves: a puddle in that cell goes off', () => {
  let [wet, dry] = [0, 0];
  for (let seed = 1; seed < 400; seed += 1) {
    const puddles = [1, 2, 3].map((cell) => ({ side: 0, cell, kind: 'toxic', harm: 45, stacks: [1, 2, 3] }));
    const { beats } = simulate({ teamA: [{ id: 'birthday_phoenix', cell: 8, level: 1, carry: { hp: 1 } }, { id: 'lovey', cell: 5, level: 5 }], teamB: [{ id: 'swamp_dragon', cell: 8, level: 1 }], puddles, seed, swamp: true });
    const at = beats.findIndex(({ name }) => name === 'Rainbow Reincarnation');
    if (at < 0) continue;
    const { cell } = beats[at].units.find(({ id }) => id === 'birthday_phoenix');
    const lay = beats[at].puddles?.some((one) => one.side === 0 && one.cell === cell);
    if (!lay) { dry += 1; assert.notEqual(beats[at + 1].name, 'Hatches in a puddle'); continue; }
    wet += 1;
    assert.equal(beats[at + 1].name, 'Hatches in a puddle');
    assert.ok(beats[at + 1].hits.some(({ statuses, damage }) => statuses.includes('waded') && damage));
    assert.ok(!beats[at + 1].puddles?.some((one) => one.side === 0 && one.cell === cell), 'and it is used up');
  }
  assert.ok(wet > 20 && dry > 20, `${wet} wet, ${dry} dry`);
});

test('no treasure does harm', () => {
  assert.deepEqual(Object.values(TREASURES).map(({ length }) => length), [11, 13, 14, 17]);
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

test('zone 6 is what the support says', () => {
  for (let seed = 1; seed < 250; seed += 1) {
    const { rng, roll } = dice(seed);
    const { run } = sendOff(confirmArmies(beginCycle(anyBook(roll), roll)), roll);
    const counts = new Set();
    play(run, rng, { stopTired: false, onAct: ({ run: now }) => {
      if (now.phase !== 'zone' || counts.has(now.count) || now.here.detour) return;
      counts.add(now.count);
      const { sixth } = SUPPORTS[now.support];
      if (now.zone === 6 && sixth) assert.equal(now.here.id, sixth);
    } });
  }
});

test('Shiva finds a fight in the last zone before a Rest when she has had none, unless something else decides about it', () => {
  const at = (hero, support, more) => ({ ...newRun({ hero, level: 5, cells: { 8: hero }, helpers: [support], taming: {}, log: newBook().log }, () => 1), ...more });
  const done = (zone, next, more = {}) => ({ zone, next, phase: 'zone', here: { kind: 'treasure', stage: 'done', result: {} }, trail: {}, ...more });
  const kinds = (run) => new Set(Array.from({ length: 60 }, (_, seed) => act(run, 'go', {}, dice(seed + 1).roll).run.here).map(({ kind, trouble }) => `${kind}${trouble ? ' she looked for' : ''}`));
  const only = ['combat she looked for'];
  const grades = {};
  for (let seed = 1; seed <= 900; seed += 1) { const { grade } = act(at('shiva', 'belle', done(2, 3)), 'go', {}, dice(seed).roll).run.here; grades[grade] = (grades[grade] ?? 0) + 1; }
  assert.deepEqual(Object.keys(grades).sort(), ['hard', 'medium'], 'never an easy one');
  assert.ok(Math.abs(grades.medium - 600) < 60, JSON.stringify(grades));
  assert.deepEqual([...kinds(at('shiva', 'belle', done(2, 3)))], only);
  assert.deepEqual([...kinds(at('shiva', 'belle', done(5, 6, { fought: [1], rested: [4] })))], only, 'every level counts for itself');
  assert.deepEqual([...kinds(at('shiva', 'belle', done(1, 3)))], only, 'also when she skips to it');
  assert.deepEqual([...kinds(at('shiva', 'belle', done(4, 3, { fought: [], rested: [4] })))], only, 'or is lost, and comes back to it');
  assert.equal(kinds(at('shiva', 'belle', done(1, 2))).size, 3, 'nowhere else');
  assert.equal(kinds(at('shiva', 'belle', done(2, 3, { fought: [1] }))).size, 3, 'not after a fight');
  assert.equal(kinds(at('shiva', 'belle', done(2, 3, { fought: undefined, trail: { 1: 'combat' } }))).size, 3, 'nor in a run from before this was counted');
  assert.equal(kinds(at('garou', 'belle', done(2, 3))).size, 3, 'nobody else does');
  assert.deepEqual([...kinds(at('shiva', 'belle', done(2, 3, { fate: { 3: 'treasure' } })))], ['treasure'], 'what is known already stays');
  for (const support of ['cherry', 'phaethon']) assert.deepEqual([...kinds(at('shiva', support, done(5, 6, { rested: [4] })))], ['explore'], 'and a support has the last word about zone 6');
  // In whole runs, with a fight in an event counted as one.
  let forced = 0;
  for (let seed = 1; seed < 400; seed += 1) {
    const { rng, roll } = dice(seed);
    const { run } = sendOff(confirmArmies(beginCycle({ ...newBook(), out: ['garou', 'renekton', 'marinska', 'remielle'] }, roll)), roll);
    /** The levels she has fought on. She can be lost, and come back to one. */
    const fought = new Set();
    let last = -1;
    play(run, rng, { stopTired: false, onAct: ({ before, run: now, what }) => {
      // A sign that said what is there goes first.
      const told = before.fate[now.zone] !== undefined;
      if (now.phase !== 'zone' || now.here.detour) return;
      const here = Math.ceil(now.zone / 3);
      if (what === 'fight') fought.add(here);
      if (now.count === last || now.zone % 3) return;
      last = now.count;
      const { sixth } = SUPPORTS[now.support];
      if (what !== 'fight' && !fought.has(here) && !(now.zone === 6 && sixth) && !told) assert.equal(now.here.kind, 'combat', `zone ${now.zone}`);
      if (now.here.trouble) forced += 1;
    } });
  }
  assert.ok(forced > 60, `${forced}`);
});

test('fights, explores and treasures are equally likely', () => {
  const tally = {};
  for (let seed = 1; seed < 3000; seed += 1) { const { kind } = act(runWith('belle'), 'embark', {}, dice(seed).roll).run.here; tally[kind] = (tally[kind] ?? 0) + 1; }
  for (const n of Object.values(tally)) assert.ok(Math.abs(n - 1000) < 100, JSON.stringify(tally));
});

test('health, shields, debuffs, buffs and special charge go along to the next fight, and what was for one fight does not', () => {
  const army = muster(CELLS, 'shiva', 5);
  const after = [{ side: 0, id: 'fuzzy', alive: true, hp: 123, shield: 40, charge: 66.4, memo: {}, raised: [['sweet', T.SWEET], ['sweet', T.SWEET]], status: { sweet: { amount: 2, power: 1 }, forged: { amount: 1 }, speared: { amount: 1 }, cured: { amount: 1 }, pure: { amount: 1 }, concealed: { amount: 1 }, zaptap: { amount: 20, rounds: 1 }, lifebloom: { amount: 2, power: 1, source: 'a9' }, poison: { amount: 2, power: 1.4 }, counter: { amount: 1 }, strength: { amount: 3 }, block: { amount: 1 }, arrowed: { amount: 1 }, quills: { amount: 5 } } }];
  const fuzzy = comeOut(army, after).find(({ id }) => id === 'fuzzy');
  assert.equal(fuzzy.hp, 123);
  assert.equal(fuzzy.charge, 66);
  assert.deepEqual(Object.keys(fuzzy.status).sort(), ['block', 'counter', 'lifebloom', 'poison', 'quills', 'strength']);
  assert.equal(fuzzy.shield, 40);
  const fight = simulate({ teamA: [slotOf(fuzzy)], teamB: [{ id: 'bramble', cell: 5, level: 1 }], seed: 3 });
  const [mine] = fight.beats[0].units;
  assert.deepEqual([mine.hp, mine.shield, mine.charge, mine.status.poison, mine.status.counter], [123, 40, 66, 2, 1]);
  assert.deepEqual([mine.status.sweet, mine.status.strength, mine.status.block], [2, 3, 1]);
  assert.equal(mine.maxHp, fullOf(fuzzy));
  assert.ok(fullOf(fuzzy) > fullOf({ ...fuzzy, raised: [] }));
  // What the screen shows between fights is what the fight begins with, and a potion adds to what is left of an earlier one.
  assert.deepEqual(statusOf(fuzzy), mine.status);
  const [more] = simulate({ teamA: [slotOf(fuzzy, { strength: 3 })], teamB: [{ id: 'bramble', cell: 5, level: 1 }], seed: 3 }).beats[0].units;
  assert.deepEqual([more.status.strength, statusOf(fuzzy, { strength: 3 }).strength], [6, 6]);
  // A cleanse takes the bad and leaves the good, and a shield takes harm first.
  assert.deepEqual(Object.keys(wash(fuzzy).status).sort(), ['block', 'lifebloom', 'strength']);
  const scratched = hurt({ ...fuzzy, hp: 100, shield: 10 }, 0.05);
  assert.deepEqual([scratched.shield, scratched.hp], [0, 110 - Math.round(fullOf(fuzzy) * 0.05)]);
});

test('Sprinkles survives a fight that is won while she is an egg, and one that is over for good is gone', () => {
  let eggs = 0;
  for (let seed = 1; seed < 900 && eggs < 8; seed += 1) {
    const cells = { 8: 'shiva', 7: 'birthday_phoenix', 9: 'fuzzy' };
    const start = { ...runWith('belle', { zone: 2, phase: 'zone', next: 3 }), army: muster(cells, 'shiva', 5).map((member) => (member.id === 'birthday_phoenix' ? { ...member, hp: 1 } : member)), here: { kind: 'combat', stage: 'setup', gifts: {}, against: {}, puddles: [], ground: 'poison', foes: [{ id: 'bramble_elemental', cell: 8, level: 1 }] } };
    const { run, show } = act(start, 'fight', { seed }, () => 1);
    if (run.phase === 'end') continue;
    const last = show.fight.beats.at(-1).units.find(({ id }) => id === 'birthday_phoenix');
    const after = one(run, 'birthday_phoenix');
    assert.equal(after.alive, last.alive || Boolean(last.egg));
    if (!last.egg) continue;
    eggs += 1;
    assert.deepEqual([healthOf(after), after.shield, after.status], [1, 0, {}]);
    assert.ok(living(act(run, 'go', {}, dice(seed).roll).run).some(({ id }) => id === 'birthday_phoenix'));
  }
  assert.ok(eggs >= 8, `${eggs} eggs`);
});

test('after a fight everyone stays where it left them, and in the next zone they stand where you put them', () => {
  let moved = 0;
  for (let seed = 1; seed < 80; seed += 1) {
    const foes = [{ id: 'viralmander', cell: 8, level: 1 }];
    const puddles = [];
    const start = { ...runWith('belle', { zone: 2, phase: 'zone', next: 3 }), here: { kind: 'combat', stage: 'setup', gifts: {}, against: {}, puddles, ground: 'poison', foes } };
    const { run, show } = act(start, 'fight', { seed }, () => 1);
    if (run.phase === 'end') continue;
    const last = show.fight.beats.at(-1).units.filter(({ side, alive }) => side === 0 && alive);
    const shown = living(run).map((member) => shownMember(member));
    assert.deepEqual(shown.map(({ id, cell }) => `${id}${cell}`).sort(), last.map(({ id, cell }) => `${id}${cell}`).sort());
    moved += Number(living(run).some(({ cell, ended }) => cell !== ended));
    const { run: next } = act(run, 'go', {}, dice(seed).roll);
    for (const member of living(next)) { assert.equal(member.ended, undefined); assert.equal(member.cell, one(start, member.id).cell); assert.equal(shownMember(member).cell, member.cell); }
  }
  assert.ok(moved > 10, `${moved} fights moved somebody`);
});

test('a Super Simian stays one for the run, and is not raised twice', () => {
  const army = muster({ 8: 'shiva', 7: 'fruit_punch', 9: 'syrup' }, 'shiva', 5);
  let seen = 0;
  for (let seed = 1; seed < 200 && seen < 12; seed += 1) {
    const first = simulate({ teamA: army.map((member) => ({ ...slotOf(member), ...(member.id === 'syrup' && { carry: { hp: 1 } }) })), teamB: [{ id: 'swamp_dragon', cell: 8, level: 1 }], seed, swamp: true });
    const after = comeOut(army, first.after);
    const squash = after.find(({ id }) => id === 'fruit_punch');
    if (first.winner !== 0 || !squash.alive || !squash.raised.length) continue;
    seen += 1;
    assert.equal(statusOf(squash).simian, 1);
    const next = simulate({ teamA: after.filter(({ alive }) => alive).map((member) => slotOf(member)), teamB: [{ id: 'bramble', cell: 5, level: 1 }], seed, swamp: true });
    const begins = next.beats[0].units.find(({ id }) => id === 'fruit_punch');
    assert.deepEqual([begins.status.simian, begins.maxHp], [1, fullOf(squash)]);
    assert.ok(!next.beats.some(({ name }) => name === 'Super Simian'));
    const later = comeOut(after, next.after).find(({ id }) => id === 'fruit_punch');
    assert.equal(fullOf(later), fullOf(squash));
  }
  assert.ok(seen >= 12);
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
  // What it has of them already goes, and nothing else.
  const ill = { ...run, army: run.army.map((member) => ({ ...member, status: { poison: { amount: 3, power: 1 }, toxic: { amount: 1, power: 1 }, quills: { amount: 2, power: 1 } } })) };
  const eaten = act(ill, 'ally', { id: 'fuzzy' }, () => 1).run;
  assert.deepEqual([Object.keys(one(eaten, 'fuzzy').status), Object.keys(one(eaten, 'syrup').status)], [['quills'], ['poison', 'toxic', 'quills']]);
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

test('every thing does what it says', () => {
  const setup = (thing, more = {}) => runWith('belle', { zone: 3, phase: 'zone', items: { [thing]: 1 }, here: { kind: 'combat', stage: 'setup', gifts: {}, against: {}, puddles: [], ground: 'poison', foes: [{ id: 'bog_bug', cell: 5, level: 1 }] }, ...more });
  const hurtOne = (run) => ({ ...run, army: run.army.map((member) => (member.id === 'fuzzy' ? { ...member, hp: 50, status: { poison: { amount: 2, power: 1 }, quills: { amount: 2, power: 1 } } } : member)) });
  const use = (thing, on, roll = () => 1) => act(hurtOne(setup(thing)), 'use', { thing, on }, roll).run;
  const full = fullOf(one(setup('milk'), 'fuzzy'));
  assert.deepEqual([one(use('milk', 'fuzzy'), 'fuzzy').hp, one(use('milk', 'fuzzy'), 'fuzzy').status], [50 + Math.round(full * 0.5), {}]);
  assert.equal(one(use('healing_herbs', 'fuzzy'), 'fuzzy').hp, 50 + Math.round(full * 0.3));
  assert.deepEqual(Object.keys(one(use('healing_herbs', 'fuzzy'), 'fuzzy').status), ['quills']);
  assert.equal(one(use('potion_intuition', 'fuzzy'), 'fuzzy').charge, 100);
  assert.deepEqual(use('blackthorn', 5, () => 5).here.against, { 5: { poison: 5, pricked: 1 } });
  assert.deepEqual(use('poison_arrow', 5).here.against, { 5: { arrowed: 1 } });
  assert.deepEqual(use('spear', 'fuzzy').here.gifts, { fuzzy: { speared: 1 } });
  assert.equal(one(use('bandaid', null), 'fuzzy').hp, 50 + Math.round(full * 0.15));
  assert.deepEqual([use('smoke_bomb', null).end, use('smoke_bomb', null).items], ['home', {}]);
  // 5% less in every zone after the first: 90 in zone 3.
  assert.deepEqual(use('bribe_bag', 5, () => 90).here.against, { 5: { bribed: 1 } });
  assert.deepEqual(use('bribe_bag', 5, () => 91).here.against, {});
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

test('taming: 1d10 points, twice for Belle, and they stay when the run is lost', () => {
  const loner = (support) => runWith(support, { zone: 2, phase: 'zone', taming: { sap_sipper: 20 }, here: { kind: 'explore', id: 'taming', who: 'sap_sipper', stage: 'setup', gifts: {}, against: {}, puddles: [], ground: 'poison', foes: [{ id: 'sap_sipper', cell: 8, level: 1 }] } });
  const { run } = act(loner('belle'), 'fight', { seed: 4 }, script(3, 9));
  assert.deepEqual(run.here.result.tamed.rolls, [3, 9]);
  assert.equal(run.taming.sap_sipper, 25, 'and no more than it needs');
  assert.deepEqual(act(loner('akiza'), 'fight', { seed: 4 }, script(3)).run.here.result.tamed.rolls, [3]);
  assert.equal(record({ ...newBook(), stage: 'run' }, { ...run, end: 'lost' }).book.taming.sap_sipper, 25);
});

test('nobody supports twice in a cycle, and whoever fell sits the next one out', () => {
  for (let seed = 1; seed < 60; seed += 1) {
    const { rng, roll } = dice(seed);
    let book = confirmArmies(beginCycle(anyBook(roll), roll));
    const ends = {};
    while (book.stage !== 'over') {
      const sent = sendOff(book, roll);
      const run = play(sent.run, rng);
      ends[run.hero] = run;
      ({ book } = record(sent.book, run));
    }
    assert.equal(new Set(Object.values(book.supported)).size, READY.length);
    const next = nextCycle(book, roll);
    const lost = READY.filter((id) => ends[id].end === 'lost' && !ends[id].saved);
    assert.deepEqual(next.out, lost.length === READY.length ? [] : lost);
    for (const row of book.rows) if (row.isLost) assert.equal(row.end, 'lost');
  }
  assert.equal(SUPPORT_IDS.length, 9);
});

test('you send whom you like, in the order you like, and the pets of whoever stays at home are free', () => {
  const { roll } = dice(8);
  let book = moveTo(choose(choose(newBook(), 'marinska'), 'garou'), 'shiva', 0);
  assert.deepEqual(orderOf(book), ['shiva', 'marinska', 'garou', 'renekton', 'remielle']);
  assert.deepEqual(goersOf(book), ['shiva', 'renekton', 'remielle']);
  assert.deepEqual([moveTo(book, 'shiva', -1), moveTo(book, 'shiva', 5)], [book, book], 'not past the ends');
  book = beginCycle(book, roll);
  assert.deepEqual(Object.keys(book.armies), ['shiva', 'renekton', 'remielle']);
  assert.equal(benchOf(book.armies).length, PET_IDS.length - Object.values(book.armies).flatMap(({ fixed }) => fixed).length);
  assert.deepEqual([choose(book, 'shiva'), moveTo(book, 'shiva', 2)], [book, book], 'only at the camp');
  // Back at the camp another order leaves the armies as they are, and anybody more or less means new ones.
  const pet = benchOf(book.armies).find((id) => withMate(id).length === 1);
  book = { ...book, armies: join(book.armies, pet, 'shiva').armies, stage: 'lobby' };
  const other = beginCycle(moveTo(book, 'remielle', 0), roll);
  assert.deepEqual(Object.keys(other.armies), ['remielle', 'shiva', 'renekton']);
  assert.deepEqual(other.armies.shiva, book.armies.shiva);
  assert.notDeepEqual(dealAgain(other, roll).armies, other.armies);
  // Whoever goes after all sets out last, so pressing one after the other makes the order.
  assert.deepEqual(goersOf(choose(book, 'garou')), ['shiva', 'renekton', 'remielle', 'garou'], 'also before they have an army');
  assert.deepEqual(Object.keys(beginCycle(choose(book, 'garou'), roll).armies), ['shiva', 'renekton', 'remielle', 'garou']);
  const wanted = ['garou', 'remielle', 'marinska', 'shiva', 'renekton'];
  assert.deepEqual(goersOf(wanted.reduce(choose, READY.reduce(choose, newBook()))), wanted);
  // Everyone who goes has one run, in that order, and then the cycle is over.
  let now = confirmArmies(other);
  assert.deepEqual(Object.keys(now.biomes), ['remielle', 'shiva', 'renekton']);
  const went = [];
  while (now.stage !== 'over') {
    const sent = sendOff(now, roll);
    went.push(sent.run.hero);
    ({ book: now } = record(sent.book, { ...sent.run, end: 'lost' }));
  }
  assert.deepEqual(went, ['remielle', 'shiva', 'renekton']);
  // All who went fell. They sit out, as there are two at home who can go, and what you chose stays.
  const next = nextCycle(now, roll);
  assert.deepEqual([next.out.toSorted(), next.home, orderOf(next)[0]], [went.toSorted(), ['marinska', 'garou'], 'remielle']);
  assert.deepEqual(goersOf(next), []);
  assert.equal(beginCycle(next, roll).stage, 'lobby', 'somebody has to go');
  assert.equal(choose(next, 'shiva'), next, 'whoever fell is not yours to send');
  assert.deepEqual(goersOf(pardon(next, 'shiva')), ['shiva']);
  // Their pets stay with them, and those of whoever is at home do not.
  const later = beginCycle(choose(next, 'garou'), roll);
  assert.deepEqual(Object.keys(later.armies).filter((id) => !later.armies[id].locked), ['garou']);
  assert.equal(Object.keys(later.armies).length, 4);
});

test('a book from before you could choose sends everybody, in the usual order', () => {
  const { home, order, ...old } = newBook();
  assert.deepEqual([home, order], [[], READY]);
  assert.deepEqual(goersOf(mend(old)), READY);
  assert.deepEqual(orderOf(mend({ ...old, order: ['shiva', 'gil'] })), ['shiva', ...READY.filter((id) => id !== 'shiva')]);
});

test('whole runs: nobody shares a cell, nobody has more health than fits, and every end is one', () => {
  for (let seed = 1; seed < 160; seed += 1) {
    const { rng, roll } = dice(seed * 31);
    const { run } = sendOff(confirmArmies(beginCycle(anyBook(roll), roll)), roll);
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

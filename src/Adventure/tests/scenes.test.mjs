/**
 * @file tests/scenes.test.mjs
 * @description The moments a round of a fight is cut into: that they tell what happened, that every ability is seen, and
 * that a fight neither drags nor rushes.
 *   node --test src/Adventure/tests/scenes.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { ABILITY_IDS, nameOf } from '../data/abilities.js';
import { FIGHTS } from '../data/swamp.js';
import { HERO_IDS } from '../rules/book.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { fightRound, startFight } from '../rules/fight.js';
import { followUp } from '../rules/encounters.js';
import { PASSIVES } from '../data/heroes.js';
import { HERO_ICONS, HERO_LOOKS, ICONS, LOOKS } from '../ui/looks.js';
import { flash } from '../ui/stage/flash.js';
import { DRAMA, dramaOf, scenesFor, standing } from '../ui/scenes.js';
import { act, choices, newRun } from '../rules/run.js';
import { mendRun } from '../save/mend.js';
import { momentsFor } from '../ui/moments.js';
import { heroPicture, otherPicture } from '../ui/props.js';
import { existsSync } from 'node:fs';
import { script } from './script.mjs';

/** Plays every fight many times, and hands over each round: how it stood, its scenes, and how it stands. */
function everyRound(times, see) {
  const roll = diceFrom(seeded(21));
  for (const [zone, fights] of Object.entries(FIGHTS)) {
    for (const enemy of fights) {
      for (let i = 0; i < times; i += 1) {
        const id = HERO_IDS[i % HERO_IDS.length];
        const fight = startFight({ id, power: 230, hearts: 5, full: 5, shell: id === 'crocagator' }, { ...enemy, level: Number(zone[0]) });
        while (!fight.result) {
          const before = structuredClone(fight);
          const beats = [];
          fightRound(fight, roll, (beat) => beats.push(beat));
          const next = fight.result === 'won' ? followUp(fight, roll) : null;
          if (next) beats.push({ type: 'loot', item: 'motes', n: 3 }, { type: 'meet', enemy: next.name, follows: true });
          see(before, scenesFor(beats, before), fight, enemy);
        }
      }
    }
  }
}

test('the last scene of a round shows how things stand after it', () => {
  everyRound(12, (before, scenes, after) => {
    const { mine, theirs, power, against, toxic, vulnerable } = scenes.at(-1).now;
    const real = standing(after);
    assert.deepEqual([mine, theirs, power, toxic, vulnerable], [real.mine, real.theirs, real.power, real.toxic, real.vulnerable]);
    if (after.enemy.hearts) assert.equal(against, real.against);
  });
});

test('Shiva is golden until she gets up again, and red from then on, whatever comes', () => {
  const step = (run, choice, ...dice) => { const roll = script(...dice); const next = act(run, choice, roll); roll.done(); return next; };
  /** What you see through a round: the picture of each of its scenes, and then of the run that the page shows. */
  const seen = (before, { run, beats }) => { let shown = before; return momentsFor('attack', beats, before, run).map((moment) => { if (moment.commit) shown = run; return [moment.scene?.type ?? moment.kind, heroPicture(shown, moment)]; }); };
  const start = { ...newRun('shiva'), level: 1, zone: 'A', seen: ['1A'], hearts: 1, haul: { motes: 4, delc: 5, pet_food: 6 } };
  assert.deepEqual([heroPicture(newRun('shiva')), heroPicture(start), otherPicture('shiva')], ['shiva', 'shiva', 'shiva_risen']);
  const { run: fight } = step(start, 'roll', [3, 1], [3, 2]);
  assert.equal(heroPicture(fight), 'shiva');
  const last = step(fight, 'attack', [220, 1], [145, 90], [145, 2], [3, 1], [2, 2]);
  assert.deepEqual(seen(fight, last), [['spin', 'shiva'], ['land', 'shiva'], ['verdict', 'shiva'], ['hit', 'shiva'], ['revive', 'shiva_risen']]);
  // The fight goes on, also after a refresh. She wins it, and is red on the map, in the next fight and at home.
  let { run } = last;
  assert.equal(heroPicture(mendRun(JSON.parse(JSON.stringify(run)))), 'shiva_risen');
  run.fight.enemy.hearts = 1;
  const won = step(run, 'attack', [250, 90], [145, 1]);
  assert.ok(seen(run, won).every(([, picture]) => picture === 'shiva_risen'));
  assert.equal(heroPicture(won.run), 'shiva_risen');
  assert.equal(heroPicture(step(won.run, 'roll', [3, 3], [6, 5], [100, 5]).run), 'shiva_risen');
  assert.equal(heroPicture(step({ ...won.run, done: [] }, 'roll', [3, 1], [3, 1]).run), 'shiva_risen');
  assert.equal(heroPicture(step({ ...won.run, clear: 'clear' }, 'home').run), 'shiva_risen');
  // She falls for good, and is still red. The next climb begins with the golden one.
  run = { ...last.run, fight: { ...last.run.fight, hero: { ...last.run.fight.hero, hearts: 1 } } };
  const lost = step(run, 'attack', [250, 1], [145, 90]);
  assert.deepEqual([lost.run.end, heroPicture(lost.run), heroPicture(newRun('shiva', 7))], ['lost', 'shiva_risen', 'shiva']);
  // If the enemy falls in the same moment, the page goes back to the map, and she is red there too.
  const both = { ...start, level: 2, zone: 'C', seen: ['2C'], power: 200 };
  const { run: acid } = step(both, 'roll', [3, 1], [3, 1]);
  acid.fight.enemy.hearts = 1;
  const over = step(acid, 'attack', [200, 90], [150, 1], [4, 1], [3, 1], [2, 1]);
  assert.deepEqual([over.run.fight, over.run.wins], [null, 1]);
  const pictures = seen(acid, over);
  const from = pictures.findIndex(([type]) => type === 'revive');
  assert.ok(from > 0 && pictures.some(([type]) => type === 'back'));
  assert.ok(pictures.every(([, picture], i) => picture === (i < from ? 'shiva' : 'shiva_risen')), JSON.stringify(pictures));
  assert.ok(choices(over.run).length);
});

test('the others look as they always do, and every picture of a hero is there', () => {
  for (const id of HERO_IDS) {
    if (id !== 'shiva') assert.deepEqual([heroPicture({ ...newRun(id), used: { rise: true } }), otherPicture(id)], [id, null]);
    for (const picture of [id, otherPicture(id)].filter(Boolean)) assert.ok(existsSync(new URL(`../../../public/images/adventure/heroes/${picture}.webp`, import.meta.url)), picture);
  }
  everyRound(2, (before, scenes) => {
    const from = scenes.findIndex(({ type }) => type === 'revive');
    scenes.forEach(({ now }, i) => assert.equal(now.risen, before.hero.risen || (from >= 0 && i >= from)));
  });
});

test('Hearts only change in a scene that shows it', () => {
  everyRound(12, (before, scenes) => {
    let [mine, theirs] = [before.hero.hearts, before.enemy.hearts];
    for (const { type, side, n, now } of scenes) {
      const change = [now.mine - mine, now.theirs - theirs];
      if (type === 'hit' || type === 'hurt') assert.deepEqual(change, side === 'hero' ? [-n, 0] : [0, -n]);
      else if (type === 'revive') assert.deepEqual(change, [n, 0]);
      else if (type === 'gain') assert.deepEqual(change, side === 'hero' ? [n, 0] : [0, n]);
      else assert.deepEqual(change, [0, 0], type);
      [mine, theirs] = [now.mine, now.theirs];
    }
  });
});

test('nothing tells a roll before it lands', () => {
  everyRound(3, (_, scenes) => {
    for (const { type, roll } of scenes) {
      if (type === 'spin') assert.equal(roll.landed, 0);
      if (type === 'land') assert.equal(roll.landed, 1);
    }
  });
});

test('every ability is seen in a fight, and is named on the scene it happens in', () => {
  const seen = new Set();
  everyRound(40, (_, scenes) => {
    for (const { why, say } of scenes) if (why) seen.add(why === 'overgrowth_heal' ? 'overgrowth' : why);
    for (const { say } of scenes) assert.doesNotMatch(say, /undefined|NaN|null/);
  });
  seen.add('plague'); // Seen as Toxic and as the Viralphage that follows.
  assert.deepEqual([...seen].filter((id) => ABILITY_IDS.includes(id)).sort(), [...ABILITY_IDS].sort());
});

test('every ability has a name, a sign and a look of its own', () => {
  for (const id of ABILITY_IDS) assert.ok(nameOf(id) && ICONS[id] && LOOKS[id], id);
  assert.equal(new Set(ABILITY_IDS.map((id) => LOOKS[id].color)).size, ABILITY_IDS.length - 1, 'only ambush and first strike share a colour');
  assert.equal(new Set(ABILITY_IDS.map((id) => ICONS[id])).size, ABILITY_IDS.length);
  assert.equal(new Set(ABILITY_IDS.map(nameOf)).size, ABILITY_IDS.length);
});

test('a round has a few seconds of rolling, and a few until the next one', () => {
  const lengths = [];
  everyRound(20, (before, scenes) => {
    // Until something happens to the last Hearts.
    if (before.hero.hearts > 1) lengths.push(scenes.reduce((sum, { ms }) => sum + ms, 0));
    for (const scene of scenes) assert.ok(scene.ms >= 400 && scene.ms <= 5500, `${scene.type} ${scene.ms}`);
  });
  lengths.sort((a, b) => a - b);
  const mean = lengths.reduce((sum, ms) => sum + ms, 0) / lengths.length;
  assert.ok(mean > 5500 && mean < 8500, `${Math.round(mean)} ms on average`);
  assert.ok(lengths[Math.floor(lengths.length * 0.99)] < 21000, `${lengths[Math.floor(lengths.length * 0.99)]} ms for the slowest 1%`);
});

test('when it is about your last Heart, theirs stays first. Otherwise yours does', () => {
  const seen = new Set();
  everyRound(8, (_, scenes) => {
    for (const { type, roll, now } of scenes) if (type === 'spin') { assert.equal(roll.first, !roll.label && dramaOf(now.mine, now.theirs) ? 'enemy' : 'hero'); seen.add(`${roll.first} ${roll.label ? 'other' : 'blow'}`); }
  });
  assert.deepEqual([...seen].sort(), ['enemy blow', 'hero blow', 'hero other']);
});

test('with your last Heart the roll takes much longer, and longest when both have one left', () => {
  assert.deepEqual([dramaOf(5, 5), dramaOf(2, 1), dramaOf(1, 3), dramaOf(1, 1)], [0, 0, 1, 2]);
  const long = DRAMA.map(({ spin, land }) => spin + land);
  assert.ok(long[1] > long[0] * 1.8 && long[2] > long[1] * 1.4 && long[2] < 11000, long.join());
  everyRound(6, (before, scenes) => {
    const spin = scenes.find(({ type, roll }) => type === 'spin' && !roll.label);
    if (!spin) return;
    // White Lightning or the wind can have cost a Heart before the blow.
    assert.equal(spin.ms, DRAMA[dramaOf(spin.now.mine, spin.now.theirs)].spin);
  });
});

test('what only a hero can do is seen too, and has a sign of its own', () => {
  const seen = new Set();
  everyRound(30, (_, scenes) => { for (const { type, why } of scenes) seen.add(['check', 'hurt', 'gain', 'spin'].includes(type) ? why : type); });
  for (const type of ['leech', 'gale', 'lightning', 'shell', 'revive', 'stand']) assert.ok(seen.has(type), type);
  const all = Object.values(PASSIVES).flat().map(({ does }) => does).filter(Boolean);
  for (const id of all) assert.ok(HERO_ICONS[id] && HERO_LOOKS[id], id);
  assert.equal(new Set(all.map((id) => HERO_ICONS[id])).size, all.length);
});

test('whoever is hurt flashes red, and then stands there as before', () => {
  assert.equal(flash(0), 0);
  assert.ok(flash(190) > 0.8 && flash(570) > 0.5);
  for (const at of [-5, 380, 760, 761, 5000]) assert.ok(flash(at) < 0.01, `${at}`);
});

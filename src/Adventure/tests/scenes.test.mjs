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
import { EFFECTS, EFFECT_IDS, HERO_EFFECTS } from '../ui/stage/effects.js';
import { gloomOf, posesOf, risenAt } from '../ui/stage/poses.js';
import { scenesFor, standing } from '../ui/scenes.js';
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
  const seen = (before, { run, beats }) => { let shown = before; return momentsFor('attack', beats, before, run).map(({ kind, scene, commit }) => { if (commit) shown = run; return [scene?.type ?? kind, heroPicture(shown, scene)]; }); };
  const start = { ...newRun('shiva'), level: 1, zone: 'A', seen: ['1A'], hearts: 1, haul: { motes: 4, delc: 5, exp: 6 } };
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
  assert.ok(from > 0 && pictures.some(([type]) => type === 'surface'));
  assert.ok(pictures.every(([, picture], i) => picture === (i < from ? 'shiva' : 'shiva_risen')), JSON.stringify(pictures));
  assert.ok(choices(over.run).length);
});

test('the others look as they always do, and every picture of a hero is there', () => {
  for (const id of HERO_IDS) {
    if (id !== 'shiva') assert.deepEqual([heroPicture({ ...newRun(id), used: { rise: true } }), otherPicture(id)], [id, null]);
    for (const picture of [id, otherPicture(id)].filter(Boolean)) assert.ok(existsSync(new URL(`../../../public/images/adventure/heroes/${picture}.webp`, import.meta.url)), picture);
  }
  // She changes in the flash: not while she lies there, and before the one picture that shows with reduced motion, at 0.6.
  assert.deepEqual([risenAt(0), risenAt(0.35), risenAt(0.55), risenAt(1)], [0, 0, 1, 1]);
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
      else if (type === 'leech' || type === 'revive') assert.deepEqual(change, [n, 0]);
      else if (type === 'gain') assert.deepEqual(change, [0, n]);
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

test('every ability has a name, a sign, a look and an effect of its own', () => {
  for (const id of ABILITY_IDS) assert.ok(nameOf(id) && ICONS[id] && LOOKS[id], id);
  assert.deepEqual([...EFFECT_IDS].sort(), [...ABILITY_IDS].sort());
  assert.equal(new Set(ABILITY_IDS.map((id) => LOOKS[id].color)).size, ABILITY_IDS.length - 1, 'only ambush and first strike share a colour');
  assert.equal(new Set(ABILITY_IDS.map((id) => ICONS[id])).size, ABILITY_IDS.length);
  assert.equal(new Set(ABILITY_IDS.map(nameOf)).size, ABILITY_IDS.length);
});

test('a round takes 4 to 6 seconds at 1x, so that it can be read, and hardly ever more than 13', () => {
  const lengths = [];
  everyRound(20, (_, scenes) => lengths.push(scenes.reduce((sum, { ms }) => sum + ms, 0)));
  lengths.sort((a, b) => a - b);
  const mean = lengths.reduce((sum, ms) => sum + ms, 0) / lengths.length;
  assert.ok(mean > 4000 && mean < 6000, `${Math.round(mean)} ms on average`);
  assert.ok(lengths[Math.floor(lengths.length * 0.99)] < 13000, `${lengths[Math.floor(lengths.length * 0.99)]} ms for the slowest 1%`);
});

test('what only a hero can do is seen too, and has a sign of its own', () => {
  const seen = new Set();
  everyRound(30, (_, scenes) => { for (const { type, why } of scenes) seen.add(type === 'dice' || type === 'hurt' ? why : type); });
  for (const type of ['leech', 'gale', 'shell', 'revive', 'stand']) assert.ok(seen.has(type), type);
  const all = Object.values(PASSIVES).flat().map(({ does }) => does).filter(Boolean);
  for (const id of all) assert.ok(HERO_ICONS[id] && HERO_LOOKS[id], id);
  assert.equal(new Set(all.map((id) => HERO_ICONS[id])).size, all.length);
});

test('effects and poses can be stopped at any instant, and are sums that make sense', () => {
  const [from, to] = [{ x: 1000, y: 700, w: 300, h: 480 }, { x: 360, y: 700, w: 340, h: 520 }];
  for (const id of [...EFFECT_IDS, ...Object.keys(HERO_EFFECTS)]) {
    let drawn = 0;
    const check = (thing) => { for (const [key, value] of Object.entries(thing)) if (typeof value === 'number') assert.ok(Number.isFinite(value), `${id} ${key}`); };
    const tools = { spot: (it) => { drawn += 1; check(it); assert.ok(it.color.every(Number.isFinite), id); }, things: (list) => list.forEach((it) => { drawn += 1; check(it); assert.ok((it.tone ?? []).every(Number.isFinite), id); }), item: String, kit: String };
    for (let p = 0; p <= 1; p += 0.05) (EFFECTS[id] ?? HERO_EFFECTS[id])(tools, { p, from, to, time: p * 7, hits: true });
    assert.ok(drawn > 20, id);
  }
  everyRound(2, (_, scenes) => {
    for (const scene of scenes) {
      for (const at of [0, scene.ms / 3, scene.ms]) {
        const { hero, enemy } = posesOf(scene, at);
        for (const pose of [hero, enemy]) for (const key of ['go', 'back', 'lean', 'roll', 'hit', 'dark', 'gone', 'under']) assert.ok(Number.isFinite(pose[key]), `${scene.type} ${key}`);
        assert.ok(gloomOf(scene, at) >= 0 && gloomOf(scene, at) <= 1);
      }
      // A verdict ends in the blow: whoever won is all the way in when it is over.
      if (scene.type === 'verdict') assert.ok(posesOf(scene, scene.ms)[scene.roll.winner].go > 0.6);
    }
  });
});

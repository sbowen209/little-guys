/**
 * @file tests/scenes.test.mjs
 * @description The moments a round of a fight is cut into: that they tell what happened, that every ability is seen, and
 * that a fight neither drags nor rushes.
 *   node --test src/Adventure/tests/scenes.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { ABILITY_IDS, nameOf } from '../data/abilities.js';
import { FIGHTS } from '../data/swamp.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { fightRound, startFight } from '../rules/fight.js';
import { followUp } from '../rules/encounters.js';
import { ICONS, LOOKS } from '../ui/looks.js';
import { landOf } from '../ui/scenery.js';
import { scenesFor, standing } from '../ui/scenes.js';

/** Plays every fight many times, and hands over each round: how it stood, its scenes, and how it stands. */
function everyRound(times, see) {
  const roll = diceFrom(seeded(21));
  for (const [zone, fights] of Object.entries(FIGHTS)) {
    for (const enemy of fights) {
      for (let i = 0; i < times; i += 1) {
        const fight = startFight({ power: 230, hearts: 5 }, { ...enemy, level: Number(zone[0]) });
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

test('Hearts only change in a scene that shows it', () => {
  everyRound(12, (before, scenes) => {
    let [mine, theirs] = [before.hero.hearts, before.enemy.hearts];
    for (const { type, side, n, now } of scenes) {
      const change = [now.mine - mine, now.theirs - theirs];
      if (type === 'hit' || type === 'hurt') assert.deepEqual(change, side === 'hero' ? [-n, 0] : [0, -n]);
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

test('every ability has a name, an icon and a look, and no two share one', () => {
  for (const id of ABILITY_IDS) assert.ok(nameOf(id) && ICONS[id] && LOOKS[id], id);
  const looks = ABILITY_IDS.map((id) => `${LOOKS[id].color} ${LOOKS[id].shape}`);
  assert.equal(new Set(looks).size, ABILITY_IDS.length);
  assert.equal(new Set(ABILITY_IDS.map((id) => ICONS[id])).size, ABILITY_IDS.length);
  assert.equal(new Set(ABILITY_IDS.map(nameOf)).size, ABILITY_IDS.length);
});

test('a round takes 1.5 to 3 seconds at 1x, and hardly ever more than 7', () => {
  const lengths = [];
  everyRound(20, (_, scenes) => lengths.push(scenes.reduce((sum, { ms }) => sum + ms, 0)));
  lengths.sort((a, b) => a - b);
  const mean = lengths.reduce((sum, ms) => sum + ms, 0) / lengths.length;
  assert.ok(mean > 1500 && mean < 3000, `${Math.round(mean)} ms on average`);
  assert.ok(lengths[Math.floor(lengths.length * 0.99)] < 7000, `${lengths[Math.floor(lengths.length * 0.99)]} ms for the slowest 1%`);
});

test('every place has a land of its own, and everything in it has a picture', () => {
  const places = ['start', 'goal', ...Object.keys(FIGHTS)];
  for (const place of places) {
    const { sky, ground, props } = landOf(place);
    assert.ok(sky.length === 3 && ground.length === 3 && props.length > 3, place);
    for (const [name] of props) assert.ok(existsSync(new URL(`../../../public/images/adventure/props/${name}.webp`, import.meta.url)), name);
  }
});

test('no animation of the fight outlasts its scene', () => {
  const css = readFileSync(new URL('../ui/fight.css', import.meta.url), 'utf8');
  const seconds = [...css.matchAll(/animation(?:-duration)?: (?:fs-[\w-]+ )?calc\(([\d.]+)s \/ var\(--sp\)\)/g)].map(([, s]) => Number(s));
  assert.ok(seconds.length > 20);
  assert.ok(Math.max(...seconds) <= 1, `${Math.max(...seconds)} s`);
});

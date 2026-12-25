/**
 * @file tests/race.test.mjs
 * @description The rules of a race. The first test is the important one: the same rolls give the
 * same race as in the first version of the game.
 *   node --test src/Racing/tests/race.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { runRace } from '../rules/race.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { TRACK, nextFeature } from '../rules/track.js';
import { AVAILABLE_PASSIVES } from '../data/mounts.js';
import { runOriginal } from './original.mjs';

const PASSIVE_IDS = AVAILABLE_PASSIVES.map((p) => p.id);
const mount = (speed, jump, turning, ...passives) => ({ racingStats: { speed, jump, turning }, passives });

/** The race turn by turn: its beats, and where both stood when it ended. */
const turnsOf = ({ beats }) => {
  const turns = [];
  for (const beat of beats) {
    if (beat.type === 'ready') turns.push({ actor: beat.actor, beats: [] });
    if (beat.type !== 'finish') turns.at(-1)?.beats.push(beat);
  }
  return turns.map((turn) => ({
    ...turn,
    racers: turn.beats.at(-1).racers.map(({ over: _, used, turns: taken, ...state }, i) => ({ ...state, used: [...used].sort(), turns: taken + (i === turn.actor ? 1 : 0) })),
  }));
};

/** Everything the old game said out loud during a turn, worked out from the new beats. */
const saidIn = (turn) => {
  const said = [];
  for (const beat of turn.beats) {
    if (beat.type === 'ready') {
      if (beat.news.includes('resilient')) said.push('RESILIENT');
      if (beat.news.includes('caught_up')) said.push('closed the gap');
      for (const why of beat.throw.twice) if (why !== 'super_charged') said.push({ corner_demon: 'Corner Demon', soar: 'SOAR' }[why]);
    }
    if (beat.type === 'roll') {
      if (beat.charged && beat.spaces === 1) said.push('SUPER CHARGED');
      const high = beat.spaces >= beat.throw.sides * 0.5 ? 'high' : 'low';
      said.push(beat.halved ? 'recovery|' : `${beat.throw.stat === 'turning' ? 'turn' : 'speed'}_${high}|`);
    }
    if (beat.type === 'jump') {
      if (beat.throw.twice.includes('jumper')) said.push('Jumper');
      if (beat.charged) said.push('SUPER CHARGED');
      if (beat.cleared) said.push('jump_success|');
    }
    if (beat.type === 'over') {
      if (beat.how === 'tunnel') said.push('TUNNELING');
      if (beat.glide) said.push(`extra ${beat.glide} spaces`);
    }
    if (beat.type === 'fall') said.push(beat.saved ? 'HEADSTRONG' : 'jump_crash|');
    if (beat.type === 'corner' && beat.lost >= 5) said.push('hard_brake|');
  }
  return said;
};

const randomEntrant = (random) => {
  const die = (sides) => Math.floor(random() * sides) + 1;
  const most = [0.1, 0.35, 0.7][die(3) - 1];
  return mount(die(40), die(40), die(40), ...PASSIVE_IDS.filter(() => random() < most));
};

test('the same rolls give the same race as the first version of the game', async () => {
  const RACES = 3000;
  let turnsSeen = 0;
  const passivesSeen = new Set();
  for (let race = 0; race < RACES; race += 1) {
    const make = seeded(race + 1);
    const entrants = [randomEntrant(make), randomEntrant(make)];
    // The one case where the first version never started. It has a test of its own.
    if (entrants.every((e) => e.racingStats.jump === 1)) continue;
    entrants.flatMap((e) => e.passives).forEach((p) => passivesSeen.add(p));

    // Both are given the same rolls, and have to ask for the same dice in the same order.
    const asked = [[], []];
    const dice = (which) => { const roll = diceFrom(seeded(race * 7919)); return (sides) => { asked[which].push(sides); return roll(sides); }; };
    const old = await runOriginal(entrants, dice(0));
    const now = runRace(entrants, dice(1));

    const label = `race ${race}: ${JSON.stringify(entrants)}`;
    assert.deepEqual(asked[1], asked[0], `the same dice, ${label}`);
    assert.equal(now.first, old.first, label);
    assert.equal(now.winner, old.winner, label);
    const turns = turnsOf(now);
    assert.equal(turns.length, old.turns.length, label);
    for (const [i, turn] of turns.entries()) {
      assert.equal(turn.actor, old.turns[i].actor, label);
      assert.deepEqual(turn.racers, old.turns[i].racers, `turn ${i}, ${label}`);
      const lines = old.turns[i].said.filter((line) => !line.startsWith('finish|') && !line.startsWith('STRONG FINISHER'));
      const said = saidIn(turn);
      assert.equal(said.length, lines.length, `turn ${i}: ${JSON.stringify([said, lines])}, ${label}`);
      said.forEach((word, n) => assert.ok(lines[n].includes(word), `turn ${i}: "${lines[n]}" is not "${word}", ${label}`));
    }
    turnsSeen += turns.length;
  }
  assert.ok(turnsSeen > RACES * 10);
  assert.deepEqual([...passivesSeen].sort(), [...PASSIVE_IDS].sort(), 'every passive took part');
});


/* ── EACH RULE BY ITSELF ─────────────────────────────────────────── */

/** Runs until the loaded dice are used up, then lets chance finish the race. */
const opening = (entrants, ...rolls) => {
  const rest = diceFrom(seeded(1));
  return runRace(entrants, (sides) => (rolls.length ? rolls.shift() : rest(sides)));
};
const of = (race, type, actor) => race.beats.filter((b) => b.type === type && (actor === undefined || b.actor === actor));

test('two mounts with Jump 1 can start, which they could not before', () => {
  const race = runRace([mount(20, 1, 20), mount(20, 1, 20)], diceFrom(seeded(3)));
  assert.ok(race.winner === 0 || race.winner === 1);
});

test('the higher Jump goes first, and equal ones roll for it until they differ', () => {
  assert.equal(opening([mount(20, 12, 10), mount(20, 15, 10)]).first, 1);
  const race = opening([mount(20, 12, 10), mount(20, 12, 10)], 7, 7, 3, 9);
  assert.equal(race.first, 1);
  assert.deepEqual(of(race, 'first').map((b) => [b.rolls, b.tie]), [[[7, 7], true], [[3, 9], false]]);
});

test('a jump stops nothing when it is cleared, and a fall halves the next roll', () => {
  const pair = [mount(40, 20, 10), mount(40, 10, 10)];
  const cleared = opening(pair, 30, 10);
  assert.deepEqual(of(cleared, 'move', 0).slice(0, 2).map((b) => [b.from, b.to]), [[0, 25], [25, 30]]);
  const fell = opening(pair, 30, 9, 5, 15);
  assert.deepEqual(of(fell, 'fall', 0)[0].at, 25);
  assert.deepEqual([of(fell, 'roll', 0)[1].halved, of(fell, 'roll', 0)[1].spaces], [true, 7]);
});

test('a move stops where a turn starts, and what is left is lost', () => {
  const race = opening([mount(40, 20, 10), mount(40, 10, 10)], 40, 20, 5, 30);
  assert.deepEqual(of(race, 'corner', 0)[0] && [of(race, 'corner', 0)[0].at, of(race, 'corner', 0)[0].lost], [50, 20]);
});

test('Headstrong stops at its first failed jump, but does not halve the next roll', () => {
  const race = opening([mount(40, 20, 10, 'headstrong'), mount(40, 10, 10)], 30, 2, 5, 15);
  assert.equal(of(race, 'fall', 0)[0].saved, true);
  assert.equal(of(race, 'roll', 0)[1].spaces, 15);
});

test('the round only goes up when both have had their turn, whoever went first', () => {
  for (const pair of [[mount(20, 15, 15), mount(20, 10, 15)], [mount(20, 10, 15), mount(20, 15, 15)]]) {
    const ready = of(opening(pair), 'ready').map((b) => b.round);
    assert.deepEqual(ready.slice(0, 6), [1, 1, 2, 2, 3, 3]);
  }
});

test('what comes next on the track', () => {
  assert.deepEqual(nextFeature(0), { kind: 'jump', at: 25, need: 10, away: 25 });
  assert.deepEqual(nextFeature(25), { kind: 'turn', at: 50, away: 25 });
  assert.deepEqual(nextFeature(75), { kind: 'jump', at: 85, need: 10, away: 10 });
  assert.deepEqual(nextFeature(125), { kind: 'finish', at: TRACK.length, away: 25 });
});

/**
 * @file tests/trail.test.mjs
 * @description The trail of every mount to its next goal: the number on its sign is always right, it tells
 * nothing before the dice have landed, and it can be seen on every screen.
 *   node --test src/Racing/tests/trail.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { runRace } from '../rules/race.js';
import { diceFrom, seeded } from '../rules/dice.js';
import { TRACK, goalOf } from '../rules/track.js';
import { PASSIVE_IDS } from '../data/passives.js';
import { bodyOf, bubbleScale, bubbleSpot, shared, BUBBLE } from '../ui/bubble.js';
import { courseFor, stepOf } from '../ui/course.js';
import { scenesOf } from '../ui/scenes.js';
import { whenAt } from '../ui/timing.js';
import { doneAt, signBox, signSpot, studsOf } from '../ui/trail.js';

const RACES = Array.from({ length: 120 }, (_, seed) => {
  const random = seeded(seed + 900);
  const die = (n) => Math.floor(random() * n) + 1;
  const one = () => ({ racingStats: { speed: 3 + die(37), jump: die(24), turning: 2 + die(38) }, passives: PASSIVE_IDS.filter(() => random() < 0.35) });
  return runRace([one(), one()], diceFrom(random)).beats;
});
const COURSES = Object.entries({
  monitor: { width: 1920, height: 1080, top: 94, bottom: 128 }, laptop: { width: 1440, height: 900, top: 78, bottom: 106 }, tablet: { width: 1024, height: 768, top: 62, bottom: 140 },
  'phone on its side': { width: 844, height: 390, top: 46, bottom: 59 }, 'phone upright': { width: 390, height: 844, top: 92, bottom: 168 }, 'small phone upright': { width: 360, height: 640, top: 92, bottom: 168 },
}).map(([name, screen]) => [name, courseFor(screen)]);
/** A mount that stands on a space, with its trail as it is then. */
const standing = (at, over = Boolean(TRACK.jumps[at])) => { const goal = goalOf({ at, over }); return goal && { goal, from: at, at, step: stepOf(at, over), journey: null, wait: 0, done: 0, hit: false }; };
const SPACES = Array.from({ length: TRACK.length }, (_, at) => at);

test('the goal is the next jump, turn, end of a turn or finish', () => {
  const goal = (at, over = false) => { const next = goalOf({ at, over }); return next && `${next.kind} ${next.away}`; };
  assert.deepEqual([goal(0), goal(24), goal(25), goal(25, true), goal(49), goal(50), goal(74), goal(75)], ['jump 25', 'jump 1', null, 'turn 25', 'turn 1', 'straight 25', 'straight 1', 'jump 10']);
  assert.deepEqual([goal(85, true), goal(100, true), goal(115), goal(115, true), goal(125), goal(149), goal(150)], ['jump 15', 'jump 15', null, 'turn 10', 'finish 25', 'finish 1', null]);
});

test('every mount has one trail, to the right goal, from the start until the finish', () => {
  for (const beats of RACES) {
    for (const [i, { trails }] of scenesOf(beats).entries()) {
      const { type, racers } = beats[i];
      for (const side of [0, 1]) {
        assert.equal(new Set(trails[side].map((t) => t.key)).size, trails[side].length);
        const live = trails[side].filter((t) => !t.done);
        const goal = type === 'start' || type === 'finish' ? null : goalOf(racers[side]);
        assert.deepEqual(live.map((t) => [t.goal.at, t.at]), goal ? [[goal.at, racers[side].at]] : []);
        // One that is done was got to, unless the other mount won before.
        for (const t of trails[side]) if (t.done && !t.hit) assert.equal(type, 'finish');
      }
    }
  }
});

test('a trail tells nothing before the mount is off', () => {
  for (const beats of RACES) {
    const scenes = scenesOf(beats);
    for (const [i, beat] of beats.entries()) {
      if (beat.type !== 'roll' && beat.type !== 'jump') continue;
      for (const side of [0, 1]) assert.deepEqual(scenes[i].trails[side].filter((t) => !t.done), scenes[i - 1].trails[side].filter((t) => !t.done));
    }
  }
});

test('studs go out in order, as the mount runs over them, and before it stands still', () => {
  const [, course] = COURSES[1];
  let looked = 0;
  for (const beats of RACES.slice(0, 30)) {
    for (const { trails } of scenesOf(beats)) {
      for (const lane of [0, 1]) {
        for (const trail of trails[lane].filter((t) => t.journey)) {
          const times = studsOf(course, lane, trail).filter((stud) => stud.gone).map((stud) => stud.after);
          assert.deepEqual(times, [...times].sort((a, b) => a - b));
          assert.ok(times.every((ms) => ms >= 0 && ms <= trail.journey.time));
          if (trail.done) assert.ok(doneAt(course, lane, trail) >= (times.at(-1) ?? 0) - 1);
          looked += 1;
        }
      }
    }
  }
  assert.ok(looked > 300);
});

test('when a movement gets somewhere is worked out from its easing', () => {
  for (const ease of ['cubic-bezier(0.42, 0, 0.5, 1)', 'cubic-bezier(0.25, 0.45, 0.5, 1)', 'cubic-bezier(0.4, 0.2, 0.6, 0.8)']) {
    const times = Array.from({ length: 21 }, (_, i) => whenAt(ease, i / 20));
    assert.ok(times[0] < 0.001 && times[20] > 0.999 && times.every((t, i) => !i || t > times[i - 1]), ease);
  }
  assert.ok(Math.abs(whenAt('cubic-bezier(0.333, 0.333, 0.667, 0.667)', 0.3) - 0.3) < 0.001);
});

test('there is sand between the studs, and every sign is on the screen and clear of its own mount', () => {
  for (const [name, course] of COURSES) {
    for (const lane of [0, 1]) {
      for (const at of SPACES) {
        const trail = standing(at);
        const studs = studsOf(course, lane, trail).filter((stud) => !stud.gone);
        for (const [i, stud] of studs.entries()) {
          const next = studs[i + 1];
          if (!next || stud.five || next.five) continue;
          const k = (stud.scale + next.scale) / 2;
          assert.ok(Math.abs(stud.x - next.x) > 12 * k || Math.abs(stud.y - next.y) > 9 * k, `${name}: studs ${stud.space} and ${next.space} touch in lane ${lane}`);
        }
        const box = signBox(course, signSpot(course, lane, trail));
        assert.ok(box.left > -2 && box.right < course.width + 2 && box.top > course.roof - 6 && box.bottom < course.floor, `${name}: the sign of ${at} in lane ${lane} is off the screen`);
        assert.ok(shared(box, bodyOf(course.spot(trail.step, lane))) < 1, `${name}: the sign of ${at} in lane ${lane} is behind its mount`);
      }
    }
  }
});

test('a roll leaves the sign it is about in sight', () => {
  for (const [name, course] of COURSES) {
    const k = bubbleScale(course.readouts);
    let [hidden, looked] = [0, 0];
    for (const mine of SPACES) {
      for (let theirs = Math.max(0, mine - 30); theirs < Math.min(TRACK.length, mine + 30); theirs += 3) {
        for (const lane of [0, 1]) {
          const trails = [[lane, standing(mine)], [1 - lane, standing(theirs)]];
          const [own, other] = trails.map(([l, trail]) => signBox(course, signSpot(course, l, trail)));
          const { x, y } = bubbleSpot(course, course.spot(trails[0][1].step, lane), course.spot(trails[1][1].step, 1 - lane), [own, other]);
          const part = shared({ left: x - BUBBLE.wide * k, right: x + BUBBLE.wide * k, top: y - BUBBLE.high * k, bottom: y + BUBBLE.high * k }, own) / ((own.right - own.left) * (own.bottom - own.top));
          looked += 1;
          if (part > 0.25) hidden += 1;
        }
      }
    }
    assert.ok(hidden / looked < 0.02, `${name}: hidden in ${((hidden / looked) * 100).toFixed(1)}% of places`);
  }
});

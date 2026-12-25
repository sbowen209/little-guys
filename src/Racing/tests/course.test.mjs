/**
 * @file tests/course.test.mjs
 * @description The map: every space in its place, on screens from a small phone to a large monitor.
 *   node --test src/Racing/tests/course.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { PLATE, STEPS, TALL_AS, courseFor, nameBelow, reachOf, stepOf } from '../ui/course.js';
import { BUBBLE, bubbleScale, bubbleSpot } from '../ui/bubble.js';
import { TRACK } from '../rules/track.js';

/** Screens, and about how much the bars take of each. */
const SCREENS = {
  'large monitor': { width: 1920, height: 1080, top: 94, bottom: 128 },
  laptop: { width: 1440, height: 900, top: 78, bottom: 106 },
  'small laptop': { width: 1280, height: 640, top: 70, bottom: 100 },
  tablet: { width: 1024, height: 768, top: 62, bottom: 140 },
  'tablet upright': { width: 768, height: 1024, top: 62, bottom: 140 },
  'phone on its side': { width: 844, height: 390, top: 46, bottom: 59 },
  'small phone on its side': { width: 667, height: 375, top: 46, bottom: 59 },
  'phone upright': { width: 390, height: 844, top: 92, bottom: 168 },
  'small phone upright': { width: 360, height: 640, top: 92, bottom: 168 },
};
const each = (check) => { for (const [name, screen] of Object.entries(SCREENS)) check(courseFor(screen), name, screen); };

test('spaces are in order, a jump has room before and after it, and the finish is over the line', () => {
  let before = -Infinity;
  for (let at = 0; at <= TRACK.length; at += 1) {
    assert.ok(stepOf(at) > before, `space ${at}`);
    before = stepOf(at, true);
    assert.equal(before > stepOf(at), Boolean(TRACK.jumps[at]) , `space ${at}`);
  }
  assert.ok(stepOf(0) < 0 && stepOf(TRACK.length) > STEPS);
});

test('a mount never leaps across the map from one space to the next', () => {
  each((course, name) => {
    for (const lane of [0, 1]) {
      for (let u = 0; u < STEPS; u += 1) {
        const [a, b] = [course.spot(u, lane), course.spot(u + 1, lane)];
        const far = Math.hypot(a.x - b.x, a.y - b.y);
        assert.ok(far > 5 && far < 40, `${name}: step ${u} in lane ${lane} is ${far.toFixed(1)} long`);
      }
    }
  });
});

test('mounts and their names stay between the bars and inside the screen', () => {
  each((course, name) => {
    for (const lane of [0, 1]) {
      for (let u = 0; u < STEPS; u += 1) {
        const { x, y, size } = course.spot(u, lane);
        const top = y - (TALL_AS * 1.15 + PLATE.above + PLATE.height * course.readouts) * size;
        assert.ok(top >= course.roof - 12, `${name}: step ${u} lane ${lane} starts ${(course.roof - top).toFixed(0)} too high`);
        assert.ok(y + 40 <= course.floor, `${name}: step ${u} lane ${lane} is under the bar`);
        assert.ok(x - 62 >= 0 && x + 62 <= course.width, `${name}: step ${u} lane ${lane} is off the side`);
      }
    }
  });
});

test('side by side, neither mount nor its name hides the head of the other', () => {
  each((course, name) => {
    for (let mine = 0; mine < STEPS; mine += 1) {
      for (let theirs = mine - 8; theirs <= mine + 8; theirs += 1) {
        const pair = [course.spot(mine, 0), course.spot(theirs, 1)];
        const [back, front] = [...pair].sort((a, b) => a.y - b.y);
        if (Math.abs(back.x - front.x) > 60 || front.y - back.y < 1 || front.y - back.y >= 130) continue;
        assert.equal(pair[nameBelow(pair)], front, `${name}: the one in front has its name below at ${mine}, ${theirs}`);
        // The top third of the one behind is above the one in front.
        const chin = back.y - TALL_AS * 0.67 * back.size;
        assert.ok(front.y - TALL_AS * front.size >= chin, `${name}: ${mine} and ${theirs} cover ${(chin - front.y + TALL_AS * front.size).toFixed(0)}`);
        assert.ok(front.y + (12 + PLATE.height * course.readouts) * front.size <= course.floor + 6, `${name}: a name is under the bar at ${mine}`);
      }
    }
  });
});

test('names and mounts are large enough to read', () => {
  each((course, name) => {
    assert.ok(PLATE.name * course.readouts * course.scale >= 11, `${name}: names`);
    assert.ok(TALL_AS * course.scale * 0.86 >= 40, `${name}: mounts are ${(TALL_AS * course.scale * 0.86).toFixed(0)} pixels`);
  });
});

test('what a roll can reach ends at the next jump, turn or finish', () => {
  assert.deepEqual(reachOf({ at: 10, over: false }, 20).next, { kind: 'jump', at: 25, need: 10, away: 15 });
  assert.equal(reachOf({ at: 10, over: false }, 14).next, null);
  assert.ok(reachOf({ at: 25, over: true }, 5).from > stepOf(25));
});

test('a roll hides neither the other mount\'s head nor its name, wherever both are', () => {
  each((course, name) => {
    const k = bubbleScale(course.readouts);
    let hidden = 0;
    let looked = 0;
    for (let mine = 0; mine <= TRACK.length; mine += 1) {
      for (let theirs = Math.max(0, mine - 40); theirs <= Math.min(TRACK.length, mine + 40); theirs += 1) {
        for (const lane of [0, 1]) {
          const [me, other] = [course.spot(stepOf(mine), lane), course.spot(stepOf(theirs), 1 - lane)];
          const at = bubbleSpot(course, me, other);
          assert.ok(at.x - BUBBLE.wide * k > -6 && at.x + BUBBLE.wide * k < course.width + 6, `${name}: off the side at ${mine}`);
          assert.ok(at.y - BUBBLE.high * k > course.roof - 30 && at.y + BUBBLE.high * k < course.floor + 30, `${name}: under a bar at ${mine}`);
          // Its head and name: the upper third of what is drawn.
          const top = other.y - (TALL_AS + PLATE.height * course.readouts) * other.size;
          const apart = Math.abs(at.x - other.x) > BUBBLE.wide * k + 34 * other.size || at.y - BUBBLE.high * k > top + 70 * other.size || at.y + BUBBLE.high * k < top + 8;
          looked += 1;
          if (!apart) hidden += 1;
        }
      }
    }
    assert.ok(hidden / looked < 0.01, `${name}: hidden in ${((hidden / looked) * 100).toFixed(1)}% of places`);
  });
});

test('a screen with no room gives a course that can still be drawn', () => {
  for (const screen of [{ width: 0, height: 0, top: 0, bottom: 0 }, { width: 800, height: 100, top: 60, bottom: 120 }, { width: 0, height: 600, top: 60, bottom: 90 }]) {
    const course = courseFor(screen);
    for (let u = -4; u < STEPS + 6; u += 1) for (const value of Object.values(course.spot(u, 1))) assert.ok(Number.isFinite(value), JSON.stringify(screen));
  }
});

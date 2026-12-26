/**
 * @file tests/course.test.mjs
 * @description The map: every space in its place, on screens from a small phone to a large monitor.
 *   node --test src/Racing/tests/course.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { FEATURES, STEPS, TALL_AS, courseFor, leapFor, stepOf } from '../ui/course.js';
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
        assert.ok(far > 5 && far < 44, `${name}: step ${u} in lane ${lane} is ${far.toFixed(1)} long`);
      }
    }
  });
});

test('mounts stay between the bars and inside the screen', () => {
  each((course, name) => {
    for (const lane of [0, 1]) {
      for (let u = 0; u < STEPS; u += 1) {
        const { x, y, size } = course.spot(u, lane);
        const top = y - TALL_AS * 1.15 * size;
        assert.ok(top >= course.roof + 10, `${name}: step ${u} lane ${lane} starts ${(course.roof - top).toFixed(0)} too high`);
        assert.ok(y + 40 <= course.floor, `${name}: step ${u} lane ${lane} is under the bar`);
        assert.ok(x - 62 >= 0 && x + 62 <= course.width, `${name}: step ${u} lane ${lane} is off the side`);
      }
    }
  });
});

test('side by side, neither mount hides the head of the other', () => {
  each((course, name) => {
    for (let mine = 0; mine < STEPS; mine += 1) {
      for (let theirs = mine - 8; theirs <= mine + 8; theirs += 1) {
        const pair = [course.spot(mine, 0), course.spot(theirs, 1)];
        const [back, front] = [...pair].sort((a, b) => a.y - b.y);
        if (Math.abs(back.x - front.x) > 60 || front.y - back.y < 1 || front.y - back.y >= 130) continue;
        // The top third of the one behind is above the one in front.
        const chin = back.y - TALL_AS * 0.67 * back.size;
        assert.ok(front.y - TALL_AS * front.size >= chin, `${name}: ${mine} and ${theirs} cover ${(chin - front.y + TALL_AS * front.size).toFixed(0)}`);
      }
    }
  });
});

test('letters and mounts are large enough to see', () => {
  each((course, name) => {
    assert.ok(16 * course.readouts * course.scale >= 11, `${name}: letters`);
    const small = TALL_AS * course.scale * Math.min(...[0, 60, 100].map((u) => course.spot(u, 1).size));
    assert.ok(small >= 40, `${name}: mounts are ${small.toFixed(0)} pixels`);
  });
});

test('a roll does not hide the other mount\'s head, wherever both are', () => {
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
          // Its head: the upper third of it.
          const top = other.y - TALL_AS * other.size;
          const apart = Math.abs(at.x - other.x) > BUBBLE.wide * k + 34 * other.size || at.y - BUBBLE.high * k > top + 44 * other.size || at.y + BUBBLE.high * k < top + 8;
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

test('a leap clears the logs everywhere, and is as high as ever where there is room', () => {
  each((course, name) => {
    for (const { step } of FEATURES.filter(({ kind }) => kind === 'jump')) {
      for (const lane of [0, 1]) {
        const leap = leapFor(course, course.spot(step, lane), TALL_AS * 1.15);
        assert.ok(leap >= 48 && leap <= 74, `${name}: ${leap}`);
        if (lane === 0) assert.equal(leap, 74, `${name}: the inside lane has room`);
      }
    }
  });
});

test('the statue stands on the lawn, clear of both straights', () => {
  each((course, name) => {
    const { x, y, ring, size } = course.shrine;
    const inside = course.line(0, STEPS, -0.5);
    const [left, right] = [Math.min(...inside.map((p) => p.x)), Math.max(...inside.map((p) => p.x))];
    assert.ok(Math.abs(x - course.width / 2) < 2, `${name}: it is in the middle`);
    assert.ok(x - ring > left && x + ring < right, `${name}: its stone is wider than the lawn`);
    const [top, bottom] = [Math.min(...inside.map((p) => p.y)), Math.max(...inside.map((p) => p.y))];
    assert.ok(y - size > top && y + ring * 0.38 < bottom - 10, `${name}: it is on the track`);
  });
});

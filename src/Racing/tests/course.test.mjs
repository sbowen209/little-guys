/**
 * @file tests/course.test.mjs
 * @description The course fits every screen, and no racer's name hides the other racer.
 *   node --test src/Racing/tests/course.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { EDGE, LANES, MOUNT, boxesOf, courseFor, placePlates, sideBySide } from '../ui/course.js';

/** Width, height, and what the bars at the top and bottom take. */
const SCREENS = {
  desktop: [1440, 900, 82, 110], large: [1920, 1080, 92, 124], laptop: [1280, 640, 72, 96], tablet: [1024, 768, 70, 90],
  phone: [375, 812, 92, 168], 'small phone': [320, 568, 92, 168], 'large phone': [430, 932, 92, 168],
  'phone on its side': [812, 375, 48, 60], 'small phone on its side': [667, 375, 48, 60], 'upright tablet': [768, 1024, 70, 150],
};
const each = (run) => { for (const [name, [width, height, top, bottom]] of Object.entries(SCREENS)) run(courseFor({ width, height, top, bottom }), name); };
const NAMES = ['Tunnel Viper', 'Buoffolaunt'];

test('the whole track is on the screen, clear of the bars', () => each((course, name) => {
  for (let space = 0; space < 150; space += 1) {
    for (const off of [-EDGE, EDGE]) {
      const { x, y } = course.at(space, off);
      assert.ok(x >= 0 && x <= course.width, `${name}: space ${space} is at ${x} of ${course.width}`);
      assert.ok(y > course.roof && y < course.floor, `${name}: space ${space}`);
    }
    for (const lane of [0, 1]) {
      const { y, size } = course.at(space, LANES[lane]);
      assert.ok(y - MOUNT * size > course.roof - 2, `${name}: the head on space ${space} is under the bar`);
    }
  }
}));

test('the infield is open: the two straights never touch', () => each((course, name) => {
  const [a, b] = [course.at(25, -EDGE), course.at(100, -EDGE)];
  assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 90, name);
}));

test('spaces follow each other evenly, with no jump at the ends of a turn', () => each((course, name) => {
  for (let space = 0; space < 150; space += 1) {
    const [a, b] = [course.at(space), course.at(space + 1)];
    const step = Math.hypot(a.x - b.x, a.y - b.y);
    assert.ok(step > 4 && step < 32, `${name}: ${space} to ${space + 1} is ${step.toFixed(1)}`);
  }
}));

test('two racers are always both in view, even on the same space', () => each((course, name) => {
  for (let a = 0; a <= 150; a += 1) {
    for (let b = Math.max(0, a - 12); b <= Math.min(150, a + 12); b += 1) {
      const drawn = sideBySide(course, [a, b]);
      drawn.forEach((place, i) => assert.ok(Math.abs(place - [a, b][i]) <= 3.5, 'near its own space'));
      if (a !== b) assert.equal(drawn[0] > drawn[1], a > b, 'whoever leads is drawn ahead');
      const [p, q] = drawn.map((place, lane) => course.at(place, LANES[lane]));
      assert.ok(Math.abs(p.x - q.x) > 56 * p.size || Math.abs(p.y - q.y) > 80 * p.size, `${name}: ${a} and ${b} are ${Math.abs(p.x - q.x).toFixed(0)} by ${Math.abs(p.y - q.y).toFixed(0)} apart`);
    }
  }
}));

test('a name is never on the other racer\'s name or head, wherever they stand', () => each((course, name) => {
  let worst = 0;
  for (let a = 0; a <= 150; a += 3) {
    for (let b = 0; b <= 150; b += 3) {
      const racers = sideBySide(course, [a, b]).map((space, lane) => ({ space, lane, name: NAMES[lane], tags: (a + lane) % 3 }));
      worst = Math.max(worst, placePlates(course, racers).covers);
      const { way } = placePlates(course, racers);
      racers.forEach((racer, i) => {
        const { plate } = boxesOf(course, racer, way[i]);
        assert.ok(plate.left >= 0 && plate.right <= course.width, `${name}: ${a} and ${b}`);
        assert.ok(plate.top >= course.roof - 3, `${name}: the name on ${a} and ${b} is under the top bar`);
        assert.ok(plate.bottom <= course.floor + 1, `${name}: the name on ${a} and ${b} is under the bar`);
      });
    }
  }
  assert.ok(worst < 260, `${name}: ${worst.toFixed(0)}`);
}));

test('a pointer finds the space under it, and nothing off the track', () => each((course) => {
  for (const space of [1, 25, 60, 85, 100, 130, 150]) {
    const { x, y } = course.at(space);
    assert.equal(course.spaceNear(x, y), space);
  }
  assert.equal(course.spaceNear(course.middle, course.centre), null);
}));

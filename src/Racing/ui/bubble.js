/**
 * @file ui/bubble.js
 * @description Finds a place for what a mount rolls: beside it, above it or below it, wherever it hides
 * neither mount and stays on the screen.
 */

import { PLATE, TALL_AS, nameBelow } from './course.js';

/** Half the size of a bubble, before it is drawn larger on a small screen. */
export const BUBBLE = { wide: 52, high: 53 };
const largest = 1.5;
export const bubbleScale = (readouts) => Math.min(readouts, largest);

const box = (x, y, wide, high) => ({ left: x - wide, right: x + wide, top: y - high, bottom: y + high });
/** A mount with its name, over its head or `below` its feet. */
const bodyOf = ({ x, y, size }, readouts, below) => {
  const name = PLATE.height * readouts;
  return { left: x - 58 * size, right: x + 58 * size, top: y - (TALL_AS * 1.08 + (below ? 0 : name)) * size, bottom: y + (14 + (below ? name : 0)) * size };
};
const shared = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
const outside = (a, course) => Math.max(0, 4 - a.left) + Math.max(0, a.right - course.width + 4) + Math.max(0, course.roof + 4 - a.top) + Math.max(0, a.bottom - course.floor + 4);

/** The middle of the bubble. `me` and `other` are spots on the course (course.js). */
export const bubbleSpot = (course, me, other) => {
  const k = bubbleScale(course.readouts);
  const [wide, high] = [BUBBLE.wide * k, BUBBLE.high * k];
  const below = nameBelow([me, other]);
  const body = bodyOf(me, course.readouts, below === 0);
  const theirs = bodyOf(other, course.readouts, below === 1);
  const side = 58 * me.size + wide + 4;
  const level = me.y - 70 * me.size;
  const ahead = course.tall ? (me.x > course.width / 2 ? 1 : -1) : me.faces;
  // In order of preference: in front, behind, above, below, then the corners.
  const places = [
    [me.x + ahead * side, level], [me.x - ahead * side, level], [me.x, body.top - high - 4], [me.x, body.bottom + high + 4],
    ...[1, -1].flatMap((way) => [[me.x + way * side, body.top - high * 0.4], [me.x + way * side, body.bottom + high * 0.4]]),
  ].map(([x, y], order) => {
    const here = box(x, y, wide, high);
    return { x, y, cost: shared(here, theirs) + shared(here, body) * 0.6 + outside(here, course) * 400 + order * 40 };
  });
  return places.reduce((best, place) => (place.cost < best.cost ? place : best));
};

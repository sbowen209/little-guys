/**
 * @file ui/course.js
 * @description Where everything stands on The Oval, worked out for the screen it is on:
 *
 *   wide   the oval lies on its side. The first straight is the near one, from left to right, and the
 *          finish is at its left end
 *   tall   for an upright phone, the same oval turned a quarter: up the right side, down the left
 *
 * It is seen from the stands, so what is further up the screen is further away and smaller.
 * Everything is in course units; `scale` turns them into pixels.
 *
 * A place on the track is a step `u` and a lane `t`. Lane 0 is the inside one and 1 the outside one;
 * the track runs from t = -0.5 to 1.5. A step is a space, except that a jump takes up room of its
 * own, so a mount can stand before it or after it on the same space.
 */

import { JUMPS, MARKS, TRACK, inTurn } from '../rules/track.js';

/** How many steps a jump takes up. */
export const JUMP_ROOM = 5;
/** The steps where each part of the track starts: near straight, first turn, far straight, last turn, and the end. */
const jumpsIn = (from, to) => JUMPS.filter(({ at }) => at >= from && at < to).length;
const [first, last] = TRACK.turns;
const PARTS = [0, first.start + jumpsIn(0, first.start) * JUMP_ROOM];
PARTS.push(PARTS[1] + first.end - first.start);
PARTS.push(PARTS[2] + last.start - first.end + jumpsIn(first.end, last.start) * JUMP_ROOM);
PARTS.push(PARTS[3] + last.end - last.start);
export const STEPS = PARTS[4];

/** The step of a space. `over`: past the jump on that space, or before it. */
export const stepOf = (at, over = false) => {
  // Behind the line at the start, and well over it at the finish.
  if (at <= 6) return at - 3.6 * (1 - at / 6);
  if (at >= TRACK.length) return STEPS + 5;
  return at + JUMP_ROOM * (JUMPS.filter((j) => j.at < at).length + (over && TRACK.jumps[at] ? 1 : 0));
};
export const jumpStep = (at) => stepOf(at) + JUMP_ROOM / 2;

const between = (from, to, share) => from + (to - from) * share;
const clamp = (low, value, high) => Math.max(low, Math.min(high, value));

/** Turns a share of a half ellipse's length into a share of its angle, so spaces in a turn are as long as each other. */
const evenly = (rx, ry) => {
  const PIECES = 60;
  const point = (i) => [rx * Math.cos((i / PIECES) * Math.PI), ry * Math.sin((i / PIECES) * Math.PI)];
  const lengths = [0];
  for (let i = 1; i <= PIECES; i += 1) { const [a, b] = [point(i - 1), point(i)]; lengths.push(lengths[i - 1] + Math.hypot(a[0] - b[0], a[1] - b[1])); }
  return (share) => {
    const want = share * lengths[PIECES];
    const i = clamp(1, lengths.findIndex((n) => n >= want), PIECES);
    return (i - 1 + (want - lengths[i - 1]) / (lengths[i] - lengths[i - 1])) / PIECES;
  };
};

/** A mount of ordinary size is this tall. */
export const TALL_AS = 128;
/** Letters over the track, and the fewest pixels they may be high: on a small screen readouts are drawn larger. */
const [LETTERS, READABLE] = [16, 11.5];

/** How large mounts are drawn on the far straight and on the near one. */
const [FAR_SIZE, NEAR_SIZE] = [0.86, 1.06];
/** Room above the furthest lane for the tallest mount at that `size`, and some of a leap. All the sky there is: what is left over goes to the lawn. */
const headFor = (size) => TALL_AS * 1.15 * size + 24;

/* From lane to lane on the `far` and the `near` straight. `foot`: below the near one, for the rail and a strip of grass. The rest of `height`, and most of what a screen has over, is the lawn between them. */
const WIDE = { width: 1480, height: 634, far: 76, near: 90, foot: 60, open: 120 };
/** Half the width of the oval's ends, for a lane. */
const END = { inside: 112, lane: 100 };

const wideCourse = (width, height, roof, floor) => {
  const { far, near, foot } = WIDE;
  const spare = Math.max(0, floor - roof - WIDE.height);
  const open = Math.min(WIDE.open, spare);
  const middle = WIDE.height - headFor(FAR_SIZE) - far - near - foot;
  const low = floor - foot - Math.min(80, spare - open);
  // The lines the mounts' feet are on, from the near outside lane to the far outside one.
  const nearAt = (t) => low - near * (1 - t);
  const farAt = (t) => low - near - middle - open - far * t;
  const across = (t) => END.inside + END.lane * t;
  const half = Math.min(700, width / 2 - across(1.5) - 26);
  const even = evenly(across(0.5), (nearAt(0.5) - farAt(0.5)) / 2);
  const [top, bottom] = [farAt(1.5), nearAt(1.5)];
  return {
    top, bottom,
    size: (y) => between(FAR_SIZE, NEAR_SIZE, (y - farAt(1)) / (nearAt(1) - farAt(1))),
    lean: (y) => between(0.93, 1.02, (y - top) / (bottom - top)),
    flat: (part, share, t) => {
      const round = (angle) => [across(t) * Math.cos(angle), (nearAt(t) + farAt(t)) / 2 + ((nearAt(t) - farAt(t)) / 2) * Math.sin(angle)];
      if (part === 0) return [between(-half, half, share), nearAt(t)];
      if (part === 2) return [between(half, -half, share), farAt(t)];
      const [x, y] = round((part === 1 ? 0.5 - even(share) : even(share) - 0.5) * Math.PI);
      return part === 1 ? [half + x, y] : [-half - x, y];
    },
    faces: (part, share) => (part === 0 || (part === 1 && share < 0.5) || (part === 3 && share >= 0.5) ? 1 : -1),
  };
};

const TALL = { width: 800, foot: 66, inside: 140, lane: 158, end: 72, wide: 104 };

const tallCourse = (width, height, roof, floor) => {
  const { foot, inside, lane, end, wide } = TALL;
  const across = (t) => inside + lane * t;
  const round = (t) => end + wide * t;
  const spare = Math.max(0, floor - roof - 1000);
  const [high, low] = [roof + headFor(0.92) + round(1) + Math.min(40, spare * 0.15), floor - foot - round(1) - Math.min(40, spare * 0.15)];
  const even = evenly(across(0.5), round(0.5));
  const [top, bottom] = [high - round(1.5), low + round(1.5)];
  return {
    top, bottom,
    size: (y) => between(0.9, 1.08, (y - top) / (bottom - top)),
    lean: (y) => between(0.93, 1.03, (y - top) / (bottom - top)),
    flat: (part, share, t) => {
      if (part === 0) return [across(t), between(low, high, share)];
      if (part === 2) return [-across(t), between(high, low, share)];
      const angle = even(share) * Math.PI;
      return part === 1 ? [across(t) * Math.cos(angle), high - round(t) * Math.sin(angle)] : [-across(t) * Math.cos(angle), low + round(t) * Math.sin(angle)];
    },
    faces: (part) => (part <= 1 ? -1 : 1),
  };
};

/** The statue in the middle of the lawn, with grass all round it: { x, y, ring, size }, for Shrine.jsx. */
const shrineOn = (spot, tall) => {
  const [near, far] = [spot(PARTS[1] / 2, -0.5), spot((PARTS[2] + PARTS[3]) / 2, -0.5)];
  const x = (near.x + far.x) / 2;
  // The near rail stands in front of the lawn, so less of it is seen than there is.
  const [top, bottom] = tall ? [far.y, near.y].sort((a, b) => a - b) : [far.y, near.y - 18];
  const ring = tall ? Math.abs(near.x - far.x) * 0.42 : Math.min(102, (bottom - top) * 0.39);
  const size = ring * (tall ? 2.25 : 1.72);
  // In the middle there is as much grass over its horns as under the front of the fire. It stands a little lower.
  return { x, y: (top + bottom + size) / 2 - ring * 0.28 + (tall ? 20 : (bottom - top) * 0.04), ring, size };
};

/**
 * The course for a screen of this size, in pixels. `top` and `bottom` are how much of it the bars
 * over the race take up. The oval stands upright on an upright screen, unless `tall` says otherwise.
 */
export const courseFor = ({ width: across, height: down, top, bottom, tall = down >= across }) => {
  // A page that has not been laid out yet has no room at all, and still needs an answer.
  const scale = Math.max(0.05, tall
    ? Math.min(1.1, across / TALL.width, (down - top - bottom) / 1000)
    : Math.min(across / WIDE.width, (down - top - bottom) / WIDE.height));
  const [width, height, roof, floor] = [across, down, top, down - bottom].map((n) => n / scale);
  const readouts = clamp(1, READABLE / (LETTERS * scale), 1.9);
  const lay = (tall ? tallCourse : wideCourse)(width, height, roof, floor);

  /** { x, y, size, faces } of a step in a lane. `faces` is 1 for right and -1 for left. */
  const spot = (u, t) => {
    const at = ((u % STEPS) + STEPS) % STEPS;
    const part = PARTS.findLastIndex((from) => at >= from);
    const share = (at - PARTS[part]) / (PARTS[part + 1] - PARTS[part]);
    const [x, y] = lay.flat(part, share, t);
    return { x: width / 2 + x * lay.lean(y), y, size: lay.size(y), faces: lay.faces(part, share) };
  };
  /** Points along a lane, about one every step. */
  const line = (from, to, t) => {
    const n = Math.max(2, Math.ceil(to - from));
    return Array.from({ length: n + 1 }, (_, i) => spot(between(from, to, i / n), t));
  };
  return { tall, scale, width, height, roof, floor, readouts, top: lay.top, bottom: lay.bottom, spot, line, shrine: shrineOn(spot, tall) };
};

const text = (points) => points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
export const pathOf = (points) => `M${text(points)}`;
/** How high a mount this tall leaps. Under the bars there is less room, so it stays lower there, but always over the jump. */
export const leapFor = (course, { y, size }, high) => clamp(48, (y - course.roof) / size - high + 24, 74);
/** Where a mount stands: { at, over } is its state in a beat. */
export const spotOf = (course, { at, over }, lane) => course.spot(stepOf(at, over), lane);
/** Part of the track as a shape, between two steps and two lanes. */
export const bandOf = (course, from, to, inside = -0.5, outside = 1.5) => `M${text(course.line(from, to, inside))}L${text(course.line(from, to, outside).reverse())}Z`;

/** Where the inside and the outside rail stand, as lanes. */
export const RAILS = [-0.55, 1.56];

/** The places on the track you can read about: { kind, at, need?, step }. */
export const FEATURES = [
  ...JUMPS.map((jump) => ({ kind: 'jump', ...jump, step: jumpStep(jump.at) })),
  ...TRACK.turns.map((turn) => ({ kind: 'turn', at: turn.start, to: turn.end, step: stepOf(turn.start, true) })),
  ...MARKS.filter((mark) => mark.kind === 'straight').map((mark) => ({ ...mark, step: stepOf(mark.at) })),
  { kind: 'finish', at: TRACK.length, step: 0 },
];
export { PARTS, inTurn };

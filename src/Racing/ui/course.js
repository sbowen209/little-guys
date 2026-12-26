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

import { JUMPS, TRACK, inTurn, nextFeature } from '../rules/track.js';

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

/** The size of a name plate, before `readouts`. The letters are in race.css too. */
export const PLATE = { height: 26, name: 16, above: 6 };
/** A mount of ordinary size is this tall. */
export const TALL_AS = 128;
/** Names should be at least this many pixels high, so on a small screen readouts are drawn larger. */
const READABLE = 11.5;

/* Above the far lane: a mount and its name. `foot`: below the near lane, with the signs. */
const WIDE = { width: 1480, head: 172, far: 76, middle: 202, near: 90, foot: 94 };
/** Half the width of the oval's ends, for a lane. */
const END = { inside: 112, lane: 100 };

const wideCourse = (width, height, roof, floor) => {
  const { head, far, middle, near, foot } = WIDE;
  const spare = Math.max(0, floor - roof - (head + far + middle + near + foot));
  const open = Math.min(74, spare * 0.3);
  const low = floor - foot - Math.min(46, spare * 0.16);
  // The lines the mounts' feet are on, from the near outside lane to the far outside one.
  const nearAt = (t) => low - near * (1 - t);
  const farAt = (t) => low - near - middle - open - far * t;
  const across = (t) => END.inside + END.lane * t;
  const half = Math.min(700, width / 2 - across(1.5) - 26);
  const even = evenly(across(0.5), (nearAt(0.5) - farAt(0.5)) / 2);
  const [top, bottom] = [farAt(1.5), nearAt(1.5)];
  return {
    top, bottom,
    size: (y) => between(0.86, 1.06, (y - farAt(1)) / (nearAt(1) - farAt(1))),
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

const TALL = { width: 800, head: 190, foot: 66, inside: 122, lane: 158, end: 56, wide: 108 };

const tallCourse = (width, height, roof, floor) => {
  const { head, foot, inside, lane, end, wide } = TALL;
  const across = (t) => inside + lane * t;
  const round = (t) => end + wide * t;
  const spare = Math.max(0, floor - roof - 1000);
  const [high, low] = [roof + head + round(1) + Math.min(90, spare * 0.35), floor - foot - round(1) - Math.min(40, spare * 0.15)];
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

/**
 * The course for a screen of this size, in pixels. `top` and `bottom` are how much of it the bars
 * over the race take up. The oval stands upright on an upright screen, unless `tall` says otherwise.
 */
export const courseFor = ({ width: across, height: down, top, bottom, tall = down >= across }) => {
  // A page that has not been laid out yet has no room at all, and still needs an answer.
  const scale = Math.max(0.05, tall
    ? Math.min(1.1, across / TALL.width, (down - top - bottom) / 1000)
    : Math.min(across / WIDE.width, (down - top - bottom) / (WIDE.head + WIDE.far + WIDE.middle + WIDE.near + WIDE.foot)));
  const [width, height, roof, floor] = [across, down, top, down - bottom].map((n) => n / scale);
  const lay = (tall ? tallCourse : wideCourse)(width, height, roof, floor);
  const readouts = clamp(1, READABLE / (PLATE.name * scale), 1.9);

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
  return { tall, scale, width, height, roof, floor, readouts, top: lay.top, bottom: lay.bottom, spot, line, plate: tall ? 150 : 190 };
};

const text = (points) => points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
export const pathOf = (points) => `M${text(points)}`;
/** Where a mount stands: { at, over } is its state in a beat. */
export const spotOf = (course, { at, over }, lane) => course.spot(stepOf(at, over), lane);
/** Part of the track as a shape, between two steps and two lanes. */
export const bandOf = (course, from, to, inside = -0.5, outside = 1.5) => `M${text(course.line(from, to, inside))}L${text(course.line(from, to, outside).reverse())}Z`;

/**
 * The spaces a mount can get to with the roll it is about to make, as steps, and whether that takes
 * it to whatever comes next. `far` is the most it can move.
 */
export const reachOf = ({ at, over }, far) => {
  const next = nextFeature(at);
  const to = Math.min(at + far, next.at);
  return { from: stepOf(at, over), to: stepOf(to) + (next.kind === 'finish' && to === next.at ? -5 : 0), next: at + far >= next.at ? next : null };
};

/**
 * Which of two mounts wears its name below its feet, given both spots: the one in front, when it is so
 * close that its name would cover the other's face. -1 when neither does.
 */
export const nameBelow = ([a, b]) => (Math.abs(a.x - b.x) < 130 && Math.abs(a.y - b.y) < 130 ? (a.y > b.y ? 0 : 1) : -1);

/** The places on the track you can read about: { kind, at, need?, step }. */
export const FEATURES = [
  ...JUMPS.map((jump) => ({ kind: 'jump', ...jump, step: jumpStep(jump.at) })),
  ...TRACK.turns.map((turn) => ({ kind: 'turn', at: turn.start, to: turn.end, step: stepOf(turn.start, true) })),
  { kind: 'finish', at: TRACK.length, step: 0 },
];
export { PARTS, inTurn };

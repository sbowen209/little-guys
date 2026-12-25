/**
 * @file ui/course.js
 * @description Where things stand on the course. It is worked out for the screen it is on:
 *
 *   wide   the start is at the top left, and the first straight runs along the far side
 *   tall   the same course turned a quarter to the left: the first straight runs up the left side
 *
 * Either way it lies on the grass in perspective, so what is further up is further away and
 * smaller. Everything is measured in course units; `scale` turns them into pixels.
 *
 * `off` is how far across the track: -1 is the inner lane, 1 the outer lane, EDGE the rails.
 */

import { TRACK } from '../rules/track.js';

export const EDGE = 1.78;
/** The first racer runs in the inner lane, the second in the outer one. */
export const LANES = [-1, 1];
/** A mount is drawn in a box this large, standing on its lower edge. */
export const MOUNT = 134;
/** The name of a racer and the space it is on. The size of the text is in race.css too. */
export const PLATE = { height: 27, name: 16, gap: 5 };

const clamp = (low, value, high) => Math.max(low, Math.min(high, value));
const between = (from, to, share) => from + (to - from) * share;
/** Names should be at least this many pixels high, so on a small screen they are drawn larger. */
const READABLE = 11.5;

const WIDE = { width: 1480, height: 610, most: 1.3, across: 58, up: 31, radius: 178, below: 84 };
const TALL = { width: 590, height: 840, most: 1.15, across: 47, up: 31, radius: 84, below: 58 };

/** The angle, from -90 to 90 degrees, at which this share of a turn is behind you: a turn is wider than it is long, or the other way round. */
const bend = (ru, rv) => {
  const STEPS = 60;
  const lengths = [0];
  for (let i = 0; i < STEPS; i += 1) {
    const a = ((i + 0.5) / STEPS - 0.5) * Math.PI;
    lengths.push(lengths[i] + Math.hypot(ru * Math.sin(a), rv * Math.cos(a)));
  }
  return (share) => {
    const goal = share * lengths[STEPS];
    const i = Math.min(STEPS - 1, lengths.findIndex((l, n) => lengths[n + 1] >= goal && l <= goal));
    return ((i + (goal - lengths[i]) / (lengths[i + 1] - lengths[i])) / STEPS - 0.5) * Math.PI;
  };
};

/** Where a space is along the oval. `along` runs from -1 to 1, and (nu, nv) points away from the middle. */
const onOval = (space, turn) => {
  const at = ((space % TRACK.length) + TRACK.length) % TRACK.length;
  if (at <= 50) return { along: at / 25 - 1, nu: 0, nv: -1 };
  if (at <= 75) { const a = turn((at - 50) / 25); return { along: 1, nu: Math.cos(a), nv: Math.sin(a) }; }
  if (at <= 125) return { along: 1 - (at - 75) / 25, nu: 0, nv: 1 };
  const a = turn((at - 125) / 25) + Math.PI;
  return { along: -1, nu: Math.cos(a), nv: Math.sin(a) };
};

/** Room above the furthest feet: the racer, and its name over it. */
const headroom = (readouts) => MOUNT * 0.88 + PLATE.gap + PLATE.height * readouts + 4;

const wideCourse = ({ w, roof, floor, readouts }) => {
  const spare = Math.max(0, floor - roof - WIDE.height);
  /** The feet of the far outer lane, and of the near one. Room to spare goes to the stands and the infield. */
  const far = roof + headroom(readouts) + Math.min(130, spare * 0.5);
  const near = floor - WIDE.below;
  const [middle, centre, rv] = [w / 2, (far + near) / 2, (near - far) / 2 - WIDE.up];
  const size = (v) => between(0.88, 1.06, (v + 1) / 2);
  const half = middle / 1.05 - 26 - WIDE.radius - WIDE.across * EDGE;
  const turn = bend(WIDE.radius, rv);
  return {
    tall: false, middle, centre,
    /** Which way a racer looks there: 1 is right. */
    looks: (space) => { const at = space % TRACK.length; return at < 62.5 || at >= 137.5 ? 1 : -1; },
    at: (space, off = 0) => {
      const { along, nu, nv } = onOval(space, turn);
      const s = size(nv);
      const across = along * half + nu * (WIDE.radius + off * WIDE.across);
      return { x: middle + across * (1 + nv * 0.05), y: centre + nv * (rv + off * WIDE.up * s), size: s };
    },
  };
};

const tallCourse = ({ w, roof, floor, readouts }) => {
  const spare = Math.max(0, floor - roof - TALL.height);
  const far = roof + headroom(readouts) + Math.min(110, spare * 0.4);
  const near = floor - TALL.below - Math.min(20, spare * 0.1);
  const [middle, centre] = [w / 2, (far + near) / 2];
  const half = (near - far) / 2 - TALL.radius - TALL.up;
  const size = (u) => between(0.98, 0.82, (u + 1) / 2);
  const rv = Math.min(270, middle / 1.05 - 8 - TALL.across * EDGE);
  const turn = bend(TALL.radius, rv);
  return {
    tall: true, middle, centre,
    looks: (space) => (space % TRACK.length < 75 && space !== TRACK.length ? 1 : -1),
    at: (space, off = 0) => {
      const { along, nu, nv } = onOval(space, turn);
      const up = along * half + nu * (TALL.radius + off * TALL.up);
      const share = up / (half + TALL.radius);
      return { x: middle + nv * (rv + off * TALL.across) * (1 - share * 0.05), y: centre - up, size: size(share) };
    },
  };
};

/** The space whose middle line is nearest to a point, or null when the point is not on the track. */
const spaceNear = (course, x, y) => {
  let best = null;
  for (let space = 1; space <= TRACK.length; space += 1) {
    const { x: cx, y: cy } = course.at(space);
    const far = Math.hypot(cx - x, cy - y);
    if (!best || far < best.far) best = { space, far };
  }
  const [inner, outer] = [course.at(best.space, -EDGE), course.at(best.space, EDGE)];
  return best.far <= Math.hypot(outer.x - inner.x, outer.y - inner.y) / 2 ? best.space : null;
};

/** The course for a screen of this size, in pixels. `top` and `bottom` are what the bars take up. */
export const courseFor = ({ width, height, top, bottom }) => {
  const tall = height >= width;
  const need = tall ? TALL : WIDE;
  // A window being opened can have no size for a moment.
  const scale = Math.max(0.1, Math.min(need.most, width / need.width, (height - top - bottom) / need.height));
  const [w, h, roof, floor] = [width, height, top, height - bottom].map((n) => n / scale);
  const readouts = clamp(1, READABLE / (PLATE.name * scale), 1.7);
  const course = (tall ? tallCourse : wideCourse)({ w, roof, floor, readouts });
  return {
    ...course, scale, width: w, height: h, roof, floor, readouts,
    spaceNear: (x, y) => spaceNear(course, x, y),
  };
};

/* ── SIDE BY SIDE ────────────────────────────────────────────────── */

/** Two mounts this far apart, times their size, are both in full view: beside each other, or one above the other. */
const CLEAR = { x: 82, y: 100 };
/** The furthest a racer is drawn from its space, and in what steps. */
const MOST = 3.5;

/**
 * Where to draw both racers so that neither hides the other: on their spaces when there is room,
 * and otherwise a little further along and a little further back. Level, the outer lane is drawn ahead.
 */
export const sideBySide = (course, places) => {
  const ahead = places[0] > places[1] ? 0 : 1;
  for (let push = 0; push <= MOST; push += 0.25) {
    const drawn = places.map((place, lane) => place + (lane === ahead ? push : -push));
    const [a, b] = drawn.map((place, lane) => course.at(place, LANES[lane]));
    const size = (a.size + b.size) / 2;
    if (Math.abs(a.x - b.x) >= CLEAR.x * size || Math.abs(a.y - b.y) >= CLEAR.y * size) return drawn;
  }
  return places.map((place, lane) => place + (lane === ahead ? MOST : -MOST));
};

/* ── NAMES ───────────────────────────────────────────────────────── */

const overlap = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

/** A guess at how wide a plate is, good enough to keep two apart. */
export const plateWidth = (name) => 58 + name.length * 9.2;

/** The width of one status beside a name, with its gap. */
const TAG = 29;

/** What a racer covers: its head, and its plate over that or under its feet. What is on it (`tags` of them) stands beside its name, towards the middle. */
export const boxesOf = (course, { space, lane, name, tags = 0 }, above) => {
  const { x, y, size } = course.at(space, LANES[lane]);
  const half = (plateWidth(name) * course.readouts) / 2;
  const at = clamp(half + 5, x, course.width - half - 5);
  const high = PLATE.height * course.readouts;
  const beside = tags * TAG * course.readouts;
  const right = x < course.middle;
  const top = above ? y - MOUNT * size - PLATE.gap - high : y + PLATE.gap;
  return {
    head: { left: x - 38 * size, right: x + 38 * size, top: y - MOUNT * size, bottom: y - MOUNT * size * 0.45 },
    plate: { left: at - half - (right ? 0 : beside), right: at + half + (right ? beside : 0), top, bottom: top + high },
    /** From the feet to the middle of the plate. */
    dx: at - x, dy: top + high / 2 - y, tagsRight: right,
  };
};

/**
 * Over the head or under the feet, for both racers, so no name covers the other's name or head.
 * Whoever stands further back has it over the head, unless there is a better way.
 */
export const placePlates = (course, racers) => {
  const further = course.at(racers[0].space, LANES[0]).y <= course.at(racers[1].space, LANES[1]).y ? 0 : 1;
  const ways = [[further === 0, further === 1], [further === 1, further === 0], [true, true], [false, false]];
  let best = null;
  for (const way of ways) {
    const [a, b] = racers.map((r, i) => boxesOf(course, r, way[i]));
    const bad = overlap(a.plate, b.plate) * 3 + overlap(a.plate, b.head) + overlap(b.plate, a.head);
    if (!best || bad < best.bad - 1) best = { bad, way, covers: bad };
    if (bad === 0) break;
  }
  return best;
};

/**
 * @file ui/trail.js
 * @description Where the trail of a mount lies: a stud for every space from its hooves to its next goal, and
 * a sign at the goal with how many spaces are left. The trails of a race are worked out in scenes.js, and
 * drawn in Trail.jsx.
 */

import { TRACK } from '../rules/track.js';
import { STEPS, stepOf } from './course.js';
import { bodyOf, shared } from './bubble.js';
import { whenAt } from './timing.js';

/** Half the size of a sign, and how high its middle is over the ground, before it is drawn larger on a small screen. */
export const SIGN = { wide: 33, high: 17, up: 31 };
export const signScale = (course) => Math.min(course.readouts, 1.5);

const goalStep = ({ at }) => (at === TRACK.length ? STEPS - 0.6 : stepOf(at));
export const goalSpot = (course, lane, { goal }) => course.spot(goalStep(goal), lane);

export const signBox = (course, { x, y, size }) => {
  const k = signScale(course) * size;
  return { left: x - SIGN.wide * k, right: x + SIGN.wide * k, top: y - (SIGN.up + SIGN.high) * k, bottom: y - (SIGN.up - SIGN.high) * k };
};
/** So many steps past its goal a sign can be pushed. */
const PUSH = 18;
/** Where the sign stands: at the goal, or as far past it as it takes for the mount not to hide it. */
export const signSpot = (course, lane, trail) => {
  const aim = goalStep(trail.goal);
  const body = bodyOf(course.spot(trail.step, lane));
  let at = course.spot(aim, lane);
  for (let past = 0.5; past <= PUSH && !trail.done && shared(signBox(course, at), body) > 0; past += 0.5) at = course.spot(aim + past, lane);
  return at;
};

/** How far the ring round a mount's hooves reaches, and the one at the goal. Studs inside either are not drawn. */
const [RING, END] = [62, 29];
/** How far it is to a place from the one before, across and down. */
const stride = (course, lane, u) => { const [here, before] = [course.spot(u, lane), course.spot(u - 1, lane)]; return [Math.abs(here.x - before.x), Math.abs(here.y - before.y)]; };
/** How many steps before a place that ring gets to it. */
const leadTo = (course, lane, u) => (RING * course.spot(u, lane).size) / Math.max(1, Math.hypot(...stride(course, lane, u)));
/** When the mount gets to a place in its run, in milliseconds. */
const passedAt = (course, lane, { journey }, u) => {
  if (!journey) return 0;
  const share = (u - leadTo(course, lane, u) - journey.from) / (journey.to - journey.from);
  return whenAt(journey.ease, Math.min(1, Math.max(0, share))) * journey.time;
};

/** When it gets to its goal, for a trail that is done. */
export const doneAt = (course, lane, trail) => passedAt(course, lane, trail, goalStep(trail.goal));

/** How large a stud can be: larger towards the goal and on a small screen, but always with some sand between it and the next. */
const STUD = { wide: 12, high: 9 };
const studScale = (course, lane, u, size, left) => {
  const [across, down] = stride(course, lane, u);
  return Math.min(size * (1.14 - 0.016 * left) * Math.sqrt(signScale(course)), 0.8 * Math.max(across / STUD.wide, down / STUD.high));
};

/**
 * The studs: { space, x, y, size, scale, five, gone, after }. Every fifth one before the goal is a larger one, so you
 * can count them. `after` is when the mount runs over it, in a run that does.
 */
export const studsOf = (course, lane, trail) => {
  const { from, goal, step } = trail;
  const end = goalSpot(course, lane, trail);
  return Array.from({ length: Math.max(0, goal.at - from - 1) }, (_, i) => {
    const space = from + 1 + i;
    const u = stepOf(space);
    const gone = trail.done || step >= u - leadTo(course, lane, u);
    const spot = course.spot(u, lane);
    return { space, ...spot, scale: studScale(course, lane, u, spot.size, goal.at - space), five: (goal.at - space) % 5 === 0, gone, after: gone ? passedAt(course, lane, trail, u) : 0 };
  }).filter(({ x, y, size }) => Math.hypot(x - end.x, y - end.y) > END * size);
};

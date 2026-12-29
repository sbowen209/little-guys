/**
 * @file ui/casting.js
 * @description When what happens in one cast, in milliseconds from its beginning. No React, so it can be tested. After the friend's notes of 29 December 2026:
 * both sides show their rolls at the same time, from left to right. It was "fairly quickly" at first, and is about a third slower since the owner asked for that the same
 * evening. It begins with a moment in which what lies there from the last cast clears away. Then yours are laid under the ones they beat, and one after the other
 * the fish loses HP or a Break. Nothing is decided before the last of them.
 *
 *   castPlan(cast) = { shows, again, lays, tells, ms }
 *     shows   [when, ...] for each place in the row, the same for both sides
 *     again   null, or the same once more if the fish makes you roll again: { from, shows }
 *     lays    when yours move under what they beat     tells   [when, ...] for each roll of the fish
 *   stateAt(cast, t, plan) = { shown, isFirst, isLaid, told, hp, breaks }      how it stands then. `breaks` are those that are gone
 */

import { ROD } from '../data/fish.js';

const [FIRST, NEXT, BREATH, LAYS, TELLS, HOLDS, WAITS] = [650, 210, 480, 700, 350, 1150, 950];

/** Between two casts there is a breath, and the next one goes by itself. The first one for every fish has a button. */
export const PAUSE = 600;
/** Which fish it is, while one is on the line or a cast is shown: the key of its page. */
export const nthOf = (run, moment) => (moment ? moment.beat.nth : run.ask.of - run.ask.tries);

export function castPlan({ theirs, again }) {
  const places = Math.max(ROD.length, theirs.length);
  const row = (from) => Array.from({ length: places }, (_, i) => from + i * NEXT);
  const shows = row(FIRST);
  const second = again ? { from: shows.at(-1) + WAITS, shows: row(shows.at(-1) + WAITS + FIRST) } : null;
  const lays = (second ?? { shows }).shows.at(-1) + BREATH;
  const tells = theirs.map((_, i) => lays + LAYS + i * TELLS);
  return { shows, again: second, lays, tells, ms: tells.at(-1) + HOLDS };
}

const passed = (times, t) => times.filter((when) => when <= t).length;
export function stateAt({ on, pairs, hurt, hp }, t, plan) {
  const isFirst = Boolean(plan.again) && t < plan.again.from;
  const told = passed(plan.tells, t);
  const beaten = pairs.slice(0, told).filter((at) => at >= 0).length;
  const isOver = told === pairs.length;
  return {
    isFirst, told, isLaid: t >= plan.lays,
    shown: passed(isFirst || !plan.again ? plan.shows : plan.again.shows, t),
    // One that only tires if all of them are beaten loses nothing before the end. What it gets back comes last.
    hp: isOver ? hp : on.hp - Math.min(hurt, beaten),
    breaks: on.breaks + told - beaten,
  };
}

/**
 * @file rules/race.js
 * @description Runs a whole race at once and returns it as a list of beats, which ui/RaceScreen.jsx
 * plays back. No React, no timing. The rules are those of the first version of the game:
 * tests/race.test.mjs races the two against each other with the same rolls.
 *
 * On its turn a mount rolls Speed on a straight or Turning in a turn, and moves that many spaces.
 *   - A jump on the way needs a Jump roll. Too low is a fall: the move ends, and the next roll is halved.
 *   - The start of a turn ends the move. Spaces left over are lost.
 *   - First past the finish wins at once.
 *
 *   beat = { type, round, actor, racers: [state, state], ...what happened }
 *     start                                    both at the line
 *     first    { how: 'stat' | 'roll', rolls?, dice?, tie? }   who goes first. A tie has no actor
 *     ready    { throw, halved, news }         whose turn it is and what it is about to roll
 *     roll     { throw, rolls, value, halved, spaces, charged }
 *     move     { from, to, glide? }            glide: the spaces Winged adds
 *     jump     { at, need, throw, rolls, value, cleared, charged }
 *     over     { at, how: 'jump' | 'tunnel', glide }           the other side of a jump
 *     fall     { at, saved }                   saved: Headstrong, so the next roll is not halved
 *     corner   { at, lost }                    stopped by a turn with spaces left over
 *     finish   { winner }
 *   throw = { stat, sides, plus: [[passive, amount]], twice: [passive] }
 */

import { diceFrom } from './dice.js';
import { TRACK, inLastTurn, inTurn } from './track.js';

/** Resilient needs to be this far behind. */
export const BEHIND = 3;

const START = { at: 0, over: false, slowed: false, charged: false, resilient: false, strides: 0, turns: 0 };

const sum = (plus) => plus.reduce((n, [, amount]) => n + amount, 0);

/**
 * `entrants` are two of { racingStats: { speed, jump, turning }, passives }. `roll(sides)` rolls one die.
 * Without `record` it is the same race, but keeps no beats: for running thousands only to see who wins.
 */
export function runRace(entrants, roll = diceFrom(Math.random), { record = true } = {}) {
  const racers = entrants.map((entrant) => ({ ...START, used: [], stats: entrant.racingStats, passives: entrant.passives ?? [] }));
  const beats = [];
  let round = 1;

  const seen = ({ at, over, slowed, charged, resilient, strides, turns, used }) => ({ at, over, slowed, charged, resilient, strides, turns, used: [...used] });
  const beat = record ? (type, actor, more) => { beats.push({ type, round, actor, racers: racers.map(seen), ...more }); } : () => {};
  const has = (racer, passive) => racer.passives.includes(passive);
  /** True the first time, for passives that work once in a race. */
  const once = (racer, passive) => {
    if (!has(racer, passive) || racer.used.includes(passive)) return false;
    racer.used.push(passive);
    return true;
  };
  /** One roll, or the better of two. */
  const cast = ({ sides, plus, twice }) => {
    const rolls = [roll(sides) + sum(plus)];
    if (twice.length) rolls.push(roll(sides) + sum(plus));
    return { rolls, value: Math.max(...rolls) };
  };

  const goFirst = () => {
    let dice = racers.map(({ stats }) => stats.jump);
    if (dice[0] !== dice[1]) {
      const first = dice[0] > dice[1] ? 0 : 1;
      beat('first', first, { how: 'stat', dice });
      return first;
    }
    // Two dice with one side would tie forever, which used to stop the race here. Toss a coin instead.
    if (dice[0] < 2) dice = [2, 2];
    for (;;) {
      const rolls = dice.map(roll);
      const tie = rolls[0] === rolls[1];
      const first = tie ? null : rolls[0] > rolls[1] ? 0 : 1;
      beat('first', first, { how: 'roll', dice, rolls, tie });
      if (!tie) return first;
    }
  };

  /** The Jump roll at a jump. Returns the spaces it adds, or null when the move ends there. */
  const jumpAt = (actor, need) => {
    const me = racers[actor];
    const { at } = me;
    const land = (how) => {
      me.over = true;
      const glide = has(me, 'winged') ? roll(2) : 0;
      beat('over', actor, { at, how, glide });
      return glide;
    };
    if (once(me, 'tunneling')) return land('tunnel');

    const twice = [me.charged && 'super_charged', once(me, 'jumper') && 'jumper'].filter(Boolean);
    me.charged = false;
    const thrown = { stat: 'jump', sides: me.stats.jump, plus: me.resilient ? [['resilient', 1]] : [], twice };
    const { rolls, value } = cast(thrown);
    if (value === 1 && has(me, 'super_charged')) me.charged = true;
    beat('jump', actor, { at, need, throw: thrown, rolls, value, cleared: value >= need, charged: me.charged });
    if (value >= need) return land('jump');

    const saved = once(me, 'headstrong');
    me.slowed = !saved;
    me.strides = 0;
    me.over = true;
    beat('fall', actor, { at, saved });
    return null;
  };

  const takeTurn = (actor) => {
    const [me, other] = [racers[actor], racers[1 - actor]];
    const turning = inTurn(me.at);
    if (turning) me.strides = 0;

    const news = [];
    const resilient = has(me, 'resilient') && me.at <= other.at - BEHIND;
    if (resilient !== me.resilient) news.push(resilient ? 'resilient' : 'caught_up');
    me.resilient = resilient;

    const thrown = {
      stat: turning ? 'turning' : 'speed',
      sides: turning ? me.stats.turning : me.stats.speed,
      plus: [
        resilient && ['resilient', 1],
        !turning && me.strides > 0 && ['strider', me.strides],
        inLastTurn(me.at) && has(me, 'strong_finisher') && ['strong_finisher', 2],
      ].filter(Boolean),
      twice: [
        me.charged && 'super_charged',
        turning && once(me, 'corner_demon') && 'corner_demon',
        !turning && has(me, 'soar') && me.at >= other.at && 'soar',
      ].filter(Boolean),
    };
    const halved = me.slowed;
    beat('ready', actor, { throw: thrown, halved, news });

    if (thrown.twice.length) me.charged = false;
    const { rolls, value } = cast(thrown);
    if (!turning && has(me, 'strider')) me.strides += 1;
    const spaces = halved ? Math.max(1, Math.floor(value / 2)) : value;
    me.slowed = false;
    if (spaces === 1 && has(me, 'super_charged')) me.charged = true;
    beat('roll', actor, { throw: thrown, rolls, value, halved, spaces, charged: me.charged });

    let left = spaces;
    let glide = false;
    while (left > 0) {
      const from = me.at;
      let stop = null;
      while (left > 0 && !stop) {
        me.at += 1;
        left -= 1;
        if (TRACK.turns.some(({ start }) => start === me.at)) stop = 'turn';
        else if (TRACK.jumps[me.at]) stop = 'jump';
        else if (me.at >= TRACK.length) stop = 'finish';
      }
      me.over = false;
      if (stop === 'turn') me.strides = 0;
      beat('move', actor, { from, to: me.at, glide });
      if (stop === 'finish') break;
      if (stop === 'turn') {
        if (left > 0) beat('corner', actor, { at: me.at, lost: left });
        break;
      }
      if (stop === 'jump') {
        const more = jumpAt(actor, TRACK.jumps[me.at]);
        if (more === null) break;
        glide = left === 0 && more > 0;
        left += more;
      }
    }
    me.turns += 1;
    return me.at >= TRACK.length;
  };

  beat('start', null);
  const first = goFirst();
  let actor = first;
  while (!takeTurn(actor)) {
    actor = 1 - actor;
    if (actor === first) round += 1;
  }
  beat('finish', actor, { winner: actor });
  return { beats, winner: actor, first, rounds: round, racers: racers.map(seen) };
}

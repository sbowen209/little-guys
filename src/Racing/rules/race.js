/**
 * @file rules/race.js
 * @description A whole race worked out in one go, as a list of beats for the race screen to
 * play back. No React, no timers and no text. tests/race.test.mjs holds it against the engine
 * this was taken from, turn by turn.
 *
 *   racer = { id, name, stats: { speed, jump, turning }, passives: [id] }
 *
 * On its turn a racer rolls one die, as large as its Speed on a straight or its Turning in a
 * turn, and moves that far. A jump on the way asks for a Jump roll. A fall ends the move and
 * halves the next one. The first space of a turn always ends the move.
 */

import { TRACK, inTurn, isLastTurn, onLap, startsTurn } from './track.js';

/** Resilient needs a gap of at least this many spaces. */
export const RESILIENT_GAP = 3;
/** Losing at least this much of a move to the start of a turn is a skid. It changes nothing but the picture. */
export const SKID = 5;

/** What a racer carries from turn to turn. */
const atTheGate = () => ({
  position: 0,
  /** Its next roll is halved. */
  dazed: false,
  /** Its next roll has Advantage: two dice, and the higher one counts. */
  advantage: false,
  /** Behind far enough for Resilient. */
  resilient: false,
  /** Strider's bonus for the next Speed roll. */
  strides: 0,
  /** Passives that work once a race and have. */
  used: [],
});

const total = (bonuses) => bonuses.reduce((sum, b) => sum + b.amount, 0);
/** Rolls once, or twice with Advantage. The bonus is in every number. */
const rollFor = (roll, sides, twice, bonuses) => {
  const rolls = [roll(sides) + total(bonuses)];
  if (twice) rolls.push(roll(sides) + total(bonuses));
  return { rolls, best: Math.max(...rolls) };
};

/** Who goes first: the higher Jump, or a roll-off between equals. */
function lineUp(racers, roll, say) {
  const jumps = racers.map((r) => r.stats.jump);
  if (jumps[0] !== jumps[1]) {
    const first = jumps[0] > jumps[1] ? 0 : 1;
    say({ type: 'lineup', racer: first, jumps });
    return first;
  }
  // Two Jumps of 1 would roll 1 against 1 for ever, so they toss a coin.
  const sides = Math.max(2, jumps[0]);
  for (;;) {
    const rolls = [roll(sides), roll(sides)];
    const first = rolls[0] === rolls[1] ? null : rolls[0] > rolls[1] ? 0 : 1;
    say({ type: 'rolloff', racer: first, jumps, rolls });
    if (first !== null) return first;
  }
}

/** One turn of racer `at`. Changes `states`, and tells every step to `say`. */
export function takeTurn({ racers, states, at, laps, roll, say }) {
  const me = states[at];
  const other = states[1 - at];
  const { stats, passives } = racers[at];
  const has = (id) => passives.includes(id);
  /** True the first time only. */
  const once = (id) => { if (!has(id) || me.used.includes(id)) return false; me.used = [...me.used, id]; return true; };
  const goal = TRACK.length * laps;

  const space = onLap(me.position);
  const turning = inTurn(space);
  const stat = turning ? 'turning' : 'speed';
  if (turning) me.strides = 0;

  /* ── The roll ── */
  me.resilient = has('resilient') && me.position <= other.position - RESILIENT_GAP;
  const cornerDemon = turning && once('corner_demon');
  const soar = !turning && has('soar') && me.position >= other.position;
  const charged = me.advantage;
  me.advantage = false;

  const bonuses = [
    me.resilient && { id: 'resilient', amount: 1 },
    !turning && has('strider') && me.strides > 0 && { id: 'strider', amount: me.strides },
    isLastTurn(space) && has('strong_finisher') && { id: 'strong_finisher', amount: 2 },
  ].filter(Boolean);
  const { rolls, best } = rollFor(roll, stats[stat], charged || cornerDemon || soar, bonuses);
  if (!turning && has('strider')) me.strides += 1;

  const halved = me.dazed;
  let left = halved ? Math.max(1, Math.floor(best / 2)) : best;
  me.dazed = false;
  const supercharged = left === 1 && has('super_charged');
  if (supercharged) me.advantage = true;
  say({ type: 'roll', racer: at, stat, sides: stats[stat], rolls, best, bonuses, halved, move: left, twice: [charged && 'super_charged', cornerDemon && 'corner_demon', soar && 'soar'].filter(Boolean), supercharged });

  /* ── The move ── */
  while (left > 0 && me.position < goal) {
    const from = me.position;
    const wasTurning = inTurn(onLap(from));
    let ends = null;
    do {
      me.position += 1;
      left -= 1;
      const here = onLap(me.position);
      if (startsTurn(here) && !wasTurning) ends = 'turn';
      else if (TRACK.jumps[here]) ends = 'jump';
      else if (me.position >= goal) ends = 'finish';
    } while (!ends && left > 0);

    if (ends === 'turn') me.strides = 0;
    say({ type: 'run', racer: at, from, to: me.position, ends, lost: ends === 'turn' ? left : 0 });
    if (ends === 'turn') break;
    if (ends !== 'jump') continue;

    const need = TRACK.jumps[onLap(me.position)];
    const jump = { type: 'jump', racer: at, space: me.position, need, sides: stats.jump };
    /** Winged: up to 2 spaces more after a jump. */
    const glide = () => { const extra = has('winged') ? roll(2) : 0; left += extra; return extra; };
    if (once('tunneling')) {
      say({ ...jump, result: 'tunnel', glide: glide() });
      continue;
    }
    const jumper = once('jumper');
    const chargedJump = me.advantage;
    me.advantage = false;
    const steadier = me.resilient ? [{ id: 'resilient', amount: 1 }] : [];
    const tried = rollFor(roll, stats.jump, jumper || chargedJump, steadier);
    const chargedAgain = tried.best === 1 && has('super_charged');
    if (chargedAgain) me.advantage = true;
    const told = { ...jump, rolls: tried.rolls, best: tried.best, bonuses: steadier, twice: [chargedJump && 'super_charged', jumper && 'jumper'].filter(Boolean), supercharged: chargedAgain };
    if (tried.best >= need) {
      say({ ...told, result: 'clear', glide: glide() });
      continue;
    }
    const steady = once('headstrong');
    me.dazed = !steady;
    me.strides = 0;
    say({ ...told, result: steady ? 'steady' : 'fall', lost: left });
    break;
  }
  return me.position >= goal;
}

/**
 * Every beat carries `states`, both racers as they are after it, `round`, and `next`, whose turn
 * it is. A round is one turn each. Returns { beats, winner }, the winner as 0 or 1.
 */
export function runRace({ racers, roll, laps = 1, record = true }) {
  const beats = [];
  const states = racers.map(atTheGate);
  let turns = 0;
  const say = (beat) => { if (record) beats.push({ ...beat, round: Math.floor(turns / 2) + 1, states: states.map((s) => ({ ...s })) }); };

  say({ type: 'gate' });
  let at = lineUp(racers, roll, say);
  while (!takeTurn({ racers, states, at, laps, roll, say })) {
    at = 1 - at;
    turns += 1;
  }
  say({ type: 'end', racer: at });
  return { beats, winner: at, rounds: Math.floor(turns / 2) + 1, positions: states.map((s) => s.position) };
}

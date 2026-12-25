/**
 * @file rules/track.js
 * @description The Oval: 150 spaces, one lap. Two straights, two turns and four jumps.
 */

export const TRACK = {
  length: 150,
  /** Space: what a Jump roll has to reach there. */
  jumps: { 25: 10, 85: 10, 100: 15, 115: 10 },
  /** From `start` up to, but not including, `end`. A move always stops where a turn starts. */
  turns: [{ start: 50, end: 75 }, { start: 125, end: 150 }],
};

export const JUMPS = Object.entries(TRACK.jumps).map(([at, need]) => ({ at: Number(at), need }));

export const inTurn = (at) => TRACK.turns.some((t) => at >= t.start && at < t.end);
export const inLastTurn = (at) => { const last = TRACK.turns.at(-1); return at >= last.start && at < last.end; };

/** What comes next for a mount at this space: a jump, a turn or the finish, and how far off it is. */
export const nextFeature = (at) => {
  const jump = JUMPS.find((j) => j.at > at);
  const turn = TRACK.turns.find((t) => t.start > at);
  if (jump && (!turn || jump.at < turn.start)) return { kind: 'jump', at: jump.at, need: jump.need, away: jump.at - at };
  if (turn) return { kind: 'turn', at: turn.start, away: turn.start - at };
  return { kind: 'finish', at: TRACK.length, away: TRACK.length - at };
};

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

/** Where the track changes from straight to turn and back: [{ kind, at }]. The last turn ends at the finish, which marks itself. */
export const MARKS = TRACK.turns.flatMap(({ start, end }) => [{ kind: 'turn', at: start }, ...(end < TRACK.length ? [{ kind: 'straight', at: end }] : [])]);

/** In a turn the next thing is its end, and the last one ends at the finish. Elsewhere it is a jump, a turn or the finish. */
const after = (at) => {
  const out = inTurn(at) && !inLastTurn(at) ? MARKS.find((mark) => mark.at > at) : null;
  return out ? { ...out, away: out.at - at } : nextFeature(at);
};
/** What a mount is on its way to: { kind, at, away }. Null while it stands before a jump it has to roll for, and once it is home. */
export const goalOf = ({ at, over }) => (at >= TRACK.length || (TRACK.jumps[at] && !over) ? null : after(at));

/** So many spaces before a turn, its end or the finish, a mount is coming up to it. */
const CLOSE = 12;
/** What a mount at this space is coming up to: { kind, at, away }, a turn, the straight after one, or the finish. Null when it is further off, or a jump comes first. */
export const comingUp = (at) => {
  const next = after(at);
  return next.kind !== 'jump' && next.away > 0 && next.away <= CLOSE ? next : null;
};
/** The mark a mount is coming up to, or has just come to, by its space. Null when there is none. */
export const markNear = (at) => { const next = comingUp(at); return next && next.kind !== 'finish' ? next.at : MARKS.find((mark) => mark.at === at)?.at ?? null; };

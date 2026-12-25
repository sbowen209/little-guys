/**
 * @file rules/track.js
 * @description The Oval: what every space does. A lap is 150 spaces, and the race starts on space 0.
 */

export const TRACK = {
  name: 'The Oval',
  length: 150,
  /** Space: the Jump roll that clears it. */
  jumps: { 25: 10, 85: 10, 100: 15, 115: 10 },
  /** From the first space to the last. The space after is on the straight again. */
  turns: [{ start: 50, end: 75 }, { start: 125, end: 150 }],
};

/** Where a distance is on the lap, from 1 to 150. Only the start itself is 0. */
export const onLap = (distance) => (distance > 0 && distance % TRACK.length === 0 ? TRACK.length : distance % TRACK.length);

export const inTurn = (space) => TRACK.turns.some((t) => space >= t.start && space < t.end);
/** Everyone stops on the first space of a turn. */
export const startsTurn = (space) => TRACK.turns.some((t) => t.start === space);
export const isLastTurn = (space) => { const { start, end } = TRACK.turns.at(-1); return space >= start && space < end; };

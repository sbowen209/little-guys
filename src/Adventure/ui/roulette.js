/**
 * @file ui/roulette.js
 * @description The one way in which chance is shown: tokens that light up one after the other until one stays lit (the friend, 29 December 2026).
 * Never a die, and never a coin. Only sums, so a test can hold them against the rules: the light stays on what they had decided before it began.
 *
 *   lightPath(ms, count, pick)   { steps: [[at, on], ...], stays }     when the light gets where, in milliseconds
 *   arrange(count, hits, isHit)  { spots: [true, false, ...], pick }   where the bad or the good ones lie, and which one it will be
 */

/** The part of the time after which the light stays where it is. The rest is for reading what it was. */
export const STAYS = 0.72;
/** About so long on one token, on average. Fast first, and slower and slower: the last one waits longest. */
const PACE = 190;
const SLOWS = 2.2;

export function lightPath(ms, count, pick) {
  const stays = ms * STAYS;
  const rounds = Math.max(1, Math.round(stays / (count * PACE)));
  const last = rounds * count + pick;
  return { stays, steps: Array.from({ length: last + 1 }, (_, i) => [i ? stays * (1 - (1 - i / last) ** (1 / SLOWS)) : 0, i % count]) };
}
/** Where the light is after `t` milliseconds, and whether it stays there. */
export const lightAt = (t, { steps, stays }) => ({ on: steps.findLast(([at]) => at <= t)?.[1] ?? 0, isStill: t >= stays });

/** When the wind comes and goes over the three tokens of a whirlwind, as parts of the time, and when it turns over the one at such a place. */
export const GUST = [0.2, 0.66];
export const turnsAt = (slot) => GUST[0] + 0.1 + slot * 0.11;
/** When the fish jumps out of the pond, as a part of the time. */
export const LEAPS = 0.52;

/** Mixes them, so that nobody can tell from where they lie what it will be. */
export function arrange(count, hits, isHit, random = Math.random) {
  const spots = Array.from({ length: count }, (_, i) => i < hits);
  for (let i = count - 1; i > 0; i -= 1) { const j = Math.floor(random() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
  const fits = spots.flatMap((spot, i) => (spot === isHit ? [i] : []));
  return { spots, pick: fits[Math.floor(random() * fits.length)] };
}

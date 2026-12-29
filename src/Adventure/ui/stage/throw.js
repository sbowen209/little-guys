/**
 * @file ui/stage/throw.js
 * @description How the coin flies: gathered from the badges, thrown, slowed, slammed into the grass. Only sums, so a test can hold
 * them against the rules: whatever is up when it lies still is what was rolled, and it never shows one thing and lands on another.
 */

import { clamp, ease, mix, span } from './gl.js';

/** Short and low: the owner found the long flight much too showy. */
export const THROW = { gather: 160, fly: 420, slow: 280, land: 160, settle: 260 };
export const LANDS_AT = THROW.gather + THROW.fly + THROW.slow;
export const THROW_MS = LANDS_AT + THROW.land + THROW.settle;
/** When the special badge of a zone is down on the coin. */
export const CLAIMS_AT = 480;
/** Half turns until it lies. Every half turn another side is up. */
export const TURNS = 7;

/** Which of the three is up after that many half turns: the other two go by before the one that stays. */
export function faceAt(turn, slot) {
  const back = (((TURNS - turn) % 3) + 3) % 3;
  return (slot + back) % 3;
}

/** How far it has turned, 0 to 1. Fast, and then so slow that the last turns can be read. */
const spun = (t) => {
  const at = clamp((t - THROW.gather) / (LANDS_AT - THROW.gather));
  const fast = 1 - (1 - at) ** 2.15;
  return fast;
};

/**
 * The coin at `t` milliseconds. null while the badges still gather.
 *   x, y   the spot on the ground under it, 0 where it was gathered and 1 where it lands
 *   high   above the ground, 1 is as high as it is wide
 *   turn   in half turns, and `lean` which way it tumbles
 *   rock   how far it leans while it settles, and `round` to which side
 */
export function coinAt(t) {
  if (t < THROW.gather) return null;
  const at = span(THROW.gather, LANDS_AT, t);
  const after = Math.max(0, t - LANDS_AT);
  const turn = at < 1 ? spun(t) * TURNS : TURNS;
  // Up quickly, hangs, and then falls as something heavy does.
  const rise = ease(0, 0.42, at);
  const fall = clamp((at - 0.62) / 0.38);
  const high = after ? Math.max(0, 0.05 * Math.sin(span(0, 150, after) * Math.PI)) : 0.62 * rise * (1 - fall ** 2.6) + 0.04;
  const way = ease(0, 0.8, at);
  const rock = after ? 0.20 * Math.exp(-after / 150) * (after < 640 ? 1 : 0) : 0;
  return { way, high, turn, lean: mix(-0.22, 0, ease(0.55, 1, at)), rock, round: after / 38, blur: at < 1 ? clamp((spun(t + 16) - spun(t)) * TURNS * 2.6) : 0, after };
}

/** The special badge at `t` milliseconds, on its way from its corner to the coin: `way` from 0 to 1, and `high` above the ground. It falls as the coin does. */
export function claimAt(t) {
  const at = clamp(t / CLAIMS_AT);
  return { way: ease(0.12, 0.86, at), high: at < 1 ? ease(0, 0.42, at) * (1 - clamp((at - 0.6) / 0.4) ** 2.6) : 0 };
}

/** From one to the next along a list, quickly and then slower, and it stops on `pick`. For which zone, which enemy and which find. */
export function lightAt(t, ms, count, pick, rounds = 2) {
  const steps = rounds * count + pick;
  const at = clamp(t / (ms * 0.78));
  return { on: Math.min(steps, Math.floor((1 - (1 - at) ** 1.9) * (steps + 0.999))) % count, still: at >= 1, since: Math.max(0, t - ms * 0.78) };
}

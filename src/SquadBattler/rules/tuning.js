/**
 * @file rules/tuning.js
 * @description Every global number in one place. Pet and enemy numbers live in data/.
 */

export const TUNING = {
  MAX_SQUAD: 5,

  /** Damage = power x attack / defence, then type, passives and this spread. */
  SPREAD: 0.08,

  /** Special meter. Pets start part-charged and charge when hit, or specials come too late. */
  CHARGE_MAX: 100,
  CHARGE_START: 40,
  CHARGE_ON_ACT: 30,
  CHARGE_ON_HIT: 12,

  /** Damage each stack deals at the end of every round. */
  POISON_PER_STACK: 4,
  BURN_POWER: 10,
  BURN_ROUNDS: 2,

  /** Extra damage taken per Cut, and the most a unit can carry. */
  CUT_BONUS: 0.12,
  CUT_MAX: 4,

  /** A Rended unit has this share of its defence. */
  REND_DEFENCE: 0.5,

  /** Shields stack up to this share of max HP. */
  SHIELD_CAP: 0.6,

  /** From this round on, every hit is multiplied by this again each round, so no fight is endless. */
  FATIGUE_ROUND: 6,
  FATIGUE_GROWTH: 1.2,
  /** Safety net only. The tests check that no fight gets near it. */
  ROUND_LIMIT: 40,

  /** Enemy health and attack gained per level above 1. */
  LEVEL_GROWTH: 0.1,
};

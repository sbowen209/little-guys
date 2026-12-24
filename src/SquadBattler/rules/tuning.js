/**
 * @file rules/tuning.js
 * @description Every global number in one place. Unit stats come from the Pet
 * Battler cards (data/cards.js); moves live in data/pets.js and data/enemies.js.
 */

export const TUNING = {
  MAX_SQUAD: 5,

  /**
   * Damage = power x attack / matching defence, then type, passives and this spread.
   * Every basic attack has this power, so the Attack stat is what tells units apart.
   */
  ATTACK_POWER: 36,
  SPREAD: 0.08,

  /**
   * Special meter. A unit gains its Special charge stat when it acts and a share of
   * it when hit, and at 100 that action is its special. Units start part-charged:
   * with five sharing the turns, specials otherwise come too late.
   */
  CHARGE_MAX: 100,
  CHARGE_START: 30,
  CHARGE_HIT_SHARE: 0.4,

  /** Role traits. */
  STUN_COUNTERS: 3,
  HEART_COUNTERS: 3,
  HEART_HEAL: 36,
  SUPPORT_SHARE: 0.15,

  /** Damage each stack deals at the end of every round. */
  POISON_PER_STACK: 4,
  BURN_POWER: 10,
  BURN_ROUNDS: 2,

  /** Extra damage taken per Sliced, and the most a unit can carry. */
  SLICE_BONUS: 0.12,
  SLICE_MAX: 4,

  /** A Rended unit has this share of both defences. */
  REND_DEFENCE: 0.5,
  /** A Cursed unit deals this share of its damage. */
  CURSE_DAMAGE: 0.5,

  /** Shields stack up to this share of max HP. */
  SHIELD_CAP: 0.6,

  /** From this round on, every hit is multiplied by this again each round, so no fight is endless. */
  FATIGUE_ROUND: 6,
  FATIGUE_GROWTH: 1.2,
  /** Safety net only. The tests check that no fight gets near it. */
  ROUND_LIMIT: 40,

  /** Health and attack a wild pet gains per level above 1. */
  LEVEL_GROWTH: 0.1,
};

/**
 * @file rules/tuning.js
 * @description Every global number in one place. Unit stats are in data/stats.js;
 * moves live in data/pets.js and data/enemies.js.
 */

export const TUNING = {
  MAX_SQUAD: 5,

  /** League matches give every team one Ace, with this much more of these stats. */
  ACE: { hp: 1.15, atk: 1.15 },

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
  HEART_HEAL: 54,
  /** Healers act two or three times a fight, not twenty as in a duel, so counters also come with each round. */
  HEART_PER_ROUND: 1,
  SUPPORT_SHARE: 0.15,
  SUPPORT_BOOST: 18,
  /** How much likelier a random pick is to land on a Tank than on anyone else in reach. */
  TANK_DRAW: 2,

  /** Damage each stack deals at the end of every round. */
  POISON_PER_STACK: 2,
  /** Longer fights would otherwise let poison run away. */
  POISON_MAX: 8,
  BURN_POWER: 12,
  BURN_ROUNDS: 2,

  /** Damage per Bleed stack at the end of a round. One stack closes each time. */
  BLEED_PER_STACK: 11,

  /** A Faded unit takes this share of the next hit. */
  FADE_DAMAGE: 0.5,

  /** Extra damage taken per Sliced, and the most a unit can carry. */
  SLICE_BONUS: 0.12,
  SLICE_MAX: 4,

  /** A Rended unit has this share of both defences. */
  REND_DEFENCE: 0.5,
  /** A Cursed unit deals this share of its damage. */
  CURSE_DAMAGE: 0.5,

  /** Extra damage dealt, and taken, per stack of Punch Drunk. Everyone gains one a round while Fruit Punch stands. */
  PUNCH_DRUNK: 0.1,

  /** Soul Toll: extra damage per Soul. */
  SOUL_POWER: 0.04,

  /** One stack each is spent per attack. */
  ADVANTAGE: 1.3,
  DISADVANTAGE: 0.7,
  POWERFUL: 1.6,

  /** Lost from both defences per Damp stack, down to the floor. */
  DAMP_DEFENCE: 8,
  DEFENCE_FLOOR: 30,

  /** Chance a Paralyzed unit loses an action. */
  PARALYZE_CHANCE: 0.25,

  /** Damage a single Bone Shield blocks. */
  BONE_SHIELD: 30,

  /** Sunder and the like cannot take Attack below this. */
  WEAKEN_FLOOR: 50,

  /** Shields stack up to this share of max HP. */
  SHIELD_CAP: 0.6,

  /**
   * Stagnation, so no fight is endless (rules/stagnation.js). It begins after round AFTER.
   * Every round from then on, healing and shields fade by another STEP, up to MOST_FADED;
   * hits gain another STEP of damage; and the health everyone loses at the end of the round
   * grows by another DRAIN of their full health.
   */
  STAGNATION: { AFTER: 8, STEP: 0.25, MOST_FADED: 0.9, DRAIN: 0.05 },
  /** Safety net only. The tests check that no fight gets near it. */
  ROUND_LIMIT: 40,

  /**
   * What a level above 1 adds (levels.js): shares of Health, of Attack, and of flat amounts such
   * as heals, shields and burns. More attack than health, so harder teams are deadlier, not slower.
   */
  LEVEL_HEALTH: 0.08,
  LEVEL_ATTACK: 0.16,
  LEVEL_FLAT: 0.16,
};

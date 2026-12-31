/**
 * @file rules/tuning.js
 * @description Every global number in one place. Unit stats are in data/stats.js;
 * moves live in data/pets.js and data/enemies.js.
 */

export const TUNING = {
  MAX_SQUAD: 5,
  /** How many of the Little Guys themselves a team can have (data/heroes.js). */
  MAX_HEROES: 1,

  /** League matches give every team one Ace, with this much more of these stats. */
  ACE: { hp: 1.15, atk: 1.15 },

  /**
   * Damage = power x attack / matching defence, then the damage roll, type and passives.
   * Every basic attack has this power, so the Attack stat is what tells units apart.
   */
  ATTACK_POWER: 36,
  /** Every hit rolls this die (dice.js). EVEN does normal damage, and each point above or below it changes that by STEP. */
  DAMAGE_ROLL: { SIDES: 20, EVEN: 10, STEP: 0.04 },

  /**
   * Special meter. When a unit acts it rolls a die with as many sides as its Special charge stat, as in
   * the Pet Battler, and gains that much. It gains a share of the stat when hit. At 100 the action is
   * its special. Units start part-charged, or specials would come too late.
   */
  CHARGE_MAX: 100,
  CHARGE_START: 30,
  CHARGE_HIT_SHARE: 0.4,

  /** Role traits. Who rolls with advantage is in data/roles.js. */
  STUN_COUNTERS: 3,
  HEART_COUNTERS: 3,
  /** What every ally gains when a Support acts. */
  SUPPORT_BOOST: 5,
  /** The share of an ally's chance to be picked that a Tank beside it takes over. */
  TANK_SHARE: 0.5,

  /** What a good or bad type matchup adds to a hit, or takes off it. */
  TYPE_EDGE: { physical: 0.1, affinity: 0.2 },

  /** Damage each stack does at the end of every round. */
  BURN_PER_STACK: 12,
  POISON_PER_STACK: 4,
  BLEED_PER_STACK: 4,
  /** The chance of each Burn and each Poison to go after that. Bleed stays. */
  WEAR_OFF: 1 / 3,
  /** Longer fights would otherwise let poison run away. */
  POISON_MAX: 8,

  /* Only in the Redux (src/Redux). Not one of these numbers is confirmed, but for what the friend wrote. */
  /**
   * What hurts or heals every round goes by full health there, not by the level of whoever left it (the friend, 29 December 2026): the
   * share of full health for `each` stack, and the chance of each stack to go after that (`ends`). Poison, Toxic, Burn and Ingrain are the friend's
   * numbers (30 December 2026). Bleed and Lifebloom are ours: about what they did at level 1, and as much stronger as he made Poison. Ingrain has a
   * `base` whatever the stacks, and loses one a round.
   */
  SWAMP: {
    poison: { each: 0.01, ends: 0.25 },
    toxic: { each: 0.02, ends: 0.33 },
    burn: { each: 0.03, ends: 0.5 },
    bleed: { each: 0.01 },
    lifebloom: { each: 0.02, ends: 0.25 },
    ingrain: { base: 0.15, each: 0 },
  },
  /** What each stack of Weaken Spores takes off Attack, both defences and Special charge (the friend). */
  SPORES: 0.02,
  /** The same for a Pricklethorn's thorn, Poison Berries and a Poison Arrow, and what a Forge Hammer adds (the friend). */
  THORNED: 0.25,
  SICKENED: 0.1,
  ARROWED: 0.15,
  FORGED: 0.2,
  /** What a Spear adds to damage (the friend). */
  SPEARED: 0.1,
  /** The better Spear and Poison Arrow from level 2 on, and what a Blackthorn takes off every stat (the friend, 30 December 2026). */
  SPEARED_WELL: 0.2,
  ARROWED_WELL: 0.25,
  PRICKED: 0.1,
  /** How much more health a champion has, and what a Viralphage does for its host: more health, more damage, and the share of the health it misses that is back when one moves in (the friend). */
  CHAMPION_HEALTH: 1.3,
  PHAGE_HEALTH: 0.25,
  PHAGE_DAMAGE: 0.1,
  PHAGE_MENDS: 0.5,
  /** What it loses of the health it has left when there is nobody to move into (the friend). */
  PHAGE_STARVES: 0.5,
  /** What moving into a puddle does. */
  PUDDLE: 45,

  /** Health from each Lifebloom at the start of a unit's turn, and the chance of each to go after that. */
  LIFEBLOOM: 9,
  LIFEBLOOM_ENDS: 0.25,

  /** The share of a hit that gets past a Block. */
  BLOCK_DAMAGE: 0.5,
  /** How much a basic attack gains from Strength, and loses to Weaken. */
  STRENGTH: 0.5,
  WEAKEN: 0.5,
  /** How much weaker every attack gets for each Sticky, and how many Honey Trap gives at most. Its chance to give an ally a Block, who has none. */
  STICKY: 0.05,
  STICKY_MOST: 3,
  HONEY_BLOCK: 0.15,
  /** How much more a Vulnerable unit takes from the next basic attack. */
  VULNERABLE: 0.5,
  /** Extra damage from attacks while stunned, and for every Distracted. */
  STUN_BONUS: 0.1,
  DISTRACTED_BONUS: 0.1,
  /** The chance that a Distracted unit attacks another cell than the one it meant to. */
  DISTRACTED_STRAY: 0.5,
  /** The share of those that go for an empty cell for sure. The rest go for any other cell, and may hit someone there. */
  DISTRACTED_EMPTY: 0.5,
  /** What sets off a Quill Trap gains this many Quills. */
  TRAP_QUILLS: 40,
  /** What the attack that breaks a Petrified unit out of its stone does to it, next to the usual. */
  STONE_DAMAGE: 2,
  /** What Shunt leaves of a full special meter. */
  SHUNT_CHARGE: 50,
  /** A unit under the Cackling Curse deals this share of its damage. */
  CACKLED_DAMAGE: 0.5,

  /** What Knighting adds to every stat, each time. */
  KNIGHTED: 0.07,

  /** What Sweet Tooth adds to every stat, each time: a taste of Honey's honey, or a present from Sprinkles. */
  SWEET: 0.02,

  /** What Honey adds to every stat for each bit of an enemy's honey it eats off an ally. A secret too, against the Honey Badger and another Honey. */
  PAWS: 0.01,

  /** Extra damage from one sharp blade to whoever has its mark. */
  SHARP: 0.5,
  /** Damage a Mortal Wound does when it turns a heal away. */
  MORTAL_WOUND: 20,
  /** Extra damage dealt, and taken, for the rest of the fight after a tantrum. */
  TANTRUM: 0.5,

  /** A Rended unit has this share of both defences. */
  REND_DEFENCE: 0.5,
  /** A Cursed unit deals this share of its damage. */
  CURSE_DAMAGE: 0.5,

  /** What Squash gains on every stat as a Super Simian. */
  SIMIAN: 0.12,
  /** What Shiva gains on every stat when she comes back transformed. */
  RISEN: 0.25,
  /** The power of a sea mine that goes off under somebody (Renekton). */
  SEA_MINE: 84,
  /** The share of that for everyone next to it, and how many mines a Tidal Wave leaves (the owner). */
  SEA_SPLASH: 0.5,
  TIDE_MINES: 2,
  /** And how many of his can lie there at once (the owner, 30 December 2026). */
  MOST_MINES: 2,
  /** The share of what Marinska has no need for that goes to an ally (the friend, 31 December 2026). */
  SPILLS: 0.5,
  /** The power of Marinska's pool on every enemy, once as the fight starts. */
  BLOOD_POOL: 28,
  /** Below this much health Remielle comes down, at any level (the owner, once more on 31 December 2026, when she got 600). */
  GROUNDED: 100,
  /** The power of a collision: on whoever she rams into the edge, or into somebody, and on that one too (the owner wants it, the number is not theirs). */
  RAM_SLAM: 12,
  /** The share of its full health a hero loses who is still under the swamp with a Mire Man as the fight ends. It never knocks them out (the owner). */
  MIRE_TOLL: 0.25,

  /* Only in the Redux: the friend's keywords of 30 December 2026. */
  /** What each Defense Break and each Affinity Defense Break takes off that defence, and what Affinity Exposure leaves of it. */
  CRACKED: 0.05,
  EXPOSED: 0.5,
  /** How much less often somebody with Concealment is picked: "by around half". */
  STEALTH_DRAWS: 0.5,
  /** What a Broodling eats every round, of full health, how many Wasplings hatch at most when it has had its fill, and how many when somebody takes it along to the next fight (the friend, 31 December 2026). */
  BROOD: 0.05,
  BROOD_HATCHES: 3,
  BROOD_LATE: 3,
  /** The power of a fish that leaps out of its emblem: "a tiny bit of damage" (the friend, the number is ours). */
  FLYING_FISH: 9,

  /** The share of its usual damage an enemy does to its own squad when Foxy fools it. */
  OUTFOXED: 0.5,

  /** How much more a Marked unit takes from every attack. */
  MARKED: 0.1,
  /** A move that leans towards the hurt picks someone with no health left this much more often, on top of the usual, than someone unhurt. */
  LEAN_HURT: 2,

  /** Soul Toll: extra damage per Soul. */
  SOUL_POWER: 0.12,

  /** Lost from both defences per Damp stack, down to the floor. */
  DAMP_DEFENCE: 8,
  DEFENCE_FLOOR: 30,

  /** The chance of each Paralyze stack to cost a unit its turn. */
  PARALYZE_CHANCE: 0.25,


  /** Shields stack up to this share of max HP. */
  SHIELD_CAP: 0.6,

  /**
   * Stagnation, so no fight is endless (rules/stagnation.js). It begins after round AFTER.
   * Every round from then on, healing and shields fade by another STEP, up to MOST_FADED,
   * and hits gain another STEP of damage.
   */
  STAGNATION: { AFTER: 10, STEP: 0.25, MOST_FADED: 0.9 },
  /** Safety net only. The tests check that no fight gets near it. */
  ROUND_LIMIT: 60,

  /**
   * What a level above 1 adds (levels.js): shares of Health, of Attack, and of flat amounts such
   * as heals, shields and burns. A little more attack than health, so harder teams are not slower. The
   * longer fights are, the more a level is worth, so lower these if fights get longer.
   */
  LEVEL_HEALTH: 0.08,
  LEVEL_ATTACK: 0.1,
  LEVEL_FLAT: 0.1,
};

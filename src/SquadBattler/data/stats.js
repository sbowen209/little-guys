/**
 * @file data/stats.js
 * @description Every pet's stats at level 1, and how strong it is meant to be. This is the
 * main dial for balance: change a row, then measure it with tests/power.mjs. The Pet Battler
 * keeps its own numbers, so nothing here changes that game.
 *
 * The notes say "high" or "medium" for each stat. That is a guide, not a number: two pets with the same word should
 * differ, and nobody's two defences are the same. Move numbers freely, in here and in a pet's moves and
 * passives, until the pet feels right and is as strong as its tier. A test checks that they do not all drift together.
 *
 * `growth` is how much a level adds for this pet, next to the usual share in rules/levels.js. It
 * makes a level worth about the same to everyone. Measure it with tests/levels.mjs.
 */

const pet = (power, hp, atk, physDef, affDef, spc, growth = 1) => ({ power, stats: { hp, atk, physDef, affDef, spc }, growth });

/** What Lovey and Dovey should each be worth side by side: D tier apart, C tier together. */
export const PAIR_POWER = 4.6;

/**
 * `power` is out of 10: how a pet should do in a mixed team when every pet is the same level.
 * Only the gaps matter. One point is about 4% more wins for its team.
 */
export const PET_STATS = {
  /*                       power  health attack phys.  aff.   charge growth */
  fruit_punch:        pet(9.5,  626,  147,  111, 100, 29,   1.15),
  birthday_phoenix:   pet(7.9,  489,  102,  94,  135, 31,   1.45),
  fuzzy:              pet(6.8,  488,  158,  111, 88,  28,   0.79),
  fluffy:             pet(6.8,  455,  131,  81,  109, 31,   0.69),
  syrup:              pet(5.7,  479,  72,   98,  118, 51,   0.8),
  peanut:             pet(5.6,  536,  50,   89,  100, 23,   1.33),
  lovey:              pet(3,    600,  82,   144, 110, 18,   1.23),
  dovey:              pet(3,    579,  86,   109, 137, 17,   1.15),
  celery:             pet(4.9,  360,  174,  63,  80,  25,   0.72),
  fish_sticks:        pet(4.2,  391,  119,  67,  80,  28,   0.81),

  cerberus:           pet(7.9,  614,  196,  58,  78,  22,   0.64),
  emboar:             pet(5.8,  513,  126,  100, 108, 32,   0.7),
  necrodoodle:        pet(7.5,  439,   132,   77,    108,   39,  0.83),
  thunder_lion:       pet(5.8,  548,  132,  88,  115, 26,   0.79),
  watthog:            pet(5.8,  476,  100,  95,  104, 33,   0.97),
  dragon_turtle:      pet(6.5,  590,   66,    136,   84,    21,  1.35),
  hellhound_affinity: pet(5.5,  453,   148,   85,    124,   32,  0.73),
  hellhound_physical: pet(5.5,  493,   153,   105,   78,    27,  0.81),
  balto:              pet(6.6,  622,  125,  115, 95,  30,   0.76),
  felightning:        pet(4.5,  424,  45,   80,  106, 48,   2.35),
  mega_chicken:       pet(3.6,  311,  161,  66,  72,  34,   0.73),
  terror_terrier:     pet(4.7,  533,  115,  139, 98,  22,   1.05),
  wild_cat:           pet(4.7,  478,  154,  88,  84,  26,   0.76),
  bellybummer:        pet(4.2,  387,  89,   73,  101, 35,   1.82),
  scruffy:            pet(4.5,  582,  61,   154, 66,  18,   1.42),
  bone_boar:          pet(5.8,  506,  120,  110, 99,  29,   0.73),
  gnollbacabra:       pet(3.6,  400,  149,  73,  66,  31,   1.26),
  cream_hog:          pet(5.3,  617,  44,   114, 119, 14,   1.06),
  ironback_badger:    pet(5.3,  662,  49,   179, 116, 23,   1.62),
  solar_mane:         pet(5.8,  534,  123,  87,  110, 27,   0.92),
  royal_grouse:       pet(7.9,  505,  104,  84,  96,  33,   1.11),
  jackalope:          pet(3.6,  463,  119,  71,  63,  30,   1),
  clay_pigeon:        pet(3,    563,  57,   141, 64,  18,   1),
  cockatrice:         pet(7.9,  572,  147,  126, 114, 25,   1),
  stellar_peacock:    pet(4.2,  424,  96,   74,  103, 39,   1),
  milk_truck:         pet(4.5,  727,   64,    83,    130,   20,  1.23),
  quillbacabra:       pet(4.5,  391,  109,  126, 93,  41,   1.35),
  mosstiff:           pet(4.5,  555,  84,   93,  76,  24,   0.84),
  famine_wolf:        pet(4.2,  457,  137,  101, 86,  32,   0.71),
  punchadillo:        pet(4.5,  531,  132,  140, 70,  20,   0.96),

  /* Variants */
  hellberus:          pet(9,    623,  199,  59,  79,  22,   0.66),
  madcap:             pet(8.5,  283,  137,  62,  58,  27,   0.97),
  cupig:              pet(8.5,  624,  41,   105, 111, 15,   0.95),
  foxy:               pet(7.2,  402,  44,   79,  105, 49,   2.5),

  /*
   * Drafts, with the stats of the pet each comes from. Not balanced. The owner wants every variant in tier A, which is a
   * power of 7 to 9, with Darkwing Duck the lowest of them. Only Hellberus is an S.
   */
  punchadillo_creed:  pet(8,    531,  132,  140, 70,  20,   0.96),
  honey_badger:       pet(8,    662,  49,   179, 116, 23,   1.62),
  man_boar_pig:       pet(8,    506,  120,  110, 99,  29,   0.73),
  ice_mane:           pet(8,    548,  132,  88,  115, 26,   0.79),
  darkwing_duck:      pet(7.1,  311,  161,  66,  72,  34,   0.73),
  cavacabra:          pet(8,    457,  137,  101, 86,  32,   0.71),
};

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
  fruit_punch:        pet(9.3,  679,   89,    137,   99,    28,  1.16),
  birthday_phoenix:   pet(8,    671,   84,    119,   134,   37,  1.27),
  fuzzy:              pet(6.5,  465,   146,   106,   82,    29,  0.84),
  fluffy:             pet(6.5,  442,   145,   80,    115,   41,  0.69),
  syrup:              pet(7,    505,   70,    90,    114,   48,  0.74),
  peanut:             pet(6.6,  548,   63,    84,    77,    24,  1.22),
  lovey:              pet(3,    568,   74,    144,   107,   19,  1.00),
  dovey:              pet(3,    572,   87,    101,   141,   18,  1.00),
  celery:             pet(5,    348,   165,   61,    82,    26,  0.80),
  fish_sticks:        pet(4.1,  404,   130,   74,    95,    27,  1.02),

  cerberus:           pet(7.9,  576,   171,   57,    87,    22,  0.75),
  emboar:             pet(5.8,  506,   122,   97,    111,   33,  0.71),
  necrodoodle:        pet(7.5,  439,   132,   77,    108,   39,  0.83),
  thunder_lion:       pet(5.8,  537,   134,   91,    122,   25,  0.86),
  watthog:            pet(5.8,  441,   94,    85,    101,   35,  0.85),
  dragon_turtle:      pet(6.5,  590,   66,    136,   84,    21,  1.35),
  hellhound_affinity: pet(5.5,  453,   148,   85,    124,   32,  0.73),
  hellhound_physical: pet(5.5,  493,   153,   105,   78,    27,  0.81),
  balto:              pet(6.6,  608,   119,   112,   91,    30,  0.79),
  felightning:        pet(4.4,  392,   53,    74,    106,   46,  2.20),
  mega_chicken:       pet(3.6,  315,   149,   69,    84,    34,  0.75),
  terror_terrier:     pet(4.8,  512,   109,   142,   98,    22,  1.04),
  wild_cat:           pet(4.8,  471,   146,   96,    86,    26,  0.80),
  bellybummer:        pet(4.3,  364,   90,    68,    94,    37,  1.90),
  scruffy:            pet(4.4,  560,   61,    150,   64,    18,  1.33),
  bone_boar:          pet(5.8,  488,   108,   110,   87,    29,  0.68),
  gnollbacabra:       pet(3.6,  379,   120,   83,    68,    30,  1.20),
  cream_hog:          pet(5.3,  619,   33,    106,   117,   13,  1.10),
  ironback_badger:    pet(5.3,  539,   55,    160,   100,   25,  1.10),
  solar_mane:         pet(5.8,  500,   107,   89,    105,   27,  0.80),
  royal_grouse:       pet(7.9,  463,   103,   83,    97,    32,  1.00),
  milk_truck:         pet(4.5,  727,   64,    83,    130,   20,  1.23),
  quillbacabra:       pet(4.4,  407,   110,   134,   96,    42,  1.30),
  mosstiff:           pet(4.4,  521,   79,    93,    68,    26,  0.80),
  famine_wolf:        pet(4.1,  438,   126,   100,   87,    32,  0.79),
  punchadillo:        pet(4.4,  483,   119,   132,   73,    21,  1.06),

  /* Variants */
  hellberus:          pet(9,    585,   174,   58,    88,    22,  0.75),
  madcap:             pet(7.9,  331,   158,   77,    67,    27,  0.80),
};

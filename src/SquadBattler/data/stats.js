/**
 * @file data/stats.js
 * @description Every pet's stats at level 1, and how strong it is meant to be. This is the
 * main dial for balance: change a row, then measure it with tests/power.mjs. The Pet Battler
 * keeps its own numbers, so nothing here changes that game.
 *
 * `growth` is how much a level adds for this pet, next to the usual share in rules/levels.js. It
 * makes a level worth about the same to everyone. Measure it with tests/levels.mjs.
 */

const pet = (power, hp, atk, physDef, affDef, spc, growth = 1) => ({ power, stats: { hp, atk, physDef, affDef, spc }, growth });

/**
 * `power` is out of 10: how a pet should do in a mixed team when every pet is the same level.
 * Only the gaps matter. One point is about 4% more wins for its team.
 */
export const PET_STATS = {
  /*                       power  health attack phys.  aff.   charge growth */
  fruit_punch:        pet(9.3,   664,   88,    134,   97,   28,  1.16),
  birthday_phoenix:   pet(8,     660,   80,    126,   119,  38,  1.27),
  fuzzy:              pet(6.5,   460,   149,   98,    88,   28,  0.84),
  fluffy:             pet(6.5,   443,   138,   84,    108,  40,  0.69),
  syrup:              pet(7,     518,   72,    97,    111,  48,  0.74),
  peanut:             pet(6.6,   562,   65,    79,    89,   24,  1.22),
  lovey:              pet(4.7,   674,   73,    156,   109,  32,  1.12),
  dovey:              pet(4.7,   614,   70,    95,    139,  28,  1.19),
  celery:             pet(5,     357,   163,   72,    70,   26,  0.80),
  fish_sticks:        pet(4.1,   418,   125,   80,    88,   28,  1.02),

  cerberus:           pet(7.9,  569,   165,   63,    79,   23,  0.75),
  emboar:             pet(5.8,  514,   122,   104,   104,  31,  0.71),
  necrodoodle:        pet(7.5,   440,   127,   81,    101,  40,  0.83),
  thunder_lion:       pet(5.8,   537,   126,   97,    113,  27,  0.86),
  watthog:            pet(5.8,  459,   96,    93,    93,   31,  0.85),
  dragon_turtle:      pet(6.5,   581,   68,    127,   90,   22,  1.35),
  hellhound_affinity: pet(5.5,   464,   142,   93,    114,  30,  0.73),
  hellhound_physical: pet(5.5,   483,   155,   96,    86,   30,  0.81),
  balto:              pet(6.6,  591,   120,   101,   101,  31,  0.79),
  felightning:        pet(4.4,  361,   48,    67,    86,   34,  2.5),
  mega_chicken:       pet(3.6,  327,   146,   76,    76,   31,  0.75),
  terror_terrier:     pet(4.8,  506,   108,   128,   103,  23,  1.04),
  wild_cat:           pet(4.8,  486,   146,   92,    92,   27,  0.80),
  bellybummer:        pet(4.3,  361,   90,    74,    86,   34,  1.9),
  scruffy:            pet(4.4,  533,   63,    136,   69,   17,  1.33),
  bone_boar:          pet(5.8,  486,   115,   99,    99,   31,  0.68),
  gnollbacabra:       pet(3.6,  390,   113,   76,    76,   31,  1.20),
  cream_hog:          pet(5.3,   618,   34,    99,    101,  12,  1.1),
  milk_truck:         pet(4.5,   706,   66,    87,    124,  20,  1.23),
  quillbacabra:       pet(4.4,  413,   113,   125,   103,  40,  1.3),
  mosstiff:           pet(4.4,  515,   78,    86,    74,   27,  0.80),
  famine_wolf:        pet(4.1,  448,   122,   102,   88,   31,  0.79),
  punchadillo:        pet(4.4,  490,   114,   124,   80,   23,  1.06),

  /* Variants */
  hellberus:          pet(9,     578,   168,   64,    80,   23,  0.75),
  madcap:             pet(7.9,   336,   152,   72,    72,   28,  0.80),
};

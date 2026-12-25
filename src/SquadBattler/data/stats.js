/**
 * @file data/stats.js
 * @description Every pet's stats at level 1, and how strong it is meant to be. This is the
 * main dial for balance: change a row, then measure it with tests/power.mjs. The Pet Battler
 * keeps its own numbers, so nothing here changes that game.
 *
 * Levels add to Health and Attack (LEVEL_HEALTH and LEVEL_ATTACK in rules/tuning.js).
 */

const pet = (power, hp, atk, physDef, affDef, spc) => ({ power, stats: { hp, atk, physDef, affDef, spc } });

/**
 * `power` is out of 10: how a pet should do in a mixed team when every pet is the same level.
 * Only the gaps matter. One point is about 4% more wins for its team.
 */
export const PET_STATS = {
  /*                       power  health attack phys.  aff.   charge */
  fruit_punch:        pet(9.2,   329,   91,    145,   106,   28),
  birthday_phoenix:   pet(8,     243,   91,    105,   99,    38),
  fuzzy:              pet(6.5,   204,   138,   98,    88,    28),
  fluffy:             pet(6.5,   192,   112,   81,    101,   40),
  syrup:              pet(7,     215,   65,    89,    103,   48),
  peanut:             pet(7,     251,   83,    102,   102,   28),
  lovey:              pet(4.7,   287,   70,    147,   102,   32),
  dovey:              pet(4.7,   284,   70,    98,    141,   28),
  celery:             pet(4,     161,   172,   79,    73,    30),
  fish_sticks:        pet(4,     177,   101,   77,    79,    28),

  cerberus:           pet(8,     287,   106,   76,    71,    22),
  emboar:             pet(7.5,   206,   117,   92,    109,   32),
  necrodoodle:        pet(7.5,   193,   111,   78,    97,    40),
  thunder_lion:       pet(7,     244,   95,    98,    98,    34),
  watthog:            pet(6.5,   198,   118,   88,    110,   32),
  dragon_turtle:      pet(6.5,   312,   72,    148,   103,   22),
  hellhound_affinity: pet(5.5,   200,   118,   88,    108,   30),
  hellhound_physical: pet(5.5,   212,   136,   94,    84,    30),
  balto:              pet(5.5,   219,   118,   97,    88,    32),
  felightning:        pet(4.7,   178,   59,    81,    93,    42),
  mega_chicken:       pet(4,     181,   116,   84,    76,    30),
  terror_terrier:     pet(4.2,   192,   81,    94,    94,    25),
  wild_cat:           pet(4,     203,   131,   92,    82,    25),
  bellybummer:        pet(3.5,   157,   61,    73,    84,    38),
  scruffy:            pet(3.5,   230,   70,    139,   98,    20),
  bone_boar:          pet(3.5,   208,   119,   103,   93,    30),
  gnollbacabra:       pet(3.5,   196,   136,   86,    78,    30),
  milk_truck:         pet(3.5,   328,   66,    88,    125,   20),
  quillbacabra:       pet(3,     207,   74,    128,   92,    38),
  mosstiff:           pet(4.5,   214,   72,    85,    99,    25),
  famine_wolf:        pet(3,     199,   103,   95,    86,    30),
  punchadillo:        pet(2.5,   216,   108,   94,    94,    24),

  /* Variants */
  hellberus:          pet(9,     287,   98,    82,    80,    24),
};

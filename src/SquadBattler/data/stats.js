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
  fruit_punch:        pet(9.3,   329,   91,    144,   105,   28,  1.27),
  birthday_phoenix:   pet(8,     262,   78,    114,   108,   38,  1.22),
  fuzzy:              pet(6.5,   207,   147,   99,    89,    28,  0.84),
  fluffy:             pet(6.5,   194,   118,   82,    103,   40,  0.69),
  syrup:              pet(7,     227,   69,    93,    108,   48,  0.91),
  peanut:             pet(7,     243,   81,    98,    98,    28,  0.98),
  lovey:              pet(4.7,   298,   71,    152,   106,   32,  1.12),
  dovey:              pet(4.7,   296,   72,    101,   148,   28,  1.15),
  celery:             pet(5,     163,   187,   81,    75,    30,  1.12),
  fish_sticks:        pet(5,     188,   107,   81,    83,    28,  1.18),

  cerberus:           pet(7.9,   292,   112,   77,    72,    22,  0.75),
  emboar:             pet(7.5,   208,   119,   92,    109,   32,  0.66),
  necrodoodle:        pet(7.5,   195,   116,   79,    98,    40,  0.83),
  thunder_lion:       pet(7,     249,   98,    101,   101,   34,  0.70),
  watthog:            pet(6.5,   200,   120,   89,    112,   32,  0.66),
  dragon_turtle:      pet(6.5,   294,   71,    140,   98,    22,  1.47),
  hellhound_affinity: pet(5.5,   201,   120,   89,    109,   30,  0.70),
  hellhound_physical: pet(5.5,   215,   147,   95,    85,    30,  0.86),
  balto:              pet(5.5,   219,   115,   96,    87,    32,  0.69),
  felightning:        pet(4.7,   180,   60,    81,    94,    42,  1.73),
  mega_chicken:       pet(3,     179,   108,   83,    75,    30,  1.01),
  terror_terrier:     pet(4.2,   193,   81,    95,    95,    25,  1.04),
  wild_cat:           pet(4,     207,   138,   93,    83,    25,  1.01),
  bellybummer:        pet(3.5,   140,   55,    67,    77,    38,  1.90),
  scruffy:            pet(4.5,   236,   72,    143,   100,   20,  1.17),
  bone_boar:          pet(3.5,   201,   104,   101,   91,    30,  0.73),
  gnollbacabra:       pet(3.5,   196,   134,   85,    77,    30,  1.04),
  milk_truck:         pet(4.5,   356,   68,    96,    136,   20,  1.15),
  quillbacabra:       pet(3,     208,   74,    128,   91,    38,  0.84),
  mosstiff:           pet(4.5,   206,   70,    81,    95,    25,  0.88),
  famine_wolf:        pet(3,     195,   95,    94,    85,    30,  0.97),
  punchadillo:        pet(2.5,   214,   106,   93,    93,    24,  1.06),

  /* Variants */
  hellberus:          pet(9,     296,   113,   78,    73,    22,  0.75),
};

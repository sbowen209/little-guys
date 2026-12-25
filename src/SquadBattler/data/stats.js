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
  fruit_punch:        pet(9.4,   331,   91,    145,   106,   28,  1.78),
  birthday_phoenix:   pet(8.3,   261,   97,    113,   107,   38,  0.99),
  fuzzy:              pet(6.5,   206,   146,   99,    89,    28,  0.89),
  fluffy:             pet(6.5,   194,   119,   82,    103,   40,  0.62),
  syrup:              pet(7,     229,   70,    94,    109,   48,  0.76),
  peanut:             pet(7,     245,   82,    99,    99,    28,  0.92),
  lovey:              pet(4.7,   291,   70,    149,   104,   32,  1.06),
  dovey:              pet(4.7,   289,   71,    99,    144,   28,  1.14),
  celery:             pet(4,     157,   163,   78,    72,    30,  1.12),
  fish_sticks:        pet(4,     178,   101,   77,    79,    28,  1.18),

  cerberus:           pet(7.9,   292,   112,   77,    72,    22,  0.74),
  emboar:             pet(7.5,   209,   122,   93,    110,   32,  0.68),
  necrodoodle:        pet(7.5,   196,   118,   79,    98,    40,  0.78),
  thunder_lion:       pet(7,     253,   99,    102,   102,   34,  0.74),
  watthog:            pet(6.5,   201,   122,   89,    112,   32,  0.62),
  dragon_turtle:      pet(6.5,   291,   70,    139,   97,    22,  1.44),
  hellhound_affinity: pet(5.5,   203,   126,   90,    110,   30,  0.67),
  hellhound_physical: pet(5.5,   214,   144,   95,    85,    30,  0.89),
  balto:              pet(5.5,   219,   115,   96,    87,    32,  0.72),
  felightning:        pet(4.7,   182,   60,    82,    95,    42,  1.57),
  mega_chicken:       pet(3,     179,   109,   83,    75,    30,  0.93),
  terror_terrier:     pet(4.2,   195,   82,    96,    96,    25,  0.96),
  wild_cat:           pet(4,     207,   138,   93,    83,    25),
  bellybummer:        pet(3.5,   142,   55,    67,    77,    38,  1.82),
  scruffy:            pet(4.5,   233,   71,    141,   99,    20,  1.25),
  bone_boar:          pet(3.5,   203,   107,   101,   91,    30,  0.76),
  gnollbacabra:       pet(3.5,   197,   137,   86,    78,    30,  1.17),
  milk_truck:         pet(4.5,   347,   67,    93,    132,   20,  1.16),
  quillbacabra:       pet(3,     206,   74,    128,   91,    38,  0.83),
  mosstiff:           pet(4.5,   208,   70,    83,    97,    25,  0.86),
  famine_wolf:        pet(3,     197,   98,    94,    85,    30,  1.01),
  punchadillo:        pet(2.5,   213,   106,   93,    93,    24,  1.11),

  /* Variants */
  hellberus:          pet(9,     296,   114,   78,    73,    22,  0.78),
};

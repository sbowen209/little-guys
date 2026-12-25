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
  fruit_punch:        pet(9.1,   321,   90,    141,   103,   28,  1.27),
  birthday_phoenix:   pet(8,     265,   79,    115,   109,   38,  1.22),
  fuzzy:              pet(6.5,   206,   146,   99,    89,    28,  0.84),
  fluffy:             pet(6.5,   194,   118,   82,    103,   40,  0.69),
  syrup:              pet(7,     227,   69,    93,    108,   48,  0.91),
  peanut:             pet(7,     245,   82,    99,    99,    28,  0.98),
  lovey:              pet(4.7,   291,   70,    149,   104,   32,  1.12),
  dovey:              pet(4.7,   290,   71,    99,    145,   28,  1.15),
  celery:             pet(5,     162,   182,   80,    74,    30,  1.12),
  fish_sticks:        pet(5,     187,   106,   81,    83,    28,  1.18),

  cerberus:           pet(7.9,   292,   112,   77,    72,    22,  0.75),
  emboar:             pet(7.5,   209,   122,   93,    110,   32,  0.66),
  necrodoodle:        pet(7.5,   195,   117,   79,    98,    40,  0.83),
  thunder_lion:       pet(7,     249,   98,    101,   101,   34,  0.70),
  watthog:            pet(6.5,   201,   122,   89,    112,   32,  0.66),
  dragon_turtle:      pet(6.5,   289,   70,    138,   96,    22,  1.47),
  hellhound_affinity: pet(5.5,   203,   125,   90,    110,   30,  0.70),
  hellhound_physical: pet(5.5,   214,   144,   95,    85,    30,  0.86),
  balto:              pet(5.5,   219,   115,   96,    87,    32,  0.69),
  felightning:        pet(4.7,   181,   60,    81,    94,    42,  1.73),
  mega_chicken:       pet(3,     179,   109,   83,    75,    30,  1.01),
  terror_terrier:     pet(4.2,   195,   82,    96,    96,    25,  1.04),
  wild_cat:           pet(4,     207,   138,   93,    83,    25,  1.01),
  bellybummer:        pet(3.5,   141,   55,    67,    77,    38,  1.90),
  scruffy:            pet(4.5,   231,   71,    140,   98,    20,  1.17),
  bone_boar:          pet(3.5,   202,   105,   101,   91,    30,  0.73),
  gnollbacabra:       pet(3.5,   197,   137,   86,    78,    30,  1.04),
  milk_truck:         pet(4.5,   346,   67,    93,    132,   20,  1.15),
  quillbacabra:       pet(3,     205,   74,    127,   90,    38,  0.84),
  mosstiff:           pet(4.5,   207,   70,    82,    96,    25,  0.88),
  famine_wolf:        pet(3,     196,   97,    94,    85,    30,  0.97),
  punchadillo:        pet(2.5,   214,   106,   93,    93,    24,  1.06),

  /* Variants */
  hellberus:          pet(9,     297,   113,   78,    73,    22,  0.75),
};

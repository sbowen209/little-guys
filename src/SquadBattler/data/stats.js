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
  fruit_punch:        pet(9.2,   386,   97,    168,   124,   28,  1.78),
  birthday_phoenix:   pet(8,     255,   95,    110,   104,   38,  0.99),
  fuzzy:              pet(6.5,   207,   147,   99,    89,    28,  0.89),
  fluffy:             pet(6.5,   194,   119,   82,    103,   40,  0.62),
  syrup:              pet(7,     226,   69,    93,    108,   48,  0.76),
  peanut:             pet(7,     247,   82,    101,   101,   28,  0.92),
  lovey:              pet(4.7,   295,   70,    151,   105,   32,  1.06),
  dovey:              pet(4.7,   291,   71,    100,   144,   28,  1.14),
  celery:             pet(4,     159,   167,   78,    72,    30,  1.12),
  fish_sticks:        pet(4,     177,   101,   77,    79,    28,  1.18),

  cerberus:           pet(8,     294,   115,   78,    73,    22,  0.74),
  emboar:             pet(7.5,   209,   124,   93,    110,   32,  0.68),
  necrodoodle:        pet(7.5,   196,   118,   79,    98,    40,  0.78),
  thunder_lion:       pet(7,     254,   99,    102,   102,   34,  0.74),
  watthog:            pet(6.5,   200,   121,   89,    111,   32,  0.62),
  dragon_turtle:      pet(6.5,   294,   70,    140,   98,    22,  1.44),
  hellhound_affinity: pet(5.5,   204,   127,   90,    110,   30,  0.67),
  hellhound_physical: pet(5.5,   215,   146,   95,    85,    30,  0.89),
  balto:              pet(5.5,   218,   115,   96,    87,    32,  0.72),
  felightning:        pet(4.7,   184,   61,    83,    96,    42,  1.57),
  mega_chicken:       pet(4,     185,   123,   85,    77,    30,  0.93),
  terror_terrier:     pet(4.2,   195,   82,    96,    96,    25,  0.96),
  wild_cat:           pet(4,     207,   139,   93,    83,    25,  1.00),
  bellybummer:        pet(3.5,   143,   55,    67,    77,    38,  1.82),
  scruffy:            pet(3.5,   222,   69,    134,   94,    20,  1.25),
  bone_boar:          pet(3.5,   204,   109,   101,   91,    30,  0.76),
  gnollbacabra:       pet(3.5,   197,   138,   86,    78,    30,  1.17),
  milk_truck:         pet(3.5,   317,   65,    86,    121,   20,  1.16),
  quillbacabra:       pet(3,     203,   74,    126,   90,    38,  0.83),
  mosstiff:           pet(4.5,   208,   70,    83,    97,    25,  0.86),
  famine_wolf:        pet(3,     196,   97,    93,    84,    30,  1.01),
  punchadillo:        pet(2.5,   213,   106,   93,    93,    24,  1.11),

  /* Variants */
  hellberus:          pet(9,     297,   116,   79,    74,    22,  0.78),
};

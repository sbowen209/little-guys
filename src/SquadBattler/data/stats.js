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
  fruit_punch:        pet(9.3,  691,  89,   136,  99,   28,   1.02),
  birthday_phoenix:   pet(8,    676,  86,   119,  134,  37,   1.16),
  fuzzy:              pet(6.5,  465,  146,  106,  82,   29,   0.69),
  fluffy:             pet(6.5,  442,  145,  80,   115,  41,   0.66),
  syrup:              pet(7,    505,  71,   90,   114,  48,   0.69),
  peanut:             pet(6.6,  552,  52,   92,   104,  23,   1.33),
  lovey:              pet(3,    589,  82,   141,  108,  18,   1.23),
  dovey:              pet(3,    600,  88,   110,  139,  17,   1.15),
  celery:             pet(5.3,  356,  169,  63,   79,   25,   0.72),
  fish_sticks:        pet(4.2,  416,  126,  71,   86,   28,   0.81),

  cerberus:           pet(7.9,  594,  174,  56,   74,   22,   0.64),
  emboar:             pet(5.8,  507,  121,  98,   106,  32,   0.7),
  necrodoodle:        pet(7.5,  439,   132,   77,    108,   39,  0.83),
  thunder_lion:       pet(5.8,  543,  128,  87,   114,  26,   0.79),
  watthog:            pet(5.8,  472,  97,   94,   103,  33,   0.97),
  dragon_turtle:      pet(6.5,  590,   66,    136,   84,    21,  1.35),
  hellhound_affinity: pet(5.5,  453,   148,   85,    124,   32,  0.73),
  hellhound_physical: pet(5.5,  493,   153,   105,   78,    27,  0.81),
  balto:              pet(6.6,  611,  118,  113,  93,   30,   0.76),
  felightning:        pet(4.5,  413,  44,   78,   104,  48,   2.35),
  mega_chicken:       pet(3.6,  312,  164,  66,   72,   34,   0.73),
  terror_terrier:     pet(4.8,  517,  112,  134,  95,   22,   1.05),
  wild_cat:           pet(4.8,  478,  152,  88,   84,   26,   0.76),
  bellybummer:        pet(4.2,  381,  87,   72,   99,   35,   1.82),
  scruffy:            pet(4.5,  570,  61,   152,  65,   18,   1.42),
  bone_boar:          pet(5.8,  493,  110,  107,  96,   29,   0.73),
  gnollbacabra:       pet(3.6,  394,  141,  72,   65,   31,   1.26),
  cream_hog:          pet(5.3,  638,  46,   118,  123,  14,   1.06),
  ironback_badger:    pet(5.3,  592,  50,   163,  107,  25,   1.29),
  solar_mane:         pet(5.8,  528,  117,  86,   109,  27,   0.92),
  royal_grouse:       pet(7.9,  511,  105,  85,   97,   33,   1.11),
  milk_truck:         pet(4.5,  727,   64,    83,    130,   20,  1.23),
  quillbacabra:       pet(4.5,  412,  111,  133,  98,   41,   1.35),
  mosstiff:           pet(4.5,  562,  85,   95,   77,   24,   0.84),
  famine_wolf:        pet(4.2,  445,  125,  99,   84,   32,   0.76),
  punchadillo:        pet(4.5,  496,  122,  131,  65,   20,   0.96),

  /* Variants */
  hellberus:          pet(9,    606,  177,  57,   75,   22,   0.66),
  madcap:             pet(8.5,  349,  163,  73,   69,   27,   0.81),
};

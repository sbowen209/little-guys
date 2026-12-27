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
  fruit_punch:        pet(9.25, 621,  140,  110, 98,  29, 1.27),
  birthday_phoenix:   pet(7.9,  514,  109,  99,  142, 31, 1.52),
  fuzzy:              pet(6.8,  491,  162,  112, 89,  28, 0.86),
  fluffy:             pet(6.8,  467,  143,  84,  112, 31, 0.72),
  syrup:              pet(5.7,  515,  87,   104, 124, 49, 0.75),
  peanut:             pet(5.6,  512,  66,   87,  96,  23, 1.35),
  lovey:              pet(3,    540,  125,  122, 98,  17, 1.03),
  dovey:              pet(3,    602,  123,  110, 140, 16, 1.03),
  celery:             pet(4.9,  376,  194,  66,  84,  25, 0.8),
  honey_buddy_bear:   pet(4.5,  541,  94,   82,  122, 30, 1.38),
  fish_sticks:        pet(4.2,  412,  126,  71,  85,  28, 0.77),

  cerberus:           pet(7.9,  623,  206,  59,  79,  22, 0.69),
  emboar:             pet(5.8,  526,  136,  102, 110, 32, 0.66),
  necrodoodle:        pet(7.5,  439,   132,   77,    108,   39,  0.83),
  thunder_lion:       pet(5.8,  555,  138,  89,  116, 26, 0.79),
  watthog:            pet(5.8,  489,  110,  98,  107, 33, 0.8),
  dragon_turtle:      pet(6.5,  590,   66,    136,   84,    21,  1.35),
  hellhound_affinity: pet(5.5,  453,   148,   85,    124,   32,  0.73),
  hellhound_physical: pet(5.5,  493,   153,   105,   78,    27,  0.81),
  balto:              pet(6.6,  632,  133,  117, 97,  30, 0.8),
  felightning:        pet(4.5,  405,  78,   77,  100, 42, 1.87),
  mega_chicken:       pet(3.6,  320,  178,  68,  74,  34, 0.67),
  terror_terrier:     pet(4.7,  533,  115,  139, 98,  22, 1.01),
  wild_cat:           pet(4.7,  488,  167,  90,  86,  26, 0.73),
  bellybummer:        pet(4.2,  403,  110,  76,  104, 34, 1.76),
  scruffy:            pet(4.5,  498,  116,  119, 66,  21, 1.03),
  bone_boar:          pet(5.8,  518,  130,  113, 102, 29, 0.65),
  gnollbacabra:       pet(3.6,  407,  154,  75,  68,  31, 1.17),
  cream_hog:          pet(5.3,  547,  85,   97,  105, 20, 0.99),
  ironback_badger:    pet(5.3,  520,  95,   132, 89,  24, 1.12),
  solar_mane:         pet(5.8,  544,  132,  89,  112, 27, 0.95),
  royal_grouse:       pet(7.9,  532,  110,  89,  101, 33, 1.21),
  jackalope:          pet(3.6,  469,  120,  72,  64,  30, 1.2),
  clay_pigeon:        pet(3,    484,  121,  110, 58,  19, 1.09),
  cockatrice:         pet(7.9,  578,  149,  127, 115, 25, 0.92),
  stellar_peacock:    pet(4.2,  438,  114,  78,  105, 38, 1.08),
  milk_truck:         pet(4.5,  727,   64,    83,    130,   20,  1.23),
  quillbacabra:       pet(4.5,  412,  134,  116, 88,  34, 1.06),
  mosstiff:           pet(4.5,  555,  103,  93,  79,  25, 0.81),
  famine_wolf:        pet(4.2,  465,  145,  103, 88,  32, 0.61),
  punchadillo:        pet(4.5,  524,  132,  132, 71,  23, 0.93),

  /* Variants. All of them are tier A (7 to 9), Darkwing Duck only just, and Hellberus alone is an S (the owner). */
  hellberus:          pet(9.2,  640,  210,  61,  81,  22, 0.75),
  madcap:             pet(8.3,  287,  141,  62,  58,  27, 1.13),
  cupig:              pet(8.3,  536,  82,   90,  97,  20, 1.04),
  foxy:               pet(7.7,  400,  83,   79,  103, 43, 2.11),

  punchadillo_creed:  pet(7.9,  559,  147,  135, 78,  26, 1.05),
  honey_badger:       pet(8.2,  485,  100,  124, 83,  26, 1.26),
  man_boar_pig:       pet(8.1,  556,  144,  113, 102, 31, 0.75),
  ice_mane:           pet(8,    571,  145,  93,  120, 29, 0.74),
  darkwing_duck:      pet(7.2,  314,  127,  67,  74,  32, 0.64),
  cavacabra:          pet(7.9,  478,  151,  101, 90,  33, 0.77),
};

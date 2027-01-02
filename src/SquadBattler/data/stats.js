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

/**
 * The Little Guys (heroes.js). A team with one wins about 9 in 10 of its fights against pets, so their power is far off the
 * scale of 10. They are measured apart, with tests/heroes.mjs. How much a level gives them has not been measured. The owner gave both 50% more Health
 * after that (29 December 2026), and wants no measuring for it. Garou was raised once more on 30 December ("u can buff him a bit then"), from 750, 103, 101 and 87,
 * and had 20 taken off each defence on 2 January 2027 (the owner): they were 112 and 98.
 */
export const HERO_STATS = {
  /*          power  health attack phys.  aff.   charge */
  shiva: pet(15,     660,  140,  95,  81, 31),
  garou: pet(15,     1000, 115,  92, 78, 27),
  /* The owner, 30 December 2026: Renekton at least 1200 Health, Remielle little (600 since 31 December, with "ridic high defenses" and Sorrow's Children) and the best defences, all five closer together and a bit weaker than they were, and Remielle and then Shiva win the most fights. How they do: docs/swamp-redux/HEROES.md. */
  renekton: pet(15,  1200, 65,   100, 82, 25),
  /* 140 since 31 December 2026 ("increase marinskas atk but don't do a big balance pass", the owner). */
  marinska: pet(15,  560,  140,  68,  90, 30),
  /* 160 since 2 January 2027 ("increase her dmg slightly to make up for it", the owner), as she only washes off one debuff a turn now. It was 140, and 130 before that. */
  remielle: pet(16,  600,  160,  190, 205, 12),
};

/** What Lovey and Dovey should each be worth side by side: D tier apart, C tier together. */
export const PAIR_POWER = 4.6;

/**
 * `power` is out of 10: how a pet should do in a mixed team when every pet is the same level.
 * Only the gaps matter. One point is about 4% more wins for its team.
 */
export const PET_STATS = {
  /*                       power  health attack phys.  aff.   charge growth */
  fruit_punch:        pet(9.25, 666,  134,  115, 92,  28, 1.27),
  birthday_phoenix:   pet(7.9,  519,  106,  104, 133, 31, 1.75),
  fuzzy:              pet(6.8,  495,  163,  117, 83,  28, 0.86),
  fluffy:             pet(6.8,  448,  145,  83,  103, 31, 0.72),
  syrup:              pet(5.7,  460,  85,   95,  115, 49, 0.75),
  peanut:             pet(5.6,  491,  63,   86,  91,  25, 1.35),
  lovey:              pet(3,    552,  113,  124, 96,  17, 1.03),
  dovey:              pet(3,    544,  113,  109, 128, 16, 1.03),
  celery:             pet(4.9,  383,  190,  70,  79,  27, 0.8),
  honey_buddy_bear:   pet(4.5,  530,  94,   86,  117, 30, 1.38),
  fish_sticks:        pet(4.2,  411,  127,  76,  83,  26, 0.77),

  cerberus:           pet(7.3,  619,  202,  58,  78,  22, 0.69),
  emboar:             pet(5.8,  521,  131,  101, 109, 32, 0.66),
  necrodoodle:        pet(7.5,  439,   132,   77,    108,   39,  0.83),
  thunder_lion:       pet(5.8,  555,  138,  89,  116, 26, 0.79),
  watthog:            pet(5.8,  494,  113,  98,  107, 33, 0.8),
  dragon_turtle:      pet(6.5,  590,   66,    136,   84,    21,  1.35),
  hellhound_affinity: pet(5.5,  453,   148,   85,    124,   32,  0.73),
  hellhound_physical: pet(5.5,  493,   153,   105,   78,    27,  0.81),
  balto:              pet(6.6,  632,  133,  117, 97,  30, 0.8),
  felightning:        pet(4.5,  405,  78,   77,  100, 42, 1.87),
  mega_chicken:       pet(3.6,  326,  182,  68,  74,  34, 0.67),
  terror_terrier:     pet(4.7,  537,  117,  139, 98,  22, 1.01),
  wild_cat:           pet(4.7,  491,  169,  90,  86,  26, 0.73),
  bellybummer:        pet(4.2,  403,  110,  76,  104, 34, 1.76),
  scruffy:            pet(4.5,  498,  116,  119, 66,  21, 1.03),
  bone_boar:          pet(5.3,  514,  126,  112, 101, 29, 0.65),
  gnollbacabra:       pet(3.6,  411,  157,  75,  68,  31, 1.17),
  cream_hog:          pet(5.3,  547,  85,   97,  105, 20, 0.99),
  ironback_badger:    pet(5.3,  525,  96,   133, 89,  24, 1.12),
  solar_mane:         pet(5.8,  544,  132,  89,  112, 27, 0.95),
  royal_grouse:       pet(7.9,  532,  110,  89,  101, 33, 1.21),
  jackalope:          pet(3.6,  469,  120,  72,  64,  30, 1.2),
  clay_pigeon:        pet(3,    484,  121,  110, 58,  19, 1.09),
  cockatrice:         pet(8.4,  580,  149,  127, 115, 25, 0.92),
  stellar_peacock:    pet(4.2,  438,  114,  78,  105, 38, 1.08),
  milk_truck:         pet(4.5,  727,   64,    83,    130,   20,  1.23),
  quillbacabra:       pet(4.5,  412,  134,  116, 88,  34, 0.96),
  mosstiff:           pet(4.5,  555,  103,  93,  79,  25, 0.81),
  famine_wolf:        pet(4.2,  465,  145,  103, 88,  32, 0.61),
  punchadillo:        pet(4.5,  524,  132,  132, 71,  23, 0.93),

  /* Variants. All of them are tier A (7 to 9), Darkwing Duck only just, and Hellberus alone is an S (the owner). */
  hellberus:          pet(9.2,  643,  211,  61,  81,  22, 0.75),
  madcap:             pet(8.3,  290,  143,  62,  58,  27, 1.13),
  cupig:              pet(8.3,  536,  82,   90,  97,  20, 1.04),
  foxy:               pet(7.7,  405,  84,   80,  104, 43, 2.11),

  punchadillo_creed:  pet(7.9,  559,  147,  135, 78,  26, 1.05),
  honey_badger:       pet(8.2,  491,  102,  124, 83,  26, 1.06),
  man_boar_pig:       pet(8.1,  582,  168,  118, 106, 31, 0.75),
  ice_mane:           pet(8,    561,  136,  91,  118, 29, 0.74),
  darkwing_duck:      pet(7.2,  314,  127,  67,  74,  32, 0.64),
  cavacabra:          pet(7.9,  482,  154,  101, 90,  33, 0.77),
};

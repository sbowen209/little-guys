/**
 * @file data/measured.js
 * @description How strong every pet turned out to be, for the tier list. Written by
 * tests/power.mjs --save, so do not edit it by hand. The targets are in stats.js.
 *
 *   power    out of 10, when every pet is level 1.   wins   % of fights won by teams with it
 *   dealt, soaked, helped   damage dealt, damage taken or blocked, healing plus shields, per fight
 *   turns    how long it lasts
 *   partner, beats, fears   the pet it does best next to, best against and worst against, with
 *            how many % more or less it wins than the strength of both explains. Left out when
 *            that is too small to matter
 *   pair     Lovey and Dovey's power while they stand side by side
 */

export const MEASURED = {
  fingerprint: 'db08055f3fd3',
  fights: 260000,
  pair: 4.6,
  pets: {
    fruit_punch:        { power: 9.4, wins: 66.7, dealt: 702, soaked: 623, helped: 0, turns: 9.5, partner: ['mega_chicken', 3.6], beats: ['syrup', 5.1], fears: ['thunder_lion', -3.7] },
    hellberus:          { power: 9.1, wins: 65.7, dealt: 864, soaked: 542, helped: 0, turns: 8.0, partner: ['gnollbacabra', 4.7], beats: ['fluffy', 6.3], fears: ['gnollbacabra', -7.8] },
    cupig:              { power: 8.3, wins: 62.5, dealt: 200, soaked: 625, helped: 355, turns: 9.3, beats: ['mega_chicken', 4.1], fears: ['cerberus', -8.5] },
    man_boar_pig:       { power: 8.3, wins: 62.4, dealt: 820, soaked: 501, helped: 0, turns: 8.6, partner: ['honey_buddy_bear', 3.4], beats: ['thunder_lion', 3.5], fears: ['punchadillo', -3.1] },
    honey_badger:       { power: 8.2, wins: 62.1, dealt: 429, soaked: 452, helped: 0, turns: 9.6, partner: ['royal_grouse', 4.2], beats: ['cerberus', 10.5], fears: ['syrup', -8.1] },
    madcap:             { power: 8.2, wins: 62.0, dealt: 733, soaked: 524, helped: 0, turns: 9.8, partner: ['watthog', 7.4], beats: ['stellar_peacock', 5.6], fears: ['ironback_badger', -7.8] },
    punchadillo_creed:  { power: 8.0, wins: 61.4, dealt: 539, soaked: 504, helped: 0, turns: 9.4, partner: ['punchadillo', 7.1], beats: ['fruit_punch', 7.8], fears: ['thunder_lion', -12.6] },
    ice_mane:           { power: 8.0, wins: 61.3, dealt: 622, soaked: 518, helped: 0, turns: 8.7, partner: ['gnollbacabra', 4.7], beats: ['jackalope', 10.2], fears: ['felightning', -5.9] },
    royal_grouse:       { power: 7.8, wins: 60.5, dealt: 297, soaked: 460, helped: 82, turns: 9.1, partner: ['clay_pigeon', 2.3], beats: ['clay_pigeon', 3.0], fears: ['cockatrice', -3.6] },
    birthday_phoenix:   { power: 7.7, wins: 60.0, dealt: 398, soaked: 520, helped: 294, turns: 10.0, beats: ['fish_sticks', 6.7], fears: ['peanut', -4.6] },
    cerberus:           { power: 7.7, wins: 59.9, dealt: 795, soaked: 559, helped: 0, turns: 8.1, partner: ['lovey', 2.4], beats: ['thunder_lion', 5.5], fears: ['jackalope', -5.9] },
    cavacabra:          { power: 7.6, wins: 59.7, dealt: 731, soaked: 452, helped: 57, turns: 8.4, partner: ['lovey', 4.5], beats: ['cerberus', 5.5], fears: ['lovey', -5.2] },
    cockatrice:         { power: 7.6, wins: 59.7, dealt: 587, soaked: 529, helped: 0, turns: 9.3, partner: ['fish_sticks', 4.7], beats: ['ironback_badger', 4.6], fears: ['jackalope', -10.0] },
    foxy:               { power: 7.4, wins: 59.0, dealt: 304, soaked: 351, helped: 0, turns: 8.7, partner: ['scruffy', 4.5], beats: ['thunder_lion', 4.2], fears: ['syrup', -6.6] },
    darkwing_duck:      { power: 7.3, wins: 58.3, dealt: 972, soaked: 300, helped: 0, turns: 6.0, partner: ['clay_pigeon', 6.4], beats: ['gnollbacabra', 6.1], fears: ['wild_cat', -6.4] },
    balto:              { power: 6.9, wins: 56.7, dealt: 645, soaked: 580, helped: 0, turns: 9.2, partner: ['fuzzy', 3.3], beats: ['jackalope', 4.0], fears: ['ironback_badger', -3.7] },
    fuzzy:              { power: 6.8, wins: 56.3, dealt: 629, soaked: 459, helped: 0, turns: 8.5, partner: ['balto', 3.2], beats: ['jackalope', 3.3], fears: ['clay_pigeon', -3.3] },
    fluffy:             { power: 6.7, wins: 55.8, dealt: 791, soaked: 410, helped: 0, turns: 8.9, partner: ['wild_cat', 3.8], beats: ['jackalope', 6.3], fears: ['solar_mane', -5.2] },
    bone_boar:          { power: 5.9, wins: 53.0, dealt: 770, soaked: 498, helped: 0, turns: 8.4, partner: ['solar_mane', 3.4], beats: ['celery', 3.8], fears: ['jackalope', -7.4] },
    syrup:              { power: 5.7, wins: 52.0, dealt: 650, soaked: 488, helped: 0, turns: 8.1, partner: ['fruit_punch', 2.5], beats: ['ironback_badger', 3.9], fears: ['cerberus', -4.7] },
    thunder_lion:       { power: 5.7, wins: 51.9, dealt: 576, soaked: 518, helped: 0, turns: 8.7, partner: ['fruit_punch', 3.8], beats: ['punchadillo', 9.7], fears: ['cerberus', -5.2] },
    solar_mane:         { power: 5.7, wins: 51.9, dealt: 529, soaked: 522, helped: 14, turns: 9.0, partner: ['bone_boar', 3.5], beats: ['emboar', 6.0], fears: ['jackalope', -4.4] },
    emboar:             { power: 5.6, wins: 51.7, dealt: 739, soaked: 491, helped: 0, turns: 8.8, partner: ['watthog', 2.1], beats: ['scruffy', 5.1], fears: ['solar_mane', -5.8] },
    watthog:            { power: 5.5, wins: 51.1, dealt: 599, soaked: 447, helped: 0, turns: 9.2, partner: ['quillbacabra', 3.6], beats: ['jackalope', 3.7], fears: ['cerberus', -3.8] },
    peanut:             { power: 5.5, wins: 51.0, dealt: 286, soaked: 512, helped: 31, turns: 9.2, partner: ['honey_buddy_bear', 7.6], beats: ['birthday_phoenix', 4.5], fears: ['thunder_lion', -8.4] },
    ironback_badger:    { power: 5.2, wins: 49.9, dealt: 396, soaked: 497, helped: 0, turns: 9.4, partner: ['mega_chicken', 3.4], beats: ['thunder_lion', 4.7], fears: ['cockatrice', -4.0] },
    cream_hog:          { power: 5.1, wins: 49.4, dealt: 205, soaked: 638, helped: 336, turns: 8.8, beats: ['quillbacabra', 3.4], fears: ['celery', -3.6] },
    celery:             { power: 4.8, wins: 48.3, dealt: 716, soaked: 363, helped: 0, turns: 7.3, partner: ['fruit_punch', 3.8], beats: ['honey_buddy_bear', 6.3], fears: ['jackalope', -5.7] },
    quillbacabra:       { power: 4.6, wins: 47.5, dealt: 299, soaked: 422, helped: 0, turns: 6.7, partner: ['cockatrice', 4.4], beats: ['gnollbacabra', 4.2], fears: ['fluffy', -3.4] },
    terror_terrier:     { power: 4.5, wins: 47.3, dealt: 401, soaked: 520, helped: 0, turns: 9.1, partner: ['fish_sticks', 4.2], beats: ['jackalope', 11.5], fears: ['thunder_lion', -4.3] },
    punchadillo:        { power: 4.5, wins: 47.3, dealt: 423, soaked: 506, helped: 0, turns: 8.9, partner: ['fish_sticks', 4.6], beats: ['cerberus', 4.5], fears: ['thunder_lion', -9.8] },
    wild_cat:           { power: 4.5, wins: 47.3, dealt: 661, soaked: 444, helped: 0, turns: 8.7, partner: ['fluffy', 4.1], beats: ['stellar_peacock', 6.7], fears: ['clay_pigeon', -4.1] },
    felightning:        { power: 4.5, wins: 47.1, dealt: 156, soaked: 391, helped: 0, turns: 8.2, partner: ['scruffy', 3.0], beats: ['lovey', 2.7], fears: ['cerberus', -3.8] },
    scruffy:            { power: 4.5, wins: 47.0, dealt: 319, soaked: 503, helped: 0, turns: 8.3, partner: ['felightning', 3.0], beats: ['mega_chicken', 4.0], fears: ['lovey', -5.6] },
    honey_buddy_bear:   { power: 4.4, wins: 46.8, dealt: 114, soaked: 637, helped: 226, turns: 8.5, partner: ['peanut', 7.9], beats: ['thunder_lion', 4.8], fears: ['celery', -6.7] },
    mosstiff:           { power: 4.4, wins: 46.6, dealt: 227, soaked: 704, helped: 595, turns: 9.0, beats: ['birthday_phoenix', 3.1], fears: ['celery', -5.4] },
    famine_wolf:        { power: 4.3, wins: 46.3, dealt: 613, soaked: 471, helped: 45, turns: 8.3, partner: ['birthday_phoenix', 3.3], beats: ['birthday_phoenix', 3.0], fears: ['ironback_badger', -4.4] },
    fish_sticks:        { power: 4.2, wins: 46.0, dealt: 619, soaked: 390, helped: 0, turns: 8.0, partner: ['cockatrice', 5.2], beats: ['fluffy', 3.7], fears: ['birthday_phoenix', -6.6] },
    bellybummer:        { power: 4.2, wins: 46.0, dealt: 260, soaked: 386, helped: 0, turns: 8.4, partner: ['peanut', 4.0], beats: ['mosstiff', 3.4], fears: ['mega_chicken', -5.6] },
    stellar_peacock:    { power: 4.1, wins: 45.8, dealt: 230, soaked: 444, helped: 293, turns: 8.9, beats: ['lovey', 3.7], fears: ['wild_cat', -6.8] },
    jackalope:          { power: 3.6, wins: 43.7, dealt: 439, soaked: 421, helped: 0, turns: 9.3, partner: ['terror_terrier', 3.8], beats: ['cockatrice', 10.2], fears: ['terror_terrier', -11.7] },
    gnollbacabra:       { power: 3.5, wins: 43.2, dealt: 300, soaked: 404, helped: 0, turns: 8.2, partner: ['fruit_punch', 3.9], beats: ['cerberus', 4.6], fears: ['quillbacabra', -4.4] },
    dovey:              { power: 3.4, wins: 42.6, dealt: 318, soaked: 601, helped: 113, turns: 9.5, beats: ['fluffy', 3.5], fears: ['honey_buddy_bear', -2.7] },
    mega_chicken:       { power: 3.3, wins: 42.3, dealt: 703, soaked: 317, helped: 0, turns: 6.3, partner: ['fruit_punch', 4.4], beats: ['bellybummer', 5.2], fears: ['scruffy', -4.2] },
    lovey:              { power: 3.1, wins: 41.5, dealt: 359, soaked: 541, helped: 0, turns: 8.5, partner: ['dovey', 10.3], beats: ['scruffy', 5.4], fears: ['stellar_peacock', -4.0] },
    clay_pigeon:        { power: 3.0, wins: 41.1, dealt: 267, soaked: 493, helped: 0, turns: 7.4, partner: ['mega_chicken', 4.2], beats: ['celery', 5.0], fears: ['emboar', -4.5] },
  },
};

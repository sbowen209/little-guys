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
  fingerprint: 'ad2ad28bca46',
  fights: 170000,
  pair: 4.6,
  pets: {
    fruit_punch:        { power: 10.3, wins: 70.2, dealt: 753, soaked: 607, helped: 0, turns: 10.5, partner: ['gnollbacabra', 4.2], beats: ['syrup', 5.2], fears: ['clay_pigeon', -4.1] },
    cupig:              { power: 9.0, wins: 64.9, dealt: 136, soaked: 695, helped: 382, turns: 11.2, beats: ['thunder_lion', 6.7], fears: ['cerberus', -5.5] },
    hellberus:          { power: 8.6, wins: 63.6, dealt: 857, soaked: 535, helped: 0, turns: 8.7, partner: ['terror_terrier', 3.6], beats: ['fluffy', 5.8], fears: ['jackalope', -7.3] },
    madcap:             { power: 8.0, wins: 61.1, dealt: 738, soaked: 506, helped: 0, turns: 10.6, partner: ['clay_pigeon', 5.1], beats: ['fluffy', 6.5], fears: ['ironback_badger', -8.7] },
    birthday_phoenix:   { power: 7.8, wins: 60.5, dealt: 402, soaked: 494, helped: 303, turns: 10.6, beats: ['fish_sticks', 6.0], fears: ['famine_wolf', -5.6] },
    cockatrice:         { power: 7.7, wins: 59.8, dealt: 640, soaked: 500, helped: 0, turns: 10.3, partner: ['quillbacabra', 4.6], beats: ['royal_grouse', 4.0], fears: ['jackalope', -11.3] },
    cerberus:           { power: 7.6, wins: 59.5, dealt: 785, soaked: 563, helped: 0, turns: 8.4, partner: ['ironback_badger', 4.7], beats: ['syrup', 6.4], fears: ['jackalope', -6.9] },
    royal_grouse:       { power: 7.6, wins: 59.3, dealt: 309, soaked: 442, helped: 82, turns: 9.8, partner: ['ironback_badger', 3.1], beats: ['fruit_punch', 3.4], fears: ['cockatrice', -3.4] },
    fuzzy:              { power: 7.1, wins: 57.4, dealt: 646, soaked: 449, helped: 0, turns: 9.4, partner: ['birthday_phoenix', 4.8], beats: ['birthday_phoenix', 4.8], fears: ['ironback_badger', -3.9] },
    foxy:               { power: 7.0, wins: 57.1, dealt: 258, soaked: 344, helped: 0, turns: 10.1, partner: ['felightning', 5.1], beats: ['terror_terrier', 5.4], fears: ['watthog', -9.3] },
    fluffy:             { power: 6.6, wins: 55.7, dealt: 810, soaked: 396, helped: 0, turns: 9.6, partner: ['watthog', 2.6], beats: ['jackalope', 4.8], fears: ['solar_mane', -6.8] },
    balto:              { power: 6.6, wins: 55.4, dealt: 621, soaked: 577, helped: 0, turns: 9.9, partner: ['fuzzy', 3.3], beats: ['cerberus', 4.4], fears: ['clay_pigeon', -3.8] },
    thunder_lion:       { power: 5.9, wins: 52.5, dealt: 607, soaked: 500, helped: 0, turns: 9.6, partner: ['fuzzy', 4.0], beats: ['jackalope', 8.0], fears: ['ironback_badger', -5.9] },
    bone_boar:          { power: 5.7, wins: 51.9, dealt: 795, soaked: 473, helped: 0, turns: 9.4, partner: ['birthday_phoenix', 3.1], beats: ['ironback_badger', 3.6], fears: ['jackalope', -8.3] },
    emboar:             { power: 5.5, wins: 51.3, dealt: 739, soaked: 484, helped: 0, turns: 9.3, beats: ['clay_pigeon', 3.9], fears: ['solar_mane', -6.0] },
    watthog:            { power: 5.4, wins: 50.7, dealt: 625, soaked: 418, helped: 0, turns: 10.4, partner: ['quillbacabra', 3.5], beats: ['felightning', 4.8], fears: ['syrup', -4.8] },
    peanut:             { power: 5.3, wins: 50.3, dealt: 243, soaked: 540, helped: 33, turns: 9.8, partner: ['punchadillo', 4.3], beats: ['fruit_punch', 4.3], fears: ['thunder_lion', -7.6] },
    cream_hog:          { power: 5.3, wins: 50.3, dealt: 143, soaked: 710, helped: 361, turns: 10.5, beats: ['mega_chicken', 3.0], fears: ['cerberus', -3.4] },
    ironback_badger:    { power: 5.3, wins: 50.2, dealt: 228, soaked: 608, helped: 0, turns: 11.8, partner: ['cerberus', 5.4], beats: ['thunder_lion', 6.2], fears: ['quillbacabra', -5.1] },
    solar_mane:         { power: 5.2, wins: 49.9, dealt: 559, soaked: 498, helped: 16, turns: 10.3, partner: ['balto', 2.5], beats: ['fluffy', 7.0], fears: ['celery', -5.2] },
    syrup:              { power: 5.2, wins: 49.7, dealt: 662, soaked: 454, helped: 0, turns: 8.6, partner: ['scruffy', 4.2], beats: ['felightning', 5.1], fears: ['cerberus', -6.0] },
    scruffy:            { power: 4.8, wins: 48.3, dealt: 200, soaked: 567, helped: 0, turns: 10.7, partner: ['syrup', 4.7], beats: ['cerberus', 6.4], fears: ['birthday_phoenix', -5.4] },
    celery:             { power: 4.8, wins: 48.2, dealt: 723, soaked: 348, helped: 0, turns: 7.8, partner: ['clay_pigeon', 4.6], beats: ['mosstiff', 5.2], fears: ['wild_cat', -5.9] },
    terror_terrier:     { power: 4.8, wins: 48.2, dealt: 422, soaked: 513, helped: 0, turns: 10.0, partner: ['fish_sticks', 3.5], beats: ['jackalope', 11.2], fears: ['thunder_lion', -4.1] },
    quillbacabra:       { power: 4.6, wins: 47.6, dealt: 225, soaked: 401, helped: 0, turns: 7.6, partner: ['cockatrice', 5.1], beats: ['ironback_badger', 5.3], fears: ['fish_sticks', -4.2] },
    punchadillo:        { power: 4.5, wins: 47.0, dealt: 435, soaked: 508, helped: 0, turns: 9.9, partner: ['fish_sticks', 4.5], beats: ['cerberus', 4.7], fears: ['thunder_lion', -7.9] },
    mosstiff:           { power: 4.5, wins: 46.9, dealt: 214, soaked: 709, helped: 617, turns: 9.8, beats: ['thunder_lion', 3.0], fears: ['celery', -5.5] },
    wild_cat:           { power: 4.4, wins: 46.8, dealt: 682, soaked: 429, helped: 0, turns: 9.7, partner: ['clay_pigeon', 2.5], beats: ['stellar_peacock', 6.4], fears: ['clay_pigeon', -5.2] },
    felightning:        { power: 4.4, wins: 46.6, dealt: 103, soaked: 408, helped: 0, turns: 9.2, partner: ['peanut', 4.2], beats: ['thunder_lion', 5.4], fears: ['syrup', -5.2] },
    famine_wolf:        { power: 4.3, wins: 46.1, dealt: 622, soaked: 459, helped: 42, turns: 9.1, partner: ['birthday_phoenix', 3.5], beats: ['birthday_phoenix', 5.4], fears: ['ironback_badger', -4.8] },
    stellar_peacock:    { power: 4.2, wins: 46.1, dealt: 217, soaked: 425, helped: 318, turns: 9.6, beats: ['bellybummer', 2.6], fears: ['wild_cat', -6.3] },
    bellybummer:        { power: 4.0, wins: 45.3, dealt: 235, soaked: 369, helped: 0, turns: 9.0, partner: ['cerberus', 3.2], beats: ['scruffy', 4.0], fears: ['mega_chicken', -5.9] },
    gnollbacabra:       { power: 4.0, wins: 45.2, dealt: 306, soaked: 393, helped: 0, turns: 8.9, partner: ['fruit_punch', 5.0], beats: ['cerberus', 4.5], fears: ['mega_chicken', -4.9] },
    jackalope:          { power: 3.9, wins: 44.8, dealt: 471, soaked: 408, helped: 0, turns: 9.9, partner: ['punchadillo', 3.7], beats: ['cockatrice', 11.4], fears: ['terror_terrier', -11.4] },
    fish_sticks:        { power: 3.9, wins: 44.5, dealt: 615, soaked: 375, helped: 0, turns: 8.3, partner: ['punchadillo', 4.7], beats: ['gnollbacabra', 4.4], fears: ['thunder_lion', -6.7] },
    mega_chicken:       { power: 3.4, wins: 42.6, dealt: 712, soaked: 310, helped: 0, turns: 6.7, partner: ['fruit_punch', 4.5], beats: ['bellybummer', 5.5], fears: ['wild_cat', -3.7] },
    lovey:              { power: 3.1, wins: 41.4, dealt: 242, soaked: 599, helped: 0, turns: 9.8, partner: ['dovey', 13.0], beats: ['famine_wolf', 3.8], fears: ['gnollbacabra', -4.3] },
    clay_pigeon:        { power: 3.0, wins: 41.3, dealt: 134, soaked: 574, helped: 0, turns: 8.9, partner: ['celery', 5.1], beats: ['wild_cat', 5.1], fears: ['solar_mane', -4.1] },
    dovey:              { power: 2.8, wins: 40.5, dealt: 254, soaked: 597, helped: 178, turns: 10.4, beats: ['birthday_phoenix', 3.3], fears: ['gnollbacabra', -2.3] },
  },
};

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
  fingerprint: '396f7e591a02',
  fights: 260000,
  pair: 4.9,
  pets: {
    fruit_punch:        { power: 9.2, wins: 66.2, dealt: 685, soaked: 662, helped: 0, turns: 9.7, partner: ['mega_chicken', 3.9], beats: ['cerberus', 5.5], fears: ['birthday_phoenix', -4.5] },
    hellberus:          { power: 9.1, wins: 65.5, dealt: 863, soaked: 546, helped: 0, turns: 8.0, partner: ['gnollbacabra', 5.1], beats: ['fluffy', 6.5], fears: ['gnollbacabra', -7.5] },
    cockatrice:         { power: 8.4, wins: 62.9, dealt: 597, soaked: 524, helped: 0, turns: 9.3, partner: ['honey_buddy_bear', 4.8], beats: ['royal_grouse', 4.3], fears: ['jackalope', -10.9] },
    cupig:              { power: 8.3, wins: 62.6, dealt: 202, soaked: 623, helped: 353, turns: 9.3, beats: ['mega_chicken', 5.0], fears: ['cerberus', -7.5] },
    madcap:             { power: 8.1, wins: 61.8, dealt: 732, soaked: 527, helped: 0, turns: 9.7, partner: ['watthog', 6.5], beats: ['fluffy', 6.0], fears: ['ironback_badger', -8.3] },
    honey_badger:       { power: 8.1, wins: 61.7, dealt: 434, soaked: 456, helped: 0, turns: 9.6, partner: ['stellar_peacock', 3.5], beats: ['cerberus', 10.5], fears: ['honey_buddy_bear', -8.0] },
    ice_mane:           { power: 7.9, wins: 61.0, dealt: 602, soaked: 504, helped: 0, turns: 8.5, partner: ['gnollbacabra', 8.1], beats: ['punchadillo', 9.5], fears: ['ironback_badger', -7.2] },
    man_boar_pig:       { power: 7.8, wins: 60.6, dealt: 890, soaked: 510, helped: 0, turns: 8.8, partner: ['clay_pigeon', 3.1], beats: ['watthog', 5.8], fears: ['royal_grouse', -3.7] },
    punchadillo_creed:  { power: 7.8, wins: 60.5, dealt: 532, soaked: 505, helped: 0, turns: 9.4, partner: ['punchadillo', 8.1], beats: ['cerberus', 6.0], fears: ['thunder_lion', -11.7] },
    cavacabra:          { power: 7.7, wins: 60.1, dealt: 735, soaked: 454, helped: 57, turns: 8.4, partner: ['punchadillo', 3.4], beats: ['fluffy', 5.5], fears: ['ironback_badger', -5.2] },
    royal_grouse:       { power: 7.7, wins: 59.9, dealt: 300, soaked: 461, helped: 81, turns: 9.1, partner: ['scruffy', 2.5], beats: ['fish_sticks', 2.9], fears: ['cockatrice', -3.4] },
    birthday_phoenix:   { power: 7.6, wins: 59.9, dealt: 413, soaked: 544, helped: 316, turns: 9.9, beats: ['fruit_punch', 5.4], fears: ['peanut', -5.6] },
    foxy:               { power: 7.6, wins: 59.7, dealt: 311, soaked: 353, helped: 0, turns: 8.8, partner: ['scruffy', 4.5], beats: ['quillbacabra', 4.0], fears: ['syrup', -6.4] },
    darkwing_duck:      { power: 7.1, wins: 57.7, dealt: 964, soaked: 301, helped: 0, turns: 6.0, partner: ['clay_pigeon', 6.3], beats: ['peanut', 6.8], fears: ['wild_cat', -5.5] },
    cerberus:           { power: 7.1, wins: 57.5, dealt: 769, soaked: 564, helped: 0, turns: 8.0, partner: ['thunder_lion', 2.3], beats: ['syrup', 5.9], fears: ['jackalope', -6.3] },
    fluffy:             { power: 6.8, wins: 56.6, dealt: 805, soaked: 398, helped: 0, turns: 8.6, partner: ['dovey', 2.9], beats: ['jackalope', 5.2], fears: ['solar_mane', -6.9] },
    balto:              { power: 6.7, wins: 56.2, dealt: 638, soaked: 580, helped: 0, turns: 9.2, partner: ['fuzzy', 3.1], beats: ['jackalope', 5.1], fears: ['ironback_badger', -3.9] },
    fuzzy:              { power: 6.7, wins: 56.0, dealt: 624, soaked: 464, helped: 0, turns: 8.4, partner: ['balto', 3.1], beats: ['cream_hog', 3.8], fears: ['lovey', -3.1] },
    watthog:            { power: 6.0, wins: 53.1, dealt: 622, soaked: 448, helped: 0, turns: 9.1, partner: ['quillbacabra', 3.1], beats: ['felightning', 4.1], fears: ['cerberus', -3.7] },
    thunder_lion:       { power: 5.7, wins: 52.2, dealt: 578, soaked: 518, helped: 0, turns: 8.7, partner: ['fruit_punch', 3.3], beats: ['punchadillo', 9.5], fears: ['ironback_badger', -5.2] },
    syrup:              { power: 5.7, wins: 52.2, dealt: 682, soaked: 447, helped: 0, turns: 7.2, partner: ['fruit_punch', 3.6], beats: ['ironback_badger', 3.8], fears: ['cerberus', -5.5] },
    emboar:             { power: 5.7, wins: 52.0, dealt: 754, soaked: 487, helped: 0, turns: 8.7, partner: ['balto', 3.1], beats: ['wild_cat', 4.3], fears: ['solar_mane', -7.9] },
    solar_mane:         { power: 5.7, wins: 52.0, dealt: 534, soaked: 521, helped: 14, turns: 9.0, partner: ['bone_boar', 3.3], beats: ['emboar', 8.1], fears: ['celery', -4.8] },
    peanut:             { power: 5.4, wins: 51.1, dealt: 277, soaked: 496, helped: 30, turns: 8.9, partner: ['honey_buddy_bear', 7.7], beats: ['birthday_phoenix', 5.6], fears: ['thunder_lion', -8.7] },
    bone_boar:          { power: 5.2, wins: 50.1, dealt: 745, soaked: 499, helped: 0, turns: 8.3, partner: ['solar_mane', 3.4], beats: ['bellybummer', 3.1], fears: ['jackalope', -7.3] },
    cream_hog:          { power: 5.2, wins: 50.0, dealt: 207, soaked: 637, helped: 332, turns: 8.8, beats: ['quillbacabra', 3.2], fears: ['fuzzy', -3.5] },
    ironback_badger:    { power: 5.2, wins: 50.0, dealt: 399, soaked: 501, helped: 0, turns: 9.4, partner: ['mega_chicken', 4.1], beats: ['thunder_lion', 5.4], fears: ['quillbacabra', -3.8] },
    celery:             { power: 4.8, wins: 48.6, dealt: 718, soaked: 369, helped: 0, turns: 7.4, partner: ['fruit_punch', 3.4], beats: ['mosstiff', 5.0], fears: ['jackalope', -5.1] },
    terror_terrier:     { power: 4.6, wins: 47.5, dealt: 405, soaked: 523, helped: 0, turns: 9.1, partner: ['fish_sticks', 3.2], beats: ['jackalope', 11.2], fears: ['thunder_lion', -4.4] },
    wild_cat:           { power: 4.5, wins: 47.4, dealt: 665, soaked: 447, helped: 0, turns: 8.7, partner: ['fluffy', 3.0], beats: ['stellar_peacock', 6.0], fears: ['clay_pigeon', -4.5] },
    felightning:        { power: 4.5, wins: 47.3, dealt: 158, soaked: 392, helped: 0, turns: 8.1, partner: ['cream_hog', 3.0], beats: ['thunder_lion', 3.7], fears: ['watthog', -4.2] },
    mosstiff:           { power: 4.5, wins: 47.2, dealt: 230, soaked: 701, helped: 591, turns: 9.0, beats: ['balto', 2.6], fears: ['celery', -5.3] },
    scruffy:            { power: 4.5, wins: 47.1, dealt: 322, soaked: 503, helped: 0, turns: 8.4, partner: ['birthday_phoenix', 3.3], beats: ['celery', 3.6], fears: ['lovey', -6.0] },
    quillbacabra:       { power: 4.5, wins: 47.1, dealt: 296, soaked: 423, helped: 0, turns: 6.7, partner: ['watthog', 3.6], beats: ['gnollbacabra', 5.5], fears: ['felightning', -3.5] },
    honey_buddy_bear:   { power: 4.4, wins: 46.7, dealt: 118, soaked: 628, helped: 224, turns: 8.5, partner: ['peanut', 7.9], beats: ['thunder_lion', 4.8], fears: ['celery', -5.4] },
    punchadillo:        { power: 4.3, wins: 46.6, dealt: 418, soaked: 507, helped: 0, turns: 8.9, partner: ['fish_sticks', 6.7], beats: ['cerberus', 4.6], fears: ['thunder_lion', -9.5] },
    bellybummer:        { power: 4.3, wins: 46.4, dealt: 264, soaked: 385, helped: 0, turns: 8.4, partner: ['quillbacabra', 2.9], beats: ['ironback_badger', 3.7], fears: ['mega_chicken', -5.3] },
    stellar_peacock:    { power: 4.2, wins: 46.2, dealt: 233, soaked: 442, helped: 290, turns: 8.8, beats: ['birthday_phoenix', 3.3], fears: ['wild_cat', -6.2] },
    fish_sticks:        { power: 4.2, wins: 46.0, dealt: 616, soaked: 390, helped: 0, turns: 8.0, partner: ['punchadillo', 6.7], beats: ['gnollbacabra', 4.1], fears: ['thunder_lion', -7.6] },
    famine_wolf:        { power: 4.1, wins: 45.7, dealt: 607, soaked: 473, helped: 45, turns: 8.3, beats: ['watthog', 2.6], fears: ['ironback_badger', -4.2] },
    gnollbacabra:       { power: 3.6, wins: 43.6, dealt: 304, soaked: 408, helped: 0, turns: 8.2, partner: ['fruit_punch', 4.1], beats: ['cerberus', 3.9], fears: ['quillbacabra', -5.7] },
    mega_chicken:       { power: 3.6, wins: 43.5, dealt: 712, soaked: 322, helped: 0, turns: 6.4, partner: ['fruit_punch', 4.6], beats: ['bellybummer', 5.0], fears: ['clay_pigeon', -4.1] },
    jackalope:          { power: 3.4, wins: 43.0, dealt: 433, soaked: 423, helped: 0, turns: 9.2, partner: ['fruit_punch', 3.7], beats: ['cockatrice', 11.2], fears: ['terror_terrier', -11.3] },
    clay_pigeon:        { power: 3.1, wins: 41.6, dealt: 266, soaked: 493, helped: 0, turns: 7.4, partner: ['mega_chicken', 3.7], beats: ['celery', 4.6], fears: ['emboar', -3.9] },
    dovey:              { power: 2.9, wins: 41.0, dealt: 284, soaked: 568, helped: 173, turns: 9.0, beats: ['fluffy', 2.7], fears: ['gnollbacabra', -2.6] },
    lovey:              { power: 2.7, wins: 40.3, dealt: 336, soaked: 554, helped: 0, turns: 8.5, partner: ['dovey', 15.9], beats: ['scruffy', 5.3], fears: ['honey_buddy_bear', -3.5] },
  },
};

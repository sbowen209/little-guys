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
  fingerprint: '0144bfe63f61',
  fights: 260000,
  pair: 4.9,
  pets: {
    fruit_punch:        { power: 9.4, wins: 66.7, dealt: 697, soaked: 624, helped: 0, turns: 9.4, partner: ['mega_chicken', 4.0], beats: ['cerberus', 5.1], fears: ['birthday_phoenix', -4.3] },
    hellberus:          { power: 9.2, wins: 65.9, dealt: 864, soaked: 542, helped: 0, turns: 7.9, partner: ['gnollbacabra', 4.8], beats: ['fluffy', 7.3], fears: ['gnollbacabra', -8.1] },
    cupig:              { power: 8.4, wins: 62.7, dealt: 199, soaked: 624, helped: 353, turns: 9.3, beats: ['mega_chicken', 4.7], fears: ['cerberus', -8.5] },
    honey_badger:       { power: 8.2, wins: 62.1, dealt: 427, soaked: 452, helped: 0, turns: 9.5, partner: ['royal_grouse', 4.4], beats: ['cerberus', 9.5], fears: ['syrup', -8.4] },
    man_boar_pig:       { power: 8.1, wins: 61.7, dealt: 888, soaked: 507, helped: 0, turns: 8.7, partner: ['dovey', 3.0], beats: ['watthog', 5.0], fears: ['royal_grouse', -3.8] },
    madcap:             { power: 8.1, wins: 61.6, dealt: 726, soaked: 525, helped: 0, turns: 9.7, partner: ['watthog', 8.0], beats: ['fluffy', 6.0], fears: ['ironback_badger', -7.9] },
    punchadillo_creed:  { power: 8.0, wins: 61.1, dealt: 536, soaked: 504, helped: 0, turns: 9.4, partner: ['punchadillo', 8.8], beats: ['fruit_punch', 7.3], fears: ['thunder_lion', -12.1] },
    ice_mane:           { power: 7.9, wins: 60.7, dealt: 597, soaked: 504, helped: 0, turns: 8.5, partner: ['gnollbacabra', 7.1], beats: ['punchadillo', 10.2], fears: ['ironback_badger', -6.8] },
    royal_grouse:       { power: 7.8, wins: 60.3, dealt: 297, soaked: 461, helped: 81, turns: 9.1, partner: ['syrup', 2.5], beats: ['clay_pigeon', 3.4], fears: ['peanut', -3.6] },
    birthday_phoenix:   { power: 7.7, wins: 59.9, dealt: 413, soaked: 540, helped: 313, turns: 9.8, beats: ['fruit_punch', 5.1], fears: ['peanut', -4.6] },
    cerberus:           { power: 7.7, wins: 59.9, dealt: 794, soaked: 559, helped: 0, turns: 8.0, partner: ['bellybummer', 2.5], beats: ['syrup', 5.8], fears: ['jackalope', -5.9] },
    cavacabra:          { power: 7.6, wins: 59.7, dealt: 729, soaked: 452, helped: 57, turns: 8.4, partner: ['lovey', 4.3], beats: ['cerberus', 4.9], fears: ['ironback_badger', -5.5] },
    cockatrice:         { power: 7.6, wins: 59.5, dealt: 585, soaked: 530, helped: 0, turns: 9.2, partner: ['fish_sticks', 5.2], beats: ['royal_grouse', 4.2], fears: ['jackalope', -9.8] },
    foxy:               { power: 7.4, wins: 58.8, dealt: 303, soaked: 352, helped: 0, turns: 8.7, partner: ['scruffy', 3.9], beats: ['thunder_lion', 4.0], fears: ['syrup', -6.4] },
    darkwing_duck:      { power: 7.2, wins: 58.0, dealt: 967, soaked: 301, helped: 0, turns: 6.0, partner: ['clay_pigeon', 6.2], beats: ['gnollbacabra', 5.9], fears: ['wild_cat', -6.0] },
    balto:              { power: 6.9, wins: 56.8, dealt: 642, soaked: 580, helped: 0, turns: 9.2, partner: ['fuzzy', 3.5], beats: ['jackalope', 4.7], fears: ['ironback_badger', -3.9] },
    fluffy:             { power: 6.8, wins: 56.6, dealt: 800, soaked: 408, helped: 0, turns: 8.8, partner: ['wild_cat', 3.5], beats: ['jackalope', 5.2], fears: ['solar_mane', -6.6] },
    fuzzy:              { power: 6.8, wins: 56.3, dealt: 627, soaked: 460, helped: 0, turns: 8.4, partner: ['balto', 3.5], beats: ['jackalope', 3.2], fears: ['clay_pigeon', -4.2] },
    bone_boar:          { power: 5.9, wins: 52.6, dealt: 766, soaked: 498, helped: 0, turns: 8.3, partner: ['solar_mane', 2.6], beats: ['celery', 3.7], fears: ['jackalope', -6.9] },
    syrup:              { power: 5.7, wins: 52.0, dealt: 673, soaked: 460, helped: 0, turns: 7.3, partner: ['fruit_punch', 3.1], beats: ['ironback_badger', 5.0], fears: ['cerberus', -5.4] },
    solar_mane:         { power: 5.7, wins: 51.9, dealt: 527, soaked: 521, helped: 13, turns: 9.0, partner: ['bone_boar', 2.6], beats: ['emboar', 7.5], fears: ['jackalope', -4.5] },
    thunder_lion:       { power: 5.7, wins: 51.9, dealt: 575, soaked: 519, helped: 0, turns: 8.7, partner: ['fruit_punch', 3.4], beats: ['punchadillo', 9.4], fears: ['honey_buddy_bear', -5.1] },
    emboar:             { power: 5.6, wins: 51.6, dealt: 749, soaked: 487, helped: 0, turns: 8.7, partner: ['balto', 2.8], beats: ['scruffy', 4.9], fears: ['solar_mane', -7.3] },
    watthog:            { power: 5.5, wins: 51.0, dealt: 597, soaked: 448, helped: 0, turns: 9.1, partner: ['birthday_phoenix', 3.3], beats: ['jackalope', 3.9], fears: ['cerberus', -3.6] },
    peanut:             { power: 5.4, wins: 50.7, dealt: 284, soaked: 514, helped: 31, turns: 9.1, partner: ['honey_buddy_bear', 7.4], beats: ['birthday_phoenix', 4.6], fears: ['thunder_lion', -8.4] },
    cream_hog:          { power: 5.2, wins: 50.1, dealt: 204, soaked: 636, helped: 333, turns: 8.8, beats: ['quillbacabra', 3.2], fears: ['celery', -3.4] },
    ironback_badger:    { power: 5.1, wins: 49.6, dealt: 394, soaked: 498, helped: 0, turns: 9.3, partner: ['mega_chicken', 3.2], beats: ['thunder_lion', 4.9], fears: ['syrup', -4.8] },
    celery:             { power: 4.8, wins: 48.4, dealt: 713, soaked: 363, helped: 0, turns: 7.3, partner: ['fruit_punch', 4.0], beats: ['honey_buddy_bear', 6.4], fears: ['clay_pigeon', -5.5] },
    wild_cat:           { power: 4.6, wins: 47.5, dealt: 660, soaked: 445, helped: 0, turns: 8.6, partner: ['fluffy', 3.8], beats: ['stellar_peacock', 6.0], fears: ['clay_pigeon', -4.2] },
    scruffy:            { power: 4.6, wins: 47.4, dealt: 322, soaked: 503, helped: 0, turns: 8.3, partner: ['birthday_phoenix', 4.3], beats: ['mega_chicken', 4.5], fears: ['lovey', -5.7] },
    quillbacabra:       { power: 4.5, wins: 47.3, dealt: 299, soaked: 423, helped: 0, turns: 6.7, partner: ['cockatrice', 3.8], beats: ['gnollbacabra', 4.7], fears: ['lovey', -3.7] },
    terror_terrier:     { power: 4.5, wins: 47.2, dealt: 400, soaked: 520, helped: 0, turns: 9.1, partner: ['fish_sticks', 4.4], beats: ['jackalope', 11.7], fears: ['thunder_lion', -4.2] },
    punchadillo:        { power: 4.5, wins: 47.2, dealt: 422, soaked: 507, helped: 0, turns: 8.9, partner: ['fish_sticks', 5.6], beats: ['cerberus', 4.1], fears: ['thunder_lion', -9.3] },
    felightning:        { power: 4.5, wins: 47.1, dealt: 156, soaked: 392, helped: 0, turns: 8.1, partner: ['scruffy', 2.5], beats: ['birthday_phoenix', 3.9], fears: ['watthog', -3.8] },
    mosstiff:           { power: 4.4, wins: 47.0, dealt: 226, soaked: 702, helped: 592, turns: 8.9, beats: ['scruffy', 2.8], fears: ['celery', -5.4] },
    honey_buddy_bear:   { power: 4.4, wins: 46.8, dealt: 115, soaked: 638, helped: 224, turns: 8.5, partner: ['peanut', 7.6], beats: ['thunder_lion', 5.0], fears: ['celery', -6.8] },
    famine_wolf:        { power: 4.3, wins: 46.5, dealt: 611, soaked: 472, helped: 45, turns: 8.3, beats: ['cerberus', 3.1], fears: ['clay_pigeon', -3.7] },
    fish_sticks:        { power: 4.2, wins: 46.2, dealt: 618, soaked: 391, helped: 0, turns: 7.9, partner: ['punchadillo', 5.6], beats: ['emboar', 3.5], fears: ['thunder_lion', -6.9] },
    stellar_peacock:    { power: 4.2, wins: 46.0, dealt: 229, soaked: 444, helped: 292, turns: 8.8, beats: ['birthday_phoenix', 3.2], fears: ['wild_cat', -6.2] },
    bellybummer:        { power: 4.2, wins: 46.0, dealt: 259, soaked: 386, helped: 0, turns: 8.4, partner: ['peanut', 3.2], beats: ['mosstiff', 3.1], fears: ['mega_chicken', -5.2] },
    jackalope:          { power: 3.6, wins: 43.8, dealt: 438, soaked: 421, helped: 0, turns: 9.2, partner: ['punchadillo', 4.2], beats: ['cockatrice', 10.1], fears: ['terror_terrier', -11.8] },
    gnollbacabra:       { power: 3.4, wins: 42.8, dealt: 299, soaked: 405, helped: 0, turns: 8.2, partner: ['fruit_punch', 3.9], beats: ['cerberus', 4.5], fears: ['quillbacabra', -4.9] },
    mega_chicken:       { power: 3.4, wins: 42.6, dealt: 699, soaked: 318, helped: 0, turns: 6.3, partner: ['fruit_punch', 4.7], beats: ['bellybummer', 4.9], fears: ['scruffy', -4.7] },
    clay_pigeon:        { power: 3.2, wins: 41.9, dealt: 268, soaked: 493, helped: 0, turns: 7.3, partner: ['mega_chicken', 3.9], beats: ['celery', 5.3], fears: ['emboar', -4.6] },
    lovey:              { power: 2.8, wins: 40.6, dealt: 347, soaked: 536, helped: 0, turns: 8.3, partner: ['dovey', 16.2], beats: ['scruffy', 5.1], fears: ['felightning', -4.1] },
    dovey:              { power: 2.8, wins: 40.3, dealt: 279, soaked: 580, helped: 171, turns: 8.9, beats: ['fluffy', 3.3], fears: ['wild_cat', -2.2] },
  },
};

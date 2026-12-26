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
  fingerprint: '27747eb07ffc',
  fights: 250000,
  pair: 4.8,
  pets: {
    fruit_punch:        { power: 9.5, wins: 65.4, dealt: 600, soaked: 577, helped: 0, turns: 8.1, partner: ['thunder_lion', 4.2], beats: ['milk_truck', 4.2], fears: ['fish_sticks', -5.0] },
    hellberus:          { power: 8.9, wins: 62.8, dealt: 792, soaked: 536, helped: 0, turns: 7.4, partner: ['felightning', 2.9], beats: ['syrup', 6.2], fears: ['dragon_turtle', -5.7] },
    royal_grouse:       { power: 8.1, wins: 59.8, dealt: 321, soaked: 440, helped: 75, turns: 8.3, partner: ['peanut', 2.9], beats: ['thunder_lion', 3.3], fears: ['syrup', -5.1] },
    cerberus:           { power: 8.0, wins: 59.4, dealt: 755, soaked: 537, helped: 0, turns: 7.3, partner: ['bellybummer', 2.8], beats: ['syrup', 6.3], fears: ['dragon_turtle', -6.5] },
    birthday_phoenix:   { power: 7.9, wins: 59.2, dealt: 311, soaked: 677, helped: 317, turns: 10.7, partner: ['bone_boar', 5.3], beats: ['dragon_turtle', 5.7], fears: ['celery', -4.7] },
    madcap:             { power: 7.8, wins: 58.5, dealt: 722, soaked: 550, helped: 0, turns: 9.2, partner: ['fruit_punch', 3.6], beats: ['mega_chicken', 5.3], fears: ['quillbacabra', -3.5] },
    necrodoodle:        { power: 7.6, wins: 57.9, dealt: 670, soaked: 412, helped: 0, turns: 8.5, partner: ['mosstiff', 2.0], beats: ['fruit_punch', 4.0], fears: ['quillbacabra', -3.2] },
    syrup:              { power: 7.0, wins: 55.4, dealt: 873, soaked: 462, helped: 0, turns: 8.4, partner: ['milk_truck', 7.1], beats: ['felightning', 7.3], fears: ['cerberus', -5.9] },
    fluffy:             { power: 6.7, wins: 54.2, dealt: 771, soaked: 412, helped: 0, turns: 8.1, partner: ['milk_truck', 4.5], beats: ['gnollbacabra', 3.4], fears: ['solar_mane', -14.0] },
    peanut:             { power: 6.6, wins: 54.0, dealt: 311, soaked: 552, helped: 46, turns: 8.9, partner: ['punchadillo', 5.2], beats: ['ironback_badger', 4.8], fears: ['thunder_lion', -13.8] },
    balto:              { power: 6.6, wins: 53.9, dealt: 606, soaked: 550, helped: 0, turns: 9.3, partner: ['fruit_punch', 3.5], beats: ['celery', 5.1], fears: ['ironback_badger', -5.3] },
    dragon_turtle:      { power: 6.6, wins: 53.7, dealt: 384, soaked: 568, helped: 0, turns: 9.2, partner: ['celery', 2.4], beats: ['cerberus', 6.9], fears: ['birthday_phoenix', -5.3] },
    fuzzy:              { power: 6.5, wins: 53.6, dealt: 626, soaked: 445, helped: 0, turns: 7.9, partner: ['fruit_punch', 2.1], beats: ['hellberus', 5.4], fears: ['ironback_badger', -4.6] },
    bone_boar:          { power: 6.0, wins: 51.2, dealt: 714, soaked: 471, helped: 0, turns: 8.1, partner: ['birthday_phoenix', 5.5], beats: ['felightning', 3.0], fears: ['fruit_punch', -3.4] },
    watthog:            { power: 5.8, wins: 50.5, dealt: 566, soaked: 421, helped: 0, turns: 8.4, partner: ['quillbacabra', 2.9], beats: ['felightning', 4.7], fears: ['milk_truck', -3.8] },
    emboar:             { power: 5.8, wins: 50.4, dealt: 671, soaked: 480, helped: 0, turns: 8.4, partner: ['birthday_phoenix', 2.7], beats: ['scruffy', 3.9], fears: ['solar_mane', -9.2] },
    solar_mane:         { power: 5.7, wins: 50.3, dealt: 460, soaked: 486, helped: 14, turns: 8.8, beats: ['fluffy', 14.1], fears: ['celery', -5.2] },
    thunder_lion:       { power: 5.6, wins: 49.7, dealt: 543, soaked: 498, helped: 0, turns: 8.7, partner: ['fruit_punch', 4.6], beats: ['peanut', 13.9], fears: ['ironback_badger', -5.5] },
    hellhound_affinity: { power: 5.5, wins: 49.5, dealt: 701, soaked: 426, helped: 0, turns: 8.4, partner: ['milk_truck', 2.6], beats: ['mosstiff', 2.4], fears: ['solar_mane', -9.3] },
    cream_hog:          { power: 5.4, wins: 49.2, dealt: 118, soaked: 751, helped: 441, turns: 9.9, partner: ['celery', 6.0], beats: ['dragon_turtle', 3.7], fears: ['celery', -4.1] },
    ironback_badger:    { power: 5.3, wins: 48.5, dealt: 309, soaked: 522, helped: 0, turns: 9.7, partner: ['celery', 3.4], beats: ['thunder_lion', 5.5], fears: ['peanut', -4.7] },
    hellhound_physical: { power: 5.3, wins: 48.5, dealt: 554, soaked: 476, helped: 0, turns: 8.0, partner: ['fruit_punch', 4.1], beats: ['hellberus', 4.6], fears: ['scruffy', -4.2] },
    celery:             { power: 5.0, wins: 47.6, dealt: 627, soaked: 351, helped: 0, turns: 5.9, partner: ['cream_hog', 6.0], beats: ['solar_mane', 5.1], fears: ['balto', -5.1] },
    wild_cat:           { power: 4.9, wins: 47.0, dealt: 630, soaked: 447, helped: 0, turns: 8.4, partner: ['fruit_punch', 4.0], beats: ['mega_chicken', 6.1], fears: ['ironback_badger', -3.4] },
    terror_terrier:     { power: 4.7, wins: 46.4, dealt: 421, soaked: 487, helped: 0, turns: 9.4, partner: ['fish_sticks', 3.2], beats: ['peanut', 5.5], fears: ['thunder_lion', -5.9] },
    punchadillo:        { power: 4.5, wins: 45.3, dealt: 423, soaked: 467, helped: 0, turns: 9.0, partner: ['peanut', 5.4], beats: ['cerberus', 3.6], fears: ['thunder_lion', -10.7] },
    bellybummer:        { power: 4.4, wins: 45.1, dealt: 221, soaked: 375, helped: 0, turns: 7.4, partner: ['peanut', 4.5], beats: ['ironback_badger', 3.6], fears: ['mega_chicken', -4.5] },
    mosstiff:           { power: 4.4, wins: 45.0, dealt: 212, soaked: 698, helped: 650, turns: 9.4, partner: ['watthog', 2.7], beats: ['scruffy', 4.0], fears: ['celery', -4.5] },
    milk_truck:         { power: 4.4, wins: 45.0, dealt: 212, soaked: 866, helped: 351, turns: 10.8, partner: ['syrup', 7.4], beats: ['syrup', 5.8], fears: ['hellberus', -4.8] },
    scruffy:            { power: 4.4, wins: 44.9, dealt: 214, soaked: 544, helped: 0, turns: 9.9, partner: ['syrup', 5.0], beats: ['hellberus', 5.9], fears: ['birthday_phoenix', -4.7] },
    quillbacabra:       { power: 4.3, wins: 44.7, dealt: 275, soaked: 409, helped: 0, turns: 8.5, partner: ['watthog', 3.0], beats: ['ironback_badger', 3.7], fears: ['syrup', -3.1] },
    felightning:        { power: 4.3, wins: 44.7, dealt: 139, soaked: 379, helped: 0, turns: 9.0, partner: ['peanut', 4.0], beats: ['fruit_punch', 3.8], fears: ['syrup', -7.3] },
    fish_sticks:        { power: 4.1, wins: 43.8, dealt: 571, soaked: 400, helped: 0, turns: 7.7, partner: ['peanut', 5.0], beats: ['fruit_punch', 5.2], fears: ['thunder_lion', -8.4] },
    famine_wolf:        { power: 4.1, wins: 43.7, dealt: 537, soaked: 449, helped: 32, turns: 7.9, partner: ['fruit_punch', 4.1], beats: ['milk_truck', 3.9], fears: ['ironback_badger', -5.4] },
    mega_chicken:       { power: 3.8, wins: 42.7, dealt: 651, soaked: 322, helped: 0, turns: 6.2, partner: ['milk_truck', 5.0], beats: ['bellybummer', 4.2], fears: ['wild_cat', -6.4] },
    gnollbacabra:       { power: 3.6, wins: 41.7, dealt: 237, soaked: 393, helped: 0, turns: 7.2, partner: ['birthday_phoenix', 2.5], beats: ['hellberus', 4.0], fears: ['syrup', -3.7] },
    dovey:              { power: 2.8, wins: 38.6, dealt: 283, soaked: 601, helped: 180, turns: 10.0, partner: ['lovey', 6.9], beats: ['dragon_turtle', 3.2], fears: ['felightning', -2.5] },
    lovey:              { power: 2.7, wins: 38.2, dealt: 249, soaked: 576, helped: 3, turns: 9.3, partner: ['dovey', 6.9], beats: ['fruit_punch', 4.1], fears: ['fish_sticks', -2.9] },
  },
};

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
  fingerprint: '877a6d10fb41',
  fights: 250000,
  pair: 4.9,
  pets: {
    fruit_punch:        { power: 9.2, wins: 64.1, dealt: 591, soaked: 593, helped: 0, turns: 8.2, partner: ['balto', 3.5], beats: ['syrup', 4.2], fears: ['fish_sticks', -3.9] },
    hellberus:          { power: 9.0, wins: 63.3, dealt: 808, soaked: 555, helped: 0, turns: 7.2, partner: ['bellybummer', 4.2], beats: ['syrup', 5.5], fears: ['scruffy', -6.2] },
    madcap:             { power: 8.6, wins: 61.7, dealt: 760, soaked: 563, helped: 0, turns: 9.3, partner: ['fruit_punch', 3.1], beats: ['mega_chicken', 4.4], fears: ['gnollbacabra', -3.9] },
    royal_grouse:       { power: 7.9, wins: 58.9, dealt: 318, soaked: 474, helped: 79, turns: 8.4, partner: ['cerberus', 2.6], beats: ['scruffy', 2.3], fears: ['syrup', -3.8] },
    birthday_phoenix:   { power: 7.8, wins: 58.8, dealt: 312, soaked: 684, helped: 335, turns: 10.6, partner: ['bone_boar', 4.0], beats: ['ironback_badger', 5.2], fears: ['peanut', -4.1] },
    cerberus:           { power: 7.7, wins: 58.3, dealt: 756, soaked: 558, helped: 0, turns: 7.2, partner: ['felightning', 3.2], beats: ['syrup', 4.8], fears: ['scruffy', -4.8] },
    syrup:              { power: 7.1, wins: 55.8, dealt: 896, soaked: 456, helped: 0, turns: 8.3, partner: ['scruffy', 4.1], beats: ['felightning', 6.8], fears: ['hellberus', -4.9] },
    peanut:             { power: 6.7, wins: 54.2, dealt: 265, soaked: 540, helped: 32, turns: 9.4, partner: ['punchadillo', 4.6], beats: ['birthday_phoenix', 4.5], fears: ['thunder_lion', -9.5] },
    balto:              { power: 6.7, wins: 54.2, dealt: 619, soaked: 550, helped: 0, turns: 9.3, partner: ['fruit_punch', 3.8], beats: ['thunder_lion', 3.8], fears: ['ironback_badger', -5.9] },
    fluffy:             { power: 6.4, wins: 53.2, dealt: 784, soaked: 413, helped: 0, turns: 7.9, partner: ['scruffy', 2.4], beats: ['watthog', 2.8], fears: ['solar_mane', -7.0] },
    fuzzy:              { power: 6.4, wins: 53.1, dealt: 631, soaked: 447, helped: 0, turns: 7.8, partner: ['fruit_punch', 2.1], beats: ['hellberus', 5.3], fears: ['ironback_badger', -4.9] },
    watthog:            { power: 5.9, wins: 51.0, dealt: 548, soaked: 443, helped: 0, turns: 8.7, partner: ['quillbacabra', 3.6], beats: ['felightning', 4.1], fears: ['syrup', -3.8] },
    bone_boar:          { power: 5.9, wins: 50.9, dealt: 717, soaked: 475, helped: 0, turns: 8.1, partner: ['birthday_phoenix', 4.2], beats: ['gnollbacabra', 2.8], fears: ['fruit_punch', -3.6] },
    emboar:             { power: 5.8, wins: 50.5, dealt: 686, soaked: 482, helped: 0, turns: 8.3, partner: ['birthday_phoenix', 3.5], beats: ['scruffy', 3.5], fears: ['solar_mane', -5.7] },
    thunder_lion:       { power: 5.7, wins: 50.4, dealt: 557, soaked: 506, helped: 0, turns: 8.4, partner: ['fruit_punch', 2.6], beats: ['peanut', 9.6], fears: ['ironback_badger', -5.3] },
    solar_mane:         { power: 5.7, wins: 50.4, dealt: 499, soaked: 510, helped: 15, turns: 8.7, partner: ['birthday_phoenix', 2.4], beats: ['fluffy', 7.2], fears: ['celery', -4.7] },
    ironback_badger:    { power: 5.4, wins: 48.9, dealt: 268, soaked: 567, helped: 0, turns: 10.0, partner: ['celery', 3.9], beats: ['balto', 6.0], fears: ['quillbacabra', -5.0] },
    cream_hog:          { power: 5.4, wins: 48.8, dealt: 158, soaked: 730, helped: 340, turns: 9.8, partner: ['celery', 4.9], beats: ['scruffy', 2.2], fears: ['celery', -3.4] },
    celery:             { power: 5.2, wins: 48.3, dealt: 646, soaked: 359, helped: 0, turns: 5.9, partner: ['cream_hog', 4.9], beats: ['solar_mane', 4.7], fears: ['scruffy', -4.1] },
    terror_terrier:     { power: 4.8, wins: 46.6, dealt: 432, soaked: 494, helped: 0, turns: 9.2, partner: ['fish_sticks', 3.1], beats: ['peanut', 5.1], fears: ['thunder_lion', -4.9] },
    wild_cat:           { power: 4.8, wins: 46.5, dealt: 631, soaked: 452, helped: 0, turns: 8.1, partner: ['fruit_punch', 3.3], beats: ['mega_chicken', 5.6], fears: ['quillbacabra', -2.9] },
    scruffy:            { power: 4.5, wins: 45.4, dealt: 214, soaked: 555, helped: 0, turns: 9.8, partner: ['syrup', 4.5], beats: ['hellberus', 6.5], fears: ['mosstiff', -5.1] },
    mosstiff:           { power: 4.5, wins: 45.3, dealt: 240, soaked: 704, helped: 601, turns: 9.6, partner: ['celery', 2.1], beats: ['scruffy', 4.8], fears: ['celery', -4.4] },
    punchadillo:        { power: 4.4, wins: 45.1, dealt: 426, soaked: 483, helped: 0, turns: 8.7, partner: ['peanut', 4.9], beats: ['hellberus', 3.5], fears: ['thunder_lion', -7.8] },
    felightning:        { power: 4.4, wins: 45.1, dealt: 117, soaked: 393, helped: 0, turns: 9.1, partner: ['cerberus', 3.6], beats: ['birthday_phoenix', 3.7], fears: ['syrup', -6.8] },
    quillbacabra:       { power: 4.4, wins: 45.0, dealt: 274, soaked: 410, helped: 0, turns: 8.4, partner: ['watthog', 3.8], beats: ['ironback_badger', 4.8], fears: ['felightning', -3.3] },
    bellybummer:        { power: 4.3, wins: 44.5, dealt: 215, soaked: 385, helped: 0, turns: 7.5, partner: ['hellberus', 4.8], beats: ['hellberus', 3.1], fears: ['mega_chicken', -4.3] },
    famine_wolf:        { power: 4.2, wins: 44.3, dealt: 546, soaked: 460, helped: 39, turns: 7.8, partner: ['birthday_phoenix', 3.8], beats: ['hellberus', 3.1], fears: ['ironback_badger', -5.7] },
    fish_sticks:        { power: 4.2, wins: 44.2, dealt: 580, soaked: 410, helped: 0, turns: 7.4, partner: ['punchadillo', 3.7], beats: ['fruit_punch', 4.1], fears: ['thunder_lion', -6.4] },
    gnollbacabra:       { power: 3.7, wins: 42.1, dealt: 255, soaked: 407, helped: 0, turns: 6.8, partner: ['birthday_phoenix', 3.0], beats: ['madcap', 4.0], fears: ['bone_boar', -3.0] },
    mega_chicken:       { power: 3.6, wins: 41.8, dealt: 649, soaked: 318, helped: 0, turns: 5.7, partner: ['cream_hog', 2.6], beats: ['peanut', 4.7], fears: ['wild_cat', -5.9] },
    lovey:              { power: 3.1, wins: 39.8, dealt: 272, soaked: 597, helped: 2, turns: 9.3, partner: ['dovey', 5.0], beats: ['famine_wolf', 3.2], fears: ['peanut', -3.6] },
    dovey:              { power: 3.0, wins: 39.3, dealt: 292, soaked: 626, helped: 196, turns: 10.1, partner: ['lovey', 5.0], beats: ['syrup', 2.4], fears: ['gnollbacabra', -2.7] },
  },
};

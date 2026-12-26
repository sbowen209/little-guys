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
  fingerprint: 'aaa7c456cb55',
  fights: 250000,
  pair: 6.8,
  pets: {
    fruit_punch:        { power: 9.4, wins: 64.7, dealt: 598, soaked: 575, helped: 0, turns: 8.0, partner: ['thunder_lion', 4.3], beats: ['dovey', 4.1], fears: ['felightning', -6.0] },
    hellberus:          { power: 8.7, wins: 62.2, dealt: 789, soaked: 542, helped: 0, turns: 7.3, partner: ['felightning', 3.5], beats: ['hellhound_affinity', 3.8], fears: ['scruffy', -5.1] },
    birthday_phoenix:   { power: 7.9, wins: 59.1, dealt: 305, soaked: 682, helped: 317, turns: 10.5, partner: ['bone_boar', 4.1], beats: ['dragon_turtle', 4.9], fears: ['peanut', -4.7] },
    cerberus:           { power: 7.8, wins: 58.4, dealt: 753, soaked: 542, helped: 0, turns: 7.3, partner: ['felightning', 3.2], beats: ['thunder_lion', 3.8], fears: ['dragon_turtle', -5.7] },
    madcap:             { power: 7.6, wins: 57.8, dealt: 722, soaked: 564, helped: 0, turns: 9.2, partner: ['fruit_punch', 3.8], beats: ['mega_chicken', 4.3], fears: ['gnollbacabra', -2.6] },
    necrodoodle:        { power: 7.6, wins: 57.6, dealt: 660, soaked: 420, helped: 0, turns: 8.4, partner: ['dovey', 2.8], beats: ['fruit_punch', 3.6], fears: ['dovey', -4.4] },
    syrup:              { power: 7.3, wins: 56.4, dealt: 881, soaked: 476, helped: 0, turns: 8.5, partner: ['dovey', 6.5], beats: ['watthog', 4.2], fears: ['milk_truck', -5.2] },
    fluffy:             { power: 6.8, wins: 54.4, dealt: 774, soaked: 421, helped: 0, turns: 8.0, partner: ['milk_truck', 3.9], beats: ['gnollbacabra', 2.3], fears: ['dovey', -4.6] },
    dragon_turtle:      { power: 6.7, wins: 54.1, dealt: 392, soaked: 566, helped: 0, turns: 9.0, partner: ['hellberus', 2.3], beats: ['cerberus', 6.0], fears: ['birthday_phoenix', -4.5] },
    balto:              { power: 6.7, wins: 53.9, dealt: 626, soaked: 544, helped: 0, turns: 8.9, partner: ['fruit_punch', 4.1], beats: ['thunder_lion', 3.0], fears: ['dragon_turtle', -4.0] },
    peanut:             { power: 6.5, wins: 53.3, dealt: 321, soaked: 569, helped: 44, turns: 8.7, partner: ['punchadillo', 6.1], beats: ['birthday_phoenix', 5.0], fears: ['thunder_lion', -14.2] },
    fuzzy:              { power: 6.5, wins: 53.2, dealt: 624, soaked: 447, helped: 0, turns: 7.7, partner: ['fruit_punch', 3.0], beats: ['dovey', 3.4], fears: ['lovey', -5.8] },
    bone_boar:          { power: 6.2, wins: 51.9, dealt: 740, soaked: 472, helped: 0, turns: 7.9, partner: ['birthday_phoenix', 4.3], beats: ['watthog', 2.7], fears: ['fruit_punch', -3.1] },
    emboar:             { power: 6.1, wins: 51.8, dealt: 685, soaked: 491, helped: 0, turns: 8.4, partner: ['fluffy', 2.4], beats: ['scruffy', 4.3], fears: ['hellberus', -2.7] },
    watthog:            { power: 5.9, wins: 50.8, dealt: 575, soaked: 442, helped: 0, turns: 8.4, partner: ['milk_truck', 3.5], beats: ['bellybummer', 2.6], fears: ['syrup', -4.0] },
    thunder_lion:       { power: 5.9, wins: 50.7, dealt: 547, soaked: 504, helped: 0, turns: 8.6, partner: ['fruit_punch', 4.7], beats: ['peanut', 14.3], fears: ['cerberus', -3.6] },
    hellhound_physical: { power: 5.7, wins: 50.2, dealt: 571, soaked: 471, helped: 0, turns: 7.7, partner: ['fruit_punch', 3.7], beats: ['hellberus', 2.5], fears: ['lovey', -5.3] },
    hellhound_affinity: { power: 5.7, wins: 50.1, dealt: 704, soaked: 442, helped: 0, turns: 8.4, partner: ['dovey', 3.4], beats: ['scruffy', 2.4], fears: ['dovey', -5.2] },
    wild_cat:           { power: 5.3, wins: 48.4, dealt: 651, soaked: 462, helped: 0, turns: 8.4, partner: ['fruit_punch', 3.9], beats: ['mega_chicken', 4.5], fears: ['quillbacabra', -2.2] },
    cream_hog:          { power: 5.2, wins: 48.1, dealt: 121, soaked: 770, helped: 446, turns: 9.5, partner: ['celery', 4.7], beats: ['scruffy', 3.0], fears: ['celery', -4.6] },
    dovey:              { power: 5.2, wins: 47.9, dealt: 226, soaked: 720, helped: 345, turns: 10.6, partner: ['syrup', 6.7], beats: ['hellhound_affinity', 5.1], fears: ['fruit_punch', -3.8] },
    celery:             { power: 5.0, wins: 47.3, dealt: 635, soaked: 366, helped: 0, turns: 5.8, partner: ['cream_hog', 4.8], beats: ['mosstiff', 5.1], fears: ['scruffy', -3.7] },
    lovey:              { power: 4.8, wins: 46.6, dealt: 205, soaked: 754, helped: 266, turns: 10.6, partner: ['celery', 3.7], beats: ['fuzzy', 5.7], fears: ['peanut', -4.6] },
    terror_terrier:     { power: 4.8, wins: 46.3, dealt: 431, soaked: 489, helped: 0, turns: 9.1, partner: ['fish_sticks', 2.9], beats: ['peanut', 5.2], fears: ['thunder_lion', -7.0] },
    quillbacabra:       { power: 4.7, wins: 46.1, dealt: 300, soaked: 417, helped: 0, turns: 8.5, partner: ['birthday_phoenix', 2.5], beats: ['necrodoodle', 3.4], fears: ['syrup', -3.4] },
    milk_truck:         { power: 4.6, wins: 45.5, dealt: 225, soaked: 855, helped: 346, turns: 10.7, partner: ['syrup', 6.2], beats: ['syrup', 5.2], fears: ['cerberus', -3.7] },
    scruffy:            { power: 4.5, wins: 45.1, dealt: 230, soaked: 525, helped: 0, turns: 9.8, partner: ['syrup', 4.0], beats: ['hellberus', 5.3], fears: ['mosstiff', -4.6] },
    punchadillo:        { power: 4.4, wins: 45.0, dealt: 429, soaked: 478, helped: 0, turns: 9.0, partner: ['peanut', 6.4], beats: ['hellberus', 3.7], fears: ['thunder_lion', -12.9] },
    mosstiff:           { power: 4.3, wins: 44.7, dealt: 214, soaked: 689, helped: 624, turns: 9.2, partner: ['gnollbacabra', 2.0], beats: ['scruffy', 4.4], fears: ['celery', -5.3] },
    famine_wolf:        { power: 4.3, wins: 44.4, dealt: 548, soaked: 463, helped: 31, turns: 7.9, partner: ['birthday_phoenix', 3.9], beats: ['dovey', 3.3], fears: ['lovey', -5.0] },
    bellybummer:        { power: 4.1, wins: 43.8, dealt: 219, soaked: 380, helped: 0, turns: 7.2, partner: ['peanut', 4.4], beats: ['scruffy', 2.8], fears: ['mega_chicken', -3.4] },
    fish_sticks:        { power: 4.1, wins: 43.7, dealt: 578, soaked: 420, helped: 0, turns: 7.7, partner: ['punchadillo', 5.3], beats: ['fruit_punch', 5.5], fears: ['thunder_lion', -9.2] },
    gnollbacabra:       { power: 3.7, wins: 42.1, dealt: 232, soaked: 408, helped: 0, turns: 7.1, partner: ['cream_hog', 2.6], beats: ['birthday_phoenix', 3.2], fears: ['mega_chicken', -3.6] },
    mega_chicken:       { power: 3.6, wins: 41.6, dealt: 648, soaked: 339, helped: 0, turns: 6.2, partner: ['dovey', 5.4], beats: ['peanut', 3.7], fears: ['wild_cat', -4.8] },
    felightning:        { power: 1.4, wins: 32.8, dealt: 122, soaked: 377, helped: 0, turns: 7.9, partner: ['hellberus', 4.4], beats: ['fruit_punch', 5.9], fears: ['punchadillo', -2.7] },
  },
};

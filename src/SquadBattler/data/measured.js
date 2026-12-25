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
  fingerprint: '1a049342098b',
  fights: 250000,
  pair: 7.1,
  pets: {
    fruit_punch:        { power: 9.1, wins: 63.8, dealt: 573, soaked: 573, helped: 0, turns: 8.0, partner: ['hellhound_physical', 4.8], beats: ['dovey', 4.4], fears: ['necrodoodle', -4.3] },
    hellberus:          { power: 8.7, wins: 62.0, dealt: 771, soaked: 537, helped: 0, turns: 7.1, partner: ['lovey', 2.5], beats: ['syrup', 4.1], fears: ['scruffy', -5.0] },
    cerberus:           { power: 7.8, wins: 58.6, dealt: 734, soaked: 536, helped: 0, turns: 7.1, partner: ['felightning', 2.9], beats: ['syrup', 4.6], fears: ['dragon_turtle', -5.1] },
    birthday_phoenix:   { power: 7.7, wins: 58.0, dealt: 290, soaked: 673, helped: 297, turns: 10.4, partner: ['bone_boar', 4.9], beats: ['dragon_turtle', 6.1], fears: ['dovey', -4.5] },
    necrodoodle:        { power: 7.6, wins: 57.4, dealt: 638, soaked: 411, helped: 0, turns: 8.5, partner: ['dovey', 3.3], beats: ['fruit_punch', 4.9], fears: ['dovey', -3.7] },
    syrup:              { power: 7.5, wins: 57.1, dealt: 878, soaked: 469, helped: 0, turns: 8.6, partner: ['dovey', 7.2], beats: ['felightning', 6.0], fears: ['milk_truck', -5.1] },
    thunder_lion:       { power: 7.3, wins: 56.3, dealt: 574, soaked: 507, helped: 0, turns: 8.5, partner: ['punchadillo', 6.2], beats: ['celery', 2.8], fears: ['terror_terrier', -5.1] },
    peanut:             { power: 6.8, wins: 54.3, dealt: 289, soaked: 543, helped: 43, turns: 8.5, partner: ['punchadillo', 7.1], beats: ['lovey', 5.0], fears: ['terror_terrier', -6.9] },
    fluffy:             { power: 6.7, wins: 53.9, dealt: 756, soaked: 413, helped: 0, turns: 8.1, partner: ['dovey', 4.5], beats: ['terror_terrier', 2.6], fears: ['dovey', -4.4] },
    dragon_turtle:      { power: 6.6, wins: 53.7, dealt: 370, soaked: 561, helped: 0, turns: 8.9, partner: ['fluffy', 2.5], beats: ['cerberus', 5.5], fears: ['birthday_phoenix', -5.8] },
    balto:              { power: 6.5, wins: 53.4, dealt: 594, soaked: 539, helped: 0, turns: 8.9, partner: ['fruit_punch', 4.0], beats: ['celery', 2.8], fears: ['lovey', -5.2] },
    fuzzy:              { power: 6.5, wins: 53.2, dealt: 603, soaked: 444, helped: 0, turns: 7.6, partner: ['fruit_punch', 2.6], beats: ['dovey', 3.2], fears: ['lovey', -5.5] },
    watthog:            { power: 5.9, wins: 50.9, dealt: 564, soaked: 433, helped: 0, turns: 8.5, partner: ['dovey', 3.2], beats: ['felightning', 4.4], fears: ['syrup', -4.9] },
    emboar:             { power: 5.7, wins: 50.0, dealt: 643, soaked: 489, helped: 0, turns: 8.3, partner: ['birthday_phoenix', 3.1], beats: ['scruffy', 4.4], fears: ['dovey', -3.1] },
    bone_boar:          { power: 5.6, wins: 49.8, dealt: 697, soaked: 470, helped: 0, turns: 7.7, partner: ['birthday_phoenix', 5.2], beats: ['felightning', 2.9], fears: ['fruit_punch', -2.5] },
    hellhound_affinity: { power: 5.5, wins: 49.2, dealt: 685, soaked: 435, helped: 0, turns: 8.5, partner: ['milk_truck', 4.0], beats: ['scruffy', 3.0], fears: ['dovey', -4.0] },
    hellhound_physical: { power: 5.4, wins: 49.0, dealt: 537, soaked: 467, helped: 0, turns: 7.6, partner: ['fruit_punch', 5.3], beats: ['dovey', 2.5], fears: ['lovey', -5.2] },
    celery:             { power: 5.3, wins: 48.4, dealt: 612, soaked: 363, helped: 0, turns: 5.8, partner: ['scruffy', 2.8], beats: ['mosstiff', 5.1], fears: ['scruffy', -3.6] },
    fish_sticks:        { power: 5.1, wins: 47.7, dealt: 445, soaked: 419, helped: 0, turns: 7.1, partner: ['peanut', 3.7], beats: ['birthday_phoenix', 3.2], fears: ['terror_terrier', -3.0] },
    terror_terrier:     { power: 4.8, wins: 46.6, dealt: 388, soaked: 467, helped: 0, turns: 8.8, partner: ['thunder_lion', 3.0], beats: ['peanut', 6.9], fears: ['emboar', -3.4] },
    wild_cat:           { power: 4.8, wins: 46.5, dealt: 624, soaked: 454, helped: 0, turns: 8.5, partner: ['fruit_punch', 4.6], beats: ['mega_chicken', 5.6], fears: ['punchadillo', -2.8] },
    dovey:              { power: 4.8, wins: 46.4, dealt: 226, soaked: 720, helped: 326, turns: 10.8, partner: ['syrup', 7.6], beats: ['birthday_phoenix', 4.7], fears: ['fruit_punch', -4.1] },
    lovey:              { power: 4.7, wins: 46.0, dealt: 188, soaked: 746, helped: 262, turns: 10.5, partner: ['hellberus', 3.0], beats: ['fuzzy', 5.5], fears: ['peanut', -5.0] },
    felightning:        { power: 4.5, wins: 45.3, dealt: 134, soaked: 355, helped: 0, turns: 8.3, partner: ['cerberus', 3.3], beats: ['birthday_phoenix', 4.0], fears: ['syrup', -5.9] },
    punchadillo:        { power: 4.5, wins: 45.2, dealt: 382, soaked: 455, helped: 0, turns: 8.7, partner: ['peanut', 7.4], beats: ['fruit_punch', 4.2], fears: ['terror_terrier', -5.8] },
    milk_truck:         { power: 4.5, wins: 45.2, dealt: 228, soaked: 862, helped: 334, turns: 10.9, partner: ['syrup', 7.3], beats: ['syrup', 5.2], fears: ['fruit_punch', -3.6] },
    scruffy:            { power: 4.4, wins: 44.8, dealt: 223, soaked: 503, helped: 0, turns: 9.6, partner: ['syrup', 4.3], beats: ['hellberus', 5.2], fears: ['birthday_phoenix', -4.9] },
    mosstiff:           { power: 4.2, wins: 44.1, dealt: 208, soaked: 668, helped: 605, turns: 9.3, beats: ['scruffy', 4.4], fears: ['celery', -5.3] },
    quillbacabra:       { power: 4.2, wins: 44.0, dealt: 295, soaked: 410, helped: 0, turns: 8.7, partner: ['milk_truck', 3.8], beats: ['necrodoodle', 3.4], fears: ['felightning', -3.3] },
    famine_wolf:        { power: 4.0, wins: 43.3, dealt: 510, soaked: 458, helped: 32, turns: 7.8, partner: ['birthday_phoenix', 4.2], beats: ['milk_truck', 2.9], fears: ['lovey', -4.9] },
    bellybummer:        { power: 4.0, wins: 43.2, dealt: 212, soaked: 370, helped: 0, turns: 7.2, partner: ['hellberus', 2.8], beats: ['scruffy', 3.8], fears: ['celery', -3.5] },
    gnollbacabra:       { power: 3.5, wins: 41.4, dealt: 229, soaked: 407, helped: 0, turns: 7.1, partner: ['birthday_phoenix', 3.3], beats: ['hellberus', 3.7], fears: ['syrup', -4.2] },
    mega_chicken:       { power: 3.5, wins: 41.4, dealt: 637, soaked: 333, helped: 0, turns: 6.3, partner: ['dovey', 5.5], beats: ['peanut', 4.0], fears: ['wild_cat', -6.0] },
  },
};

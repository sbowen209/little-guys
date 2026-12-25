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
  fingerprint: '12176dd052fd',
  fights: 250000,
  pair: 7.3,
  pets: {
    hellberus:          { power: 9.0, wins: 64.3, dealt: 368, soaked: 256, helped: 0, turns: 4.8, partner: ['felightning', 2.1], beats: ['emboar', 3.5], fears: ['birthday_phoenix', -4.6] },
    fruit_punch:        { power: 9.0, wins: 64.1, dealt: 251, soaked: 296, helped: 0, turns: 3.9, partner: ['balto', 3.9], beats: ['mosstiff', 5.5], fears: ['watthog', -3.6] },
    birthday_phoenix:   { power: 8.1, wins: 60.6, dealt: 142, soaked: 274, helped: 148, turns: 5.5, partner: ['celery', 8.7], beats: ['hellberus', 5.4], fears: ['celery', -12.6] },
    cerberus:           { power: 7.9, wins: 59.7, dealt: 347, soaked: 259, helped: 0, turns: 4.8, partner: ['fruit_punch', 2.3], beats: ['watthog', 3.0], fears: ['birthday_phoenix', -4.3] },
    necrodoodle:        { power: 7.6, wins: 58.4, dealt: 316, soaked: 185, helped: 0, turns: 4.4, partner: ['dovey', 3.3], beats: ['fruit_punch', 3.2], fears: ['dovey', -4.3] },
    emboar:             { power: 7.5, wins: 58.3, dealt: 393, soaked: 193, helped: 0, turns: 4.5, partner: ['milk_truck', 3.3], beats: ['scruffy', 3.7], fears: ['dovey', -8.0] },
    syrup:              { power: 7.0, wins: 56.3, dealt: 371, soaked: 213, helped: 0, turns: 4.6, partner: ['dovey', 5.9], beats: ['watthog', 5.8], fears: ['milk_truck', -6.4] },
    peanut:             { power: 7.0, wins: 56.3, dealt: 236, soaked: 231, helped: 0, turns: 4.5, partner: ['fluffy', 2.7], beats: ['celery', 2.7], fears: ['scruffy', -3.8] },
    thunder_lion:       { power: 7.0, wins: 56.3, dealt: 313, soaked: 235, helped: 0, turns: 4.4, partner: ['punchadillo', 5.4], beats: ['dragon_turtle', 4.2], fears: ['syrup', -2.4] },
    watthog:            { power: 6.7, wins: 55.1, dealt: 384, soaked: 188, helped: 0, turns: 4.4, partner: ['fruit_punch', 3.7], beats: ['dragon_turtle', 5.7], fears: ['syrup', -5.5] },
    fuzzy:              { power: 6.6, wins: 54.3, dealt: 297, soaked: 198, helped: 0, turns: 3.8, partner: ['felightning', 4.1], beats: ['dovey', 3.7], fears: ['fruit_punch', -2.1] },
    fluffy:             { power: 6.5, wins: 54.1, dealt: 369, soaked: 185, helped: 0, turns: 4.1, partner: ['dovey', 3.5], beats: ['terror_terrier', 3.8], fears: ['dovey', -4.8] },
    dragon_turtle:      { power: 6.4, wins: 53.8, dealt: 192, soaked: 287, helped: 0, turns: 4.3, partner: ['watthog', 3.1], beats: ['hellberus', 4.7], fears: ['watthog', -5.4] },
    hellhound_affinity: { power: 5.6, wins: 50.7, dealt: 344, soaked: 195, helped: 0, turns: 4.4, partner: ['milk_truck', 3.8], beats: ['terror_terrier', 3.3], fears: ['milk_truck', -5.0] },
    hellhound_physical: { power: 5.5, wins: 50.1, dealt: 270, soaked: 208, helped: 0, turns: 3.8, beats: ['dovey', 2.9], fears: ['dragon_turtle', -2.6] },
    balto:              { power: 5.4, wins: 49.9, dealt: 306, soaked: 213, helped: 0, turns: 3.9, partner: ['fruit_punch', 4.4], beats: ['watthog', 2.7], fears: ['lovey', -3.8] },
    celery:             { power: 4.9, wins: 47.9, dealt: 254, soaked: 162, helped: 0, turns: 3.0, partner: ['birthday_phoenix', 9.1], beats: ['birthday_phoenix', 12.9], fears: ['watthog', -4.3] },
    fish_sticks:        { power: 4.9, wins: 47.7, dealt: 206, soaked: 190, helped: 0, turns: 3.4, partner: ['fruit_punch', 3.3], beats: ['birthday_phoenix', 3.5], fears: ['peanut', -2.3] },
    lovey:              { power: 4.7, wins: 47.1, dealt: 68, soaked: 370, helped: 173, turns: 5.1, partner: ['celery', 2.6], beats: ['balto', 3.7], fears: ['watthog', -5.5] },
    dovey:              { power: 4.7, wins: 46.8, dealt: 96, soaked: 392, helped: 234, turns: 5.9, partner: ['syrup', 6.2], beats: ['emboar', 8.2], fears: ['fuzzy', -3.6] },
    felightning:        { power: 4.6, wins: 46.4, dealt: 129, soaked: 187, helped: 0, turns: 4.2, partner: ['punchadillo', 4.9], beats: ['lovey', 2.7], fears: ['syrup', -3.8] },
    milk_truck:         { power: 4.5, wins: 46.0, dealt: 102, soaked: 459, helped: 222, turns: 6.1, partner: ['syrup', 5.3], beats: ['syrup', 6.4], fears: ['famine_wolf', -4.6] },
    mosstiff:           { power: 4.3, wins: 45.4, dealt: 87, soaked: 257, helped: 300, turns: 5.0, partner: ['scruffy', 3.3], beats: ['milk_truck', 3.6], fears: ['fruit_punch', -5.2] },
    scruffy:            { power: 4.3, wins: 45.4, dealt: 170, soaked: 239, helped: 0, turns: 4.5, partner: ['mosstiff', 3.3], beats: ['peanut', 3.8], fears: ['emboar', -3.6] },
    terror_terrier:     { power: 4.2, wins: 44.8, dealt: 199, soaked: 194, helped: 0, turns: 4.7, partner: ['felightning', 4.9], beats: ['watthog', 2.5], fears: ['fluffy', -3.9] },
    wild_cat:           { power: 4.1, wins: 44.5, dealt: 227, soaked: 205, helped: 0, turns: 3.7, partner: ['birthday_phoenix', 2.3], beats: ['birthday_phoenix', 3.4], fears: ['dragon_turtle', -2.1] },
    bellybummer:        { power: 3.5, wins: 42.0, dealt: 93, soaked: 171, helped: 23, turns: 3.8, partner: ['fruit_punch', 3.7], beats: ['necrodoodle', 2.3] },
    bone_boar:          { power: 3.4, wins: 41.9, dealt: 214, soaked: 299, helped: 114, turns: 4.7, partner: ['fruit_punch', 3.4], beats: ['fruit_punch', 2.3] },
    gnollbacabra:       { power: 3.4, wins: 41.8, dealt: 185, soaked: 199, helped: 0, turns: 3.6, beats: ['thunder_lion', 2.1], fears: ['lovey', -3.1] },
    mega_chicken:       { power: 3.1, wins: 40.4, dealt: 216, soaked: 185, helped: 0, turns: 3.2, partner: ['fruit_punch', 2.8] },
    quillbacabra:       { power: 3.1, wins: 40.4, dealt: 188, soaked: 266, helped: 102, turns: 4.4, partner: ['fluffy', 3.0], beats: ['watthog', 4.1], fears: ['emboar', -3.5] },
    famine_wolf:        { power: 3.1, wins: 40.3, dealt: 196, soaked: 196, helped: 0, turns: 3.8, partner: ['birthday_phoenix', 4.6], beats: ['milk_truck', 4.1], fears: ['fluffy', -2.8] },
    punchadillo:        { power: 2.6, wins: 38.5, dealt: 193, soaked: 215, helped: 0, turns: 4.0, partner: ['thunder_lion', 5.9], beats: ['birthday_phoenix', 3.0], fears: ['fluffy', -2.4] },
  },
};

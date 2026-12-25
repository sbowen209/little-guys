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
  fingerprint: 'f521c2d6f343',
  fights: 250000,
  pair: 7.2,
  pets: {
    fruit_punch:        { power: 9.5, wins: 66.2, dealt: 260, soaked: 300, helped: 0, turns: 4.0, partner: ['watthog', 3.5], beats: ['mosstiff', 5.4], fears: ['watthog', -3.0] },
    hellberus:          { power: 9.0, wins: 64.1, dealt: 369, soaked: 255, helped: 0, turns: 4.8, partner: ['felightning', 2.1], beats: ['emboar', 3.5], fears: ['dragon_turtle', -4.1] },
    birthday_phoenix:   { power: 8.5, wins: 62.4, dealt: 160, soaked: 268, helped: 145, turns: 5.4, partner: ['celery', 7.6], beats: ['hellberus', 4.7], fears: ['celery', -10.9] },
    cerberus:           { power: 7.8, wins: 59.5, dealt: 346, soaked: 259, helped: 0, turns: 4.8, beats: ['watthog', 2.8], fears: ['birthday_phoenix', -3.7] },
    necrodoodle:        { power: 7.6, wins: 58.6, dealt: 319, soaked: 185, helped: 0, turns: 4.4, partner: ['milk_truck', 2.9], beats: ['fruit_punch', 3.0], fears: ['dovey', -4.7] },
    emboar:             { power: 7.4, wins: 57.9, dealt: 393, soaked: 193, helped: 0, turns: 4.5, partner: ['milk_truck', 3.3], beats: ['quillbacabra', 3.7], fears: ['dovey', -8.3] },
    thunder_lion:       { power: 7.3, wins: 57.4, dealt: 319, soaked: 237, helped: 0, turns: 4.4, partner: ['punchadillo', 5.3], beats: ['dragon_turtle', 4.0], fears: ['syrup', -2.7] },
    syrup:              { power: 7.1, wins: 56.8, dealt: 374, soaked: 214, helped: 0, turns: 4.6, partner: ['dovey', 6.0], beats: ['watthog', 5.6], fears: ['milk_truck', -6.4] },
    peanut:             { power: 6.9, wins: 56.1, dealt: 235, soaked: 231, helped: 0, turns: 4.5, partner: ['fluffy', 2.9], beats: ['birthday_phoenix', 2.3], fears: ['scruffy', -3.6] },
    fuzzy:              { power: 6.6, wins: 54.6, dealt: 297, soaked: 198, helped: 0, turns: 3.8, partner: ['felightning', 3.8], beats: ['dovey', 4.0], fears: ['fruit_punch', -2.0] },
    watthog:            { power: 6.6, wins: 54.5, dealt: 383, soaked: 188, helped: 0, turns: 4.4, partner: ['fruit_punch', 3.9], beats: ['lovey', 5.4], fears: ['syrup', -5.2] },
    dragon_turtle:      { power: 6.5, wins: 54.5, dealt: 194, soaked: 288, helped: 0, turns: 4.4, partner: ['watthog', 3.2], beats: ['hellberus', 4.7], fears: ['watthog', -4.8] },
    fluffy:             { power: 6.5, wins: 54.3, dealt: 369, soaked: 185, helped: 0, turns: 4.1, partner: ['dovey', 3.5], beats: ['terror_terrier', 3.4], fears: ['dovey', -5.1] },
    hellhound_affinity: { power: 5.6, wins: 50.8, dealt: 345, soaked: 195, helped: 0, turns: 4.4, partner: ['milk_truck', 3.5], beats: ['terror_terrier', 3.1], fears: ['milk_truck', -5.0] },
    hellhound_physical: { power: 5.5, wins: 50.1, dealt: 269, soaked: 208, helped: 0, turns: 3.8, partner: ['birthday_phoenix', 2.0], beats: ['dovey', 2.7], fears: ['dragon_turtle', -2.7] },
    balto:              { power: 5.4, wins: 49.8, dealt: 305, soaked: 213, helped: 0, turns: 3.9, partner: ['fruit_punch', 3.8], beats: ['watthog', 2.5], fears: ['lovey', -3.7] },
    lovey:              { power: 4.7, wins: 47.1, dealt: 68, soaked: 370, helped: 173, turns: 5.1, partner: ['fuzzy', 2.4], beats: ['balto', 3.6], fears: ['watthog', -5.4] },
    dovey:              { power: 4.6, wins: 46.8, dealt: 95, soaked: 391, helped: 234, turns: 5.9, partner: ['syrup', 6.3], beats: ['emboar', 8.4], fears: ['fuzzy', -3.9] },
    felightning:        { power: 4.5, wins: 46.4, dealt: 130, soaked: 188, helped: 0, turns: 4.3, partner: ['terror_terrier', 5.1], beats: ['lovey', 2.9], fears: ['syrup', -3.5] },
    milk_truck:         { power: 4.5, wins: 46.1, dealt: 102, soaked: 460, helped: 223, turns: 6.1, partner: ['syrup', 5.6], beats: ['syrup', 6.5], fears: ['famine_wolf', -4.7] },
    scruffy:            { power: 4.4, wins: 46.0, dealt: 172, soaked: 241, helped: 0, turns: 4.5, partner: ['mosstiff', 3.2], beats: ['peanut', 3.6], fears: ['emboar', -3.6] },
    mosstiff:           { power: 4.4, wins: 45.8, dealt: 88, soaked: 258, helped: 302, turns: 5.1, partner: ['scruffy', 3.2], beats: ['milk_truck', 3.6], fears: ['fruit_punch', -5.1] },
    terror_terrier:     { power: 4.1, wins: 44.8, dealt: 199, soaked: 194, helped: 0, turns: 4.7, partner: ['felightning', 5.2], beats: ['hellberus', 2.4], fears: ['fluffy', -3.5] },
    wild_cat:           { power: 4.0, wins: 44.3, dealt: 227, soaked: 205, helped: 0, turns: 3.7, partner: ['birthday_phoenix', 2.2], beats: ['birthday_phoenix', 3.5] },
    fish_sticks:        { power: 3.9, wins: 44.1, dealt: 184, soaked: 183, helped: 0, turns: 3.2, partner: ['fruit_punch', 3.6], beats: ['birthday_phoenix', 3.7], fears: ['famine_wolf', -2.1] },
    celery:             { power: 3.8, wins: 43.3, dealt: 227, soaked: 159, helped: 0, turns: 2.9, partner: ['birthday_phoenix', 8.2], beats: ['birthday_phoenix', 11.1], fears: ['watthog', -4.2] },
    bone_boar:          { power: 3.6, wins: 42.7, dealt: 217, soaked: 299, helped: 114, turns: 4.7, partner: ['fruit_punch', 3.6], beats: ['dovey', 2.5] },
    bellybummer:        { power: 3.4, wins: 41.9, dealt: 93, soaked: 172, helped: 23, turns: 3.8, partner: ['fruit_punch', 3.9], beats: ['necrodoodle', 2.5] },
    gnollbacabra:       { power: 3.4, wins: 41.8, dealt: 185, soaked: 199, helped: 0, turns: 3.6, beats: ['thunder_lion', 2.1], fears: ['lovey', -2.9] },
    famine_wolf:        { power: 3.2, wins: 40.9, dealt: 199, soaked: 197, helped: 0, turns: 3.8, partner: ['birthday_phoenix', 4.6], beats: ['milk_truck', 4.3], fears: ['hellhound_affinity', -3.0] },
    quillbacabra:       { power: 3.1, wins: 40.9, dealt: 189, soaked: 267, helped: 103, turns: 4.4, partner: ['emboar', 3.3], beats: ['watthog', 4.0], fears: ['emboar', -3.8] },
    mega_chicken:       { power: 3.1, wins: 40.5, dealt: 216, soaked: 185, helped: 0, turns: 3.2, partner: ['fruit_punch', 2.7] },
    punchadillo:        { power: 2.6, wins: 38.6, dealt: 192, soaked: 214, helped: 0, turns: 4.0, partner: ['thunder_lion', 5.9], beats: ['birthday_phoenix', 3.2], fears: ['hellhound_affinity', -2.5] },
  },
};

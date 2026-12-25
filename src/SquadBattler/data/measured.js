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
  fingerprint: 'c243b11e4417',
  fights: 250000,
  pair: 7.1,
  pets: {
    fruit_punch:        { power: 9.2, wins: 65.8, dealt: 248, soaked: 303, helped: 0, turns: 3.7, partner: ['balto', 4.3], beats: ['mosstiff', 6.3], fears: ['watthog', -3.0] },
    cerberus:           { power: 8.1, wins: 61.2, dealt: 344, soaked: 250, helped: 0, turns: 4.8, partner: ['bellybummer', 2.6], beats: ['watthog', 3.4], fears: ['terror_terrier', -2.5] },
    birthday_phoenix:   { power: 7.9, wins: 60.5, dealt: 232, soaked: 251, helped: 120, turns: 5.0, partner: ['quillbacabra', 3.5], beats: ['hellhound_affinity', 4.1], fears: ['dovey', -3.9] },
    emboar:             { power: 7.7, wins: 59.9, dealt: 385, soaked: 187, helped: 0, turns: 4.5, partner: ['dovey', 3.9], beats: ['quillbacabra', 4.2], fears: ['dovey', -7.2] },
    necrodoodle:        { power: 7.7, wins: 59.6, dealt: 304, soaked: 182, helped: 0, turns: 4.4, partner: ['fruit_punch', 2.8], beats: ['fruit_punch', 3.7], fears: ['dovey', -4.9] },
    peanut:             { power: 7.1, wins: 57.1, dealt: 221, soaked: 232, helped: 0, turns: 4.7, partner: ['fluffy', 3.1], beats: ['dragon_turtle', 2.7], fears: ['scruffy', -4.2] },
    thunder_lion:       { power: 6.9, wins: 56.4, dealt: 308, soaked: 229, helped: 0, turns: 4.3, partner: ['punchadillo', 5.1], beats: ['dragon_turtle', 5.2], fears: ['mosstiff', -2.5] },
    syrup:              { power: 6.8, wins: 56.2, dealt: 359, soaked: 204, helped: 0, turns: 4.4, partner: ['dovey', 5.2], beats: ['watthog', 4.7], fears: ['dovey', -6.2] },
    watthog:            { power: 6.7, wins: 55.8, dealt: 377, soaked: 184, helped: 0, turns: 4.4, partner: ['fruit_punch', 4.1], beats: ['lovey', 6.3], fears: ['quillbacabra', -4.6] },
    dragon_turtle:      { power: 6.5, wins: 55.1, dealt: 211, soaked: 305, helped: 0, turns: 4.7, partner: ['syrup', 3.0], beats: ['fuzzy', 4.1], fears: ['watthog', -5.1] },
    fuzzy:              { power: 6.4, wins: 54.7, dealt: 291, soaked: 194, helped: 0, turns: 3.9, partner: ['felightning', 3.9], beats: ['dovey', 4.0], fears: ['dragon_turtle', -3.8] },
    fluffy:             { power: 6.4, wins: 54.6, dealt: 357, soaked: 181, helped: 0, turns: 4.1, partner: ['dovey', 3.4], beats: ['terror_terrier', 3.9], fears: ['dovey', -5.6] },
    balto:              { power: 5.6, wins: 51.5, dealt: 302, soaked: 210, helped: 0, turns: 4.0, partner: ['fruit_punch', 4.7], beats: ['watthog', 3.2], fears: ['lovey', -3.0] },
    hellhound_physical: { power: 5.5, wins: 51.1, dealt: 270, soaked: 204, helped: 0, turns: 3.8, partner: ['birthday_phoenix', 2.3], beats: ['dovey', 2.4], fears: ['dragon_turtle', -2.9] },
    hellhound_affinity: { power: 5.4, wins: 50.7, dealt: 330, soaked: 190, helped: 0, turns: 4.4, partner: ['fruit_punch', 3.4], beats: ['scruffy', 3.9], fears: ['dovey', -5.2] },
    lovey:              { power: 4.8, wins: 48.2, dealt: 67, soaked: 363, helped: 166, turns: 5.0, partner: ['fluffy', 3.3], beats: ['scruffy', 3.1], fears: ['watthog', -6.1] },
    dovey:              { power: 4.8, wins: 48.1, dealt: 94, soaked: 386, helped: 229, turns: 5.7, partner: ['syrup', 5.5], beats: ['emboar', 7.5], fears: ['fuzzy', -3.9] },
    felightning:        { power: 4.7, wins: 47.9, dealt: 128, soaked: 182, helped: 0, turns: 4.2, partner: ['terror_terrier', 5.3], beats: ['necrodoodle', 2.8], fears: ['syrup', -2.4] },
    mosstiff:           { power: 4.3, wins: 46.3, dealt: 94, soaked: 262, helped: 283, turns: 5.2, partner: ['famine_wolf', 3.2], beats: ['milk_truck', 4.0], fears: ['fruit_punch', -5.9] },
    terror_terrier:     { power: 4.2, wins: 45.8, dealt: 201, soaked: 188, helped: 0, turns: 4.7, partner: ['felightning', 5.4], beats: ['cerberus', 2.7], fears: ['fluffy', -3.9] },
    fish_sticks:        { power: 4.1, wins: 45.3, dealt: 187, soaked: 179, helped: 0, turns: 3.3, partner: ['felightning', 3.3], beats: ['fluffy', 2.7], fears: ['watthog', -2.3] },
    mega_chicken:       { power: 4.0, wins: 44.8, dealt: 244, soaked: 182, helped: 0, turns: 3.3 },
    celery:             { power: 4.0, wins: 44.8, dealt: 227, soaked: 161, helped: 0, turns: 3.0, partner: ['lovey', 3.3], beats: ['birthday_phoenix', 3.2], fears: ['watthog', -4.5] },
    wild_cat:           { power: 3.9, wins: 44.3, dealt: 222, soaked: 200, helped: 0, turns: 3.7, beats: ['milk_truck', 2.6], fears: ['dragon_turtle', -2.3] },
    gnollbacabra:       { power: 3.7, wins: 43.9, dealt: 192, soaked: 196, helped: 0, turns: 3.6, beats: ['thunder_lion', 2.4], fears: ['dragon_turtle', -3.2] },
    bone_boar:          { power: 3.5, wins: 42.9, dealt: 223, soaked: 255, helped: 58, turns: 4.5, partner: ['fruit_punch', 3.4], beats: ['fruit_punch', 2.4], fears: ['dragon_turtle', -2.8] },
    milk_truck:         { power: 3.5, wins: 42.8, dealt: 108, soaked: 425, helped: 166, turns: 5.6, partner: ['syrup', 4.7], beats: ['syrup', 6.0], fears: ['mosstiff', -4.4] },
    scruffy:            { power: 3.5, wins: 42.8, dealt: 153, soaked: 236, helped: 0, turns: 4.1, partner: ['syrup', 3.7], beats: ['peanut', 4.2], fears: ['hellhound_affinity', -4.0] },
    bellybummer:        { power: 3.4, wins: 42.7, dealt: 113, soaked: 189, helped: 30, turns: 4.1, partner: ['fruit_punch', 4.3], beats: ['necrodoodle', 3.6] },
    quillbacabra:       { power: 2.9, wins: 40.6, dealt: 164, soaked: 266, helped: 110, turns: 4.4, partner: ['birthday_phoenix', 4.1], beats: ['watthog', 4.5], fears: ['emboar', -4.2] },
    famine_wolf:        { power: 2.9, wins: 40.5, dealt: 191, soaked: 197, helped: 0, turns: 3.9, partner: ['birthday_phoenix', 3.6], beats: ['dovey', 3.1], fears: ['fluffy', -3.3] },
    punchadillo:        { power: 2.3, wins: 38.1, dealt: 194, soaked: 213, helped: 0, turns: 3.9, partner: ['thunder_lion', 5.7], fears: ['hellhound_affinity', -2.0] },
  },
};

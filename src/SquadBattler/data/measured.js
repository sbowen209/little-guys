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
  fingerprint: 'd467580576b9',
  fights: 250000,
  pair: 7.3,
  pets: {
    fruit_punch:        { power: 9.2, wins: 65.2, dealt: 250, soaked: 304, helped: 0, turns: 3.7, partner: ['watthog', 3.7], beats: ['mosstiff', 6.3], fears: ['necrodoodle', -3.4] },
    hellberus:          { power: 9.0, wins: 64.3, dealt: 344, soaked: 320, helped: 109, turns: 4.6, partner: ['bellybummer', 4.0], beats: ['syrup', 5.0], fears: ['fuzzy', -4.9] },
    birthday_phoenix:   { power: 8.0, wins: 60.5, dealt: 233, soaked: 252, helped: 119, turns: 5.0, partner: ['quillbacabra', 2.9], beats: ['fluffy', 3.8], fears: ['dovey', -4.4] },
    cerberus:           { power: 8.0, wins: 60.3, dealt: 344, soaked: 252, helped: 0, turns: 4.8, partner: ['felightning', 2.5], beats: ['watthog', 3.2], fears: ['dragon_turtle', -2.2] },
    emboar:             { power: 7.4, wins: 58.1, dealt: 383, soaked: 188, helped: 0, turns: 4.5, partner: ['dovey', 3.5], beats: ['quillbacabra', 5.0], fears: ['dovey', -7.6] },
    necrodoodle:        { power: 7.4, wins: 58.1, dealt: 302, soaked: 182, helped: 0, turns: 4.4, partner: ['dovey', 3.1], beats: ['fruit_punch', 4.1], fears: ['dovey', -4.6] },
    peanut:             { power: 7.0, wins: 56.6, dealt: 220, soaked: 233, helped: 0, turns: 4.7, partner: ['fluffy', 3.4], beats: ['celery', 2.5], fears: ['scruffy', -4.0] },
    syrup:              { power: 6.9, wins: 56.0, dealt: 357, soaked: 204, helped: 0, turns: 4.4, partner: ['dovey', 5.9], beats: ['watthog', 5.0], fears: ['dovey', -6.2] },
    thunder_lion:       { power: 6.8, wins: 55.8, dealt: 308, soaked: 230, helped: 0, turns: 4.3, partner: ['punchadillo', 3.7], beats: ['dragon_turtle', 4.7], fears: ['quillbacabra', -2.4] },
    fuzzy:              { power: 6.6, wins: 55.0, dealt: 293, soaked: 195, helped: 0, turns: 3.8, partner: ['felightning', 4.1], beats: ['hellberus', 5.5], fears: ['dragon_turtle', -3.1] },
    watthog:            { power: 6.6, wins: 54.7, dealt: 374, soaked: 184, helped: 0, turns: 4.4, partner: ['fruit_punch', 4.1], beats: ['dragon_turtle', 5.7], fears: ['syrup', -4.7] },
    dragon_turtle:      { power: 6.4, wins: 54.1, dealt: 207, soaked: 303, helped: 0, turns: 4.6, partner: ['watthog', 2.9], beats: ['balto', 4.2], fears: ['watthog', -5.4] },
    fluffy:             { power: 6.3, wins: 53.6, dealt: 356, soaked: 182, helped: 0, turns: 4.1, partner: ['peanut', 3.5], beats: ['terror_terrier', 4.1], fears: ['dovey', -5.6] },
    balto:              { power: 5.5, wins: 50.5, dealt: 301, soaked: 211, helped: 0, turns: 3.9, partner: ['fruit_punch', 3.9], beats: ['watthog', 3.2], fears: ['dragon_turtle', -4.1] },
    hellhound_physical: { power: 5.5, wins: 50.4, dealt: 264, soaked: 205, helped: 0, turns: 3.8, beats: ['hellberus', 3.8], fears: ['dragon_turtle', -3.8] },
    hellhound_affinity: { power: 5.3, wins: 49.6, dealt: 329, soaked: 191, helped: 0, turns: 4.3, partner: ['dovey', 3.3], beats: ['terror_terrier', 3.5], fears: ['dovey', -5.0] },
    felightning:        { power: 4.9, wins: 47.9, dealt: 128, soaked: 182, helped: 0, turns: 4.2, partner: ['terror_terrier', 5.1], beats: ['lovey', 2.8], fears: ['syrup', -3.3] },
    lovey:              { power: 4.9, wins: 47.9, dealt: 67, soaked: 364, helped: 168, turns: 5.0, partner: ['fluffy', 2.4], beats: ['balto', 3.0], fears: ['watthog', -5.3] },
    dovey:              { power: 4.7, wins: 47.2, dealt: 92, soaked: 385, helped: 226, turns: 5.7, partner: ['syrup', 6.2], beats: ['emboar', 7.8], fears: ['fuzzy', -4.0] },
    mosstiff:           { power: 4.3, wins: 45.8, dealt: 93, soaked: 261, helped: 282, turns: 5.2, partner: ['terror_terrier', 3.2], beats: ['milk_truck', 3.7], fears: ['fruit_punch', -6.0] },
    fish_sticks:        { power: 4.3, wins: 45.5, dealt: 189, soaked: 181, helped: 0, turns: 3.3, partner: ['fruit_punch', 3.1], beats: ['fruit_punch', 2.8], fears: ['watthog', -2.3] },
    celery:             { power: 4.2, wins: 45.4, dealt: 230, soaked: 162, helped: 0, turns: 3.0, partner: ['birthday_phoenix', 2.7], beats: ['birthday_phoenix', 2.9], fears: ['watthog', -3.7] },
    terror_terrier:     { power: 4.2, wins: 45.4, dealt: 199, soaked: 190, helped: 0, turns: 4.6, partner: ['felightning', 5.2], beats: ['cerberus', 2.4], fears: ['fluffy', -4.1] },
    mega_chicken:       { power: 4.2, wins: 45.1, dealt: 244, soaked: 184, helped: 0, turns: 3.3, partner: ['hellberus', 2.3] },
    wild_cat:           { power: 3.9, wins: 44.0, dealt: 221, soaked: 200, helped: 0, turns: 3.7, beats: ['birthday_phoenix', 2.8], fears: ['dragon_turtle', -2.7] },
    gnollbacabra:       { power: 3.7, wins: 43.5, dealt: 190, soaked: 196, helped: 0, turns: 3.6, beats: ['hellberus', 2.6], fears: ['lovey', -3.2] },
    scruffy:            { power: 3.5, wins: 42.6, dealt: 151, soaked: 237, helped: 0, turns: 4.1, partner: ['syrup', 3.0], beats: ['peanut', 4.0], fears: ['hellhound_affinity', -3.5] },
    bellybummer:        { power: 3.5, wins: 42.6, dealt: 113, soaked: 189, helped: 30, turns: 4.1, partner: ['hellberus', 4.7], beats: ['necrodoodle', 3.5] },
    bone_boar:          { power: 3.5, wins: 42.6, dealt: 220, soaked: 256, helped: 58, turns: 4.4, partner: ['fruit_punch', 3.7], beats: ['fruit_punch', 2.5], fears: ['lovey', -2.6] },
    milk_truck:         { power: 3.5, wins: 42.4, dealt: 107, soaked: 423, helped: 164, turns: 5.6, partner: ['syrup', 5.0], beats: ['syrup', 4.5], fears: ['mosstiff', -4.1] },
    famine_wolf:        { power: 2.9, wins: 40.3, dealt: 187, soaked: 198, helped: 0, turns: 3.8, partner: ['birthday_phoenix', 2.9], beats: ['milk_truck', 3.1], fears: ['hellhound_affinity', -2.6] },
    quillbacabra:       { power: 2.9, wins: 40.0, dealt: 165, soaked: 266, helped: 109, turns: 4.4, partner: ['birthday_phoenix', 3.6], beats: ['watthog', 3.3], fears: ['emboar', -5.1] },
    punchadillo:        { power: 2.5, wins: 38.5, dealt: 196, soaked: 216, helped: 0, turns: 3.9, partner: ['felightning', 4.2], fears: ['hellhound_affinity', -2.6] },
  },
};

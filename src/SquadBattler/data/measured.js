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
  fingerprint: 'a4343d11013a',
  fights: 250000,
  pair: 7.3,
  pets: {
    fruit_punch:        { power: 9.2, wins: 65.4, dealt: 143, soaked: 336, helped: 12, turns: 4.5, partner: ['watthog', 5.5], beats: ['fuzzy', 3.8], fears: ['watthog', -3.4] },
    hellberus:          { power: 9.2, wins: 65.3, dealt: 374, soaked: 252, helped: 0, turns: 4.8, partner: ['bellybummer', 2.4], beats: ['emboar', 3.2], fears: ['birthday_phoenix', -4.5] },
    cerberus:           { power: 8.2, wins: 61.3, dealt: 354, soaked: 256, helped: 0, turns: 4.8, partner: ['fruit_punch', 3.1], beats: ['watthog', 3.3], fears: ['dragon_turtle', -3.2] },
    birthday_phoenix:   { power: 7.9, wins: 60.0, dealt: 241, soaked: 262, helped: 119, turns: 5.0, partner: ['celery', 8.4], beats: ['hellberus', 5.4], fears: ['celery', -10.1] },
    emboar:             { power: 7.5, wins: 58.6, dealt: 397, soaked: 191, helped: 0, turns: 4.5, partner: ['dovey', 3.7], beats: ['quillbacabra', 3.6], fears: ['dovey', -7.8] },
    necrodoodle:        { power: 7.5, wins: 58.5, dealt: 319, soaked: 184, helped: 0, turns: 4.4, partner: ['fruit_punch', 3.2], beats: ['fruit_punch', 2.1], fears: ['dovey', -4.2] },
    thunder_lion:       { power: 7.2, wins: 57.3, dealt: 320, soaked: 237, helped: 0, turns: 4.4, partner: ['punchadillo', 5.4], beats: ['dragon_turtle', 4.0], fears: ['syrup', -2.5] },
    peanut:             { power: 7.1, wins: 56.9, dealt: 239, soaked: 231, helped: 0, turns: 4.5, partner: ['fluffy', 2.9], beats: ['lovey', 2.2], fears: ['scruffy', -4.0] },
    syrup:              { power: 6.9, wins: 56.0, dealt: 372, soaked: 212, helped: 0, turns: 4.5, partner: ['dovey', 5.8], beats: ['watthog', 4.7], fears: ['milk_truck', -5.7] },
    dragon_turtle:      { power: 6.7, wins: 55.4, dealt: 193, soaked: 290, helped: 0, turns: 4.3, partner: ['watthog', 3.2], beats: ['hellberus', 4.5], fears: ['watthog', -5.2] },
    fuzzy:              { power: 6.5, wins: 54.3, dealt: 295, soaked: 198, helped: 0, turns: 3.8, partner: ['felightning', 3.8], beats: ['dovey', 3.6], fears: ['fruit_punch', -3.2] },
    watthog:            { power: 6.4, wins: 54.2, dealt: 382, soaked: 187, helped: 0, turns: 4.4, partner: ['fruit_punch', 5.8], beats: ['dragon_turtle', 5.5], fears: ['quillbacabra', -4.4] },
    fluffy:             { power: 6.4, wins: 54.1, dealt: 371, soaked: 184, helped: 0, turns: 4.1, partner: ['dovey', 3.4], beats: ['terror_terrier', 3.5], fears: ['dovey', -5.6] },
    hellhound_affinity: { power: 5.7, wins: 51.1, dealt: 348, soaked: 194, helped: 0, turns: 4.4, partner: ['dovey', 3.1], beats: ['terror_terrier', 3.5], fears: ['dovey', -4.7] },
    hellhound_physical: { power: 5.5, wins: 50.4, dealt: 270, soaked: 208, helped: 0, turns: 3.8, beats: ['dovey', 2.8], fears: ['dragon_turtle', -2.8] },
    balto:              { power: 5.3, wins: 49.7, dealt: 304, soaked: 212, helped: 0, turns: 3.9, partner: ['fruit_punch', 4.5], beats: ['watthog', 2.5], fears: ['lovey', -4.1] },
    lovey:              { power: 4.9, wins: 48.0, dealt: 67, soaked: 371, helped: 171, turns: 5.1, partner: ['fluffy', 2.8], beats: ['balto', 4.0], fears: ['watthog', -4.8] },
    dovey:              { power: 4.7, wins: 47.2, dealt: 95, soaked: 390, helped: 229, turns: 5.8, partner: ['syrup', 6.1], beats: ['emboar', 8.0], fears: ['famine_wolf', -3.6] },
    felightning:        { power: 4.6, wins: 46.9, dealt: 135, soaked: 188, helped: 0, turns: 4.3, partner: ['terror_terrier', 5.7], beats: ['lovey', 3.1], fears: ['syrup', -3.2] },
    mosstiff:           { power: 4.3, wins: 45.7, dealt: 88, soaked: 256, helped: 299, turns: 5.0, partner: ['scruffy', 2.8], beats: ['milk_truck', 3.1], fears: ['fruit_punch', -3.2] },
    terror_terrier:     { power: 4.1, wins: 45.0, dealt: 198, soaked: 193, helped: 0, turns: 4.6, partner: ['felightning', 5.8], beats: ['watthog', 2.2], fears: ['hellhound_affinity', -3.7] },
    mega_chicken:       { power: 4.1, wins: 44.8, dealt: 243, soaked: 188, helped: 0, turns: 3.3, partner: ['fruit_punch', 2.9] },
    wild_cat:           { power: 4.1, wins: 44.7, dealt: 227, soaked: 204, helped: 0, turns: 3.7, partner: ['fruit_punch', 2.9], beats: ['birthday_phoenix', 2.5] },
    celery:             { power: 4.0, wins: 44.6, dealt: 233, soaked: 160, helped: 0, turns: 2.9, partner: ['birthday_phoenix', 8.8], beats: ['birthday_phoenix', 10.2], fears: ['watthog', -4.2] },
    fish_sticks:        { power: 4.0, wins: 44.4, dealt: 184, soaked: 181, helped: 0, turns: 3.2, partner: ['fruit_punch', 3.5], beats: ['fruit_punch', 3.0], fears: ['watthog', -2.2] },
    bone_boar:          { power: 3.7, wins: 43.1, dealt: 218, soaked: 298, helped: 113, turns: 4.7, partner: ['fruit_punch', 3.2] },
    milk_truck:         { power: 3.4, wins: 42.0, dealt: 92, soaked: 432, helped: 201, turns: 5.6, partner: ['syrup', 4.2], beats: ['syrup', 5.6], fears: ['famine_wolf', -3.7] },
    bellybummer:        { power: 3.4, wins: 42.0, dealt: 94, soaked: 172, helped: 24, turns: 3.8, partner: ['hellberus', 3.1], beats: ['necrodoodle', 2.5] },
    gnollbacabra:       { power: 3.4, wins: 41.9, dealt: 184, soaked: 199, helped: 0, turns: 3.5, partner: ['fruit_punch', 2.1], fears: ['lovey', -3.3] },
    scruffy:            { power: 3.3, wins: 41.9, dealt: 148, soaked: 232, helped: 0, turns: 4.1, partner: ['mosstiff', 2.9], beats: ['peanut', 4.0], fears: ['emboar', -3.3] },
    famine_wolf:        { power: 3.0, wins: 40.5, dealt: 194, soaked: 196, helped: 0, turns: 3.7, partner: ['fruit_punch', 3.4], beats: ['dovey', 3.2], fears: ['hellhound_affinity', -2.6] },
    quillbacabra:       { power: 2.9, wins: 40.0, dealt: 183, soaked: 261, helped: 98, turns: 4.2, partner: ['emboar', 3.2], beats: ['watthog', 4.3], fears: ['emboar', -3.6] },
    punchadillo:        { power: 2.5, wins: 38.5, dealt: 192, soaked: 213, helped: 0, turns: 4.0, partner: ['thunder_lion', 6.0], beats: ['fruit_punch', 2.6], fears: ['fluffy', -2.3] },
  },
};

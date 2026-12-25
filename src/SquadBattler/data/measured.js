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
  fingerprint: '4e987ea0b187',
  fights: 250000,
  pair: 7.0,
  pets: {
    fruit_punch:        { power: 9.3, wins: 65.5, dealt: 274, soaked: 288, helped: 0, turns: 4.2, partner: ['balto', 3.7], beats: ['mosstiff', 5.4], fears: ['watthog', -3.2] },
    hellberus:          { power: 9.1, wins: 64.4, dealt: 366, soaked: 258, helped: 0, turns: 4.8, partner: ['bellybummer', 2.2], beats: ['emboar', 2.9], fears: ['dragon_turtle', -4.4] },
    birthday_phoenix:   { power: 8.1, wins: 60.4, dealt: 141, soaked: 276, helped: 147, turns: 5.5, partner: ['celery', 8.7], beats: ['hellberus', 4.6], fears: ['celery', -12.4] },
    cerberus:           { power: 8.0, wins: 60.1, dealt: 346, soaked: 261, helped: 0, turns: 4.8, partner: ['lovey', 2.4], beats: ['watthog', 3.2], fears: ['birthday_phoenix', -3.8] },
    emboar:             { power: 7.4, wins: 57.6, dealt: 387, soaked: 195, helped: 0, turns: 4.5, partner: ['milk_truck', 3.2], beats: ['scruffy', 3.5], fears: ['dovey', -6.7] },
    necrodoodle:        { power: 7.3, wins: 57.5, dealt: 310, soaked: 188, helped: 0, turns: 4.4, partner: ['fruit_punch', 3.1], beats: ['fruit_punch', 2.9], fears: ['dovey', -3.7] },
    thunder_lion:       { power: 7.1, wins: 56.7, dealt: 311, soaked: 237, helped: 0, turns: 4.3, partner: ['punchadillo', 5.2], beats: ['dragon_turtle', 3.6], fears: ['gnollbacabra', -2.6] },
    syrup:              { power: 7.1, wins: 56.6, dealt: 371, soaked: 216, helped: 0, turns: 4.6, partner: ['dovey', 7.0], beats: ['watthog', 5.7], fears: ['milk_truck', -6.3] },
    peanut:             { power: 7.0, wins: 56.0, dealt: 229, soaked: 232, helped: 0, turns: 4.5, partner: ['fluffy', 3.3], beats: ['fish_sticks', 2.6], fears: ['scruffy', -3.1] },
    watthog:            { power: 6.6, wins: 54.4, dealt: 377, soaked: 190, helped: 0, turns: 4.4, partner: ['fruit_punch', 3.8], beats: ['dragon_turtle', 5.3], fears: ['syrup', -5.4] },
    fuzzy:              { power: 6.5, wins: 54.1, dealt: 294, soaked: 201, helped: 0, turns: 3.8, partner: ['felightning', 3.8], beats: ['dovey', 2.8], fears: ['dragon_turtle', -2.0] },
    fluffy:             { power: 6.5, wins: 54.0, dealt: 366, soaked: 187, helped: 0, turns: 4.1, partner: ['milk_truck', 3.9], beats: ['terror_terrier', 3.9], fears: ['dovey', -4.5] },
    dragon_turtle:      { power: 6.4, wins: 53.7, dealt: 214, soaked: 283, helped: 0, turns: 4.8, partner: ['watthog', 3.1], beats: ['hellberus', 4.9], fears: ['watthog', -5.0] },
    balto:              { power: 5.6, wins: 50.6, dealt: 305, soaked: 215, helped: 0, turns: 3.9, partner: ['fruit_punch', 4.2], beats: ['watthog', 2.8], fears: ['lovey', -3.2] },
    hellhound_physical: { power: 5.6, wins: 50.4, dealt: 267, soaked: 210, helped: 0, turns: 3.7, beats: ['dovey', 2.7], fears: ['dragon_turtle', -3.4] },
    hellhound_affinity: { power: 5.3, wins: 49.2, dealt: 332, soaked: 196, helped: 0, turns: 4.3, partner: ['milk_truck', 3.2], beats: ['terror_terrier', 3.5], fears: ['milk_truck', -3.5] },
    celery:             { power: 5.2, wins: 48.8, dealt: 255, soaked: 163, helped: 0, turns: 3.0, partner: ['birthday_phoenix', 9.0], beats: ['birthday_phoenix', 12.7], fears: ['watthog', -4.6] },
    fish_sticks:        { power: 5.0, wins: 48.2, dealt: 205, soaked: 191, helped: 0, turns: 3.4, partner: ['birthday_phoenix', 2.9], beats: ['birthday_phoenix', 3.9], fears: ['peanut', -2.4] },
    lovey:              { power: 4.6, wins: 46.7, dealt: 80, soaked: 373, helped: 182, turns: 5.6, partner: ['cerberus', 2.8], beats: ['scruffy', 3.3], fears: ['watthog', -4.6] },
    felightning:        { power: 4.6, wins: 46.4, dealt: 128, soaked: 188, helped: 0, turns: 4.2, partner: ['terror_terrier', 4.8], beats: ['lovey', 2.7], fears: ['syrup', -4.1] },
    dovey:              { power: 4.6, wins: 46.3, dealt: 106, soaked: 393, helped: 243, turns: 6.3, partner: ['syrup', 7.3], beats: ['emboar', 6.9], fears: ['famine_wolf', -3.1] },
    scruffy:            { power: 4.5, wins: 46.3, dealt: 194, soaked: 238, helped: 0, turns: 5.0, partner: ['mosstiff', 3.1], beats: ['peanut', 3.2], fears: ['hellhound_affinity', -3.6] },
    mosstiff:           { power: 4.4, wins: 45.9, dealt: 86, soaked: 258, helped: 299, turns: 5.0, partner: ['scruffy', 3.0], beats: ['milk_truck', 4.2], fears: ['fruit_punch', -5.0] },
    milk_truck:         { power: 4.4, wins: 45.7, dealt: 115, soaked: 461, helped: 230, turns: 6.5, partner: ['syrup', 5.9], beats: ['syrup', 6.3], fears: ['mosstiff', -4.5] },
    wild_cat:           { power: 4.1, wins: 44.5, dealt: 226, soaked: 206, helped: 0, turns: 3.7, partner: ['birthday_phoenix', 2.1], beats: ['birthday_phoenix', 3.4] },
    terror_terrier:     { power: 4.1, wins: 44.4, dealt: 192, soaked: 194, helped: 0, turns: 4.6, partner: ['felightning', 4.9], beats: ['hellberus', 2.4], fears: ['fluffy', -3.9] },
    bone_boar:          { power: 3.5, wins: 42.2, dealt: 211, soaked: 299, helped: 114, turns: 4.7, partner: ['fruit_punch', 3.0], beats: ['fruit_punch', 2.7] },
    bellybummer:        { power: 3.4, wins: 41.9, dealt: 91, soaked: 171, helped: 23, turns: 3.7, partner: ['fruit_punch', 3.9], beats: ['felightning', 2.6] },
    gnollbacabra:       { power: 3.4, wins: 41.9, dealt: 178, soaked: 200, helped: 0, turns: 3.5, beats: ['thunder_lion', 2.5], fears: ['fluffy', -2.7] },
    quillbacabra:       { power: 3.1, wins: 40.5, dealt: 196, soaked: 270, helped: 111, turns: 4.8, partner: ['emboar', 3.6], beats: ['watthog', 4.1], fears: ['emboar', -3.2] },
    mega_chicken:       { power: 3.1, wins: 40.4, dealt: 209, soaked: 185, helped: 0, turns: 3.1, partner: ['hellberus', 2.3] },
    famine_wolf:        { power: 3.0, wins: 40.1, dealt: 188, soaked: 197, helped: 0, turns: 3.7, partner: ['birthday_phoenix', 4.9], beats: ['milk_truck', 3.6], fears: ['emboar', -2.9] },
    punchadillo:        { power: 2.6, wins: 38.6, dealt: 190, soaked: 216, helped: 0, turns: 3.9, partner: ['thunder_lion', 5.8], beats: ['birthday_phoenix', 2.6], fears: ['hellhound_affinity', -2.3] },
  },
};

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
  fingerprint: '6f2383ddd910',
  fights: 250000,
  pair: 7.2,
  pets: {
    fruit_punch:        { power: 9.2, wins: 65.9, dealt: 248, soaked: 303, helped: 0, turns: 3.7, partner: ['balto', 4.2], beats: ['mosstiff', 6.1], fears: ['necrodoodle', -2.9] },
    cerberus:           { power: 8.1, wins: 61.3, dealt: 343, soaked: 250, helped: 0, turns: 4.8, partner: ['bellybummer', 2.8], beats: ['watthog', 3.5], fears: ['terror_terrier', -2.5] },
    birthday_phoenix:   { power: 7.9, wins: 60.5, dealt: 230, soaked: 251, helped: 119, turns: 5.0, partner: ['quillbacabra', 3.4], beats: ['hellhound_affinity', 4.2], fears: ['dovey', -3.9] },
    emboar:             { power: 7.6, wins: 59.4, dealt: 382, soaked: 186, helped: 0, turns: 4.5, partner: ['dovey', 3.7], beats: ['quillbacabra', 4.4], fears: ['dovey', -7.4] },
    necrodoodle:        { power: 7.5, wins: 59.1, dealt: 301, soaked: 182, helped: 0, turns: 4.4, partner: ['fruit_punch', 2.8], beats: ['fruit_punch', 3.7], fears: ['dovey', -4.9] },
    peanut:             { power: 7.1, wins: 57.2, dealt: 220, soaked: 232, helped: 0, turns: 4.7, partner: ['fluffy', 3.0], beats: ['dragon_turtle', 2.8], fears: ['scruffy', -4.1] },
    thunder_lion:       { power: 6.9, wins: 56.4, dealt: 308, soaked: 230, helped: 0, turns: 4.3, partner: ['punchadillo', 5.1], beats: ['dragon_turtle', 5.0], fears: ['mosstiff', -2.5] },
    syrup:              { power: 6.9, wins: 56.3, dealt: 358, soaked: 204, helped: 0, turns: 4.4, partner: ['dovey', 5.3], beats: ['watthog', 4.8], fears: ['dovey', -6.1] },
    watthog:            { power: 6.6, wins: 55.2, dealt: 374, soaked: 184, helped: 0, turns: 4.4, partner: ['fruit_punch', 4.2], beats: ['lovey', 6.1], fears: ['quillbacabra', -4.7] },
    dragon_turtle:      { power: 6.5, wins: 55.1, dealt: 210, soaked: 305, helped: 0, turns: 4.7, partner: ['syrup', 3.4], beats: ['fuzzy', 3.9], fears: ['watthog', -5.1] },
    fuzzy:              { power: 6.4, wins: 54.7, dealt: 291, soaked: 195, helped: 0, turns: 3.9, partner: ['felightning', 3.7], beats: ['dovey', 4.2], fears: ['dragon_turtle', -3.6] },
    fluffy:             { power: 6.4, wins: 54.6, dealt: 357, soaked: 181, helped: 0, turns: 4.1, partner: ['dovey', 3.3], beats: ['terror_terrier', 3.8], fears: ['dovey', -5.7] },
    balto:              { power: 5.6, wins: 51.4, dealt: 302, soaked: 210, helped: 0, turns: 4.0, partner: ['fruit_punch', 4.7], beats: ['watthog', 3.0], fears: ['lovey', -3.0] },
    hellhound_physical: { power: 5.5, wins: 51.1, dealt: 270, soaked: 205, helped: 0, turns: 3.8, partner: ['birthday_phoenix', 2.3], beats: ['dovey', 2.5], fears: ['dragon_turtle', -3.1] },
    hellhound_affinity: { power: 5.4, wins: 50.7, dealt: 329, soaked: 190, helped: 0, turns: 4.4, partner: ['fruit_punch', 3.5], beats: ['quillbacabra', 3.8], fears: ['dovey', -5.3] },
    dovey:              { power: 4.8, wins: 48.2, dealt: 91, soaked: 384, helped: 227, turns: 5.7, partner: ['syrup', 5.5], beats: ['emboar', 7.7], fears: ['fuzzy', -4.1] },
    lovey:              { power: 4.8, wins: 48.2, dealt: 66, soaked: 362, helped: 165, turns: 5.0, partner: ['celery', 3.2], beats: ['scruffy', 3.0], fears: ['watthog', -6.0] },
    felightning:        { power: 4.7, wins: 47.9, dealt: 128, soaked: 182, helped: 0, turns: 4.2, partner: ['terror_terrier', 5.3], beats: ['necrodoodle', 2.7], fears: ['syrup', -2.5] },
    mosstiff:           { power: 4.4, wins: 46.4, dealt: 93, soaked: 261, helped: 281, turns: 5.2, partner: ['famine_wolf', 3.3], beats: ['milk_truck', 4.1], fears: ['fruit_punch', -5.7] },
    terror_terrier:     { power: 4.2, wins: 45.7, dealt: 199, soaked: 189, helped: 0, turns: 4.7, partner: ['felightning', 5.4], beats: ['cerberus', 2.7], fears: ['fluffy', -3.8] },
    fish_sticks:        { power: 4.1, wins: 45.5, dealt: 189, soaked: 180, helped: 0, turns: 3.3, partner: ['felightning', 3.3], beats: ['emboar', 2.9], fears: ['watthog', -2.4] },
    mega_chicken:       { power: 4.1, wins: 45.5, dealt: 249, soaked: 184, helped: 0, turns: 3.3, fears: ['scruffy', -2.1] },
    celery:             { power: 4.0, wins: 44.9, dealt: 229, soaked: 161, helped: 0, turns: 3.0, partner: ['lovey', 3.4], beats: ['birthday_phoenix', 3.1], fears: ['watthog', -4.6] },
    wild_cat:           { power: 3.8, wins: 44.2, dealt: 222, soaked: 200, helped: 0, turns: 3.7, beats: ['milk_truck', 2.6], fears: ['dragon_turtle', -2.3] },
    gnollbacabra:       { power: 3.7, wins: 43.8, dealt: 191, soaked: 196, helped: 0, turns: 3.7, beats: ['thunder_lion', 2.5], fears: ['dragon_turtle', -3.2] },
    milk_truck:         { power: 3.5, wins: 42.8, dealt: 106, soaked: 424, helped: 165, turns: 5.6, partner: ['syrup', 4.8], beats: ['syrup', 5.9], fears: ['mosstiff', -4.5] },
    bone_boar:          { power: 3.4, wins: 42.7, dealt: 222, soaked: 255, helped: 58, turns: 4.5, partner: ['fruit_punch', 3.5], beats: ['fruit_punch', 2.4], fears: ['dragon_turtle', -2.6] },
    bellybummer:        { power: 3.4, wins: 42.7, dealt: 113, soaked: 189, helped: 30, turns: 4.1, partner: ['fruit_punch', 4.4], beats: ['necrodoodle', 3.5] },
    scruffy:            { power: 3.4, wins: 42.7, dealt: 152, soaked: 237, helped: 0, turns: 4.1, partner: ['syrup', 3.9], beats: ['peanut', 4.2], fears: ['hellhound_affinity', -3.8] },
    quillbacabra:       { power: 2.9, wins: 40.7, dealt: 164, soaked: 266, helped: 109, turns: 4.4, partner: ['birthday_phoenix', 4.1], beats: ['watthog', 4.5], fears: ['emboar', -4.4] },
    famine_wolf:        { power: 2.9, wins: 40.4, dealt: 190, soaked: 197, helped: 0, turns: 3.9, partner: ['birthday_phoenix', 3.5], beats: ['dovey', 3.1], fears: ['fluffy', -3.1] },
    punchadillo:        { power: 2.4, wins: 38.7, dealt: 198, soaked: 215, helped: 0, turns: 4.0, partner: ['thunder_lion', 5.6], fears: ['scruffy', -2.0] },
  },
};

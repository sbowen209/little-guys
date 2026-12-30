/**
 * @file data/tiers.js
 * @description How strong everyone in the swamp and the five heroes would be as pets on the Squad Battler's tier list. Written by tools/tiers.mjs --save, so do
 * not edit it by hand. What the words mean is in src/SquadBattler/data/measured.js, which has the pets, on the same scale. "fights" is how many each of them got, and "average" the mark of whoever wins half of them.
 */
export const TIERS_MEASURED = {
  fingerprint: '97cfb140be38',
  fights: 196910,
  average: 5.2,
  units: {
    garou:              { power: 17.6, wins: 99.8, dealt: 1109, soaked: 341, helped: 0, turns: 7.7, fights: 3000 },
    entropy_elemental:  { power: 16.9, wins: 97.0, dealt: 1236, soaked: 446, helped: 121, turns: 8.2, fights: 3000 },
    mimic:              { power: 16.9, wins: 96.7, dealt: 921, soaked: 340, helped: 0, turns: 10.2, fights: 3000 },
    shiva:              { power: 16.7, wins: 96.0, dealt: 1012, soaked: 801, helped: 0, turns: 10.4, fights: 3000 },
    renekton:           { power: 15.4, wins: 90.9, dealt: 823, soaked: 694, helped: 0, turns: 10.7, fights: 3000 },
    remielle:           { power: 13.7, wins: 84.0, dealt: 769, soaked: 245, helped: 0, turns: 7.1, fights: 3885 },
    marinska:           { power: 12.8, wins: 80.6, dealt: 980, soaked: 556, helped: 328, turns: 9.7, fights: 4210 },
    tame_dragon:        { power: 6.2, wins: 54.1, dealt: 675, soaked: 455, helped: 0, turns: 8.7, fights: 6925, partner: ['punchadillo', 18.5], beats: ['peanut', 5.9], fears: ['scruffy', -5.3] },
    bog_bat:            { power: 6.1, wins: 53.7, dealt: 606, soaked: 423, helped: 128, turns: 9.4, fights: 6935, beats: ['fuzzy', 7.1], fears: ['fish_sticks', -9.0] },
    tame_mander:        { power: 6.1, wins: 53.6, dealt: 302, soaked: 611, helped: 24, turns: 7.6, fights: 6905, partner: ['fish_sticks', 6.1], beats: ['peanut', 11.5], fears: ['honey_buddy_bear', -5.9] },
    bog_bully:          { power: 5.9, wins: 52.8, dealt: 450, soaked: 788, helped: 369, turns: 9.8, fights: 6925, beats: ['thunder_lion', 6.6], fears: ['celery', -14.2] },
    swamp_dragon:       { power: 5.6, wins: 51.7, dealt: 641, soaked: 457, helped: 0, turns: 8.7, fights: 6920, partner: ['terror_terrier', 17.2], fears: ['terror_terrier', -6.4] },
    tame_flower:        { power: 5.6, wins: 51.5, dealt: 580, soaked: 692, helped: 223, turns: 9.4, fights: 6945, partner: ['fluffy', 5.7], beats: ['thunder_lion', 9.1], fears: ['gnollbacabra', -5.6] },
    viralmander:        { power: 5.4, wins: 50.9, dealt: 287, soaked: 613, helped: 21, turns: 7.5, fights: 6920, partner: ['famine_wolf', 4.8], beats: ['thunder_lion', 10.4], fears: ['royal_grouse', -5.9] },
    poacher_bruiser:    { power: 5.1, wins: 49.7, dealt: 663, soaked: 608, helped: 0, turns: 7.6, fights: 13890, partner: ['fuzzy', 5.1], beats: ['thunder_lion', 5.5], fears: ['lovey', -4.1] },
    beast_tamer:        { power: 4.6, wins: 47.5, dealt: 324, soaked: 485, helped: 0, turns: 8.7, fights: 6915, partner: ['punchadillo', 5.7], beats: ['peanut', 6.1], fears: ['gnollbacabra', -5.0] },
    corpse_flower:      { power: 4.4, wins: 47.1, dealt: 544, soaked: 709, helped: 232, turns: 9.4, fights: 6920, partner: ['fluffy', 7.4], beats: ['thunder_lion', 5.8], fears: ['jackalope', -6.6] },
    sap_sipper:         { power: 4.3, wins: 46.6, dealt: 709, soaked: 460, helped: 0, turns: 7.8, fights: 13810, partner: ['solar_mane', 4.3], beats: ['peanut', 7.3], fears: ['solar_mane', -4.9] },
    bramble_elemental:  { power: 4.1, wins: 45.5, dealt: 531, soaked: 543, helped: 0, turns: 6.9, fights: 13800, partner: ['syrup', 4.5], beats: ['thunder_lion', 8.5], fears: ['celery', -4.7] },
    bog_bug:            { power: 4.0, wins: 45.1, dealt: 686, soaked: 461, helped: 0, turns: 7.8, fights: 13840, partner: ['fruit_punch', 4.7], beats: ['peanut', 4.8], fears: ['solar_mane', -4.2] },
    sharpshooter:       { power: 3.9, wins: 44.8, dealt: 603, soaked: 502, helped: 0, turns: 7.9, fights: 13600, partner: ['royal_grouse', 4.4], beats: ['stellar_peacock', 7.2], fears: ['clay_pigeon', -6.0] },
    tame_mire:          { power: 3.2, wins: 42.1, dealt: 420, soaked: 617, helped: 197, turns: 9.7, fights: 6775, beats: ['punchadillo', 5.3], fears: ['thunder_lion', -6.9] },
    mire_man:           { power: 2.8, wins: 40.5, dealt: 407, soaked: 624, helped: 197, turns: 9.7, fights: 6660, partner: ['punchadillo', 5.7], beats: ['peanut', 5.1], fears: ['thunder_lion', -5.8] },
    phage_pandemic:     { power: -0.1, wins: 29.0, dealt: 247, soaked: 199, helped: 63, turns: 8.6, fights: 5710 },
    phage_germ:         { power: -0.1, wins: 28.8, dealt: 473, soaked: 202, helped: 65, turns: 7.8, fights: 5625 },
    phage_scourge:      { power: -0.2, wins: 28.4, dealt: 245, soaked: 199, helped: 66, turns: 9.2, fights: 5515 },
    phage_apocalypse:   { power: -0.5, wins: 27.2, dealt: 296, soaked: 205, helped: 59, turns: 8.6, fights: 5640 },
    lesser_entropy:     { power: -3.6, wins: 15.0, dealt: 120, soaked: 308, helped: 134, turns: 5.1, fights: 3640 },
    bramble:            { power: -5.9, wins: 5.6, dealt: 39, soaked: 41, helped: 0, turns: 1.9, fights: 3000 },
  },
};

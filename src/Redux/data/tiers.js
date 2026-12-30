/**
 * @file data/tiers.js
 * @description How strong everyone in the swamp and the five heroes would be as pets on the Squad Battler's tier list. Written by tools/tiers.mjs --save, so do
 * not edit it by hand. What the words mean is in src/SquadBattler/data/measured.js, which has the pets, on the same scale. "fights" is how many each of them got, and "average" the mark of whoever wins half of them.
 */
export const TIERS_MEASURED = {
  fingerprint: 'cbde9f1ea984',
  fights: 196830,
  average: 5.2,
  units: {
    garou:              { power: 17.6, wins: 99.6, dealt: 1116, soaked: 363, helped: 0, turns: 7.9, fights: 3000 },
    entropy_elemental:  { power: 17.3, wins: 98.3, dealt: 1291, soaked: 410, helped: 106, turns: 7.7, fights: 3000 },
    mimic:              { power: 16.9, wins: 96.7, dealt: 920, soaked: 342, helped: 0, turns: 10.2, fights: 3000 },
    shiva:              { power: 16.7, wins: 96.2, dealt: 1014, soaked: 794, helped: 0, turns: 10.3, fights: 3000 },
    renekton:           { power: 15.4, wins: 90.9, dealt: 821, soaked: 692, helped: 0, turns: 10.7, fights: 3000 },
    remielle:           { power: 13.6, wins: 83.8, dealt: 769, soaked: 245, helped: 0, turns: 7.1, fights: 3905 },
    marinska:           { power: 13.0, wins: 81.3, dealt: 978, soaked: 552, helped: 328, turns: 9.7, fights: 3960 },
    bog_bat:            { power: 6.1, wins: 53.8, dealt: 604, soaked: 422, helped: 127, turns: 9.4, fights: 6935, partner: ['fish_sticks', 5.2], beats: ['fuzzy', 7.3], fears: ['fish_sticks', -9.1] },
    tame_dragon:        { power: 6.1, wins: 53.5, dealt: 671, soaked: 457, helped: 0, turns: 8.7, fights: 6935, partner: ['punchadillo', 15.8], beats: ['bellybummer', 5.1], fears: ['scruffy', -5.4] },
    tame_mander:        { power: 6.0, wins: 53.3, dealt: 302, soaked: 612, helped: 24, turns: 7.5, fights: 6920, partner: ['fish_sticks', 5.3], beats: ['peanut', 10.1], fears: ['honey_buddy_bear', -5.9] },
    bog_bully:          { power: 6.0, wins: 53.1, dealt: 452, soaked: 787, helped: 369, turns: 9.8, fights: 6905, beats: ['thunder_lion', 6.1], fears: ['celery', -15.2] },
    tame_flower:        { power: 5.5, wins: 51.5, dealt: 577, soaked: 691, helped: 222, turns: 9.3, fights: 6940, partner: ['fluffy', 5.4], beats: ['thunder_lion', 9.1], fears: ['gnollbacabra', -6.1] },
    viralmander:        { power: 5.5, wins: 51.4, dealt: 288, soaked: 613, helped: 21, turns: 7.5, fights: 6910, beats: ['thunder_lion', 9.7], fears: ['royal_grouse', -5.8] },
    swamp_dragon:       { power: 5.5, wins: 51.3, dealt: 637, soaked: 458, helped: 0, turns: 8.7, fights: 6920, partner: ['terror_terrier', 16.4], beats: ['bellybummer', 5.4], fears: ['terror_terrier', -6.6] },
    poacher_bruiser:    { power: 5.2, wins: 50.0, dealt: 665, soaked: 608, helped: 0, turns: 7.6, fights: 13890, partner: ['fuzzy', 5.0], beats: ['syrup', 5.7], fears: ['gnollbacabra', -4.2] },
    corpse_flower:      { power: 4.5, wins: 47.4, dealt: 549, soaked: 709, helped: 233, turns: 9.4, fights: 6940, partner: ['wild_cat', 7.0], beats: ['thunder_lion', 5.9], fears: ['cerberus', -5.5] },
    beast_tamer:        { power: 4.5, wins: 47.2, dealt: 323, soaked: 486, helped: 0, turns: 8.7, fights: 6910, beats: ['peanut', 4.7] },
    sap_sipper:         { power: 4.3, wins: 46.4, dealt: 708, soaked: 459, helped: 0, turns: 7.8, fights: 13810, partner: ['royal_grouse', 4.4], beats: ['peanut', 5.9], fears: ['solar_mane', -4.8] },
    bramble_elemental:  { power: 4.1, wins: 45.6, dealt: 531, soaked: 543, helped: 0, turns: 6.9, fights: 13780, partner: ['syrup', 4.5], beats: ['thunder_lion', 8.1], fears: ['celery', -4.6] },
    bog_bug:            { power: 4.0, wins: 45.2, dealt: 686, soaked: 460, helped: 0, turns: 7.8, fights: 13860, partner: ['fruit_punch', 4.4], beats: ['stellar_peacock', 4.1], fears: ['solar_mane', -4.7] },
    sharpshooter:       { power: 3.9, wins: 45.0, dealt: 605, soaked: 502, helped: 0, turns: 7.9, fights: 13570, partner: ['royal_grouse', 4.0], beats: ['stellar_peacock', 7.9], fears: ['ironback_badger', -5.8] },
    tame_mire:          { power: 3.0, wins: 41.2, dealt: 417, soaked: 621, helped: 197, turns: 9.7, fights: 6715, beats: ['peanut', 5.2], fears: ['dovey', -6.6] },
    mire_man:           { power: 2.5, wins: 39.3, dealt: 406, soaked: 626, helped: 197, turns: 9.7, fights: 6580, partner: ['fish_sticks', 5.4], beats: ['quillbacabra', 5.1], fears: ['thunder_lion', -5.3] },
    phage_germ:         { power: 0.0, wins: 29.4, dealt: 473, soaked: 201, helped: 65, turns: 7.8, fights: 5650 },
    phage_pandemic:     { power: -0.1, wins: 29.0, dealt: 247, soaked: 199, helped: 63, turns: 8.6, fights: 5745 },
    phage_scourge:      { power: -0.1, wins: 28.9, dealt: 245, soaked: 199, helped: 66, turns: 9.2, fights: 5700 },
    phage_apocalypse:   { power: -0.5, wins: 27.3, dealt: 295, soaked: 205, helped: 59, turns: 8.6, fights: 5650 },
    lesser_entropy:     { power: -3.5, wins: 15.2, dealt: 120, soaked: 307, helped: 133, turns: 5.1, fights: 3700 },
    bramble:            { power: -6.0, wins: 5.3, dealt: 39, soaked: 41, helped: 0, turns: 1.9, fights: 3000 },
  },
};

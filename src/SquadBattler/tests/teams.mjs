/**
 * @file tests/teams.mjs
 * @description Five teams that never change, for the tests and the measuring tools to play
 * against. They were the single fights once. Each asks something different of a formation.
 */

export const TEAMS = [
  // Necrodoodle is out of reach in the middle of a full row. Then four melee attackers, four ranged
  // ones, splashes that punish standing close, and a boss that needs its pack beside it.
  { id: 'hidden_hex', name: 'The Hidden Hex', level: 3, raised: { necrodoodle: 4, bone_boar: 4 }, cells: { 7: 'bone_boar', 8: 'scruffy', 5: 'necrodoodle', 2: 'mosstiff' } },
  { id: 'stampede', name: 'The Stampede', level: 4, raised: { balto: 5 }, cells: { 7: 'wild_cat', 8: 'balto', 9: 'mega_chicken', 5: 'gnollbacabra' } },
  { id: 'storm_line', name: 'The Storm Line', level: 1, raised: { watthog: 2, emboar: 2, dragon_turtle: 2, felightning: 2 }, cells: { 1: 'watthog', 3: 'emboar', 4: 'felightning', 6: 'quillbacabra', 8: 'dragon_turtle' } },
  { id: 'the_howling', name: 'The Howling', level: 4, raised: { thunder_lion: 5, hellhound_affinity: 5, hellhound_physical: 5 }, cells: { 8: 'thunder_lion', 7: 'hellhound_physical', 4: 'terror_terrier', 2: 'hellhound_affinity' } },
  { id: 'the_pack', name: 'The Pack', level: 4, cells: { 5: 'cerberus', 8: 'famine_wolf', 2: 'bellybummer', 4: 'punchadillo', 6: 'milk_truck' } },
];

/**
 * @file data/decoys.js
 * @description Things a special can put on the field. A decoy stands in a cell, covers whoever is
 * behind or in front of it, and can be hit, but it takes no turns and does not count as a pet: a
 * squad with nothing else standing has lost. No status sticks to it, and it cannot be healed or
 * shielded.
 */

export const DECOYS = {
  red_herring: {
    id: 'red_herring', name: 'Red Herring', species: 'Decoy', decoy: true, level: 1, size: 0.72,
    about: 'A bright red fish that distracts every enemy each round, until someone gets rid of it.',
    art: '/images/pets/RedHerring.webp', faces: 'right',
    role: null, defenceType: 'EARTH', attackType: 'EARTH', kind: 'physical', reach: 'melee',
    hp: 1, atk: 1, physDef: 60, affDef: 60, spc: 0, growth: 0,
    passives: ['red_herring'],
  },
};

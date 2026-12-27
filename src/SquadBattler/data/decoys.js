/**
 * @file data/decoys.js
 * @description Things a special can put on the field. A decoy stands in a cell, covers whoever is
 * behind or in front of it, and can be hit, but it takes no turns and does not count as a pet: a
 * squad with nothing else standing has lost. No status sticks to it, and it cannot be healed or
 * shielded. `does` says the rest, for the special that puts it there.
 */

export const DECOYS = {
  red_herring: {
    id: 'red_herring', name: 'Red Herring', species: 'Decoy', decoy: true, level: 1, size: 0.72,
    about: 'A bright red fish that distracts every enemy each round, until someone gets rid of it.',
    art: '/images/pets/RedHerring.webp', faces: 'right',
    role: null, defenceType: 'EARTH', attackType: 'EARTH', kind: 'physical', reach: 'melee',
    hp: 1, atk: 1, physDef: 60, affDef: 60, spc: 0, growth: 0,
    does: 'It has 1 health, and every round it gives each enemy 1 Distracted. When it is knocked out, what is left of that goes, and whoever did it gains 1',
    passives: ['red_herring'],
  },
  useless_rock: {
    id: 'useless_rock', name: 'Useless Rock', species: 'Decoy', decoy: true, level: 1, size: 0.78,
    about: 'A rock. It covers those next to it like a Tank, and does nothing else until it crumbles.',
    art: '/images/pets/UselessRock.webp', faces: 'right',
    role: 'TANK', defenceType: 'EARTH', attackType: 'EARTH', kind: 'physical', reach: 'melee',
    hp: 999, atk: 1, physDef: 420, affDef: 420, spc: 0, growth: 0,
    does: 'It has 999 health and hardly takes any damage, and covers those next to it like a Tank. It crumbles at the end of the next round',
    passives: ['crumbles'],
  },
};

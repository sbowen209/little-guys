/**
 * @file data/lords.js
 * @description The ten lords of the league, weakest first. Every one of them is from Konga, and a stable is ten different
 * Kongan pets, split into two teams of five. If a match stands at 1-1 the lord brings the decider: five
 * pets taken from both teams.
 *
 * The first lords keep the pets from the bottom of the tier list, and the higher a lord stands, the more of the strong
 * ones they have: Cerberus and Royal Grouse only from the seventh lord up. The two variants each belong to one lord:
 * Caracalamity to Lady Hollow, and Hellberus to the champion.
 *
 *   region   where their pets come from (regions.js)
 *   level    of every pet in the stable that is not `raised`
 *   raised   { pet: level } for those that are better trained. Together they set the average level,
 *            which is the main dial for how strong a lord is. Some lords have stronger pets than
 *            others, so a higher average does not always mean a harder lord
 *   teams    [first, second, decider], each { name, cells: { cell: pet }, ace }
 *
 * The line above each team says why its pets fit together.
 *
 * To change a stable, edit the two teams. The stable is read from them.
 */

import { STANDINGS } from './standings.js';

const lord = (region, id, name, colour, level, style, first, second, decider, raised = {}) => ({
  id, name, region, colour, level, raised, style,
  teams: [first, second, { name: 'The Decider', ...decider }].map((team) => ({ ...team, level, raised })),
});

export const LORDS = [
  lord('Konga', 'crumb', 'Lord Barnaby Crumb', '#d9a066', 2,
    'Picks pets for how soft they are, not how strong. One team heals and blocks, and the other goes after whoever is already hurt.',
    // Two supports charge three slow specials: a Block for everyone, a heal, and Stun Counters.
    { name: 'The Cuddle Pile', cells: { 8: 'scruffy', 7: 'punchadillo', 5: 'mosstiff', 2: 'bellybummer', 1: 'felightning' }, ace: 'scruffy' },
    // Quills make each of the Mallard's three hits hurt more. Gnollbacabra hunts the wounded, and Chupacabra grows with every knockout.
    { name: 'Second Breakfast', cells: { 8: 'terror_terrier', 7: 'quillbacabra', 9: 'famine_wolf', 5: 'gnollbacabra', 4: 'mega_chicken' }, ace: 'mega_chicken' },
    { cells: { 8: 'scruffy', 7: 'quillbacabra', 5: 'mega_chicken', 2: 'mosstiff', 1: 'felightning' }, ace: 'scruffy' },
    { scruffy: 3, mosstiff: 3, bellybummer: 3, felightning: 3, terror_terrier: 3, quillbacabra: 3, gnollbacabra: 3 }),

  lord('Konga', 'applewhite', 'Lady Fern Applewhite', '#8fbf6a', 2,
    'Healers and thick fur. Her pets halve your attacks and outlast you, while Bleeds and Quills add up.',
    // Handicap and Laughter halve attacks, so Mosstiff's heals keep up while Gore Boar's Bleeds never wear off.
    { name: 'The Orchard', cells: { 8: 'scruffy', 7: 'bone_boar', 9: 'gnollbacabra', 3: 'mosstiff', 2: 'bellybummer' }, ace: 'mosstiff' },
    // Cream Hog takes the blow that would knock one of them out, while Quills and stuns wear you down. Hunting Fox charges all four slow specials.
    { name: 'The Dairy', cells: { 8: 'quillbacabra', 7: 'punchadillo', 9: 'terror_terrier', 4: 'cream_hog', 5: 'felightning' }, ace: 'cream_hog' },
    { cells: { 8: 'scruffy', 7: 'bone_boar', 9: 'punchadillo', 5: 'mosstiff', 4: 'cream_hog' }, ace: 'cream_hog' },
    { mosstiff: 4, cream_hog: 4, scruffy: 3, bone_boar: 3, quillbacabra: 3, terror_terrier: 3 }),

  lord('Konga', 'trotter', 'Lord Hogarth Trotter', '#c98b9b', 2,
    'Every hog in Konga in one team, hitting several pets at once. The other goes after whoever is hurt.',
    // Gore Boar, Emboar and Watthog can hit several enemies at once. Scruffy softens what hits them together, and Cream Hog keeps them going.
    { name: 'The Sounder', cells: { 8: 'scruffy', 7: 'bone_boar', 9: 'emboar', 2: 'cream_hog', 1: 'watthog' }, ace: 'bone_boar' },
    // The Mallard wounds, Gnollbacabra hunts the wounded, and Chupacabra grows with every knockout.
    { name: 'The Trough', cells: { 8: 'terror_terrier', 7: 'gnollbacabra', 9: 'famine_wolf', 5: 'mega_chicken', 2: 'mosstiff' }, ace: 'gnollbacabra' },
    { cells: { 8: 'terror_terrier', 7: 'bone_boar', 9: 'gnollbacabra', 2: 'mosstiff', 1: 'watthog' }, ace: 'bone_boar' },
    { bone_boar: 3, famine_wolf: 3, gnollbacabra: 3, mosstiff: 3, terror_terrier: 3 }),

  lord('Konga', 'bristle', 'Lord Edmund Bristle', '#a3a3a3', 2,
    'Armour and quills. One team hides two hard hitters behind two tanks, and the other makes every hit on you hurt more.',
    // The Badger covers whoever stands next to it completely, and Scruffy softens what hits them all. Hunting Fox charges both tanks' specials.
    { name: 'The Gatehouse', cells: { 8: 'ironback_badger', 7: 'scruffy', 5: 'mega_chicken', 2: 'watthog', 1: 'felightning' }, ace: 'ironback_badger' },
    // Quills on everyone, then Balto, Gore Boar and Mad Cat to make use of them. Balto pulls covered pets to the front.
    { name: 'The Thorn Hedge', cells: { 8: 'quillbacabra', 7: 'balto', 9: 'bone_boar', 5: 'wild_cat', 2: 'mosstiff' }, ace: 'balto' },
    { cells: { 8: 'ironback_badger', 7: 'quillbacabra', 9: 'bone_boar', 5: 'mega_chicken', 2: 'felightning' }, ace: 'ironback_badger' },
    { balto: 3, ironback_badger: 3, bone_boar: 3, mega_chicken: 3, watthog: 3, felightning: 3 }),

  lord('Konga', 'weathervane', 'Lady Gale Weathervane', '#7dd3fc', 2,
    'Her pets win by costing you turns: stuns, Slow and Blind in one team, and Paralyze and Shunt in the other.',
    // Punchdown gives Stun Counters to everyone, Thunder Mane slows, Solar Mane blinds, and Hunting Fox charges all their specials.
    { name: 'The Squall', cells: { 8: 'quillbacabra', 7: 'thunder_lion', 9: 'punchadillo', 4: 'solar_mane', 5: 'felightning' }, ace: 'thunder_lion' },
    // Paralyze, Shunt and a stun cost more turns than you can spare, and Mosstiff makes up for the rest behind the Badger.
    { name: 'The Cold Front', cells: { 8: 'ironback_badger', 9: 'terror_terrier', 3: 'watthog', 1: 'mosstiff', 2: 'bellybummer' }, ace: 'watthog' },
    { cells: { 8: 'terror_terrier', 7: 'thunder_lion', 9: 'punchadillo', 5: 'watthog', 2: 'felightning' }, ace: 'thunder_lion' },
    { thunder_lion: 3, watthog: 3, solar_mane: 3, terror_terrier: 3 }),

  lord('Konga', 'hollow', 'Lady Vesper Hollow', '#a78bfa', 2,
    'She keeps cats. They leap past your frontline at whoever is behind it, and Caracalamity takes several tries to bring down.',
    // Abduct carries enemies to the backline, where both cats do more damage. The tanks keep them safe while they do.
    { name: 'The Unlit Road', cells: { 8: 'ironback_badger', 7: 'scruffy', 5: 'madcap', 4: 'wild_cat', 2: 'bellybummer' }, ace: 'madcap' },
    // Gore Boar and Emboar hit whole rows, and Quills, Bleeds and burns wear everyone down together. So knockouts come close after each other, and feed Chupacabra.
    { name: 'The Wake', cells: { 8: 'quillbacabra', 7: 'bone_boar', 9: 'famine_wolf', 5: 'emboar', 2: 'cream_hog' }, ace: 'famine_wolf' },
    { cells: { 8: 'ironback_badger', 7: 'bone_boar', 5: 'madcap', 4: 'wild_cat', 2: 'cream_hog' }, ace: 'madcap' },
    { madcap: 3, wild_cat: 3, ironback_badger: 3, famine_wolf: 4, bone_boar: 3, emboar: 3, quillbacabra: 3 }),

  lord('Konga', 'cinder', 'Lord Ambrose Cinder', '#fb923c', 2,
    'Fire in one team, Bleeds and Quills in the other. The longer a fight lasts, the more they hurt.',
    // Emboar burns whole rows and Solar Mane scorches groups. Royal Grouse gives them Strength, and the Badger stands in front of it.
    { name: 'The Kiln', cells: { 8: 'ironback_badger', 7: 'emboar', 9: 'solar_mane', 5: 'royal_grouse', 2: 'mosstiff' }, ace: 'emboar' },
    // Bleeds and Quills never wear off, Watthog's lightning lands on several who have them, and Handicap and Cream Puff buy the time they need.
    { name: 'The Smoulder', cells: { 8: 'quillbacabra', 7: 'bone_boar', 5: 'watthog', 2: 'cream_hog', 1: 'bellybummer' }, ace: 'bone_boar' },
    { cells: { 8: 'quillbacabra', 7: 'emboar', 9: 'bone_boar', 5: 'royal_grouse', 2: 'cream_hog' }, ace: 'emboar' },
    { emboar: 5, solar_mane: 4, royal_grouse: 4, bone_boar: 4, ironback_badger: 3, mosstiff: 3, watthog: 3 }),

  lord('Konga', 'fang', 'Lady Rowan Fang', '#f87171', 3,
    'Everyone bites or claws. One team breaks up your formation and hunts whoever is left alone, and Cerberus leads the other.',
    // Balto, Terror Terrier and Mad Cat move enemies about. Chupacabra's special always does double damage to one standing alone.
    { name: 'The Chase', cells: { 8: 'terror_terrier', 7: 'balto', 9: 'thunder_lion', 6: 'famine_wolf', 2: 'wild_cat' }, ace: 'balto' },
    // Cerberus and Gore Boar hit two at a time, and Quills and Distracted add to every hit. Hunting Fox charges Twin Fang.
    { name: 'The Kill', cells: { 8: 'cerberus', 7: 'quillbacabra', 9: 'bone_boar', 5: 'solar_mane', 2: 'felightning' }, ace: 'cerberus' },
    { cells: { 8: 'cerberus', 7: 'quillbacabra', 9: 'balto', 5: 'wild_cat', 2: 'felightning' }, ace: 'cerberus' },
    { cerberus: 5, balto: 4 }),

  lord('Konga', 'storme', 'Lord Alaric Storme', '#38bdf8', 3,
    'Thunder Mane leads a team that stuns and slows you, and Cerberus one that keeps it safe between two tanks.',
    // Two Stunners share their Stun Counters, and Terror Terrier goes for whoever is closest to a stun. Thunder Mane adds Slow, and Watthog Paralyze.
    { name: 'The Thunderhead', cells: { 8: 'terror_terrier', 7: 'thunder_lion', 9: 'punchadillo', 1: 'watthog', 2: 'bellybummer' }, ace: 'thunder_lion' },
    // Cerberus hits hard and has the lowest defences there are: two tanks cover it, Royal Grouse gives it Strength and Block, and Hunting Fox charges it.
    { name: 'The Standard', cells: { 8: 'cerberus', 7: 'ironback_badger', 9: 'scruffy', 3: 'royal_grouse', 2: 'felightning' }, ace: 'cerberus' },
    { cells: { 8: 'ironback_badger', 7: 'cerberus', 9: 'thunder_lion', 5: 'royal_grouse', 2: 'watthog' }, ace: 'thunder_lion' },
    { thunder_lion: 5, cerberus: 5, ironback_badger: 4, scruffy: 4, terror_terrier: 4 }),

  lord('Konga', 'graves', 'Lord Magnus Graves', '#facc15', 4,
    'The champion. Hellberus and Cerberus lead one team, with a tank between them, and Thunder Mane slows you down with the other.',
    // The Badger covers both, two supports nearly double how fast they charge, Royal Grouse makes them stronger, and every knockout feeds Hellberus.
    { name: 'The Three Heads', cells: { 8: 'ironback_badger', 7: 'hellberus', 9: 'cerberus', 1: 'royal_grouse', 3: 'felightning' }, ace: 'hellberus' },
    // Stuns and Paralyze cost turns and Slow puts them last, while Bleeds go on hurting. Balto pulls covered pets to the front, where the others reach them.
    { name: 'The Long Night', cells: { 8: 'punchadillo', 7: 'thunder_lion', 9: 'balto', 5: 'bone_boar', 2: 'watthog' }, ace: 'thunder_lion' },
    { cells: { 8: 'ironback_badger', 7: 'hellberus', 9: 'thunder_lion', 5: 'royal_grouse', 1: 'felightning' }, ace: 'hellberus' },
    { hellberus: 5, cerberus: 5, thunder_lion: 5 }),
];

export const lordOf = (id) => LORDS.find((l) => l.id === id);

/** The last word of a name: Lord Barnaby Crumb is Crumb. */
export const shortName = ({ name }) => name.split(' ').at(-1);

/** Every team of every lord, weakest lord first: who you can meet in a single fight. Results are kept under `id`. */
export const LORD_TEAMS = LORDS.flatMap((lord) => lord.teams.map((team, i) => (
  { ...team, id: `${lord.id}-${i + 1}`, name: i < 2 ? team.name : `${shortName(lord)}'s Decider`, lord })));

/** All ten pets, first team first. */
export const stableOf = ({ teams }) => [teams[0], teams[1]].flatMap((team) => Object.values(team.cells));

/** Their season: every lord against every other lord twice. Your own matches are not in it. */
export const recordOf = ({ id }) => STANDINGS.lords[id];
/** Lords from the best season to the worst, as standings.js lists them. */
export const LADDER = Object.keys(STANDINGS.lords).map((id) => LORDS.find((l) => l.id === id));

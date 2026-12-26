/**
 * @file data/lords.js
 * @description The ten lords of the league, weakest first. A lord's stable is ten wild pets,
 * split into two teams of five. If a match stands at 1-1 the lord brings the decider: five
 * pets taken from both teams.
 *
 *   region   where their pets come from (regions.js). An Eldrazi lord may borrow a few from
 *            elsewhere, and keep two of a kind, one in each team: Eldrazi has only three wild pets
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
  lord('Conga', 'crumb', 'Lord Barnaby Crumb', '#d9a066', 3,
    'Picks pets for how soft they are. One team heals and blocks, and the other goes after whoever is already hurt.',
    // Hunting Fox charges three slow specials: a Block for everyone, a heal, and Stun Counters.
    { name: 'The Cuddle Pile', cells: { 8: 'scruffy', 7: 'punchadillo', 5: 'mosstiff', 2: 'milk_truck', 1: 'felightning' }, ace: 'scruffy' },
    // Quills make each of the Mallard's three hits hurt more. Gnollbacabra hunts the wounded, and Chupacabra grows with every knockout.
    { name: 'Second Breakfast', cells: { 8: 'terror_terrier', 7: 'quillbacabra', 9: 'famine_wolf', 5: 'gnollbacabra', 4: 'mega_chicken' }, ace: 'mega_chicken' },
    { cells: { 8: 'scruffy', 7: 'quillbacabra', 5: 'mega_chicken', 2: 'milk_truck', 1: 'felightning' }, ace: 'scruffy' },
    { scruffy: 4, mega_chicken: 4, terror_terrier: 4, gnollbacabra: 4 }),

  lord('Conga', 'applewhite', 'Lady Fern Applewhite', '#8fbf6a', 2,
    'Healers and thick fur. Her pets halve your attacks and outlast you, while Bleeds and Damp add up.',
    // Handicap and Laughter halve attacks, so Mosstiff's heals keep up while Gore Boar's Bleeds never wear off.
    { name: 'The Orchard', cells: { 8: 'scruffy', 7: 'bone_boar', 9: 'gnollbacabra', 5: 'mosstiff', 2: 'bellybummer' }, ace: 'mosstiff' },
    // Three tanks that punish attackers with Damp and Quills. Hunting Fox charges their slow specials.
    { name: 'The Dairy', cells: { 8: 'dragon_turtle', 7: 'quillbacabra', 9: 'punchadillo', 4: 'milk_truck', 5: 'felightning' }, ace: 'milk_truck' },
    { cells: { 8: 'dragon_turtle', 7: 'bone_boar', 9: 'gnollbacabra', 5: 'mosstiff', 4: 'milk_truck' }, ace: 'milk_truck' },
    { mosstiff: 5, milk_truck: 4, scruffy: 3, felightning: 3, dragon_turtle: 3, bone_boar: 3 }),

  lord('Conga', 'trotter', 'Lord Hogarth Trotter', '#c98b9b', 2,
    'Boars and a cow in one team, hitting several pets at once. The other goes after whoever is hurt.',
    // Gore Boar, Emboar and Watthog can hit several enemies at once, and Quills add to every hit.
    { name: 'The Sounder', cells: { 8: 'quillbacabra', 7: 'bone_boar', 9: 'emboar', 2: 'milk_truck', 1: 'watthog' }, ace: 'bone_boar' },
    // The Mallard wounds, Gnollbacabra hunts the wounded, and Chupacabra grows with every knockout.
    { name: 'The Trough', cells: { 8: 'scruffy', 7: 'gnollbacabra', 9: 'famine_wolf', 5: 'mega_chicken', 2: 'mosstiff' }, ace: 'gnollbacabra' },
    { cells: { 8: 'quillbacabra', 7: 'bone_boar', 9: 'gnollbacabra', 2: 'milk_truck', 1: 'watthog' }, ace: 'bone_boar' },
    { bone_boar: 4, gnollbacabra: 3, famine_wolf: 3, scruffy: 3, mega_chicken: 3, mosstiff: 3 }),

  lord('Conga', 'bristle', 'Lord Edmund Bristle', '#a3a3a3', 2,
    'Two tanks in every team. Whoever attacks them gets easier to hurt, and the pets behind them make use of it.',
    // Dragon Turtle's Damp lowers defences for the Mallard and Watthog. Hunting Fox charges both tanks' slow specials.
    { name: 'The Gatehouse', cells: { 8: 'dragon_turtle', 7: 'scruffy', 5: 'mega_chicken', 2: 'watthog', 1: 'felightning' }, ace: 'dragon_turtle' },
    // Quills on everyone, then Balto, Gore Boar and Mad Cat to make use of them. Balto pulls covered pets to the front.
    { name: 'The Thorn Hedge', cells: { 8: 'quillbacabra', 7: 'balto', 9: 'bone_boar', 5: 'wild_cat', 2: 'milk_truck' }, ace: 'balto' },
    { cells: { 8: 'dragon_turtle', 7: 'quillbacabra', 9: 'bone_boar', 5: 'mega_chicken', 2: 'felightning' }, ace: 'dragon_turtle' },
    { balto: 5, dragon_turtle: 4, bone_boar: 3, quillbacabra: 3, milk_truck: 3, mega_chicken: 3 }),

  lord('Conga', 'weathervane', 'Lady Gale Weathervane', '#7dd3fc', 2,
    'Her pets win by costing you turns: stuns and Slow in one team, and Paralyze and Shunt in the other.',
    // Punchdown gives Stun Counters to everyone, Thunder Mane slows whoever it bites, and Hunting Fox charges both their specials.
    { name: 'The Squall', cells: { 8: 'quillbacabra', 7: 'thunder_lion', 9: 'punchadillo', 5: 'felightning', 2: 'mosstiff' }, ace: 'thunder_lion' },
    // Paralyze, Shunt and a stun, while the Mallard's Bleeds go on hurting. Milk Truck in front is hit often, so it heals often.
    { name: 'The Cold Front', cells: { 8: 'terror_terrier', 7: 'milk_truck', 5: 'watthog', 4: 'mega_chicken', 2: 'bellybummer' }, ace: 'watthog' },
    { cells: { 8: 'terror_terrier', 7: 'thunder_lion', 9: 'punchadillo', 5: 'watthog', 2: 'felightning' }, ace: 'thunder_lion' },
    { thunder_lion: 3, watthog: 3 }),

  lord('Eldrazi', 'hollow', 'Lady Vesper Hollow', '#a78bfa', 3,
    'Curses first, then teeth. One team halves your damage while the hellhounds close in, and the other burns you down.',
    // Curses and Handicap halve damage. Rend halves an enemy's defences for all of them, and Weasel Wheeler charges the Howl and Doom Curse.
    { name: 'The Wake', cells: { 8: 'scruffy', 7: 'hellhound_physical', 5: 'necrodoodle', 2: 'bellybummer', 1: 'hellhound_affinity' }, ace: 'necrodoodle' },
    // Burns on one enemy all hurt as much as the strongest, so the Hellhound makes Emboar's hurt more too.
    { name: 'The Unlit Road', cells: { 8: 'emboar', 7: 'hellhound_physical', 5: 'gnollbacabra', 2: 'milk_truck', 1: 'hellhound_affinity' }, ace: 'hellhound_affinity' },
    { cells: { 8: 'emboar', 7: 'hellhound_physical', 5: 'necrodoodle', 2: 'bellybummer', 1: 'hellhound_affinity' }, ace: 'necrodoodle' },
    { necrodoodle: 5, hellhound_affinity: 4, emboar: 4 }),

  lord('Conga', 'cinder', 'Lord Ambrose Cinder', '#fb923c', 3,
    'Burns in one team, Bleeds and Quills in the other. The longer a fight lasts, the more they hurt.',
    // Two pets that burn whole rows. Damp lowers affinity defence for Emboar and Watthog, and Hunting Fox charges Shell Slam.
    { name: 'The Kiln', cells: { 8: 'dragon_turtle', 7: 'emboar', 5: 'felightning', 2: 'mosstiff', 1: 'watthog' }, ace: 'emboar' },
    // Bleeds and Quills never wear off, and Handicap and Milk buy the time they need.
    { name: 'The Smoulder', cells: { 8: 'quillbacabra', 7: 'bone_boar', 5: 'mega_chicken', 2: 'milk_truck', 1: 'bellybummer' }, ace: 'bone_boar' },
    { cells: { 8: 'dragon_turtle', 7: 'emboar', 9: 'bone_boar', 5: 'felightning', 2: 'milk_truck' }, ace: 'emboar' },
    { emboar: 5, dragon_turtle: 5, bone_boar: 5, milk_truck: 4, watthog: 4, mega_chicken: 4 }),

  lord('Conga', 'fang', 'Lady Rowan Fang', '#f87171', 3,
    'Nearly everyone bites. One team breaks up your formation and hunts whoever is left alone, and Cerberus leads the other.',
    // Balto, Terror Terrier and Mad Cat move enemies about. Chupacabra's special always does double damage to one standing alone.
    { name: 'The Chase', cells: { 8: 'terror_terrier', 7: 'balto', 9: 'famine_wolf', 5: 'gnollbacabra', 2: 'wild_cat' }, ace: 'balto' },
    // Cerberus, Gore Boar and the Mallard hit twice or more, and Quills and Distracted add to every hit. Hunting Fox charges Twin Fang.
    { name: 'The Kill', cells: { 8: 'cerberus', 7: 'quillbacabra', 9: 'bone_boar', 5: 'mega_chicken', 2: 'felightning' }, ace: 'cerberus' },
    { cells: { 8: 'cerberus', 7: 'quillbacabra', 9: 'balto', 5: 'wild_cat', 2: 'felightning' }, ace: 'cerberus' },
    { cerberus: 5, balto: 5, wild_cat: 4, famine_wolf: 4, bone_boar: 4, mega_chicken: 4, gnollbacabra: 4, terror_terrier: 4 }),

  lord('Conga', 'storme', 'Lord Alaric Storme', '#38bdf8', 3,
    'Thunder Mane leads a team that stuns and slows you, and Cerberus one that keeps it safe between two tanks.',
    // Two Stunners share their Stun Counters, and Terror Terrier goes for whoever is closest to a stun. Thunder Mane adds Slow, and Watthog Paralyze.
    { name: 'The Thunderhead', cells: { 8: 'terror_terrier', 7: 'thunder_lion', 9: 'punchadillo', 5: 'watthog', 2: 'bellybummer' }, ace: 'thunder_lion' },
    // Cerberus hits hard and has the lowest defences there are: two tanks cover it, Laughter halves attacks, and Hunting Fox charges it.
    { name: 'The Standard', cells: { 8: 'cerberus', 7: 'dragon_turtle', 9: 'scruffy', 5: 'gnollbacabra', 2: 'felightning' }, ace: 'cerberus' },
    { cells: { 8: 'dragon_turtle', 7: 'cerberus', 9: 'thunder_lion', 5: 'felightning', 2: 'watthog' }, ace: 'thunder_lion' },
    { thunder_lion: 5, cerberus: 5, dragon_turtle: 4, watthog: 4, scruffy: 4, terror_terrier: 4 }),

  lord('Conga', 'graves', 'Lord Magnus Graves', '#facc15', 4,
    'The champion. Hellberus and Cerberus lead one team, with a tank between them, and Thunder Mane slows you down with the other.',
    // Two supports nearly double how fast both charge, Handicap and Distracted keep them alive, and every knockout feeds Hellberus.
    { name: 'The Three Heads', cells: { 8: 'dragon_turtle', 7: 'hellberus', 9: 'cerberus', 1: 'bellybummer', 3: 'felightning' }, ace: 'hellberus' },
    // Stuns and Paralyze cost turns and Slow puts them last, while Bleeds go on hurting. Balto pulls covered pets to the front, where the others reach them.
    { name: 'The Long Night', cells: { 8: 'punchadillo', 7: 'thunder_lion', 9: 'balto', 5: 'bone_boar', 2: 'watthog' }, ace: 'thunder_lion' },
    { cells: { 8: 'dragon_turtle', 7: 'hellberus', 9: 'thunder_lion', 5: 'punchadillo', 1: 'felightning' }, ace: 'hellberus' },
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

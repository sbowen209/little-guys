/**
 * @file data/lords.js
 * @description The ten lords of the league, weakest first. A lord's stable is ten wild pets,
 * split into two teams of five. If a match stands at 1-1 the lord brings the decider: five
 * pets taken from both teams.
 *
 *   region   where their pets come from (regions.js). An Eldrazi lord may borrow a few from
 *            elsewhere, and keep two of a kind, one in each team: Eldrazi has only four
 *   level    of every pet in the stable that is not `raised`
 *   raised   { pet: level } for those that are better trained. Together they set the average level,
 *            which is the main dial for how strong a lord is. Some lords have stronger pets than
 *            others, so a higher average does not always mean a harder lord
 *   career   matches won and lost before they ever met Virgil. It should tell the truth
 *            about how good they are; tests/lords.mjs measures it
 *   teams    [first, second, decider], each { name, cells: { cell: pet }, ace }
 *
 * To change a stable, edit the two teams. The stable is read from them.
 */

const lord = (region, id, name, colour, level, [won, lost], style, first, second, decider, raised = {}) => ({
  id, name, region, colour, level, raised, career: { won, lost }, style,
  teams: [first, second, { name: 'The Decider', ...decider }].map((team) => ({ ...team, level, raised })),
});

export const LORDS = [
  lord('Conga', 'crumb', 'Lord Barnaby Crumb', '#d9a066', 3, [3, 33],
    'Picks pets for how soft they are. Few of them hit hard.',
    { name: 'The Cuddle Pile', cells: { 8: 'scruffy', 7: 'punchadillo', 5: 'mosstiff', 1: 'milk_truck', 3: 'felightning' }, ace: 'scruffy' },
    { name: 'Second Breakfast', cells: { 7: 'wild_cat', 8: 'mega_chicken', 9: 'gnollbacabra', 5: 'terror_terrier', 2: 'quillbacabra' }, ace: 'mega_chicken' },
    { cells: { 8: 'scruffy', 7: 'mega_chicken', 5: 'mosstiff', 2: 'quillbacabra', 3: 'felightning' }, ace: 'scruffy' },
    { scruffy: 4, mega_chicken: 4, wild_cat: 4, gnollbacabra: 4 }),

  lord('Conga', 'applewhite', 'Lady Fern Applewhite', '#8fbf6a', 2, [8, 28],
    'Healers and thick fur. Slow to hurt you, and slow to go down.',
    { name: 'The Orchard', cells: { 8: 'scruffy', 7: 'famine_wolf', 5: 'mosstiff', 2: 'quillbacabra', 1: 'felightning' }, ace: 'mosstiff' },
    { name: 'The Dairy', cells: { 8: 'dragon_turtle', 9: 'punchadillo', 7: 'gnollbacabra', 5: 'bone_boar', 2: 'milk_truck' }, ace: 'milk_truck' },
    { cells: { 8: 'dragon_turtle', 7: 'scruffy', 5: 'mosstiff', 2: 'milk_truck', 1: 'felightning' }, ace: 'milk_truck' },
    { mosstiff: 5, milk_truck: 4, scruffy: 3, felightning: 3, dragon_turtle: 3, bone_boar: 3 }),

  lord('Conga', 'trotter', 'Lord Hogarth Trotter', '#c98b9b', 3, [12, 24],
    'Boars, boars and a cow. Straight at you, every time.',
    { name: 'The Sounder', cells: { 8: 'bone_boar', 7: 'scruffy', 9: 'punchadillo', 5: 'milk_truck', 3: 'emboar' }, ace: 'bone_boar' },
    { name: 'The Trough', cells: { 8: 'gnollbacabra', 7: 'famine_wolf', 5: 'mosstiff', 2: 'quillbacabra', 1: 'watthog' }, ace: 'gnollbacabra' },
    { cells: { 8: 'bone_boar', 7: 'scruffy', 9: 'gnollbacabra', 2: 'milk_truck', 1: 'quillbacabra' }, ace: 'bone_boar' },
    { bone_boar: 4, gnollbacabra: 4 }),

  lord('Conga', 'bristle', 'Lord Edmund Bristle', '#a3a3a3', 2, [16, 20],
    'Tanks in every team, and something sharp behind them.',
    { name: 'The Gatehouse', cells: { 8: 'dragon_turtle', 7: 'scruffy', 5: 'mega_chicken', 1: 'mosstiff', 3: 'watthog' }, ace: 'dragon_turtle' },
    { name: 'The Thorn Hedge', cells: { 8: 'balto', 9: 'bone_boar', 7: 'terror_terrier', 2: 'quillbacabra', 1: 'milk_truck' }, ace: 'balto' },
    { cells: { 8: 'dragon_turtle', 7: 'scruffy', 9: 'bone_boar', 2: 'quillbacabra', 5: 'mega_chicken' }, ace: 'dragon_turtle' },
    { balto: 5, dragon_turtle: 4, bone_boar: 3, quillbacabra: 3, milk_truck: 3, mega_chicken: 3 }),

  lord('Conga', 'weathervane', 'Lady Gale Weathervane', '#7dd3fc', 2, [19, 17],
    'Lightning from the back row, and stuns when you get close.',
    { name: 'The Squall', cells: { 8: 'thunder_lion', 7: 'famine_wolf', 5: 'felightning', 1: 'quillbacabra', 3: 'mosstiff' }, ace: 'thunder_lion' },
    { name: 'The Cold Front', cells: { 8: 'bone_boar', 9: 'terror_terrier', 7: 'punchadillo', 1: 'watthog', 5: 'mega_chicken' }, ace: 'terror_terrier' },
    { cells: { 8: 'thunder_lion', 7: 'terror_terrier', 9: 'punchadillo', 1: 'quillbacabra', 5: 'felightning' }, ace: 'thunder_lion' },
    { thunder_lion: 4, terror_terrier: 4, bone_boar: 3, mega_chicken: 3 }),

  lord('Eldrazi', 'hollow', 'Lady Vesper Hollow', '#a78bfa', 2, [22, 14],
    'Curses first, then teeth. Her pets halve your damage while the hellhounds close in.',
    { name: 'The Wake', cells: { 8: 'famine_wolf', 7: 'hellhound_physical', 5: 'necrodoodle', 2: 'bellybummer', 1: 'hellhound_affinity' }, ace: 'necrodoodle' },
    { name: 'The Unlit Road', cells: { 8: 'scruffy', 7: 'hellhound_physical', 5: 'mosstiff', 2: 'hellhound_affinity', 1: 'bellybummer' }, ace: 'hellhound_affinity' },
    { cells: { 8: 'scruffy', 7: 'hellhound_physical', 5: 'necrodoodle', 2: 'bellybummer', 1: 'hellhound_affinity' }, ace: 'necrodoodle' },
    { necrodoodle: 5, hellhound_affinity: 4, hellhound_physical: 3, bellybummer: 3, scruffy: 3 }),

  lord('Conga', 'cinder', 'Lord Ambrose Cinder', '#fb923c', 2, [25, 11],
    'Burns from Emboar and Dragon Turtle, and hard hitters to finish the job.',
    { name: 'The Kiln', cells: { 8: 'scruffy', 7: 'mega_chicken', 5: 'mosstiff', 3: 'emboar', 1: 'felightning' }, ace: 'emboar' },
    { name: 'The Smoulder', cells: { 8: 'dragon_turtle', 7: 'wild_cat', 9: 'balto', 1: 'quillbacabra', 2: 'milk_truck' }, ace: 'dragon_turtle' },
    { cells: { 8: 'dragon_turtle', 7: 'balto', 9: 'wild_cat', 1: 'felightning', 3: 'emboar' }, ace: 'emboar' },
    { emboar: 4, dragon_turtle: 4, mega_chicken: 4, scruffy: 3, mosstiff: 3, quillbacabra: 3, milk_truck: 3, wild_cat: 3 }),

  lord('Conga', 'fang', 'Lady Rowan Fang', '#f87171', 3, [28, 8],
    'Nearly everyone bites, and they come straight at you.',
    { name: 'The Chase', cells: { 7: 'wild_cat', 8: 'balto', 9: 'mega_chicken', 5: 'scruffy', 4: 'famine_wolf' }, ace: 'balto' },
    { name: 'The Kill', cells: { 5: 'cerberus', 8: 'bone_boar', 7: 'gnollbacabra', 9: 'terror_terrier', 2: 'mosstiff' }, ace: 'cerberus' },
    { cells: { 5: 'cerberus', 8: 'balto', 7: 'wild_cat', 9: 'mega_chicken', 2: 'mosstiff' }, ace: 'cerberus' },
    { cerberus: 5, balto: 5, wild_cat: 4, famine_wolf: 4, bone_boar: 4, mega_chicken: 4, gnollbacabra: 4, mosstiff: 4 }),

  lord('Conga', 'storme', 'Lord Alaric Storme', '#38bdf8', 3, [31, 5],
    'Thunder Lion leads one team and Cerberus the other. Neither has a weak spot.',
    { name: 'The Thunderhead', cells: { 8: 'thunder_lion', 7: 'mega_chicken', 9: 'scruffy', 1: 'felightning', 3: 'quillbacabra' }, ace: 'thunder_lion' },
    { name: 'The Standard', cells: { 5: 'cerberus', 8: 'bone_boar', 7: 'balto', 9: 'terror_terrier', 2: 'mosstiff' }, ace: 'cerberus' },
    { cells: { 5: 'cerberus', 8: 'thunder_lion', 7: 'balto', 2: 'quillbacabra', 1: 'mosstiff' }, ace: 'thunder_lion' },
    { thunder_lion: 5, cerberus: 5, mega_chicken: 4, balto: 4, scruffy: 4, bone_boar: 4 }),

  lord('Eldrazi', 'graves', 'Lord Magnus Graves', '#facc15', 4, [35, 1],
    'The champion. Hellhounds and curses in both teams, and Hellberus to lead them.',
    { name: 'The Three Heads', cells: { 5: 'hellberus', 8: 'hellhound_physical', 4: 'bellybummer', 2: 'necrodoodle', 6: 'hellhound_affinity' }, ace: 'hellberus' },
    { name: 'The Long Night', cells: { 8: 'thunder_lion', 7: 'hellhound_physical', 9: 'terror_terrier', 2: 'necrodoodle', 1: 'hellhound_affinity' }, ace: 'hellhound_affinity' },
    { cells: { 5: 'hellberus', 8: 'thunder_lion', 4: 'hellhound_physical', 2: 'necrodoodle', 6: 'hellhound_affinity' }, ace: 'hellberus' },
    { hellberus: 5, hellhound_affinity: 5 }),
];

export const lordOf = (id) => LORDS.find((l) => l.id === id);

/** The last word of a name: Lord Barnaby Crumb is Crumb. */
export const shortName = ({ name }) => name.split(' ').at(-1);

/** Every team of every lord, weakest lord first: who you can meet in a single fight. Results are kept under `id`. */
export const LORD_TEAMS = LORDS.flatMap((lord) => lord.teams.map((team, i) => (
  { ...team, id: `${lord.id}-${i + 1}`, name: i < 2 ? team.name : `${shortName(lord)}'s Decider`, lord })));

/** All ten pets, first team first. */
export const stableOf = ({ teams }) => [teams[0], teams[1]].flatMap((team) => Object.values(team.cells));

/** Their career, plus every match against you. `results` is { lordId: { won, fought } }, counted from your side. */
export const recordOf = ({ id, career }, results) => {
  const { won = 0, fought = 0 } = results[id] ?? {};
  return { won: career.won + fought - won, lost: career.lost + won };
};

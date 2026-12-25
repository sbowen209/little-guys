/**
 * @file data/lords.js
 * @description The ten lords of the league, weakest first. A lord's stable is ten wild
 * pets, split into two teams of five. If a match stands at 1-1 the lord brings the
 * decider: five pets taken from both teams.
 *
 *   level    of every pet in the stable. The main dial for how strong a lord is
 *   career   matches won and lost before they ever met Virgil. It should tell the truth
 *            about how good they are; tests/lords.mjs measures it
 *   teams    [first, second, decider], each { name, cells: { cell: pet }, ace }
 *
 * To change a stable, edit the two teams. The stable is read from them.
 */

const lord = (id, name, colour, level, [won, lost], style, first, second, decider) => ({
  id, name, colour, level, career: { won, lost }, style,
  teams: [first, second, { name: 'The Decider', ...decider }].map((team) => ({ ...team, level })),
});

export const LORDS = [
  lord('crumb', 'Lord Barnaby Crumb', '#d9a066', 2, [3, 33],
    'Picks pets for how soft they are. Few of them hit hard.',
    { name: 'The Cuddle Pile', cells: { 7: 'mosstiff', 8: 'scruffy', 5: 'bellybummer', 3: 'felightning', 1: 'milk_truck' }, ace: 'scruffy' },
    { name: 'Second Breakfast', cells: { 9: 'emboar', 8: 'punchadillo', 4: 'quillbacabra', 2: 'famine_wolf', 1: 'watthog' }, ace: 'watthog' },
    { cells: { 8: 'scruffy', 7: 'punchadillo', 5: 'mosstiff', 1: 'watthog', 3: 'emboar' }, ace: 'scruffy' }),

  lord('applewhite', 'Lady Fern Applewhite', '#8fbf6a', 4, [8, 28],
    'Healers and thick fur. Slow to hurt you, and slow to go down.',
    { name: 'The Orchard', cells: { 8: 'scruffy', 5: 'mosstiff', 7: 'famine_wolf', 2: 'quillbacabra', 1: 'felightning' }, ace: 'mosstiff' },
    { name: 'The Dairy', cells: { 8: 'dragon_turtle', 9: 'punchadillo', 2: 'milk_truck', 1: 'bellybummer', 6: 'emboar' }, ace: 'milk_truck' },
    { cells: { 8: 'dragon_turtle', 7: 'scruffy', 5: 'mosstiff', 2: 'milk_truck', 3: 'emboar' }, ace: 'milk_truck' }),

  lord('trotter', 'Lord Hogarth Trotter', '#c98b9b', 2, [12, 24],
    'Boars, boars and a cow. Straight at you, every time.',
    { name: 'The Sounder', cells: { 8: 'bone_boar', 7: 'scruffy', 1: 'watthog', 3: 'emboar', 5: 'milk_truck' }, ace: 'bone_boar' },
    { name: 'The Trough', cells: { 9: 'punchadillo', 8: 'famine_wolf', 7: 'gnollbacabra', 5: 'mosstiff', 2: 'bellybummer' }, ace: 'gnollbacabra' },
    { cells: { 8: 'bone_boar', 7: 'scruffy', 9: 'gnollbacabra', 1: 'watthog', 3: 'emboar' }, ace: 'bone_boar' }),

  lord('bristle', 'Lord Edmund Bristle', '#a3a3a3', 4, [16, 20],
    'Two walls in every team, and something sharp behind them.',
    { name: 'The Gatehouse', cells: { 8: 'dragon_turtle', 7: 'scruffy', 5: 'mosstiff', 1: 'necrodoodle', 3: 'watthog' }, ace: 'dragon_turtle' },
    { name: 'The Thorn Hedge', cells: { 8: 'balto', 9: 'punchadillo', 2: 'quillbacabra', 1: 'milk_truck', 6: 'emboar' }, ace: 'quillbacabra' },
    { cells: { 8: 'dragon_turtle', 7: 'scruffy', 9: 'balto', 2: 'quillbacabra', 5: 'necrodoodle' }, ace: 'dragon_turtle' }),

  lord('weathervane', 'Lady Gale Weathervane', '#7dd3fc', 3, [19, 17],
    'Lightning from the back row, and stuns when you get close.',
    { name: 'The Squall', cells: { 8: 'thunder_lion', 5: 'felightning', 1: 'watthog', 3: 'mosstiff', 7: 'punchadillo' }, ace: 'thunder_lion' },
    { name: 'The Cold Front', cells: { 8: 'dragon_turtle', 9: 'terror_terrier', 1: 'quillbacabra', 2: 'bellybummer', 7: 'mega_chicken' }, ace: 'terror_terrier' },
    { cells: { 8: 'thunder_lion', 7: 'terror_terrier', 9: 'mega_chicken', 1: 'watthog', 5: 'felightning' }, ace: 'thunder_lion' }),

  lord('hollow', 'Lady Vesper Hollow', '#a78bfa', 5, [22, 14],
    'Curses first, then teeth. Your damage halves before you notice.',
    { name: 'The Wake', cells: { 8: 'bone_boar', 5: 'necrodoodle', 2: 'mosstiff', 7: 'terror_terrier', 1: 'bellybummer' }, ace: 'necrodoodle' },
    { name: 'The Unlit Road', cells: { 8: 'scruffy', 7: 'hellhound_physical', 2: 'hellhound_affinity', 4: 'felightning', 9: 'gnollbacabra' }, ace: 'hellhound_affinity' },
    { cells: { 8: 'bone_boar', 7: 'hellhound_physical', 5: 'necrodoodle', 2: 'hellhound_affinity', 9: 'terror_terrier' }, ace: 'necrodoodle' }),

  lord('cinder', 'Lord Ambrose Cinder', '#fb923c', 4, [25, 11],
    'Sets the whole grid alight and lets the burns finish it.',
    { name: 'The Kiln', cells: { 8: 'dragon_turtle', 7: 'wild_cat', 2: 'hellhound_affinity', 3: 'emboar', 5: 'milk_truck' }, ace: 'hellhound_affinity' },
    { name: 'The Smoulder', cells: { 8: 'hellhound_physical', 9: 'famine_wolf', 2: 'necrodoodle', 1: 'watthog', 3: 'quillbacabra' }, ace: 'hellhound_physical' },
    { cells: { 8: 'dragon_turtle', 7: 'wild_cat', 9: 'hellhound_physical', 2: 'hellhound_affinity', 3: 'emboar' }, ace: 'hellhound_affinity' }),

  lord('fang', 'Lady Rowan Fang', '#f87171', 5, [28, 8],
    'Nearly everyone bites, and they come straight at you.',
    { name: 'The Chase', cells: { 7: 'wild_cat', 8: 'balto', 9: 'mega_chicken', 5: 'felightning', 4: 'famine_wolf' }, ace: 'wild_cat' },
    { name: 'The Kill', cells: { 7: 'hellhound_physical', 8: 'bone_boar', 9: 'gnollbacabra', 5: 'mosstiff', 4: 'terror_terrier' }, ace: 'hellhound_physical' },
    { cells: { 7: 'wild_cat', 8: 'balto', 9: 'mega_chicken', 5: 'gnollbacabra', 4: 'hellhound_physical' }, ace: 'wild_cat' }),

  lord('storme', 'Lord Alaric Storme', '#38bdf8', 5, [31, 5],
    'A bit of everything, all of it well drilled. No weak team to aim for.',
    { name: 'The Thunderhead', cells: { 8: 'thunder_lion', 7: 'mega_chicken', 1: 'watthog', 5: 'necrodoodle', 2: 'quillbacabra' }, ace: 'thunder_lion' },
    { name: 'The Standard', cells: { 8: 'balto', 9: 'terror_terrier', 2: 'hellhound_affinity', 7: 'dragon_turtle', 5: 'mosstiff' }, ace: 'balto' },
    { cells: { 8: 'thunder_lion', 7: 'mega_chicken', 9: 'balto', 5: 'necrodoodle', 2: 'hellhound_affinity' }, ace: 'thunder_lion' }),

  lord('graves', 'Lord Magnus Graves', '#facc15', 6, [35, 1],
    'The champion. Cerberus leads the first team, and the second is no easier.',
    { name: 'The Three Heads', cells: { 5: 'cerberus', 8: 'terror_terrier', 4: 'hellhound_physical', 2: 'hellhound_affinity', 6: 'milk_truck' }, ace: 'cerberus' },
    { name: 'The Long Night', cells: { 8: 'thunder_lion', 7: 'wild_cat', 9: 'mega_chicken', 5: 'necrodoodle', 2: 'dragon_turtle' }, ace: 'thunder_lion' },
    { cells: { 5: 'cerberus', 8: 'wild_cat', 4: 'hellhound_physical', 2: 'hellhound_affinity', 6: 'thunder_lion' }, ace: 'cerberus' }),
];

export const lordOf = (id) => LORDS.find((l) => l.id === id);

/** All ten pets, first team first. */
export const stableOf = ({ teams }) => [teams[0], teams[1]].flatMap((team) => Object.values(team.cells));

/** Their career, plus every match against you. `results` is { lordId: { won, fought } }, counted from your side. */
export const recordOf = ({ id, career }, results) => {
  const { won = 0, fought = 0 } = results[id] ?? {};
  return { won: career.won + fought - won, lost: career.lost + won };
};

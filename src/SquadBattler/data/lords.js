/**
 * @file data/lords.js
 * @description The ten lords of the league, weakest first. Every one of them is from Konga, and brings ten Kongan pets in
 * two teams of five. If a match stands at 1-1 the lord brings the decider: five pets taken from both teams.
 *
 *   first team    an idea of its own, led by an ordinary pet
 *   second team   built round the lord's variant, which is its Ace and is on the lord's banner (faceOf). Lord Storme has
 *                 Cockatrice instead of one. No variant is with two lords
 *   decider       the best of both: the variant as the Ace, the Ace of the first team, and three more
 *
 * How they stand. Every team is the same on both sides of the middle row, with two pets that belong together facing each
 * other across it. A Tank stands where it covers whoever is frail, and Healers and Supports have somebody in front of them.
 * adviceFor (rules/builder.js) says so when one does not, and tests/layouts.mjs looks for the best way that also looks good.
 *
 * Mostly five different pets. A double is the exception (the owner): Crumb's ducks, Bristle's badgers, Lady Hollow's cats and
 * boars, and the champion's two Cerberus. The first lords have mostly pets of tier C and D, and it climbs from there.
 *
 * All ten are a Lord or a Lady (the owner), and each goes by one name. An `id` is still the first name they had.
 *
 *   region   where their pets come from (regions.js)
 *   colour   of the banner. It is chosen so that whoever is on it stands out
 *   level    of every pet in the stable that is not `raised`
 *   raised   { pet: level } for those that are better trained, all of that pet. Together they set the average level,
 *            which is the main dial for how strong a lord is. Some lords have stronger pets than
 *            others, so a higher average does not always mean a harder lord
 *   teams    [first, second, decider], each { name, cells: { cell: pet }, ace }. With several of the Ace's kind it is
 *            the one furthest in front, and then the one nearest the middle (aceCellOf in rules/formation.js)
 *
 * The line above each team says why its pets fit together.
 *
 * To change a stable, edit the two teams. The stable is read from them.
 *
 * All of it can be changed in the game too (ui/LordEditor.jsx). ORIGINALS is what stands here, and LORDS, LORD_TEAMS and LADDER
 * are what the game goes by: the same, with those edits in it. They are replaced as a whole by applyEdits, so read them
 * when you need them and keep no copy. The tests and the measuring tools have no edits.
 */

import { ENEMIES } from './enemies.js';
import { STANDINGS } from './standings.js';

/** Change this when the lords get new teams. Whoever edited the old ones is asked whether to keep theirs (useWorkshop.js). */
export const EDITION = 2;

const lord = (region, id, name, colour, level, style, first, second, decider, raised = {}) => ({
  id, name, region, colour, level, raised, style,
  teams: [first, second, { name: 'The Decider', ...decider }].map((team) => ({ ...team, level, raised })),
});

export const ORIGINALS = [
  lord('Konga', 'crumb', 'Lord Crumb', '#f2c230', 1,
    'Feeds the ducks, and takes in every stray that follows him home. One duck came back from the dark, and the others follow it.',
    // Every stray he ever fed. Scruffy stands in the middle where it covers both beside it, and the two that bite are out of reach behind them.
    { name: 'The Cuddle Pile', cells: { 8: 'scruffy', 7: 'felightning', 9: 'mosstiff', 4: 'terror_terrier', 6: 'gnollbacabra' }, ace: 'scruffy' },
    // Darkwing leads the flight, safe between Clay Pigeon and Weasler. The Pigeon draws fire away from the two ducks at its sides, and Weasler charges three specials.
    { name: 'The Duck Pond', cells: { 8: 'clay_pigeon', 7: 'mega_chicken', 9: 'mega_chicken', 5: 'darkwing_duck', 2: 'bellybummer' }, ace: 'darkwing_duck' },
    { cells: { 8: 'scruffy', 7: 'mega_chicken', 9: 'mega_chicken', 5: 'darkwing_duck', 2: 'mosstiff' }, ace: 'darkwing_duck' },
    { scruffy: 3, darkwing_duck: 3, mosstiff: 2, felightning: 2, terror_terrier: 2, gnollbacabra: 2, mega_chicken: 2 }),

  lord('Konga', 'applewhite', 'Lady Applewhite', '#8ccf5f', 1,
    'Opens her garden to every animal that likes it there. Everyone dotes on Cupig, and while they do, the others help themselves.',
    // A hedge of quills with a stunner on either side, who share their Stun Counters. Moss and foxfire keep to the shade behind them.
    { name: 'The Orchard', cells: { 8: 'quillbacabra', 7: 'punchadillo', 9: 'jackalope', 4: 'mosstiff', 6: 'felightning' }, ace: 'quillbacabra' },
    // Nobody can leave Cupig alone, sitting at the back where everyone can see it, and Clay Pigeon has the rest of them. That leaves two spotted thieves free to rob them.
    { name: 'Cream Supreme', cells: { 2: 'cupig', 4: 'wild_cat', 6: 'gnollbacabra', 1: 'clay_pigeon', 3: 'bellybummer' }, ace: 'cupig' },
    { cells: { 8: 'quillbacabra', 7: 'wild_cat', 9: 'jackalope', 4: 'cupig', 6: 'bellybummer' }, ace: 'cupig' },
    { quillbacabra: 3, jackalope: 3, cupig: 2, punchadillo: 2, mosstiff: 2, felightning: 2, wild_cat: 2, gnollbacabra: 2 }),

  lord('Konga', 'trotter', 'Lord Fallow', '#a8613a', 1,
    'Runs the hunting grounds. By day there is game of every kind, and by night he lets the cabras out of their cave.',
    // Hare, boar, duck, fox and pigeon: everything the lords like to hunt. Clay Pigeon is used to being shot at, and covers the hare.
    { name: 'The Game Reserve', cells: { 8: 'jackalope', 7: 'bone_boar', 9: 'clay_pigeon', 4: 'mega_chicken', 6: 'felightning' }, ace: 'jackalope' },
    // One of every bacabra there is. Quills make each blow hurt more, two lean hunters wait behind them, and Cavacabra swings from the back of the cave, where it cannot hit a friend.
    { name: 'The Cabra Clan', cells: { 2: 'cavacabra', 4: 'famine_wolf', 6: 'gnollbacabra', 7: 'quillbacabra', 9: 'mosstiff' }, ace: 'cavacabra' },
    { cells: { 8: 'quillbacabra', 7: 'bone_boar', 9: 'jackalope', 4: 'cavacabra', 6: 'mosstiff' }, ace: 'cavacabra' },
    { jackalope: 3, cavacabra: 2, bone_boar: 2, clay_pigeon: 2, mega_chicken: 2, felightning: 2, quillbacabra: 2, famine_wolf: 2, gnollbacabra: 2 }),

  lord('Konga', 'bristle', 'Lord Bristle', '#93a5ba', 1,
    'Trusts armour and nothing else. Three badgers guard his burrow, and the fourth one keeps the honey.',
    // Jackalope in the middle of the burrow, with a badger on three sides: nobody can pick it while one of them stands, and it gets faster all the while. Mosstiff has the back door.
    { name: 'The Sett', cells: { 8: 'ironback_badger', 4: 'ironback_badger', 6: 'ironback_badger', 5: 'jackalope', 2: 'mosstiff' }, ace: 'ironback_badger' },
    // Whoever comes over to hit them wades through honey first, and gets stickier every time. The honey lasts as long as its keeper, so the Badger has the back, behind Balto and two stunners who share their Stun Counters.
    { name: 'The Honey Pot', cells: { 2: 'honey_badger', 4: 'punchadillo', 6: 'terror_terrier', 8: 'balto', 5: 'mosstiff' }, ace: 'honey_badger' },
    { cells: { 2: 'honey_badger', 4: 'ironback_badger', 6: 'ironback_badger', 5: 'jackalope', 8: 'balto' }, ace: 'honey_badger' },
    { jackalope: 3, honey_badger: 2, ironback_badger: 2, mosstiff: 2, balto: 2 }),

  lord('Konga', 'weathervane', 'Lady Weathervane', '#2f86e0', 1,
    'Reads the sky. Her first team is sun and thunder at once, and when the snow comes she sends the sled.',
    // Thunder on one side and sun on the other. The Peacock gets everyone to their specials sooner, and Clay Pigeon keeps the storm off Watthog.
    { name: 'Sun and Thunder', cells: { 8: 'clay_pigeon', 4: 'thunder_lion', 6: 'solar_mane', 5: 'watthog', 2: 'stellar_peacock' }, ace: 'thunder_lion' },
    // Two dogs pull out in front, and Ice Mane rides behind them between Scruffy and Weasler. Whoever is Slowed freezes, and whoever is not gets stunned or shunted.
    { name: 'The Sled Team', cells: { 7: 'balto', 9: 'terror_terrier', 2: 'ice_mane', 1: 'bellybummer', 3: 'scruffy' }, ace: 'ice_mane' },
    { cells: { 8: 'scruffy', 4: 'thunder_lion', 6: 'solar_mane', 5: 'stellar_peacock', 2: 'ice_mane' }, ace: 'ice_mane' },
    { thunder_lion: 3, ice_mane: 2, solar_mane: 2, watthog: 2 }),

  lord('Konga', 'hollow', 'Lady Hollow', '#9b3f8f', 1,
    'Mad Puss and four Mad Cats live in her house. On the road outside, foxfire leads travellers astray and boars wait in the dark.',
    // Two boars charge out of the dark on either side of the quills, which make every one of their many blows hurt more. The fox and Weasler stay out of sight.
    { name: 'The Unlit Road', cells: { 8: 'quillbacabra', 7: 'bone_boar', 9: 'bone_boar', 4: 'felightning', 6: 'bellybummer' }, ace: 'bone_boar' },
    // Nothing but cats, all of them after your backline. Mad Puss sits in the middle, with a cat on every side.
    { name: 'The House of Cats', cells: { 5: 'madcap', 8: 'wild_cat', 4: 'wild_cat', 6: 'wild_cat', 2: 'wild_cat' }, ace: 'madcap' },
    { cells: { 5: 'madcap', 4: 'bone_boar', 6: 'quillbacabra', 1: 'wild_cat', 3: 'wild_cat' }, ace: 'madcap' },
    { bone_boar: 3, madcap: 2, quillbacabra: 2, felightning: 2, bellybummer: 2 }),

  lord('Konga', 'cinder', 'Lord Cinder', '#ee7320', 1,
    'Whatever he keeps, there is fire under it. One team comes straight out of the kiln, and the other is every hog he has.',
    // Fire on both flanks, and clay in front, where it draws the first blows. Royal Grouse stands safe in the middle and arms them all, and the fox leads blows astray.
    { name: 'The Kiln', cells: { 8: 'clay_pigeon', 4: 'solar_mane', 6: 'cerberus', 5: 'royal_grouse', 2: 'felightning' }, ace: 'cerberus' },
    // One of each hog. Man Boar Pig has the front and throws whoever is behind it, Cream Hog looks after them all, and Watthog strikes from the back.
    { name: 'The Hog Roast', cells: { 8: 'man_boar_pig', 4: 'emboar', 6: 'bone_boar', 5: 'cream_hog', 2: 'watthog' }, ace: 'man_boar_pig' },
    { cells: { 8: 'man_boar_pig', 7: 'cerberus', 9: 'emboar', 5: 'cream_hog', 2: 'clay_pigeon' }, ace: 'man_boar_pig' },
    { man_boar_pig: 3, cerberus: 3, emboar: 3, solar_mane: 2, royal_grouse: 2, bone_boar: 2, cream_hog: 2 }),

  lord('Konga', 'fang', 'Lady Fang', '#22b8a6', 2,
    'Breeds hounds, and can tell you the family tree of each of them. Her other team is a fox hunt, and the fox is in charge.',
    // Five hounds of one family. Scruffy has the front, Mosstiff keeps to the middle where it reaches everyone, and Cerberus waits at the back, since it cannot take much.
    { name: 'The Bloodline', cells: { 8: 'scruffy', 4: 'balto', 6: 'terror_terrier', 5: 'mosstiff', 2: 'cerberus' }, ace: 'balto' },
    // Two foxes, and nobody can hit either of them. Those who try hit a friend, and the Badger has the rest.
    { name: 'The Fox and the Hounds', cells: { 8: 'ironback_badger', 7: 'balto', 9: 'jackalope', 5: 'foxy', 2: 'felightning' }, ace: 'foxy' },
    { cells: { 8: 'ironback_badger', 4: 'balto', 6: 'cerberus', 5: 'mosstiff', 2: 'foxy' }, ace: 'foxy' },
    { foxy: 3, balto: 3, cerberus: 3, ironback_badger: 3, jackalope: 3 }),

  lord('Konga', 'storme', 'Lord Storme', '#8f7df0', 2,
    'Owns the sky and everything in it. One team is the storm, and the other is every bird that can fly through it.',
    // The Badger is the lightning rod. Thunder on one side, a hound that always goes first on the other, and Watthog safe behind them.
    { name: 'The Thunderhead', cells: { 8: 'ironback_badger', 4: 'thunder_lion', 6: 'balto', 5: 'watthog', 2: 'cream_hog' }, ace: 'watthog' },
    // Every bird in Konga, in formation. Clay Pigeon covers the two beside it, Royal Grouse arms them all from behind, and the Peacock charges them.
    { name: 'The Royal Flight', cells: { 5: 'clay_pigeon', 4: 'cockatrice', 6: 'mega_chicken', 1: 'stellar_peacock', 3: 'royal_grouse' }, ace: 'cockatrice' },
    { cells: { 8: 'ironback_badger', 1: 'cockatrice', 3: 'thunder_lion', 5: 'watthog', 2: 'royal_grouse' }, ace: 'cockatrice' },
    { cockatrice: 4, mega_chicken: 4, stellar_peacock: 4, watthog: 3, thunder_lion: 3, balto: 3, clay_pigeon: 3, royal_grouse: 3 }),

  lord('Konga', 'graves', 'Lord Arshfec', '#d93a2b', 3,
    'The champion. Two Cerberus guard the gates, Hellberus collects the toll, and if it comes to a third game he brings all three.',
    // A Cerberus at either gate and a Badger to cover them both. Royal Grouse makes them stronger, and the Peacock gets them to Twin Fang sooner.
    { name: 'The Two Gates', cells: { 8: 'ironback_badger', 7: 'cerberus', 9: 'cerberus', 5: 'royal_grouse', 2: 'stellar_peacock' }, ace: 'cerberus' },
    // Every knockout on either side feeds Hellberus, and two boars see to it that they come. The quills make each of their many blows hurt more, and Cockatrice turns enemies to stone.
    { name: 'The Toll', cells: { 8: 'quillbacabra', 7: 'bone_boar', 9: 'emboar', 5: 'hellberus', 2: 'cockatrice' }, ace: 'hellberus' },
    { cells: { 7: 'cerberus', 9: 'cerberus', 5: 'hellberus', 4: 'royal_grouse', 6: 'cockatrice' }, ace: 'hellberus' },
    { hellberus: 4, cerberus: 4, cockatrice: 4 }),
];

/** The name without a title: Lord Arshfec is Arshfec. */
export const shortName = ({ name }) => name.split(' ').at(-1);

const teamsOf = (lords) => lords.flatMap((lord) => lord.teams.map((team, i) => (
  { ...team, id: `${lord.id}-${i + 1}`, name: i < 2 ? team.name : `${shortName(lord)}'s Decider`, lord })));
/** Lords from the best season to the worst, as standings.js lists them. */
const ladderOf = (lords) => Object.keys(STANDINGS.lords).map((id) => lords.find((l) => l.id === id));

/** The league as it is played, weakest lord first. */
export let LORDS = ORIGINALS;
/** Every team of every lord, weakest lord first: who you can meet in a single fight. Results are kept under `id`. */
export let LORD_TEAMS = teamsOf(LORDS);
export let LADDER = ladderOf(LORDS);

/** Puts these edits in the league: { lordId: lord }, see rules/builder.js. Whoever is not among them is as they were. */
export const applyEdits = (edits) => {
  LORDS = ORIGINALS.map((lord) => {
    const own = edits[lord.id];
    return own ? { ...lord, ...own, edited: true, teams: own.teams.map((team, i) => ({ ...team, name: team.name || lord.teams[i].name, level: own.level, raised: own.raised })) } : lord;
  });
  LORD_TEAMS = teamsOf(LORDS);
  LADDER = ladderOf(LORDS);
};

export const lordOf = (id) => LORDS.find((l) => l.id === id);

/** Who is on a lord's banner: the variant their second team is built round, or whoever leads that team. An edited lord can have it elsewhere. */
export const faceOf = ({ teams: [first, second, decider] }) => [second, first, decider].map(({ ace }) => ace).find((id) => ENEMIES[id]?.variantOf) ?? second.ace ?? first.ace;

/** All ten pets, first team first. */
export const stableOf = ({ teams }) => [teams[0], teams[1]].flatMap((team) => Object.values(team.cells));

/** Their season: every lord against every other lord twice. Your own matches are not in it. */
export const recordOf = ({ id }) => STANDINGS.lords[id];

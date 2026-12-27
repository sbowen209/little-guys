/**
 * @file data/lords.js
 * @description The ten lords of the league, weakest first. Every one of them is from Konga, and brings ten Kongan pets in
 * two teams of five. If a match stands at 1-1 the lord brings the decider: five pets taken from both teams.
 *
 * Every team is built round one idea, mostly with five different pets. A double is the exception (the owner): Crumb's ducks and
 * Scruffies, Lady Hollow's cats, the three badgers and the champion's two Cerberus. The first lords have mostly pets of tier C and
 * D, and it climbs from there. Each variant belongs to one lord and is always the Ace: Mad Puss is Lady Hollow's, Foxy
 * Lady Fang's, Cupig Lord Storme's and Hellberus the champion's.
 *
 * Everyone goes by one name, and only the strongest five are really a Lord or a Lady (the owner). The code calls all ten lords,
 * and the screen never does. An `id` is still the first name they had.
 *
 *   region   where their pets come from (regions.js)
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

import { STANDINGS } from './standings.js';

const lord = (region, id, name, colour, level, style, first, second, decider, raised = {}) => ({
  id, name, region, colour, level, raised, style,
  teams: [first, second, { name: 'The Decider', ...decider }].map((team) => ({ ...team, level, raised })),
});

/*
 * A first guess of 2026-12-27: neither the teams nor the levels have been measured yet.
 */
export const ORIGINALS = [
  lord('Konga', 'crumb', 'Crumb', '#d9a066', 2,
    'Feeds the ducks, and likes his pets shaggy. Three Disaster Ducks lead one team, and three Scruffies the other.',
    // Three very frail attackers that hit anyone and leave Bleeds. Scruffy covers the two beside it, and Weasler charges three Chaos Quacks.
    { name: 'The Duck Pond', cells: { 8: 'scruffy', 7: 'mega_chicken', 9: 'mega_chicken', 5: 'mega_chicken', 2: 'bellybummer' }, ace: 'mega_chicken' },
    // Every Defensive Howl gives all five Block, and nothing sticks to a Scruffy. Mosstiff heals behind them, and Hunting Fox charges the howls.
    { name: 'The Cuddle Pile', cells: { 8: 'scruffy', 7: 'scruffy', 9: 'scruffy', 5: 'mosstiff', 2: 'felightning' }, ace: 'scruffy' },
    { cells: { 8: 'scruffy', 7: 'mega_chicken', 9: 'scruffy', 5: 'mega_chicken', 2: 'mosstiff' }, ace: 'mega_chicken' },
    { mega_chicken: 3, scruffy: 3 }),

  lord('Konga', 'applewhite', 'Applewhite', '#8fbf6a', 2,
    'Opens her garden to every animal that likes it there. Some of them come at night, for the apples.',
    // A country garden: moss, thorns, a hare in the lettuce, a pigeon on the fence and a peacock on the lawn. Two healers keep it green.
    { name: 'The Orchard', cells: { 8: 'clay_pigeon', 6: 'mosstiff', 5: 'jackalope', 4: 'quillbacabra', 2: 'stellar_peacock' }, ace: 'mosstiff' },
    // Everyone takes something: Weasler your special charge, Mad Cat a pet out of its place, Hunting Fox your aim. The guard dog has changed sides.
    { name: 'The Apple Thieves', cells: { 8: 'felightning', 7: 'terror_terrier', 5: 'wild_cat', 4: 'bellybummer', 2: 'gnollbacabra' }, ace: 'wild_cat' },
    { cells: { 9: 'mosstiff', 8: 'jackalope', 7: 'quillbacabra', 4: 'bellybummer', 2: 'wild_cat' }, ace: 'mosstiff' },
    { mosstiff: 3, wild_cat: 3, jackalope: 3, clay_pigeon: 3, stellar_peacock: 3, bellybummer: 3 }),

  lord('Konga', 'trotter', 'Trotter', '#c98b9b', 2,
    'Runs the hunting grounds. One team is the game that is bred there, and the other is what gets in through the fence.',
    // Everything the lords like to hunt, and all of it hits back: Jackalope is never where an area attack lands, and Clay Pigeon is used to being shot at.
    { name: 'The Game Reserve', cells: { 8: 'cream_hog', 5: 'mega_chicken', 4: 'clay_pigeon', 2: 'stellar_peacock', 1: 'jackalope' }, ace: 'jackalope' },
    // One of every bacabra there is. Quills make each blow hurt more, Gnollbacabra goes for the hurt, and Chupacabra grows with whoever it finishes off.
    { name: 'The Cabra Clan', cells: { 9: 'quillbacabra', 6: 'bellybummer', 4: 'mosstiff', 2: 'famine_wolf', 1: 'gnollbacabra' }, ace: 'famine_wolf' },
    { cells: { 8: 'quillbacabra', 6: 'cream_hog', 5: 'jackalope', 2: 'gnollbacabra', 1: 'famine_wolf' }, ace: 'famine_wolf' },
    { jackalope: 4, famine_wolf: 3, clay_pigeon: 3, mega_chicken: 3, stellar_peacock: 3, gnollbacabra: 3 }),

  lord('Konga', 'bristle', 'Bristle', '#a3a3a3', 2,
    'Trusts armour and nothing else. Three Ironback Badgers guard the burrow, and the other team comes down like a rockslide.',
    // Everyone who lives underground. Placed like this, nothing that picks a target can pick the fox while the badgers stand, until a Red Herring gets in the way.
    { name: 'The Sett', cells: { 9: 'ironback_badger', 8: 'felightning', 7: 'ironback_badger', 5: 'ironback_badger', 4: 'jackalope' }, ace: 'ironback_badger' },
    // Hard to hurt and slow to stop. Two Stunners share their Stun Counters while Clay Pigeon and its rock stand in the way.
    { name: 'The Rockslide', cells: { 9: 'clay_pigeon', 8: 'quillbacabra', 4: 'terror_terrier', 3: 'mosstiff', 1: 'punchadillo' }, ace: 'punchadillo' },
    { cells: { 8: 'clay_pigeon', 6: 'ironback_badger', 5: 'jackalope', 4: 'ironback_badger', 2: 'punchadillo' }, ace: 'ironback_badger' },
    { ironback_badger: 3, punchadillo: 3, clay_pigeon: 3, terror_terrier: 3 }),

  lord('Konga', 'weathervane', 'Weathervane', '#7dd3fc', 2,
    'Reads the sky. Her first team is every kind of weather at once, and on still days she sends the one that lets nobody move.',
    // Sun, thunder, lightning, starlight and wind. Solar Mane blinds, Thunder Mane slows, and the Peacock gets all of them to their specials sooner.
    { name: 'Sun and Thunder', cells: { 9: 'solar_mane', 8: 'jackalope', 7: 'thunder_lion', 5: 'watthog', 1: 'stellar_peacock' }, ace: 'thunder_lion' },
    // Not a breath of wind: Punchadillo stuns, Weasler shunts specials, Hunting Fox sends blows astray, and Scruffy and Mosstiff outlast what is left.
    { name: 'The Doldrums', cells: { 9: 'scruffy', 8: 'felightning', 7: 'punchadillo', 6: 'mosstiff', 4: 'bellybummer' }, ace: 'punchadillo' },
    { cells: { 8: 'thunder_lion', 7: 'punchadillo', 5: 'bellybummer', 3: 'solar_mane', 1: 'stellar_peacock' }, ace: 'thunder_lion' },
    { thunder_lion: 3, punchadillo: 3, solar_mane: 3, stellar_peacock: 3, jackalope: 3, bellybummer: 3 }),

  lord('Konga', 'hollow', 'Lady Hollow', '#a78bfa', 2,
    'Mad Puss and four Mad Cats live in her house. On the road outside, foxfire leads travellers astray and boars wait in the dark.',
    // Nothing but cats, all of them after your backline. Mad Puss sits in the middle, covered on every side.
    { name: 'The House of Cats', cells: { 5: 'madcap', 8: 'wild_cat', 4: 'wild_cat', 6: 'wild_cat', 2: 'wild_cat' }, ace: 'madcap' },
    // Two Hunting Foxes send attacks astray and make everyone easier to hurt, which is when two Gore Boars charge. Weasler halves the strongest.
    { name: 'The Unlit Road', cells: { 8: 'felightning', 7: 'bone_boar', 9: 'bone_boar', 5: 'felightning', 2: 'bellybummer' }, ace: 'bone_boar' },
    { cells: { 8: 'bone_boar', 5: 'madcap', 4: 'wild_cat', 6: 'wild_cat', 2: 'felightning' }, ace: 'madcap' },
    { madcap: 4, wild_cat: 3, bone_boar: 3 }),

  lord('Konga', 'cinder', 'Lord Cinder', '#fb923c', 3,
    'Whatever he keeps, there is fire under it. One team is every hog in Konga, and the other comes straight out of the kiln.',
    // One of each hog, and a lion to keep the fire going. The boars hit several at once, and Cream Hog takes the blow that would knock one of them out.
    { name: 'The Hog Roast', cells: { 7: 'cream_hog', 6: 'bone_boar', 5: 'emboar', 4: 'watthog', 1: 'solar_mane' }, ace: 'emboar' },
    // Fire, clay and stone. Cockatrice turns enemies to stone, and Cerberus breaks two of them at a time.
    { name: 'The Kiln', cells: { 8: 'cerberus', 7: 'clay_pigeon', 5: 'emboar', 3: 'cockatrice', 2: 'royal_grouse' }, ace: 'cerberus' },
    { cells: { 8: 'cerberus', 7: 'cream_hog', 5: 'emboar', 3: 'cockatrice', 2: 'solar_mane' }, ace: 'cerberus' },
    { emboar: 4, cerberus: 4 }),

  lord('Konga', 'fang', 'Lady Fang', '#f87171', 3,
    'Breeds hounds, and can tell you the family tree of each of them. Her other team is a fox hunt, and the fox is in charge.',
    // Balto and what was bred from it: one mane for thunder and one for the sun, with two older breeds to look after them.
    { name: 'The Bloodline', cells: { 8: 'mosstiff', 7: 'scruffy', 6: 'balto', 4: 'thunder_lion', 2: 'solar_mane' }, ace: 'balto' },
    // Three hounds after a fox and a hare. Enemies who fall for Foxy hit each other, and those who do not are bitten two at a time.
    { name: 'The Fox and the Hounds', cells: { 8: 'cerberus', 7: 'terror_terrier', 6: 'balto', 4: 'jackalope', 2: 'foxy' }, ace: 'foxy' },
    { cells: { 8: 'mosstiff', 7: 'cerberus', 6: 'balto', 4: 'thunder_lion', 2: 'foxy' }, ace: 'foxy' },
    { balto: 4, foxy: 5, cerberus: 4 }),

  lord('Konga', 'storme', 'Lord Storme', '#38bdf8', 3,
    'Owns the sky and everything in it. One team is all birds, and the other follows a pig with wings.',
    // Every bird in Konga. Royal Grouse arms the others, the Peacock charges them, Clay Pigeon draws fire, and Cockatrice and the Duck do the rest.
    { name: 'The Royal Flight', cells: { 8: 'mega_chicken', 7: 'clay_pigeon', 5: 'royal_grouse', 3: 'cockatrice', 1: 'stellar_peacock' }, ace: 'royal_grouse' },
    // Cupig flies ahead of the storm, and nobody can leave it alone or hit it hard. Behind it come thunder, sun and a hound that is always first, with the best armour there is.
    { name: 'Cream Supreme', cells: { 9: 'balto', 8: 'cupig', 7: 'ironback_badger', 5: 'solar_mane', 4: 'thunder_lion' }, ace: 'cupig' },
    { cells: { 8: 'cupig', 7: 'ironback_badger', 5: 'cockatrice', 4: 'thunder_lion', 2: 'royal_grouse' }, ace: 'cupig' },
    { royal_grouse: 5, cupig: 5, cockatrice: 4, thunder_lion: 4 }),

  lord('Konga', 'graves', 'Lord Arshfec', '#facc15', 4,
    'The champion. Hellberus leads one team, two Cerberus guard the other, and if it comes to a third game he brings all three.',
    // Every knockout on either side feeds Hellberus, and the rest see to it that they come: stone, Bleeds and flames, and Balto always strikes first.
    { name: 'The Toll', cells: { 9: 'emboar', 8: 'hellberus', 7: 'balto', 5: 'bone_boar', 2: 'cockatrice' }, ace: 'hellberus' },
    // A Cerberus at either gate and a Badger to cover them. Royal Grouse makes them stronger, and the Peacock gets them to Twin Fang sooner.
    { name: 'The Two Gates', cells: { 9: 'cerberus', 8: 'ironback_badger', 7: 'cerberus', 5: 'stellar_peacock', 2: 'royal_grouse' }, ace: 'cerberus' },
    { cells: { 9: 'cerberus', 8: 'cerberus', 6: 'hellberus', 5: 'royal_grouse', 1: 'cockatrice' }, ace: 'hellberus' },
    { hellberus: 5, cerberus: 5 }),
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

/** All ten pets, first team first. */
export const stableOf = ({ teams }) => [teams[0], teams[1]].flatMap((team) => Object.values(team.cells));

/** Their season: every lord against every other lord twice. Your own matches are not in it. */
export const recordOf = ({ id }) => STANDINGS.lords[id];

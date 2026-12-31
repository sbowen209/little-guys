/**
 * @file data/rated.js
 * @description Who is on the tier list and in the unit guide of the home screen: the five heroes, everyone who waits in the swamp, and those that can be tamed.
 * The same as the lists of a free battle (rules/battle.js), without the pets of the Squad Battler: those have a tier list of their own there.
 *
 * Not in it: whatever only stands there or is called up, such as a Toxic Cluster, a plant or a Goose Goon.
 */
import { FIGHTERS, TAMED_FROM } from './creatures.js';
import { TAMES } from './finds.js';
import { HERO_IDS } from './heroes.js';
import { PLACEMENTS } from './placements.js';
import { TIERS_MEASURED } from './tiers.js';

export const POACHERS = ['poacher_bruiser', 'beast_tamer', 'beast_master', 'sharpshooter'];
const TAME = Object.keys(TAMES);
export const RATED = [...HERO_IDS, ...FIGHTERS.toReversed(), ...TAME];
/** Those who have been measured. Whoever is newer than that has no mark yet, and is only counted on the page. */
export const MARKED = RATED.filter((id) => TIERS_MEASURED.units[id] && PLACEMENTS[id]);
/** Those that can be tamed are the same as these in everything but that nobody can stun them (creatures.js). */
export const WILD_ONE = TAMED_FROM;
/** Which list somebody is in. */
export const listOf = (id) => (HERO_IDS.includes(id) ? 'hero' : TAME.includes(id) ? 'tame' : POACHERS.includes(id) ? 'poacher' : 'swamp');
/** Who the page shows: those that can be tamed are left off it (the owner, 31 December 2026). */
export const isListed = (id) => listOf(id) !== 'tame';
export const LISTED = MARKED.filter(isListed);

/** The tier each of them was meant to have (the friend's guide, docs/swamp-redux/GUIDE.md). He gave none to the heroes, and wrote "dont place" for the Bramble. */
export const PLANNED = {
  corpse_flower: 'C-', bog_bug: 'D+', mire_man: 'C', swamp_dragon: 'B-', viralmander: 'C', bramble_elemental: 'C-', mimic: 'A+', bog_bat: 'C-', bog_bully: 'B-', entropy_elemental: 'S', lesser_entropy: 'D-',
  phage_germ: 'D-', phage_scourge: 'D-', phage_pandemic: 'D-', phage_apocalypse: 'D-', phage_contagion: 'C-', poacher_bruiser: 'C-', beast_tamer: 'C-', sharpshooter: 'C-',
  snapdragon: 'B', mire_mantis: 'B-', willow_wasp: 'B-', paralisk: 'A', blightmaw: 'A', hydra: 'S+', vile_wurm: 'S+', corpse_garden: 'S+',
};

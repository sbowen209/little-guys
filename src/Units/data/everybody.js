/**
 * @file data/everybody.js
 * @description Everybody there is in one list, for the tier list and the unit guide (the owner, 2 January 2027: "combine them"): the farm pets, the pets of Konga and their variants, the swamp,
 * the poachers and the five Dark Stalkers. Nothing is kept here. Cards, marks and words come from where they always were: src/SquadBattler/data and src/Redux/data.
 *
 * Both lists of marks are measured by the same test on the same scale, so they can stand next to each other (src/Redux/tools/tiers.mjs).
 *
 * Not in it: the tame ones, each of which is its wild one but for the stuns (the owner, 31 December 2026), and the three Vex hunts, who have the cards of three others.
 */
import { ENEMIES, SHELVED_IDS, VARIANT_IDS, WILD_IDS } from '../../SquadBattler/data/enemies.js';
import { MEASURED } from '../../SquadBattler/data/measured.js';
import { PET_IDS } from '../../SquadBattler/data/pets.js';
import { PLACEMENTS as PET_WORDS } from '../../SquadBattler/data/placements.js';
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { PLACEMENTS as SWAMP_WORDS } from '../../Redux/data/placements.js';
import { PLANNED, RATED, isListed, listOf } from '../../Redux/data/rated.js';
import { tierOf } from '../../Redux/data/tierlines.js';
import { TIERS_MEASURED } from '../../Redux/data/tiers.js';

/** `hex` is their colour on every tab and tile, `short` what one of them is called where there is little room, and `isHome` for those on your side: they face the other way, and you read how to use them and not how to beat them. */
export const GROUPS = [
  { id: 'own', label: 'Farm pets', short: 'Farm', hex: '#4aa3ec', isHome: true, ids: PET_IDS },
  { id: 'wild', label: 'Kongan pets', short: 'Kongan', hex: '#ec6a55', ids: WILD_IDS },
  { id: 'variant', label: 'Variants', short: 'Variant', hex: '#b483f2', ids: VARIANT_IDS },
  { id: 'swamp', label: 'Swamp', short: 'Swamp', hex: '#9cc04a', isSwamp: true, ids: RATED.filter((id) => isListed(id) && listOf(id) === 'swamp') },
  { id: 'poacher', label: 'Poachers', short: 'Poacher', hex: '#eda04c', isSwamp: true, ids: RATED.filter((id) => listOf(id) === 'poacher') },
  { id: 'hero', label: 'Dark Stalkers', short: 'Stalker', hex: '#3fd6a0', isHome: true, isSwamp: true, ids: RATED.filter((id) => listOf(id) === 'hero') },
  { id: 'shelved', label: 'In the works', hex: '#b5aea8', ids: SHELVED_IDS },
];
export const GROUP = Object.fromEntries(GROUPS.map((group) => [group.id, group]));

/** A unit is its card with these on top: `def` the card itself, `group`, `mark` how strong it measured, or null, and `words` why that is. */
export const EVERYBODY = GROUPS.flatMap(({ id: group, ids, isHome = false, isSwamp = false }) => ids.map((id) => {
  const def = unitDef(id);
  const measured = MEASURED.pets[id] ?? TIERS_MEASURED.units[id];
  const words = PET_WORDS[id] ?? SWAMP_WORDS[id];
  return { ...def, def, group, isHome, isSwamp, planned: PLANNED[id] ?? null, words: words ?? null, mark: measured && words ? { ...measured, tier: tierOf(measured.power) } : null };
}));
export const UNIT = Object.fromEntries(EVERYBODY.map((unit) => [unit.id, unit]));
export const inGroup = (group) => EVERYBODY.filter((unit) => unit.group === group);
/** Everybody in play, to compare. */
export const IN_PLAY = EVERYBODY.filter(({ group }) => group !== 'shelved');

/* ── THE MARKS ───────────────────────────────────────────────────── */

/** From the strongest. Two with the same mark stay in the order they were measured in. */
export const RANKED = [MEASURED.pets, TIERS_MEASURED.units].flatMap(Object.keys).map((id) => UNIT[id]).filter((unit) => unit?.mark).sort((a, b) => b.mark.wins - a.mark.wins);
/** In play, and newer than the marks. */
export const UNMARKED = IN_PLAY.filter(({ mark }) => !mark);
export const PETS = RANKED.filter(({ group }) => group === 'own' || group === 'wild');
/** Everyone is ranked among those they belong with, so a variant takes nobody's place, and neither does a hero. */
const LISTS = [[PETS, 'pets'], [RANKED.filter(({ group }) => group === 'variant'), 'variants'], [RANKED.filter(({ isSwamp }) => isSwamp), 'in the Adventure']];
export function rankOf(unit) {
  const [list, of] = LISTS.find(([units]) => units.includes(unit));
  return `#${list.indexOf(unit) + 1} of ${list.length} ${of}`;
}
/** Where somebody of the Adventure would come in among the pets, in words. */
export function amongPets({ mark: { power } }) {
  const above = PETS.filter(({ mark }) => mark.power > power);
  const [over, under] = [above.at(-1), PETS[above.length]];
  const said = ({ name, mark }) => `${name} (${mark.power.toFixed(1)})`;
  const place = `#${above.length + 1} of ${PETS.length + 1}`;
  return over && under ? `${place}, between ${said(over)} and ${said(under)}` : under ? `${place}, above ${said(under)}, the strongest of them` : `${place}, below ${said(over)}, the weakest of them`;
}

const TALLIES = [['dealt', 'Damage dealt'], ['soaked', 'Damage taken'], ['helped', 'Healing and shields'], ['turns', 'Turns survived']];
/** `most` is the most anybody has, `usual` what a pet has on average, and `placeOf` says how many have more of it. */
export const METRICS = TALLIES.map(([key, label]) => {
  const all = RANKED.map(({ mark }) => mark[key]);
  return { key, label, most: Math.max(...all), usual: PETS.reduce((n, { mark }) => n + mark[key], 0) / PETS.length, placeOf: (value) => 1 + all.filter((other) => other > value).length };
});

/** Mixed teams rarely stand these two side by side, so the measured partner would miss the obvious. */
export const PAIR = { lovey: 'dovey', dovey: 'lovey' };
/** [{ key, label, other, by }]: who it does best with, best against and worst against. `by` is how many fights in 100 that is, or null for the pair. */
export const matchupsOf = ({ id, mark }) => [['partner', 'Best with'], ['beats', 'Good against'], ['fears', 'Struggles against']]
  .map(([key, label]) => { const isPair = key === 'partner' && PAIR[id]; const [other, by] = isPair ? [PAIR[id], null] : mark[key] ?? []; return { key, label, other: UNIT[other], by }; }).filter(({ other }) => other);
/** With a real minus sign. */
export const markText = (power) => power.toFixed(1).replace('-', '−');
export const FIGHTS = { pets: MEASURED.fights, swamp: TIERS_MEASURED.fights, average: TIERS_MEASURED.average, pair: MEASURED.pair };
/** Where a variant comes from. */
export const variantOf = (unit) => (unit.variantOf ? ENEMIES[unit.variantOf].name : null);

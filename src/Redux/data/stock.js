/**
 * @file data/stock.js
 * @description Everything that can come home from the swamp, for the list at the camp where you change it by hand (the owner, 31 December 2026). In groups, and in the order they are shown.
 * EXP is not there: that belongs to each hero and pet. A test looks whether anything you can find is missing (stock.test.mjs).
 */
import { FISH } from '../../Adventure/data/fish.js';
import { ITEMS, SEXES, caughtAs } from '../../Adventure/data/items.js';
import { ALL_SIGILS } from '../../Adventure/data/sigils.js';
import { EXPLORES } from './finds.js';
import { CHAMPIONS } from './teams.js';
import './things.js';

const plants = [...new Set(Object.values(EXPLORES).filter(({ kind, loot }) => kind === 'volley' && loot).map(({ loot }) => loot))];
export const STOCK = [
  { name: 'Supplies', of: ['delc', 'motes', 'sigil_dust', 'pet_food', 'mount_food', 'poison_sludge', 'toxic_sludge'] },
  { name: 'Flowers and seeds', of: ['red_flower', 'blue_flower', 'red_seed', 'blue_seed', 'pet_food_seed', 'mount_food_seed'] },
  { name: 'Plants', of: plants },
  { name: 'Monster parts and orbs', of: ['part_small', 'part_medium', 'part_large', 'part_legendary', ...Object.values(CHAMPIONS).map(({ orb }) => orb)] },
  { name: 'Fish', of: FISH.flatMap(({ id }) => [id, ...Object.keys(SEXES).map((sex) => caughtAs(id, sex))]) },
  // Counted on their own page, next to what they make (src/Runes). The store only shows what there is.
  { name: 'Sigils', of: Object.keys(ALL_SIGILS), page: 'sigils' },
];
const KNOWN = new Set(STOCK.flatMap(({ of }) => of));
/** The groups, and at the end whatever you have from before that is in none of them. */
export const stockOf = (haul) => { const others = Object.keys(haul).filter((id) => ITEMS[id] && id !== 'exp' && !KNOWN.has(id)); return others.length ? [...STOCK, { name: 'From before', of: others }] : STOCK; };

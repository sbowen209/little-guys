/**
 * What can be in a haul: [one, more than one], and its picture in public/images/adventure/items. Which picture is which is a guess for parts and Delc.
 * Every Sigil is the friend's rune stone (the owner, 2 January 2027), and Sigil Dust is the same stone in pieces.
 * `tag` is for things that share a picture: which Sigil it is, and whether a fish is male or female. It lies on the picture where there is no room for words.
 */

import { FISH } from './fish.js';
import { ALL_SIGILS } from './sigils.js';

const item = (one, many, art, tag = null) => ({ one, many, art, ...(tag ? { tag } : {}) });
/** A catch is written like in the sheet: "Goop Guppy (F)". */
export const SEXES = { m: 'M', f: 'F' };
export const caughtAs = (fish, sex) => `${fish}_${sex}`;

export const ITEMS = {
  part_small: item('small Monster Part', 'small Monster Parts', 'part_small'),
  part_medium: item('medium Monster Part', 'medium Monster Parts', 'part_medium'),
  part_large: item('large Monster Part', 'large Monster Parts', 'part_large'),
  part_rare: item('rare Monster Part', 'rare Monster Parts', 'part_large'),
  motes: item('Mote', 'Motes', 'motes'),
  delc: item('Delc', 'Delc', 'delc'),
  red_flower: item('Red Flower', 'Red Flowers', 'red_flower'),
  blue_flower: item('Blue Flower', 'Blue Flowers', 'blue_flower'),
  yellow_flower: item('Yellow Flower', 'Yellow Flowers', 'yellow_flower'),
  green_flower: item('Green Flower', 'Green Flowers', 'green_flower'),
  black_flower: item('Black Flower', 'Black Flowers', 'black_flower'),
  red_seed: item('Red Seed', 'Red Seeds', 'red_seed'),
  blue_seed: item('Blue Seed', 'Blue Seeds', 'blue_seed'),
  yellow_seed: item('Yellow Seed', 'Yellow Seeds', 'yellow_seed'),
  bramble_bush: item('Bramble Bush', 'Bramble Bushes', 'bramble_bush'),
  poison_sludge: item('Poison Sludge', 'Poison Sludge', 'poison_sludge'),
  toxic_sludge: item('Toxic Sludge', 'Toxic Sludge', 'toxic_sludge'),
  mount_food: item('Mount Food', 'Mount Food', 'mount_food'),
  pet_food: item('Pet Food', 'Pet Food', 'pet_food'),
  sigil_dust: item('Sigil Dust', 'Sigil Dust', 'sigil_pieces'),
  sigil: item('Sigil', 'Sigils', 'sigil_stone'),
  exp: item('EXP', 'EXP', 'exp'),
  poison_poppy: item('Poison Poppy', 'Poison Poppies', 'poison_poppy'),
  tox_spewer: item('Tox Spewer', 'Tox Spewers', 'tox_spewer'),
  poison_thistlevine: item('Poison Thistlevine', 'Poison Thistlevines', 'poison_thistlevine'),
  toxic_thistlevine: item('Toxic Thistlevine', 'Toxic Thistlevines', 'toxic_thistlevine'),
  pink_iris: item('Pink Iris', 'Pink Irises', 'pink_iris'),
  face_melter: item('Face Melter', 'Face Melters', 'face_melter'),
  purple_death: item('Purple Death', 'Purple Deaths', 'purple_death'),
  mount_food_seed: item('Mount Food Seed', 'Mount Food Seeds', 'mount_food_seed'),
  pet_food_seed: item('Pet Food Seed', 'Pet Food Seeds', 'pet_food_seed'),
  fishing_lure: item('Maiev Bramblelure', 'Maiev Bramblelures', 'fishing_lure'),
  goop_guppy: item('Goop Guppy', 'Goop Guppies', 'goop_guppy'),
  goop_grooper: item('Goop Grooper', 'Goop Groopers', 'goop_grooper'),
  toxic_trout: item('Toxic Trout', 'Toxic Trout', 'toxic_trout'),
  poison_puffer: item('Poison Puffer', 'Poison Puffers', 'poison_puffer'),
  bramble_balloonfish: item('Bramble Balloonfish', 'Bramble Balloonfish', 'bramble_balloonfish'),
  s_bramble_balloonfish: item('S. Bramble Balloonfish', 'S. Bramble Balloonfish', 's_bramble_balloonfish'),
  kankerous_koi: item('Kankerous Koi', 'Kankerous Koi', 'kankerous_koi'),
  bramble_terror: item('Bramble Terror', 'Bramble Terrors', 'bramble_terror'),
  toxic_tauros: item('Toxic Tauros', 'Toxic Tauros', 'prize'),
  swamp_eevee: item('Swamp Eevee', 'Swamp Eevees', 'prize'),
  potion_plant: item('Potion Plant', 'Potion Plants', 'prize'),
  blessed_item: item('Blessed Item', 'Blessed Items', 'prize'),
  maiev_statue: item('Maiev Statue', 'Maiev Statues', 'prize'),
  rare_pet: item('Rare Pet', 'Rare Pets', 'prize'),
};
// Those without a name or a sex above are from before the friend's notes of 29 December 2026, and stay in the hauls that have them.
for (const [id, name] of Object.entries(ALL_SIGILS)) ITEMS[id] = item(`${name} Sigil`, `${name} Sigils`, 'sigil_stone', name);
for (const { id } of FISH) for (const [sex, letter] of Object.entries(SEXES)) ITEMS[caughtAs(id, sex)] = item(`${ITEMS[id].one} (${letter})`, `${ITEMS[id].many} (${letter})`, id, letter);

export const amount = (id, n) => `${n.toLocaleString('en')} ${n === 1 ? ITEMS[id].one : ITEMS[id].many}`;

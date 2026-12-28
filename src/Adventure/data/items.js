/** What can be in a haul: [one, more than one], and its picture in public/images/adventure/items. Which picture is which is a guess for parts, Delc and Sigil Dust. */

const item = (one, many, art = null) => ({ one, many, art });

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
  red_seed: item('Red Seed', 'Red Seeds'),
  blue_seed: item('Blue Seed', 'Blue Seeds'),
  yellow_seed: item('Yellow Seed', 'Yellow Seeds'),
  bramble_bush: item('Bramble Bush', 'Bramble Bushes', 'bramble_bush'),
  poison_sludge: item('Poison Sludge', 'Poison Sludge', 'poison_sludge'),
  toxic_sludge: item('Toxic Sludge', 'Toxic Sludge', 'toxic_sludge'),
  mount_food: item('Mount Food', 'Mount Food', 'mount_food'),
  pet_food: item('Pet Food', 'Pet Food', 'pet_food'),
  sigil_dust: item('Sigil Dust', 'Sigil Dust', 'sigil_dust'),
  sigil: item('Sigil', 'Sigils', 'sigil'),
  exp: item('EXP', 'EXP', 'exp'),
  toxic_tauros: item('Toxic Tauros', 'Toxic Tauros', 'prize'),
  swamp_eevee: item('Swamp Eevee', 'Swamp Eevees', 'prize'),
  potion_plant: item('Potion Plant', 'Potion Plants', 'prize'),
  blessed_item: item('Blessed Item', 'Blessed Items', 'prize'),
  maiev_statue: item('Maiev Statue', 'Maiev Statues', 'prize'),
  rare_pet: item('Rare Pet', 'Rare Pets', 'prize'),
};

export const amount = (id, n) => `${n.toLocaleString('en')} ${n === 1 ? ITEMS[id].one : ITEMS[id].many}`;

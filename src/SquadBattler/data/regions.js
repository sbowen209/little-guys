/**
 * @file data/regions.js
 * @description Where every pet comes from. A lord mostly keeps pets from one region (lords.js).
 */

const FROM = {
  Supergrass: ['lovey', 'dovey', 'fish_sticks', 'celery', 'peanut', 'syrup', 'birthday_phoenix', 'honey_buddy_bear'],
  'parts unknown': ['fruit_punch'],
  Eldrazi: ['fluffy', 'fuzzy', 'hellhound_affinity', 'hellhound_physical', 'necrodoodle'],
  Konga: [
    'cerberus', 'emboar', 'thunder_lion', 'watthog', 'dragon_turtle', 'balto', 'felightning', 'mosstiff', 'terror_terrier',
    'mega_chicken', 'wild_cat', 'gnollbacabra', 'bone_boar', 'milk_truck', 'scruffy', 'quillbacabra', 'famine_wolf', 'punchadillo', 'bellybummer',
    'cream_hog', 'ironback_badger', 'solar_mane', 'royal_grouse', 'jackalope', 'clay_pigeon', 'cockatrice', 'stellar_peacock', 'hellberus', 'madcap', 'cupig', 'foxy',
    'punchadillo_creed', 'honey_badger', 'man_boar_pig', 'ice_mane', 'darkwing_duck', 'cavacabra',
  ],
};

export const REGIONS = Object.keys(FROM);
export const regionOf = (id) => REGIONS.find((region) => FROM[region].includes(id));

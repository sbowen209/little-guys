/**
 * @file data/regions.js
 * @description Where every pet comes from. A lord mostly keeps pets from one region (lords.js).
 */

const FROM = {
  Supergrass: ['lovey', 'dovey', 'fish_sticks', 'celery', 'peanut', 'syrup'],
  'Sky Islands': ['birthday_phoenix'],
  Eldrazi: ['fluffy', 'fuzzy', 'hellhound_affinity', 'hellhound_physical', 'necrodoodle'],
  Conga: [
    'fruit_punch', 'cerberus', 'emboar', 'thunder_lion', 'watthog', 'dragon_turtle', 'balto', 'felightning', 'mosstiff', 'terror_terrier',
    'mega_chicken', 'wild_cat', 'gnollbacabra', 'bone_boar', 'milk_truck', 'scruffy', 'quillbacabra', 'famine_wolf', 'punchadillo', 'bellybummer',
    'cream_hog', 'ironback_badger', 'solar_mane', 'royal_grouse', 'hellberus', 'madcap',
  ],
};

export const REGIONS = Object.keys(FROM);
export const regionOf = (id) => REGIONS.find((region) => FROM[region].includes(id));

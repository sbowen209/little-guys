/**
 * @file data/newCards.js
 * @description Cards that are not in the Pet Battler yet, in its own format
 * (src/Pets/data/species.js), so each can move there unchanged later.
 *
 * Sprinkles, a Birthday Phoenix, is as authored: 5 HP, 35 / 35 / 35, Healer, defends as Spirit,
 * Surprise!, Cake, Birthday Beam and Present. The card gives no offensive type, so
 * Spirit is used for that too.
 *
 * Fruit Punch, a Sasquash, came with a name and a picture. Its role, types and stats are a first
 * draft, in the range of the other farm pets.
 *
 * Hellberus is a variant of Cerberus and came with a name and a picture too. It is from Konga, where
 * it was bred from a Cerberus and a Hellhound from Eldrazi.
 *
 * Cream Hog, Ironback Badger, Solar Mane and Royal Grouse are from their designer's notes. Caracalamity is a variant of Mad Cat, much slimmer. It came with a
 * picture, and its name and what it does are ours. It was called Madcap first, so that is its id.
 */

import { ELEMENT, ROLE } from '../../Pets/data/constants.js';

export const NEW_CARDS = {
  birthday_phoenix: {
    id: 'birthday_phoenix',
    name: 'Sprinkles',
    species: 'Birthday Phoenix',
    family: 'phoenix',
    role: ROLE.HEALER,
    typing: { offensive: ELEMENT.SPIRIT, defensive: ELEMENT.SPIRIT },
    base: { hp: 5, atk: 35, def: 35, spc: 35 },
    level: 1,
    art: '/images/pets/BirthdayPhoenix.webp',
    facing: 'Right',
  },
  fruit_punch: {
    id: 'fruit_punch',
    name: 'Fruit Punch',
    species: 'Sasquash',
    family: 'gorilla',
    role: ROLE.TANK,
    typing: { offensive: ELEMENT.PHYSICAL, defensive: ELEMENT.SHADOW },
    base: { hp: 6, atk: 34, def: 40, spc: 28 },
    level: 1,
    art: '/images/pets/FruitPunch.webp',
    facing: 'Right',
    flavor: 'Hits back harder. Every single time.',
  },
  hellberus: {
    id: 'hellberus',
    name: 'Hellberus',
    family: 'cerberus',
    role: ROLE.ATTACKER,
    typing: { offensive: ELEMENT.PHYSICAL, defensive: ELEMENT.SHADOW },
    base: { hp: 8, atk: 60, def: 25, spc: 25 },
    level: 1,
    art: '/images/pets/Hellberus.webp',
    facing: 'Left',
  },
  cream_hog: {
    id: 'cream_hog',
    name: 'Cream Hog',
    family: 'creamhog',
    role: ROLE.HEALER,
    typing: { offensive: ELEMENT.SPIRIT, defensive: ELEMENT.SPIRIT },
    base: { hp: 10, atk: 20, def: 45, spc: 20 },
    level: 1,
    art: '/images/pets/CreamHog.webp',
    facing: 'Right',
  },
  ironback_badger: {
    id: 'ironback_badger',
    name: 'Ironback Badger',
    family: 'badger',
    role: ROLE.TANK,
    typing: { offensive: ELEMENT.PHYSICAL, defensive: ELEMENT.EARTH },
    base: { hp: 8, atk: 25, def: 60, spc: 25 },
    level: 1,
    art: '/images/pets/IronbackBadger.webp',
    facing: 'Left',
  },
  solar_mane: {
    id: 'solar_mane',
    name: 'Solar Mane',
    family: 'balto',
    role: ROLE.AFF_ATTACKER,
    typing: { offensive: ELEMENT.FIRE, defensive: ELEMENT.FIRE },
    base: { hp: 6, atk: 45, def: 35, spc: 28 },
    level: 1,
    art: '/images/pets/SolarMane.webp',
    facing: 'Left',
  },
  royal_grouse: {
    id: 'royal_grouse',
    name: 'Royal Grouse',
    family: 'grouse',
    role: ROLE.SUPPORT,
    typing: { offensive: ELEMENT.FIRE, defensive: ELEMENT.AIR },
    base: { hp: 6, atk: 48, def: 33, spc: 38 },
    level: 1,
    art: '/images/pets/RoyalGrouse.webp',
    facing: 'Left',
  },
  madcap: {
    id: 'madcap',
    name: 'Caracalamity',
    family: 'wildcat',
    role: ROLE.ATTACKER,
    typing: { offensive: ELEMENT.PHYSICAL, defensive: ELEMENT.EARTH },
    base: { hp: 4, atk: 60, def: 20, spc: 25 },
    level: 1,
    art: '/images/pets/Madcap.webp',
    facing: 'Left',
  },
};

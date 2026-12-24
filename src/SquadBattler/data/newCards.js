/**
 * @file data/newCards.js
 * @description Cards that are not in the Pet Battler yet, in its own format
 * (src/Pets/data/species.js), so each can move there unchanged later.
 *
 * Birthday Phoenix is as authored: 5 HP, 35 / 35 / 35, Healer, defends as Spirit,
 * Surprise!, Cake, Birthday Beam and Present. The card gives no offensive type, so
 * Spirit is used for that too.
 */

import { ELEMENT, ROLE } from '../../Pets/data/constants.js';

export const NEW_CARDS = {
  birthday_phoenix: {
    id: 'birthday_phoenix',
    name: 'Birthday Phoenix',
    family: 'phoenix',
    role: ROLE.HEALER,
    typing: { offensive: ELEMENT.SPIRIT, defensive: ELEMENT.SPIRIT },
    base: { hp: 5, atk: 35, def: 35, spc: 35 },
    level: 1,
    art: '/images/pets/BirthdayPhoenix.webp',
    facing: 'Right',
  },
};

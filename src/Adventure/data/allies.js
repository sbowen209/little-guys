/**
 * @file data/allies.js
 * @description One ally per run. The animals are the friend's. **What they do is a guess**: neither the sheet nor Roll20 says. Three of them
 * wait in the clearing, and one goes with you.
 *
 *   ally = { name, says, number, ...what it does }     number is its picture, see tools/small_art.py
 *     gives   something for the run, at the start: { luck, shell, power, immune }
 *     full    Hearts back for every full clear          first   1 time in 4 it takes a Heart from an enemy before the fight
 *     finds   1 time in 3 a Treasure is doubled         sees    the zone's own danger does nothing
 */

const ally = (name, number, says, what) => ({ name, number, says, ...what });

export const ALLIES = {
  turtle: ally('Old Turtle', 90, 'Knows how it goes: one reroll, for anything but a fight.', { gives: { luck: 1 } }),
  badger: ally('Badger Smith', 85, 'Made you a shield. It takes the first blow of a fight, once.', { gives: { shell: true } }),
  squirrel: ally('Squirrel Mage', 80, 'Lends you 15 Power.', { gives: { power: 15 } }),
  fox: ally('Fox Healer', 77, 'Poison and toxic cannot hurt you.', { gives: { immune: true } }),
  bat: ally('Bat Bard', 92, 'Plays for every full clear, and you get a Heart back.', { full: 1 }),
  goat: ally('Goat Archer', 91, 'Shoots first: 1 time in 4 the enemy has lost a Heart before the fight begins.', { first: true }),
  panda: ally('Panda Forager', 88, 'Has a good nose: 1 time in 3 a Treasure is doubled.', { finds: true }),
  hedgehog: ally('Hedgehog Scout', 83, 'Goes ahead: the danger of a zone never finds you.', { sees: true }),
};
export const ALLY_IDS = Object.keys(ALLIES);
/** So many come to the clearing. */
export const OFFER = 3;

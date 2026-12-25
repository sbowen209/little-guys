/**
 * @file data/passives.js
 * @description What each ability does, in words. What it does in a race is in rules/race.js.
 */

export const PASSIVES = {
  headstrong: { name: 'Headstrong', text: 'The first failed jump is not a fall. The move still ends there, but the next roll is not halved.', once: true },
  super_charged: { name: 'Super Charged', text: 'After a roll of 1, the next roll is made twice and the better one counts. A roll halved to 1 counts too.' },
  corner_demon: { name: 'Corner Demon', text: 'The first Turning roll is made twice, and the better one counts.', once: true },
  jumper: { name: 'Jumper', text: 'The first Jump roll is made twice, and the better one counts.', once: true },
  resilient: { name: 'Resilient', text: 'Adds 1 to every roll on a turn that starts 3 or more spaces behind.' },
  strider: { name: 'Strider', text: 'Each Speed roll in a row adds 1 more than the one before. A turn or a fall starts it over.' },
  strong_finisher: { name: 'Strong Finisher', text: 'Adds 2 to every roll in the last turn.' },
  tunneling: { name: 'Tunneling', text: 'Goes under the first jump without a roll.', once: true },
  winged: { name: 'Winged', text: 'Every jump it clears adds 1 or 2 spaces to the move.' },
  soar: { name: 'Soar', text: 'Speed rolls are made twice while in front or level, and the better one counts.' },
};

export const PASSIVE_IDS = Object.keys(PASSIVES);

/** A list of abilities with one switched on or off. */
export const withPassive = (list, id, on) => (on ? [...list, id] : list.filter((other) => other !== id));

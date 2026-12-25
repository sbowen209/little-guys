/**
 * @file data/roles.js
 * @description The seven roles of the Pet Battler and what each one does here. Each has a
 * trait, which rules/simulate.js applies. How strong a role's stats are is in data/stats.js.
 */

import { ROLE, ROLE_META } from '../../Pets/data/constants.js';
import { TUNING as T } from '../rules/tuning.js';

const role = (id, text) => ({ ...ROLE_META[id], text });
const draws = `Draws attacks: with a choice of targets, an enemy is ${T.TANK_DRAW} times as likely to pick it as anyone else.`;

export const ROLES = {
  [ROLE.ATTACKER]:     role(ROLE.ATTACKER,
    'Physical damage. Hits hardest into Affinity Tanks, Healers and Supports, and ignores types.'),
  [ROLE.AFF_ATTACKER]: role(ROLE.AFF_ATTACKER,
    'Affinity damage. Hits hardest into Tanks, and rises or falls with the type chart.'),
  [ROLE.TANK]:         role(ROLE.TANK,
    `${draws} High physical defence.`),
  [ROLE.AFF_TANK]:     role(ROLE.AFF_TANK,
    `${draws} High affinity defence.`),
  [ROLE.STUNNER]:      role(ROLE.STUNNER,
    `Every hit adds 1 Stun Counter. At ${T.STUN_COUNTERS} the enemy is stunned.`),
  [ROLE.HEALER]:       role(ROLE.HEALER,
    `Gains ${T.HEART_PER_ROUND} Heart Counter every round and 1 for every enemy it hits. At ${T.HEART_COUNTERS} it heals the most hurt ally for ${T.HEART_HEAL}, and more at higher levels.`),
  [ROLE.SUPPORT]:      role(ROLE.SUPPORT,
    `Whenever it acts, every ally gains ${T.SUPPORT_BOOST} special charge. It also charges a little while it waits.`),
};

export const isTank = (role_) => role_ === ROLE.TANK || role_ === ROLE.AFF_TANK;

/**
 * @file data/roles.js
 * @description What makes each role feel like its name. The Pet Battler's seven
 * roles and its matchup web are kept (Attackers punch through Affinity Tanks,
 * Affinity Attackers through Tanks, and each Tank walls the attacker it was built
 * for), but the numbers follow the feel of the role, not the old dice.
 *
 *   hp, atk, physical, affinity   multiply what the unit's card gives (cards.js)
 *   text                          the role's trait, resolved in rules/simulate.js
 */

import { ROLE, ROLE_META } from '../../Pets/data/constants.js';
import { TUNING as T } from '../rules/tuning.js';

const role = (id, [hp, atk, physical, affinity], text) => ({ ...ROLE_META[id], stats: { hp, atk, physical, affinity }, text });
const draws = 'Draws attacks: enemies are far more likely to pick it over anyone else they could hit.';

export const ROLES = {
  /*                                      hp    atk   phys  aff  */
  [ROLE.ATTACKER]:     role(ROLE.ATTACKER,     [1.06, 1.1, 1, 0.9],
    'Physical damage. Hits hardest into Affinity Tanks, Healers and Supports, and ignores types.'),
  [ROLE.AFF_ATTACKER]: role(ROLE.AFF_ATTACKER, [1, 1.05, 0.85, 1.05],
    'Affinity damage. Hits hardest into Tanks, and rises or falls with the type chart.'),
  [ROLE.TANK]:         role(ROLE.TANK,         [1.3, 0.85, 1.35, 0.95],
    `${draws} High physical defence.`),
  [ROLE.AFF_TANK]:     role(ROLE.AFF_TANK,     [1.3, 0.85, 0.95, 1.35],
    `${draws} High affinity defence.`),
  [ROLE.STUNNER]:      role(ROLE.STUNNER,      [1.1, 0.95, 1, 1],
    `Every hit adds 1 Stun Counter. At ${T.STUN_COUNTERS} the enemy is stunned.`),
  [ROLE.HEALER]:       role(ROLE.HEALER,       [1.1, 0.85, 0.95, 1.1],
    `Gains ${T.HEART_PER_ROUND} Heart Counter every round and 1 for every enemy it hits. At ${T.HEART_COUNTERS} it heals the most hurt ally for ${T.HEART_HEAL}.`),
  [ROLE.SUPPORT]:      role(ROLE.SUPPORT,      [1.1, 0.75, 0.95, 1.1],
    `Whenever it acts, every ally gains ${T.SUPPORT_BOOST} special charge. It also charges a little while it waits.`),
};

export const isTank = (role_) => role_ === ROLE.TANK || role_ === ROLE.AFF_TANK;

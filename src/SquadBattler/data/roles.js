/**
 * @file data/roles.js
 * @description The Pet Battler's seven roles, adapted to squads. Its matchup web
 * (Attackers punch through Affinity Tanks, Affinity Attackers through Tanks, and
 * each Tank walls the attacker it was built for) now lives in two defence stats.
 * Labels and colours come from src/Pets.
 */

import { ROLE, ROLE_META } from '../../Pets/data/constants.js';
import { TUNING as T } from '../rules/tuning.js';

const role = (id, physical, affinity, text) => ({ ...ROLE_META[id], defence: { physical, affinity }, text });

export const ROLES = {
  [ROLE.ATTACKER]: role(ROLE.ATTACKER, 1, 0.9,
    'Physical damage. Hits hardest into Affinity Tanks, Healers and Supports, and ignores types.'),
  [ROLE.AFF_ATTACKER]: role(ROLE.AFF_ATTACKER, 0.9, 1.1,
    'Affinity damage. Hits hardest into Tanks, and rises or falls with the type chart.'),
  [ROLE.TANK]: role(ROLE.TANK, 1.25, 0.8,
    'High physical defence, low affinity defence.'),
  [ROLE.AFF_TANK]: role(ROLE.AFF_TANK, 0.85, 1.25,
    'High affinity defence, low physical defence.'),
  [ROLE.STUNNER]: role(ROLE.STUNNER, 1, 1,
    `Every hit adds 1 Stun Counter. At ${T.STUN_COUNTERS} the enemy is stunned.`),
  [ROLE.HEALER]: role(ROLE.HEALER, 0.85, 1.1,
    `Gains ${T.HEART_PER_ROUND} Heart Counter every round and 1 for every enemy it hits. At ${T.HEART_COUNTERS} it heals the most hurt ally for ${T.HEART_HEAL}.`),
  [ROLE.SUPPORT]: role(ROLE.SUPPORT, 0.85, 1.1,
    `Also charges while it waits: every ally's action gives it ${Math.round(T.SUPPORT_SHARE * 100)}% of its Special charge.`),
};

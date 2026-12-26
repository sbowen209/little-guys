/**
 * @file data/roles.js
 * @description The seven roles of the Pet Battler and what each one does here. The two kinds of
 * Attacker share a trait, and so do the two kinds of Tank. rules/simulate.js applies them, and
 * rules/dice.js does the rolling. How strong a role's stats are is in data/stats.js.
 */

import { ROLE, ROLE_META } from '../../Pets/data/constants.js';
import { TUNING as T } from '../rules/tuning.js';

const role = (id, text) => ({ ...ROLE_META[id], text });
const pct = (n) => `${Math.round(n * 100)}%`;
const edge = 'Against Healers and Supports it rolls damage with advantage: twice, and the higher counts. Against Tanks it has disadvantage: the lower counts.';
const draws = `Covers the allies next to it: when an enemy could pick either, the Tank takes over ${pct(T.TANK_SHARE)} of that ally's chance.`;

export const ROLES = {
  [ROLE.ATTACKER]:     role(ROLE.ATTACKER,
    `Physical damage. ${edge}`),
  [ROLE.AFF_ATTACKER]: role(ROLE.AFF_ATTACKER,
    `Affinity damage. ${edge}`),
  [ROLE.TANK]:         role(ROLE.TANK,
    `${draws} High physical defence.`),
  [ROLE.AFF_TANK]:     role(ROLE.AFF_TANK,
    `${draws} High affinity defence.`),
  [ROLE.STUNNER]:      role(ROLE.STUNNER,
    `Every basic attack adds 1 Stun Counter. At ${T.STUN_COUNTERS} the enemy is stunned.`),
  [ROLE.HEALER]:       role(ROLE.HEALER,
    `Every basic attack gives it 1 Heal Charge. At ${T.HEART_COUNTERS} it heals the most hurt teammate and itself. How much depends on the pet.`),
  [ROLE.SUPPORT]:      role(ROLE.SUPPORT,
    `Rolls its special charge twice every turn and keeps the higher, and whenever it acts every ally gains ${T.SUPPORT_BOOST} charge. When it is knocked out, its charge goes to the ally with the least.`),
};

/** What a pet's role does, with the amount if it is a Healer. `might` is how many times larger its flat amounts are at its level. */
export const roleText = ({ role: id, hearts }, might = 1) => `${ROLES[id].text}${hearts ? ` This one heals ${Math.round(hearts * might)}.` : ''}`;

export const isTank = (role_) => role_ === ROLE.TANK || role_ === ROLE.AFF_TANK;
const isAttacker = (role_) => role_ === ROLE.ATTACKER || role_ === ROLE.AFF_ATTACKER;
const isSoft = (role_) => role_ === ROLE.HEALER || role_ === ROLE.SUPPORT;

/** How one role rolls damage against another: 1 with advantage, -1 with disadvantage, 0 one plain roll. */
export const damageEdge = (attacker, target) => (!isAttacker(attacker) ? 0 : isSoft(target) ? 1 : isTank(target) ? -1 : 0);
/** How a role rolls its Special charge. */
export const chargeEdge = (role_) => (role_ === ROLE.SUPPORT ? 1 : 0);

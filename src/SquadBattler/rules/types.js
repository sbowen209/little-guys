/**
 * @file rules/types.js
 * @description Type matchups. The chart itself is the Pet Battler's, read from
 * there so the two games can never disagree about what beats what.
 */

import { ELEMENT, ELEMENT_META, affinityVerdict } from '../../Pets/data/constants.js';
import { TUNING } from './tuning.js';

export { ELEMENT, ELEMENT_META };

/**
 * What the matchup does to a hit: 1.2 or 0.8 for an affinity attack, 1.1 or 0.9 for a physical
 * one, and 1 when neither type minds the other. `kind` is 'physical' or 'affinity'.
 */
export const typeMultiplier = (attackType, defenceType, kind) =>
  1 + Math.sign(affinityVerdict(attackType, defenceType)) * TUNING.TYPE_EDGE[kind];

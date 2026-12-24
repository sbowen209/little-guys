/**
 * @file rules/types.js
 * @description Type matchups. The chart itself is the Pet Battler's, read from
 * there so the two games can never disagree about what beats what.
 */

import { ELEMENT, ELEMENT_META, affinityVerdict } from '../../Pets/data/constants.js';

export { ELEMENT, ELEMENT_META };

export const SUPER = 1.5;
export const RESISTED = 0.67;

/** 1.5 super effective, 0.67 resisted, 1 neutral. */
export const typeMultiplier = (attackType, defenceType) => {
  const verdict = affinityVerdict(attackType, defenceType);
  if (verdict > 0) return SUPER;
  if (verdict < 0) return RESISTED;
  return 1;
};

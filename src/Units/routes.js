/**
 * @file routes.js
 * @description The tier list and the unit guide, as links. Both have the same groups, and every unit has an address of its own. Without any data, so that whoever only needs a link
 * does not load everybody.
 */
const WORDS = { own: 'farm', wild: 'kongan', variant: 'variants', swamp: 'swamp', poacher: 'poachers', hero: 'stalkers', shelved: 'in-the-works', compare: 'compare' };

export const tiersLink = (group = null) => (group ? `#tiers-${WORDS[group]}` : '#tiers');
export const guideLink = (group = null) => (group ? `#units-${WORDS[group]}` : '#units');
export const unitLink = (id) => `#unit-${id}`;
export const isUnits = (hash) => /^#(tiers|units|unit)(-|$)/.test(hash);

const groupOf = (word) => Object.keys(WORDS).find((group) => WORDS[group] === word) ?? null;
/** { view: 'tiers' or 'units', group, id }. Without a group the tier list shows everyone, and the guide begins with the farm. */
export function placeOf(hash) {
  const [, view, rest = ''] = /^#(tiers|units|unit)(?:-(.*))?$/.exec(hash) ?? [];
  if (view === 'unit') return { view: 'units', group: null, id: rest };
  return { view: view ?? 'tiers', group: groupOf(rest), id: null };
}

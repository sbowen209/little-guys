/**
 * @file cloud/saveData.js
 * @description What a save is, and how two copies of one become one. No React, no network.
 *
 *   save = { squad: { cell: petId }, teamId, record: { teamId: { won, fought } } }
 */

import { CELLS } from '../rules/grid.js';
import { TUNING } from '../rules/tuning.js';
import { PETS } from '../data/pets.js';
import { TEAMS } from '../data/enemies.js';

const count = (value) => (Number.isInteger(value) && value > 0 ? value : 0);
const object = (value) => (value && typeof value === 'object' ? value : {});

/** Keeps only what this version of the game understands. Saves come from storage and the network, so trust nothing. */
export const cleanSave = (raw) => {
  const { squad, teamId, record } = object(raw);
  const placed = CELLS.map((cell) => [cell, object(squad)[cell]])
    .filter(([, id], i, all) => Object.hasOwn(PETS, id) && all.findIndex(([, other]) => other === id) === i);
  return {
    squad: Object.fromEntries(placed.slice(0, TUNING.MAX_SQUAD)),
    teamId: TEAMS.some((t) => t.id === teamId) ? teamId : TEAMS[0].id,
    // Sorted, because the database does not keep the order of keys.
    record: Object.fromEntries(Object.entries(object(record)).sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([id, r]) => [id, { won: count(object(r).won), fought: count(object(r).fought) }])),
  };
};

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const sameSave = (a, b) => same(cleanSave(a), cleanSave(b));

/**
 * Two devices changed the same save. `base` is the last copy they agreed on.
 * Fights from both are added up; the squad and team are this device's if it changed them.
 */
export const mergeSaves = (base, local, remote) => {
  const [b, l, r] = [base, local, remote].map(cleanSave);
  const total = (id, key) => Math.max(0, (r.record[id]?.[key] ?? 0) + (l.record[id]?.[key] ?? 0) - (b.record[id]?.[key] ?? 0));
  const ids = [...new Set([...Object.keys(l.record), ...Object.keys(r.record)])];
  return cleanSave({
    squad: same(l.squad, b.squad) ? r.squad : l.squad,
    teamId: l.teamId === b.teamId ? r.teamId : l.teamId,
    record: Object.fromEntries(ids.map((id) => [id, { won: total(id, 'won'), fought: total(id, 'fought') }])),
  });
};

/** Tidies a typed code to the form the database made: ABCD-EFGH-JKMN. Null if it cannot be one. */
export const tidyCode = (typed) => {
  const letters = String(typed).toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
  return /^[0-9A-HJKMNP-TV-Z]{12}$/.test(letters) ? letters.match(/.{4}/g).join('-') : null;
};

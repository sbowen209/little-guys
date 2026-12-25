/**
 * @file cloud/saveData.js
 * @description What a save is, and how two copies of one become one. No React, no network.
 *
 *   save = {
 *     squad: { cell: petId }, teamId,
 *     record: { teamId: { won, fought } },   single fights
 *     league: { lordId: { won, fought } },   whole league matches
 *   }
 *
 * The database refuses a save over 4096 bytes. This is about 1900 with every team and lord played.
 */

import { CELLS } from '../rules/grid.js';
import { TUNING } from '../rules/tuning.js';
import { PETS } from '../data/pets.js';
import { LORD_TEAMS } from '../data/lords.js';

const count = (value) => (Number.isInteger(value) && value > 0 ? value : 0);
const object = (value) => (value && typeof value === 'object' ? value : {});

// Sorted, because the database does not keep the order of keys. A reset leaves nothing behind, not zeros.
const cleanTally = (raw) => Object.fromEntries(Object.entries(object(raw)).sort(([a], [b]) => (a < b ? -1 : 1))
  .map(([id, r]) => [id, { won: count(object(r).won), fought: count(object(r).fought) }])
  .filter(([, r]) => r.fought > 0));

/** Keeps only what this version of the game understands. Saves come from storage and the network, so trust nothing. */
export const cleanSave = (raw) => {
  const { squad, teamId, record, league } = object(raw);
  const placed = CELLS.map((cell) => [cell, object(squad)[cell]])
    .filter(([, id], i, all) => Object.hasOwn(PETS, id) && all.findIndex(([, other]) => other === id) === i);
  return {
    squad: Object.fromEntries(placed.slice(0, TUNING.MAX_SQUAD)),
    teamId: LORD_TEAMS.some((t) => t.id === teamId) ? teamId : LORD_TEAMS[0].id,
    record: cleanTally(record),
    league: cleanTally(league),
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
  const addUp = (tally) => {
    const total = (id, key) => Math.max(0, (r[tally][id]?.[key] ?? 0) + (l[tally][id]?.[key] ?? 0) - (b[tally][id]?.[key] ?? 0));
    const ids = [...new Set([...Object.keys(l[tally]), ...Object.keys(r[tally])])];
    return Object.fromEntries(ids.map((id) => [id, { won: total(id, 'won'), fought: total(id, 'fought') }]));
  };
  return cleanSave({
    squad: same(l.squad, b.squad) ? r.squad : l.squad,
    teamId: l.teamId === b.teamId ? r.teamId : l.teamId,
    record: addUp('record'),
    league: addUp('league'),
  });
};

/** What cloud/sync.js needs to know about this save. */
export const SQUAD_SAVE = {
  clean: cleanSave,
  same: sameSave,
  merge: mergeSaves,
  /** Use the shared squad if there is one, and add this device's own wins. */
  firstBase: (local, remote) => cleanSave(Object.keys(remote.squad).length ? { ...local, record: {}, league: {} } : null),
  /** A friend's changes never move your pets while you are playing. */
  playing: (merged, local) => ({ ...merged, squad: local.squad, teamId: local.teamId }),
  /**
   * A page opened before the league existed drops those wins whenever it saves. Read them
   * as unchanged, and write them back.
   */
  mend: (raw, base) => (!raw.league && Object.keys(base.league).length > 0 ? { ...raw, league: base.league } : null),
};

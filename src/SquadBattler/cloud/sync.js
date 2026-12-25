/**
 * @file cloud/sync.js
 * @description The shared save of the Squad Battler (src/cloud/sync.js), with its own rules.
 * Wins from everyone are added together. The shared squad is only picked up when the game opens,
 * so a friend's changes never move your pets while you are playing.
 */

import { createCloudSync as createSync } from '../../cloud/sync.js';
import { cleanSave, mergeSaves, sameSave } from './saveData.js';

const rules = {
  clean: cleanSave,
  same: sameSave,
  merge: mergeSaves,
  /** Use the shared squad if there is one, and add this device's own wins. */
  firstBase: (remote, local) => cleanSave(Object.keys(remote.squad).length ? { ...local, record: {}, league: {} } : null),
  keep: (merged, local) => ({ ...merged, squad: local.squad, teamId: local.teamId }),
  /** A page opened before the league existed drops those wins whenever it saves. Read them as unchanged, and write them back. */
  mend: (save, base) => (!save.league && Object.keys(base.league).length ? { ...save, league: base.league } : null),
};

export const createCloudSync = (options) => createSync({ ...options, rules });

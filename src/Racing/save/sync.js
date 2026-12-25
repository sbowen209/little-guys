/**
 * @file save/sync.js
 * @description Racing's shared save (src/cloud/sync.js), with its own rules. It is a save of its
 * own in the same database, and never touches the Squad Battler's.
 */

import { createCloudSync } from '../../cloud/sync.js';
import { cleanShared, firstBase, forDatabase, mergeShared, sameShared } from './saveData.js';

const rules = { clean: cleanShared, same: sameShared, merge: mergeShared, firstBase };

export const createRacingSync = ({ api, ...options }) => createCloudSync({
  ...options,
  rules,
  api: { load: api.load, write: (code, revision, save) => api.write(code, revision, forDatabase(save)) },
});

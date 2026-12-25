/**
 * @file cloud/useCloudSave.js
 * @description The Squad Battler's shared save, connected to the game (src/cloud/useCloudSave.js).
 */

import { useCloudSave as useShared } from '../../cloud/useCloudSave.js';
import { cleanSave } from './saveData.js';
import { createCloudSync } from './sync.js';

/** Everyone who opens the game plays on this one save, so there is nothing to type in. */
const SAVE = { code: import.meta.env.VITE_SHARED_SAVE, linkKey: 'squad_battler_cloud_v1', start: createCloudSync, clean: cleanSave };

/** `adopt` receives a save that came from the cloud. It must not change between renders. */
export const useCloudSave = (saved, adopt) => useShared(SAVE, saved, adopt);

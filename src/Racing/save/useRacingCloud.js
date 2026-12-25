/**
 * @file save/useRacingCloud.js
 * @description Racing's shared save, connected to the game (src/cloud/useCloudSave.js). Without
 * VITE_RACING_SAVE, as in development, nothing leaves the device.
 */

import { useCloudSave } from '../../cloud/useCloudSave.js';
import { cleanShared } from './saveData.js';
import { createRacingSync } from './sync.js';

const SAVE = { code: import.meta.env.VITE_RACING_SAVE, linkKey: 'mount_racing_cloud_v1', start: createRacingSync, clean: cleanShared };

/** `adopt` receives a save that came from the cloud. It must not change between renders. */
export const useRacingCloud = (shared, adopt) => useCloudSave(SAVE, shared, adopt);

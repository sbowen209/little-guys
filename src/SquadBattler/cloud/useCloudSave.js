/**
 * @file cloud/useCloudSave.js
 * @description Connects cloud/sync.js to the game. Returns how saving is going:
 * 'connecting', 'saving', 'saved', 'offline' or 'missing', or null when it is not set up.
 */

import { useEffect, useState } from 'react';
import { SHARED_SAVE, api, cloudAvailable } from './api.js';
import { cleanSave } from './saveData.js';
import { createCloudSync } from './sync.js';

const LINK_KEY = 'squad_battler_cloud_v1';

const loadLink = () => {
  try {
    const link = JSON.parse(localStorage.getItem(LINK_KEY));
    if (!link?.code) return null;
    return { code: link.code, revision: link.revision, base: cleanSave(link.base), ...(link.pending && { pending: cleanSave(link.pending) }) };
  } catch {
    return null;
  }
};

const storeLink = (link) => {
  try {
    localStorage.setItem(LINK_KEY, JSON.stringify(link));
  } catch { /* Storage can be off; the game still works. */ }
};

/** `adopt` receives a save that came from the cloud. It must not change between renders. */
export function useCloudSave(saved, adopt) {
  const [status, setStatus] = useState('connecting');
  const [sync] = useState(() => (cloudAvailable
    ? createCloudSync({ api, code: SHARED_SAVE, link: loadLink(), local: saved, storeLink, adopt, onStatus: setStatus })
    : null));

  useEffect(() => { sync?.changed(saved); }, [sync, saved]);

  useEffect(() => {
    if (!sync) return undefined;
    // Coming back may mean another device has played. Leaving is the last chance to send.
    const look = () => sync.syncNow(document.visibilityState === 'visible');
    const online = () => sync.syncNow(true);
    sync.syncNow(true);
    document.addEventListener('visibilitychange', look);
    window.addEventListener('online', online);
    return () => {
      sync.stop();
      document.removeEventListener('visibilitychange', look);
      window.removeEventListener('online', online);
    };
  }, [sync]);

  return sync && status;
}

/**
 * @file cloud/useCloudSave.js
 * @description Connects cloud/sync.js to the game. Returns null when cloud saves are not set up.
 */

import { useEffect, useMemo, useState } from 'react';
import { api, cloudAvailable } from './api.js';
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
    if (link) localStorage.setItem(LINK_KEY, JSON.stringify(link));
    else localStorage.removeItem(LINK_KEY);
  } catch { /* Storage can be off; the game still works. */ }
};

/** `adopt` receives a save that came from the cloud. It must not change between renders. */
export function useCloudSave(saved, adopt) {
  const [link] = useState(loadLink);
  const [state, setState] = useState({ code: link?.code ?? null, status: 'saved' });
  const [sync] = useState(() => (cloudAvailable ? createCloudSync({ api, link, local: saved, storeLink, adopt, onState: setState }) : null));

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

  return useMemo(() => sync && { ...state, create: sync.create, open: sync.open, leave: sync.leave }, [sync, state]);
}

/**
 * @file cloud/useCloudSave.js
 * @description Connects cloud/sync.js to the game. Returns how saving is going:
 * 'connecting', 'saving', 'saved', 'offline' or 'missing', or null when it is not set up.
 */

import { useEffect, useState } from 'react';
import { SHARED_SAVE, api, cloudAvailable } from './api.js';
import { SQUAD_SAVE } from './saveData.js';
import { createCloudSync } from './sync.js';

/** Which save, what is in it (sync.js), and where this device remembers how far it got. */
const SQUAD = { code: SHARED_SAVE, kind: SQUAD_SAVE, linkKey: 'squad_battler_cloud_v1' };

const loadLink = ({ linkKey, kind }) => {
  try {
    const link = JSON.parse(localStorage.getItem(linkKey));
    if (!link?.code) return null;
    return { code: link.code, revision: link.revision, base: kind.clean(link.base), ...(link.pending && { pending: kind.clean(link.pending) }) };
  } catch {
    return null;
  }
};

const storeLinkAt = (linkKey) => (link) => {
  try {
    localStorage.setItem(linkKey, JSON.stringify(link));
  } catch { /* Storage can be off; the game still works. */ }
};

/** `adopt` receives a save that came from the cloud. Neither it nor `place` may change between renders. */
export function useCloudSave(saved, adopt, place = SQUAD) {
  const [status, setStatus] = useState('connecting');
  const [sync] = useState(() => (cloudAvailable(place.code)
    ? createCloudSync({ api, code: place.code, kind: place.kind, link: loadLink(place), local: saved, storeLink: storeLinkAt(place.linkKey), adopt, onStatus: setStatus })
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

/**
 * @file cloud/useCloudSave.js
 * @description Connects cloud/sync.js to a game. Returns how saving is going: 'connecting',
 * 'saving', 'saved', 'offline' or 'missing', or null when it is not set up.
 */

import { useEffect, useState } from 'react';
import { api, cloudAvailable } from './api.js';

const loadLink = (key, clean) => {
  try {
    const link = JSON.parse(localStorage.getItem(key));
    if (!link?.code) return null;
    return { code: link.code, revision: link.revision, base: clean(link.base), ...(link.pending && { pending: clean(link.pending) }) };
  } catch {
    return null;
  }
};

const storeLink = (key) => (link) => {
  try {
    localStorage.setItem(key, JSON.stringify(link));
  } catch { /* Storage can be off; the game still works. */ }
};

/**
 *   code     which save everyone shares. Without one, nothing leaves the device
 *   linkKey  where this device keeps what it last agreed on with the cloud
 *   start    makes the sync of the game: createCloudSync with its own rules (sync.js)
 *   clean    from those rules
 *
 * `adopt` receives a save that came from the cloud. It must not change between renders.
 */
export function useCloudSave({ code, linkKey, start, clean }, saved, adopt) {
  const [status, setStatus] = useState('connecting');
  const [sync] = useState(() => (cloudAvailable && code
    ? start({ api, code, link: loadLink(linkKey, clean), local: saved, storeLink: storeLink(linkKey), adopt, onStatus: setStatus })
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

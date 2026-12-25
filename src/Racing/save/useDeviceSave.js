/**
 * @file save/useDeviceSave.js
 * @description Everything racing keeps, on this device and in the cloud. The device comes first:
 * a change is stored before anything else hears about it.
 */

import { useCallback, useMemo, useState } from 'react';
import { adoptShared, carryOver, sharedOf } from './deviceSave.js';
import { useRacingCloud } from './useRacingCloud.js';

const KEY = 'mount_racing_v1';
const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const store = (device) => { try { localStorage.setItem(KEY, JSON.stringify(device)); } catch { /* Storage can be off; it lasts until the page closes. */ } };

/** What was carried over is stored at once, so it is only ever done the first time. */
const load = () => {
  const device = carryOver(read(KEY), read('playerProfiles'), read('raceHistory'));
  store(device);
  return device;
};

/** Returns { device, change(edit), cloudStatus }. `edit` gets the device's save and returns the next one (deviceSave.js). */
export function useDeviceSave() {
  const [device, setDevice] = useState(load);
  const change = useCallback((edit) => setDevice((old) => { const next = edit(old); store(next); return next; }), []);

  const adopt = useCallback((next) => change((old) => adoptShared(old, next)), [change]);
  const shared = useMemo(() => sharedOf(device), [device]);
  const cloudStatus = useRacingCloud(shared, adopt);
  return { device, change, cloudStatus };
}

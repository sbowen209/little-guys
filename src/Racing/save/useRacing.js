/**
 * @file save/useRacing.js
 * @description Everything racing remembers, and what can happen to it. Every change is on the device
 * at once; the cloud follows (SquadBattler/cloud/useCloudSave.js).
 */

import { useCallback, useMemo, useState } from 'react';
import { useCloudSave } from '../../SquadBattler/cloud/useCloudSave.js';
import { nextHeat, settle } from '../rules/circuit.js';
import { keepCopy, loadOpen, loadSaved, storeOpen, storeSaved, takeIn, toShared } from './device.js';
import { addHeat } from './addHeat.js';
import { RACING_SAVE, startedAt } from './shared.js';

/** Racing has a shared save of its own, set in .env.production. Development has none unless .env.local says so. */
const RACING = { code: import.meta.env.VITE_RACING_SAVE, kind: RACING_SAVE, linkKey: 'racing_cloud_v1' };

export function useRacing() {
  const [saved, setSaved] = useState(loadSaved);
  const [open, setOpen] = useState(loadOpen);

  const change = useCallback((edit) => setSaved((old) => {
    const next = edit(old);
    storeSaved(next);
    return next;
  }), []);
  const setCircuit = useCallback((circuit) => { storeOpen(circuit); setOpen(circuit); }, []);

  const shared = useMemo(() => toShared(saved), [saved]);
  const adopt = useCallback((news) => { keepCopy(); change((old) => takeIn(old, news)); }, [change]);
  const cloudStatus = useCloudSave(shared, adopt, RACING);

  return {
    saved, open, cloudStatus,
    startCircuit: setCircuit,
    /** `race` is the finished heat. */
    finishHeat: (race) => {
      const result = settle(open.heats[nextHeat(open)], race);
      change((old) => addHeat(old, open, result));
      setCircuit({ ...open, results: [...open.results, result] });
    },
    closeCircuit: () => setCircuit(null),
    editMount: (id, mount) => change((old) => ({ ...old, mounts: { ...old.mounts, [id]: mount } })),
    removeRace: (id) => change((old) => (old.examples.some((r) => r.id === id)
      ? { ...old, examples: old.examples.filter((r) => r.id !== id) }
      : { ...old, races: old.races.filter((r) => r.id !== id), gone: [id, ...old.gone] })),
    clearRaces: () => change((old) => ({ ...old, races: [], examples: [], gone: [], cleared: Math.max(old.cleared, ...old.races.map((r) => startedAt(r.id))) })),
  };
}

/**
 * @file save/useRacing.js
 * @description Everything racing remembers, and what can happen to it. Every change is on the device
 * at once; the cloud follows (src/cloud/useCloudSave.js).
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { createCloudSync } from '../../cloud/sync.js';
import { useCloudSave } from '../../cloud/useCloudSave.js';
import { nextHeat, settle, watchAgain } from '../rules/circuit.js';
import { oddsSoon } from '../rules/umbra.js';
import { addHeat } from './addHeat.js';
import { keepCopy, loadOpen, loadReplays, loadSaved, readReplays, storeOpen, storeReplays, storeSaved, takeIn, toShared } from './device.js';
import { RULES, fromRecord, isArchived, startedAt, withRecord } from './shared.js';

/** Racing has a shared save of its own, set in .env.production. Development has none unless .env.local says so. */
const SAVE = {
  code: import.meta.env.VITE_RACING_SAVE, linkKey: 'racing_cloud_v1', clean: RULES.clean,
  start: (options) => createCloudSync({ ...options, rules: RULES }),
};

export function useRacing() {
  const [saved, setSaved] = useState(loadSaved);
  const [open, setOpen] = useState(loadOpen);
  const [replays, setReplays] = useState(loadReplays);

  const change = useCallback((edit) => setSaved((old) => {
    const next = edit(old);
    storeSaved(next);
    return next;
  }), []);
  const changeReplays = useCallback((edit) => setReplays((old) => {
    const next = readReplays(edit(old));
    storeReplays(next);
    return next;
  }), []);
  const setCircuit = useCallback((circuit) => { storeOpen(circuit); setOpen(circuit); }, []);

  const shared = useMemo(() => toShared(saved), [saved]);
  const adopt = useCallback((news) => { keepCopy(); change((old) => takeIn(old, news)); }, [change]);
  const cloudStatus = useCloudSave(SAVE, shared, adopt);

  /**
   * The Umbra chance of every heat goes into the Codex with it. It is counted once the heat is over, a
   * little at a time, and also for heats from before it was kept, if this device can still race them.
   */
  useEffect(() => {
    for (const { id, heats } of saved.races) {
      for (const [i, heat] of heats.entries()) {
        const again = heat.length < 8 && watchAgain(heat, replays[id]?.[i]);
        if (!again) continue;
        return oddsSoon(again.racers, (share) => change((old) => ({ ...old, races: old.races.map((race) => (race.id === id ? { ...race, heats: race.heats.map((h, n) => (n === i ? [...h.slice(0, 7), Math.round(share * 100)] : h)) } : race)) })));
      }
    }
    return undefined;
  }, [saved.races, replays, change]);

  /** Your mounts as the pages show them, each with its whole record. */
  const mounts = useMemo(() => Object.fromEntries(Object.entries(saved.mounts).map(([id, mount]) => [id, withRecord(mount)])), [saved.mounts]);

  return {
    saved, mounts, open, replays, cloudStatus,
    startCircuit: setCircuit,
    /** `race` is the finished heat. */
    finishHeat: (race) => {
      const heat = open.heats[nextHeat(open)];
      const result = settle(heat, race);
      change((old) => addHeat(old, open, result));
      if (!open.practice) changeReplays((old) => ({ ...old, [open.id]: [...(old[open.id] ?? []), { seed: heat.seed, pair: [heat.player, heat.rival] }] }));
      setCircuit({ ...open, results: [...open.results, result] });
    },
    closeCircuit: () => setCircuit(null),
    /** `mount` as the pages show it. */
    editMount: (id, mount) => change((old) => ({ ...old, mounts: { ...old.mounts, [id]: fromRecord(mount) } })),
    removeRace: (id) => {
      change((old) => (old.examples.some((r) => r.id === id)
        ? { ...old, examples: old.examples.filter((r) => r.id !== id) }
        : { ...old, races: old.races.filter((r) => r.id !== id), gone: [id, ...old.gone] }));
      changeReplays((old) => Object.fromEntries(Object.entries(old).filter(([other]) => other !== id)));
    },
    /** All but the archive. */
    clearRaces: () => {
      change((old) => ({ ...old, races: [], gone: old.gone.filter(isArchived), cleared: Math.max(old.cleared, ...old.races.map((r) => startedAt(r.id))) }));
      changeReplays(() => ({}));
    },
  };
}

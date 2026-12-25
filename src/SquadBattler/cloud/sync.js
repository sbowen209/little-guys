/**
 * @file cloud/sync.js
 * @description Keeps the save on this device and the shared one in the cloud the same.
 * Everyone who plays uses the same shared save. The device always comes first: every
 * change is already in localStorage before this file hears about it, so a failed
 * request loses nothing.
 *
 *   link = { code, revision, base, pending }
 *     base      the last copy this device and the cloud agreed on
 *     pending   a write we never heard back about. It may have arrived
 *
 * Wins from everyone are added together. The shared squad is only picked up when the
 * game opens, so a friend's changes never move your pets while you are playing.
 *
 * `api` is cloud/api.js, or a fake one in the tests. `kind` knows what is in a save. It is the
 * Squad Battler's unless said otherwise; mount racing has its own (src/Racing/save/shared.js).
 *
 *   kind = {
 *     clean(raw)                   only what this version of the game understands
 *     same(a, b)                   do two saves hold the same?
 *     merge(base, local, remote)   two devices changed the same save
 *     firstBase(local, remote)     what to compare with the first time on this device
 *     playing(merged, local)       what to pick up while the game is being played
 *     mend(raw, base)              the save an older version of the game damaged, repaired, or null
 *   }
 */

import { SQUAD_SAVE } from './saveData.js';

const WAIT = 1200;

export function createCloudSync({ api, code, kind = SQUAD_SAVE, link: savedLink, local: firstLocal, storeLink, adopt, onStatus }) {
  let link = savedLink?.code === code ? savedLink : null;
  let local = firstLocal;
  let opening = true;
  let timer = null;
  let running = false;
  let queued = false;
  /** The cloud's copy was damaged and needs writing back. */
  let restore = false;

  const setLink = (next) => { link = next; storeLink(next); };

  const takeIn = ({ save, revision }) => {
    const mended = link && kind.mend(save, link.base);
    restore = Boolean(mended);
    const remote = kind.clean(mended || save);
    // If the cloud holds exactly what we last sent, that write did arrive: do not count its fights twice.
    const base = !link ? kind.firstBase(local, remote) : link.pending && kind.same(remote, link.pending) ? link.pending : link.base;
    const merged = kind.merge(base, local, remote);
    const next = opening ? merged : kind.playing(merged, local);
    setLink({ code, revision, base: remote });
    if (!kind.same(next, local)) { local = next; adopt(next); }
  };

  const exchange = async (pull) => {
    if (pull || !link || link.pending) {
      const found = await api.load(code);
      if (!found) { onStatus('missing'); return; }
      if (found.revision !== link?.revision) takeIn(found);
      opening = false;
    }
    while (restore || !kind.same(local, link.base)) {
      const sent = local;
      onStatus('saving');
      setLink({ ...link, pending: sent });
      const answer = await api.write(code, link.revision, sent);
      if (!answer) { onStatus('missing'); return; }
      if (answer.ok) {
        restore = false;
        setLink({ code, revision: answer.revision, base: sent });
      } else takeIn(answer);
    }
    setLink({ code, revision: link.revision, base: link.base });
    onStatus('saved');
  };

  /** One exchange at a time. Asking during one runs another straight after. */
  const syncNow = async (pull = false) => {
    clearTimeout(timer);
    if (running) { queued = true; return; }
    running = true;
    try { await exchange(pull); } catch { onStatus('offline'); }
    running = false;
    if (queued) { queued = false; await syncNow(true); }
  };

  return {
    syncNow,
    stop: () => clearTimeout(timer),
    changed(save) {
      local = save;
      if (link && !restore && kind.same(local, link.base)) return;
      clearTimeout(timer);
      timer = setTimeout(syncNow, WAIT);
    },
  };
}

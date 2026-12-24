/**
 * @file cloud/sync.js
 * @description Keeps the save on this device and the one in the cloud the same.
 * The device always comes first: every change is already in localStorage before
 * this file hears about it, so a failed request loses nothing.
 *
 *   link = { code, revision, base, pending }
 *     base      the last copy this device and the cloud agreed on
 *     pending   a write we never heard back about. It may have arrived
 *
 * `api` is cloud/api.js, or a fake one in the tests.
 */

import { cleanSave, mergeSaves, sameSave } from './saveData.js';

const WAIT = 1200;

export function createCloudSync({ api, link: savedLink, local: firstLocal, storeLink, adopt, onState }) {
  let link = savedLink;
  let local = firstLocal;
  let status = 'saved'; // saved | saving | offline | missing
  let timer = null;
  let running = false;
  let queued = false;

  const report = (next = status) => { status = next; onState({ code: link?.code ?? null, status }); };
  const setLink = (next) => { link = next; storeLink(next); };

  const takeIn = ({ save, revision }) => {
    const remote = cleanSave(save);
    // If the cloud holds exactly what we last sent, that write did arrive: do not count its fights twice.
    const base = link.pending && sameSave(remote, link.pending) ? link.pending : link.base;
    const merged = mergeSaves(base, local, remote);
    setLink({ code: link.code, revision, base: remote });
    if (!sameSave(merged, local)) { local = merged; adopt(merged); }
  };

  const exchange = async (pull) => {
    const { code } = link;
    const left = () => link?.code !== code;
    if (pull || link.pending) {
      const found = await api.load(code);
      if (left()) return;
      if (!found) { report('missing'); return; }
      if (found.revision !== link.revision) takeIn(found);
    }
    while (!sameSave(local, link.base)) {
      const sent = local;
      report('saving');
      setLink({ ...link, pending: sent });
      const answer = await api.write(code, link.revision, sent);
      if (left()) return;
      if (!answer) { report('missing'); return; }
      if (answer.ok) setLink({ code, revision: answer.revision, base: sent });
      else takeIn(answer);
    }
    setLink({ code, revision: link.revision, base: link.base });
    report('saved');
  };

  /** One exchange at a time. Asking during one runs another straight after. */
  const syncNow = async (pull = false) => {
    clearTimeout(timer);
    if (!link) return;
    if (running) { queued = true; return; }
    running = true;
    const { code } = link;
    try {
      await exchange(pull);
    } catch {
      if (link?.code === code) report('offline');
    }
    running = false;
    if (queued) { queued = false; await syncNow(true); }
  };

  return {
    syncNow,
    stop: () => clearTimeout(timer),

    changed(save) {
      local = save;
      if (!link || sameSave(local, link.base)) return;
      clearTimeout(timer);
      timer = setTimeout(syncNow, WAIT);
    },

    /** Puts this device's save in the cloud under a new code. */
    async create() {
      const sent = local;
      const { code, revision } = await api.create(sent);
      setLink({ code, revision, base: sent });
      report('saved');
      await syncNow();
    },

    /** Replaces this device's save with the one that has this code. False if there is none. */
    async open(code) {
      const found = await api.load(code);
      if (!found) return false;
      local = cleanSave(found.save);
      setLink({ code, revision: found.revision, base: local });
      adopt(local);
      report('saved');
      return true;
    },

    /** Forgets the code on this device. Both copies stay where they are. */
    leave() {
      clearTimeout(timer);
      setLink(null);
      report('saved');
    },
  };
}

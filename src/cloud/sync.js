/**
 * @file cloud/sync.js
 * @description Keeps a save on this device and the shared one in the cloud the same. Everyone
 * who plays uses the same shared save. The device always comes first: every change is already in
 * localStorage before this file hears about it, so a failed request loses nothing.
 *
 *   link = { code, revision, base, pending }
 *     base      the last copy this device and the cloud agreed on
 *     pending   a write we never heard back about. It may have arrived
 *
 * What a save is, and how two become one, is each game's own business:
 *
 *   rules = {
 *     clean(raw)                    keeps only what the game understands
 *     same(a, b)                    whether two saves say the same
 *     merge(base, local, remote)    one save from two that both began as `base`
 *     firstBase(remote, local)      what to merge from, the first time on a device
 *     keep(merged, local)           optional: what may not change under someone who is playing
 *     mend(save, base)              optional: a repaired copy of a save an old version damaged, or null
 *   }
 *
 * `api` is cloud/api.js, or a fake one in the tests.
 */

const WAIT = 1200;

export function createCloudSync({ api, code, rules, link: savedLink, local: firstLocal, storeLink, adopt, onStatus }) {
  let link = savedLink?.code === code ? savedLink : null;
  let local = firstLocal;
  let opening = true;
  let timer = null;
  let running = false;
  let queued = false;
  /** The cloud's copy was damaged and has to be written back. */
  let restore = false;

  const setLink = (next) => { link = next; storeLink(next); };

  const takeIn = ({ save, revision }) => {
    const mended = link ? rules.mend?.(save, link.base) ?? null : null;
    restore = mended !== null;
    const remote = rules.clean(mended ?? save);
    // If the cloud holds exactly what we last sent, that write did arrive: do not count its results twice.
    const base = !link ? rules.firstBase(remote, local) : link.pending && rules.same(remote, link.pending) ? link.pending : link.base;
    const merged = rules.merge(base, local, remote);
    const next = opening || !rules.keep ? merged : rules.keep(merged, local);
    setLink({ code, revision, base: remote });
    if (!rules.same(next, local)) { local = next; adopt(next); }
  };

  const exchange = async (pull) => {
    if (pull || !link || link.pending) {
      const found = await api.load(code);
      if (!found) { onStatus('missing'); return; }
      if (found.revision !== link?.revision) takeIn(found);
      opening = false;
    }
    while (restore || !rules.same(local, link.base)) {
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
      if (link && !restore && rules.same(local, link.base)) return;
      clearTimeout(timer);
      timer = setTimeout(syncNow, WAIT);
    },
  };
}

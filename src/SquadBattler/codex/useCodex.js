/**
 * @file codex/useCodex.js
 * @description The Codex on this device: a list of entries (entries.js), and next to it one
 * recording for each fight, stored apart because they are only needed to watch one.
 * The shared save is too small for any of this, so only the win counts are shared.
 */

import { useCallback, useState } from 'react';
import { cleanEntries, fromOldLog } from './entries.js';
import { pack, unpack } from './recording.js';

const KEY = 'squad_battler_codex_v1';
const OLD_KEY = 'squad_battler_league_v1';
const FIGHT = 'squad_battler_fight_';
const LENGTH = 60;

const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const fightKey = (id, game) => `${FIGHT}${id}_${game}`;
const recordingsOf = (entries) => entries.flatMap(({ id, games }) => games.map((_, i) => fightKey(id, i)));
const forget = (keys) => keys.forEach((key) => { try { localStorage.removeItem(key); } catch { /* Nothing was kept, then. */ } });

const load = () => cleanEntries(read(KEY) ?? fromOldLog(read(OLD_KEY)?.log ?? []));
const loadRecorded = () => { try { return new Set(Object.keys(localStorage).filter((key) => key.startsWith(FIGHT))); } catch { return new Set(); } };

/** Browsers give a site about 5 MB. When that is full, the oldest recordings make room. */
const record = (key, text, oldest) => {
  const dropped = [];
  for (;;) {
    try {
      localStorage.setItem(key, text);
      return { kept: true, dropped };
    } catch {
      const next = oldest.pop();
      if (!next) return { kept: false, dropped };
      forget([next]);
      dropped.push(next);
    }
  }
};

export function useCodex() {
  const [entries, setEntries] = useState(load);
  const [recorded, setRecorded] = useState(loadRecorded);

  const write = useCallback((next) => {
    setEntries(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* Storage can be off; it lasts until the page closes. */ }
  }, []);

  /** Takes what entries.js makes. The entry is there at once; its recordings follow a moment later. */
  const add = useCallback(async ({ entry, beats }) => {
    const next = [entry, ...entries].slice(0, LENGTH);
    forget(recordingsOf(entries.filter((e) => !next.includes(e))));
    write(next);
    for (const [i, fight] of beats.entries()) {
      if (!fight) continue;
      const key = fightKey(entry.id, i);
      const { kept, dropped } = record(key, await pack(fight), recordingsOf(next.slice(1)).filter((k) => localStorage.getItem(k)));
      setRecorded((old) => new Set([...old, ...(kept ? [key] : [])].filter((k) => !dropped.includes(k))));
    }
  }, [entries, write]);

  /** Removes entries of one kind, or all of them. */
  const clear = useCallback((kind) => {
    const gone = entries.filter((e) => !kind || e.kind === kind);
    forget(recordingsOf(gone));
    write(entries.filter((e) => !gone.includes(e)));
  }, [entries, write]);

  const canWatch = (id, game) => recorded.has(fightKey(id, game));
  const watch = (id, game) => unpack(localStorage.getItem(fightKey(id, game)));

  return { entries, add, clear, canWatch, watch };
}

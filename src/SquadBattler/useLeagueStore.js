/**
 * @file useLeagueStore.js
 * @description What the league keeps on this device: matches still being played, one for each
 * lord, and a log of finished ones with both line-ups. Only the win counts go in the shared
 * save (cloud/saveData.js), because the log would not fit there.
 *
 *   { open: { lordId: match }, log: [{ at, lord, name, games: [{ won, squad, foe }] }] }
 */

import { useCallback, useState } from 'react';
import { isMatch, opponentOf } from './rules/league.js';

const KEY = 'squad_battler_league_v1';
const LOG_LENGTH = 50;

const load = () => {
  try {
    const { open, log } = JSON.parse(localStorage.getItem(KEY));
    // Pets and lords can change between versions. A match that no longer fits is dropped, not repaired.
    return { open: Object.fromEntries(Object.entries(open).filter(([, match]) => isMatch(match))), log: Array.isArray(log) ? log : [] };
  } catch {
    return { open: {}, log: [] };
  }
};

/** A finished match as it is remembered. It copies the lord's teams, so changing a lord later does not rewrite history. */
const logEntry = (match, name) => ({
  at: Date.now(), lord: match.lord, name,
  games: match.games.map(({ won }, i) => {
    const { cells, ace } = match.squads[i];
    const foe = opponentOf(match, i);
    return { won, squad: { cells, ace }, foe: { name: foe.name, level: foe.level, cells: foe.cells, ace: foe.ace } };
  }),
});

export function useLeagueStore() {
  const [store, setStore] = useState(load);

  const change = useCallback((edit) => setStore((old) => {
    const next = edit(old);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* Storage can be off; the league still works. */ }
    return next;
  }), []);

  const keep = useCallback((match) => change((s) => ({ ...s, open: { ...s.open, [match.lord]: match } })), [change]);
  const close = useCallback((match, name) => {
    const entry = logEntry(match, name);
    change((s) => ({
      open: Object.fromEntries(Object.entries(s.open).filter(([lord]) => lord !== match.lord)),
      log: [entry, ...s.log].slice(0, LOG_LENGTH),
    }));
  }, [change]);

  return { ...store, keep, close };
}

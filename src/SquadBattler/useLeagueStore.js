/**
 * @file useLeagueStore.js
 * @description The league matches open on this device, one for each lord. A match stays open
 * until you save it to the Codex or discard it, even when its last game is played.
 *
 *   { open: { lordId: match } }
 */

import { useCallback, useState } from 'react';
import { readMatch } from './rules/league.js';

const KEY = 'squad_battler_league_v1';

const load = () => {
  try {
    const { open } = JSON.parse(localStorage.getItem(KEY));
    // Pets and lords can change between versions. A match that no longer fits is dropped, not repaired.
    return Object.fromEntries(Object.entries(open).map(([lord, match]) => [lord, readMatch(match)]).filter(([, match]) => match));
  } catch {
    return {};
  }
};

export function useLeagueStore() {
  const [open, setOpen] = useState(load);

  const change = useCallback((edit) => setOpen((old) => {
    const next = edit(old);
    try {
      // Anything else under this key stays: an old log is still read by the Codex.
      localStorage.setItem(KEY, JSON.stringify({ ...JSON.parse(localStorage.getItem(KEY)), open: next }));
    } catch { /* Storage can be off; the league still works. */ }
    return next;
  }), []);

  const keep = useCallback((match) => change((now) => ({ ...now, [match.lord]: match })), [change]);
  const discard = useCallback((match) => change((now) => Object.fromEntries(Object.entries(now).filter(([lord]) => lord !== match.lord))), [change]);
  const clear = useCallback(() => change(() => ({})), [change]);

  return { open, keep, discard, clear };
}

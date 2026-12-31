import { useState } from 'react';
import { OWNED, SAVED_ON, TARGETS } from '../data/saved.js';
import { WORD } from '../data/runewords.js';

const KEY = 'runes_v1';
const saved = () => ({ owned: { ...OWNED }, targets: [...TARGETS] });

/** What this browser has of its own, unless data/saved.js was changed since. */
function read() {
  try {
    const own = JSON.parse(localStorage.getItem(KEY));
    if (own?.from === SAVED_ON && own.owned && Array.isArray(own.targets)) return { owned: own.owned, targets: own.targets.filter((name) => WORD[name]) };
  } catch { /* nothing there, or it cannot be read: the saved list */ }
  return saved();
}

/** What we own and what we save for, and the ways to change them. */
export function useRunes() {
  const [mine, setMine] = useState(read);
  const change = (next) => {
    setMine(next);
    try { localStorage.setItem(KEY, JSON.stringify({ from: SAVED_ON, ...next })); } catch { /* then it lasts until the page closes */ }
  };
  const add = (rune, n) => change({ ...mine, owned: { ...mine.owned, [rune]: Math.min(99, Math.max(0, (mine.owned[rune] ?? 0) + n)) } });
  const toggle = (name) => change({ ...mine, targets: mine.targets.includes(name) ? mine.targets.filter((other) => other !== name) : [...mine.targets, name] });
  const putBack = () => { setMine(saved()); try { localStorage.removeItem(KEY); } catch { /* as above */ } };
  const list = Object.entries(mine.owned).filter(([, n]) => n > 0);
  const isChanged = list.length !== Object.keys(OWNED).length || list.some(([rune, n]) => OWNED[rune] !== n) || [...mine.targets].sort().join() !== [...TARGETS].sort().join();
  return { ...mine, add, toggle, putBack, isChanged };
}

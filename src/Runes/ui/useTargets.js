import { useState } from 'react';
import { SAVED_ON, TARGETS } from '../data/saved.js';
import { WORD } from '../data/runewords.js';

const KEY = 'runes_v1';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };

/** The runewords this browser saves for, unless data/saved.js was changed since. What is stored may have a count of runes from before they were in the store: it is left as it is, and not read. */
export function useTargets() {
  const [targets, setTargets] = useState(() => { const own = read(); return own?.from === SAVED_ON && Array.isArray(own.targets) ? own.targets.filter((name) => WORD[name]) : TARGETS; });
  const toggle = (name) => {
    const next = targets.includes(name) ? targets.filter((other) => other !== name) : [...targets, name];
    setTargets(next);
    try { localStorage.setItem(KEY, JSON.stringify({ ...read(), from: SAVED_ON, targets: next })); } catch { /* then it lasts until the page closes */ }
  };
  return { targets, toggle };
}

import { useEffect, useState } from 'react';
import { oddsSoon } from '../rules/umbra.js';

/** What was counted before, so the same two mounts are not counted again. The latest few are enough. */
const counted = new Map();
const MOST = 60;

/** How often the first of two mounts beats the second, from 0 to 1, counted again when either changes. Null until it is known. */
export function useUmbra(pair) {
  const key = JSON.stringify(pair.map(({ racingStats, passives }) => [racingStats, passives]));
  const [known, setKnown] = useState({ key: null, share: null });
  useEffect(() => {
    if (counted.has(key)) return undefined;
    const [a, b] = JSON.parse(key).map(([racingStats, passives]) => ({ racingStats, passives }));
    return oddsSoon([a, b], (share) => {
      if (counted.size >= MOST) counted.delete(counted.keys().next().value);
      counted.set(key, share);
      setKnown({ key, share });
    });
  }, [key]);
  return counted.get(key) ?? (known.key === key ? known.share : null);
}

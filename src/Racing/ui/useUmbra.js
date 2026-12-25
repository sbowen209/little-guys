import { useEffect, useState } from 'react';
import { oddsSoon } from '../rules/umbra.js';

/** How often the first of two mounts beats the second, from 0 to 1, counted again when either changes. Null until it is known. */
export function useUmbra(pair) {
  const key = JSON.stringify(pair.map(({ racingStats, passives }) => [racingStats, passives]));
  const [known, setKnown] = useState({ key: null, share: null });
  useEffect(() => {
    const [a, b] = JSON.parse(key).map(([racingStats, passives]) => ({ racingStats, passives }));
    return oddsSoon([a, b], (share) => setKnown({ key, share }));
  }, [key]);
  return known.key === key ? known.share : null;
}

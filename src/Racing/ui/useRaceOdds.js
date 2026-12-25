/** @file ui/useRaceOdds.js */

import { useEffect, useState } from 'react';
import { raceOddsSoon } from '../rules/odds.js';

/** How often the first of two mounts wins, counted over many races as soon as either changes. Null until it is known. */
export function useRaceOdds(racers) {
  const key = JSON.stringify(racers.map(({ stats, passives }) => [stats, passives]));
  const [known, setKnown] = useState({ key: null, share: null });
  // The key says everything a race depends on.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => raceOddsSoon(racers, (share) => setKnown({ key, share })), [key]);
  return known.key === key ? known.share : null;
}

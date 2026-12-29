import { useEffect, useState } from 'react';
import { lightPath } from './roulette.js';

const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** { on, isStill }: which one is lit now, and whether it stays that one. Without `ms` nothing is lit. With reduced motion the light is there already. */
export function useLight(ms, count, pick, isSettled) {
  const [at, setAt] = useState({ on: 0, isStill: false });
  useEffect(() => {
    if (!ms) return undefined;
    const { steps, stays } = lightPath(ms, count, pick);
    const timers = steps.map(([when, on]) => setTimeout(() => setAt({ on, isStill: false }), when));
    timers.push(setTimeout(() => setAt({ on: pick, isStill: true }), stays));
    return () => timers.forEach(clearTimeout);
  }, [ms, count, pick]);
  if (!ms) return { on: -1, isStill: false };
  return isSettled || isStill() ? { on: pick, isStill: true } : at;
}

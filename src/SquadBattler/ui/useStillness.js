import { useEffect } from 'react';

/** What opens over a paused fight or race. Stopped as it fades in, it would stay out of sight for as long as the pause lasts. */
const OVER = '.sq-bars, .sq-fightlog, .sq-hovercard, dialog';

/** Holds everything in the arena still while the fight is paused. */
export function useStillness(frame, paused) {
  useEffect(() => {
    if (!paused) return undefined;
    const moving = frame.current.getAnimations({ subtree: true }).filter((a) => a.playState === 'running' && !a.effect.target.closest(OVER));
    moving.forEach((a) => a.pause());
    return () => moving.forEach((a) => a.play());
  }, [frame, paused]);
}

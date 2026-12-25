import { useEffect } from 'react';

/** Holds everything in the arena still while the fight is paused. */
export function useStillness(frame, paused) {
  useEffect(() => {
    if (!paused) return undefined;
    const moving = frame.current.getAnimations({ subtree: true }).filter((a) => a.playState === 'running');
    moving.forEach((a) => a.pause());
    return () => moving.forEach((a) => a.play());
  }, [frame, paused]);
}

/**
 * @file ui/useStage.js
 * @description What a fight and a race both need of a screen: the size of the stage between the
 * bars, where a pointer is on it, and everything on it held still while it is paused.
 */

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/** On a big screen the bars grow with the stage. On a small one they have sizes of their own (fight.css). */
const barZoom = (width, height) => (width < 1200 || height < 640 ? 1 : Math.max(0.8, Math.min(width / 1600, height / 900)));

/**
 * Measures the screen and the bars over it, and works out the stage for the space between them.
 * Layout sizes, not places on screen, so it is right for a stage that lies on its side too.
 */
export function useStage(layout) {
  const frame = useRef(null);
  const top = useRef(null);
  const bottom = useRef(null);
  const [stage, setStage] = useState(null);
  const [zoom, setZoom] = useState(1);
  useLayoutEffect(() => {
    let before = '';
    const fit = () => {
      if (!frame.current) return;
      const { clientWidth: width, clientHeight: height } = frame.current;
      setZoom(barZoom(width, height));
      const screen = { width, height, top: top.current.offsetHeight, bottom: bottom.current.offsetHeight };
      const now = JSON.stringify(screen);
      if (now !== before) setStage(layout(screen));
      before = now;
    };
    fit();
    const observer = new ResizeObserver(fit);
    for (const { current } of [frame, top, bottom]) observer.observe(current);
    return () => observer.disconnect();
  }, [layout]);
  return { frame, top, bottom, stage, zoom };
}

/** Where a pointer is on the stage, in its own units. `turned` is for one that lies on its side, with its left edge along the top of the screen. */
export const onStage = (frame, { scale }, turned, e) => {
  const box = frame.getBoundingClientRect();
  return (turned ? [e.clientY - box.top, box.right - e.clientX] : [e.clientX - box.left, e.clientY - box.top]).map((n) => n / scale);
};

/** What lies over the stage. Stopped as it comes in, it would stay out of sight for as long as the pause lasts. */
const OVER = '.sq-bars, .sq-fightlog, .sq-hovercard, dialog';

/** Holds everything on the stage still while it is paused. */
export function useStillness(frame, paused) {
  useEffect(() => {
    if (!paused) return undefined;
    const stage = frame.current;
    const all = (state) => stage.getAnimations({ subtree: true }).filter((a) => a.playState === state && !a.effect.target.closest(OVER));
    all('running').forEach((a) => a.pause());
    // Only what is still there. One that has been taken off since would start again from the beginning.
    return () => all('paused').forEach((a) => a.play());
  }, [frame, paused]);
}

/** Puts the stage under everything else, and tells it what goes on. What it draws is in stage/. */

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { smallZoneArt } from './art.js';
import { placeOf } from './moments.js';
import { makeStage } from './stage/stage.js';

export default function Stage({ told, onReady }) {
  const canvas = useRef(null);
  const stage = useRef(null);
  const [isFlat, setFlat] = useState(false);

  useLayoutEffect(() => {
    // A canvas can hold one stage in its life, so every stage gets a new one.
    const made = document.createElement('canvas');
    canvas.current.append(made);
    // A graphics card that cannot do it must not take the game down with it.
    try { stage.current = makeStage(made); } catch (error) { console.error(error); stage.current = null; }
    if (!stage.current) queueMicrotask(() => setFlat(true));
    onReady(stage.current);
    if (import.meta.env.DEV) window.stage = stage.current;
    return () => { stage.current?.stop(); made.remove(); };
  }, [onReady]);

  useEffect(() => { stage.current?.tell(told); }, [told]);

  // Without WebGL his maps still show, only they do not move.
  return <div ref={canvas} className="ad-stage" aria-hidden="true" style={isFlat ? { backgroundImage: `url(${smallZoneArt(placeOf(told.run))})` } : undefined} />;
}

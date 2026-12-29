/** Puts the stage under everything else, and tells it what goes on. What it draws is in stage/. */

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { smallZoneArt } from './art.js';
import { placeOf } from './moments.js';
import { makeStage } from './stage/stage.js';

/** A graphics card that takes the picture away so soon, so many times in a row, will not keep the next one either. */
const SOON = 4000;
const OFTEN = 3;
/** So long it gets to give the picture back by itself. */
const PATIENCE = 1500;

export default function Stage({ told, onReady }) {
  const place = useRef(null);
  const stage = useRef(null);
  const often = useRef(0);
  const [turn, setTurn] = useState(0);
  const [isFlat, setFlat] = useState(false);

  useLayoutEffect(() => {
    // A canvas can hold one stage in its life, so every stage gets a new one.
    const canvas = document.createElement('canvas');
    place.current.append(canvas);
    const fail = () => setFlat(true);
    // A graphics card that cannot do it must not take the game down with it.
    try { stage.current = makeStage(canvas, fail); } catch (error) { console.error(error); stage.current = null; }
    if (!stage.current) queueMicrotask(fail);
    onReady(stage.current);
    if (import.meta.env.DEV) window.stage = stage.current;

    // A phone takes the picture away from a page that lies in the background for long. Then the stage is made anew, or it would stay black.
    const made = performance.now();
    let timer = null;
    const anew = () => { clearTimeout(timer); setTurn((n) => n + 1); };
    const wait = () => { clearTimeout(timer); if (!document.hidden) timer = setTimeout(anew, PATIENCE); };
    const lost = (event) => {
      event.preventDefault();
      often.current = performance.now() - made < SOON ? often.current + 1 : 0;
      if (often.current >= OFTEN) { fail(); return; }
      canvas.addEventListener('webglcontextrestored', anew);
      document.addEventListener('visibilitychange', wait);
      wait();
    };
    canvas.addEventListener('webglcontextlost', lost);
    return () => {
      clearTimeout(timer);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', anew);
      document.removeEventListener('visibilitychange', wait);
      stage.current?.stop();
      canvas.remove();
    };
  }, [onReady, turn]);

  useEffect(() => { stage.current?.tell(told); }, [told, turn]);

  // Without WebGL his maps still show, only they do not move.
  return <div ref={place} className={`ad-stage${isFlat ? ' is-flat' : ''}`} aria-hidden="true" style={isFlat ? { backgroundImage: `url(${smallZoneArt(placeOf(told.run))})` } : undefined} />;
}

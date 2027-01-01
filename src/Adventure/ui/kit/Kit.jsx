/** The kit every page is built from: bronze, leather and carved letters, made from the friend's own badges by tools/kit_art.py. */

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { kitArt } from '../art.js';
import { carve, lettersReady } from './carve.js';

/** Carved letters, `size` pixels high. People who listen get the text itself. */
export function Carved({ children, size: high = 24, tone = 'gold', as: Tag = 'span', className = '', tight }) {
  const canvas = useRef(null);
  const [ready, setReady] = useState(() => !lettersReady());
  useEffect(() => {
    if (ready) return undefined;
    let here = true;
    lettersReady()?.then(() => { if (here) setReady(true); }) ?? queueMicrotask(() => { if (here) setReady(true); });
    return () => { here = false; };
  }, [ready]);
  const text = String(children);
  useLayoutEffect(() => {
    const sharp = Math.min(window.devicePixelRatio || 1, 2);
    const made = carve(text, high * sharp, tone, { tight });
    const it = canvas.current;
    it.width = made.width;
    it.height = made.height;
    it.getContext('2d').drawImage(made.canvas, 0, 0);
    it.style.width = `${made.width / sharp}px`;
    it.style.height = `${made.height / sharp}px`;
    it.style.margin = `${-made.room / sharp}px`;
  }, [text, high, tone, tight, ready]);
  return <Tag className={`kt-carved ${className}`}><span className="av-hide">{text}</span><canvas ref={canvas} aria-hidden="true" /></Tag>;
}

/** A bar of bronze and leather that does something. */
export function Plaque({ children, color = 'slate', size: high = 22, className = '', ...more }) {
  return <button type="button" className={`kt-plaque is-${color} ${className}`} {...more}><Carved size={high}>{children}</Carved></button>;
}

/** One of his badges with nothing on it, and what you put on it. */
export const Medal = ({ color = 'blue', braided = false, size: wide = 72, className = '', children }) => (
  <span className={`kt-medal ${className}`} style={{ width: wide, height: wide, backgroundImage: `url(${kitArt(`${braided ? 'braided' : 'medal'}-${color}`)})` }}>{children}</span>
);

const ICONS = {
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  paw: 'M12 20c-3.500 0-5-1.300-5-3 0-2.300 2.300-4.500 5-4.500s5 2.200 5 4.500c0 1.700-1.500 3-5 3zM5.500 11.500v-1.500M9.300 8V6M14.700 8V6M18.500 11.500v-1.500',
  map: 'M4 6.500l5-2 6 2 5-2v13l-5 2-6-2-5 2zM9 4.500v13M15 6.500v13',
  close: 'M6 6l12 12M18 6L6 18',
  log: 'M6 5h12M6 10h12M6 15h12M6 20h7',
  play: 'M8 5l11 7-11 7z',
  pause: 'M8.500 5v14M15.500 5v14',
  skip: 'M5 6l7 6-7 6zM13 6l7 6-7 6z',
  sound: 'M4 10v4h4l5 4V6L8 10zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11',
  mute: 'M4 10v4h4l5 4V6L8 10zM17 9.500l5 5M22 9.500l-5 5',
  bag: 'M8 8c0-6 8-6 8 0M5.500 8h13l1.500 12H4z',
  swords: 'M5 4.500l11 11M19 4.500l-11 11M13 18.500l5.500-5.500M11 18.500L5.500 13M16.500 16.500l3 3M7.500 16.500l-3 3',
  book: 'M12 6c-2-1.500-5-2-8-1.500V18c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V4.500C17 4 14 4.500 12 6zM12 6v13.500',
};
/** A small round button. */
export const Round = ({ icon, label, isOn, className = '', ...more }) => (
  <button type="button" className={`kt-round ${isOn ? 'is-on ' : ''}${className}`} aria-label={label} title={label} {...more}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[icon]} fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </button>
);

/** Dark leather in a thin bronze frame, for longer text. */
export const Panel = ({ className = '', children, ...more }) => <div className={`kt-panel ${className}`} {...more}>{children}</div>;

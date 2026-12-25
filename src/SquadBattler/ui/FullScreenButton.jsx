/** Switches full screen on and off, from the navigation or from a fight. */

import { chooseFullScreen, useFullScreen } from './fullScreen.js';

const ICONS = {
  /** Corners pointing out, and in. */
  grow: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  shrink: 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5',
};

export default function FullScreenButton({ className = '', inFight = false }) {
  const { full, sideways } = useFullScreen();
  // A fight can fill the page without the browser's help, so there it is on as soon as you choose it.
  const on = full || (inFight && sideways);
  return (
    <button type="button" className={`${className} ${on ? 'is-on' : ''}`} aria-pressed={on} aria-label="Full screen" title={on ? 'Leave full screen' : 'Full screen, sideways'} onClick={() => chooseFullScreen(!on)}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={on ? ICONS.shrink : ICONS.grow} /></svg>
    </button>
  );
}

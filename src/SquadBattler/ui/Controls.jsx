/** Pause, speed and skip, for anything usePlayback.js plays. */

import { memo } from 'react';
import { SPEEDS } from './usePlayback.js';

const ICONS = {
  play: 'M7 4l13 8-13 8z',
  pause: 'M6 4h4.5v16H6zM13.5 4H18v16h-4.5z',
  skip: 'M4 4l9 8-9 8zM12 4l9 8-9 8z',
};
const Icon = ({ name }) => <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d={ICONS[name]} /></svg>;

function Controls({ paused, onPause, speed, onSpeed, onSkip }) {
  const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
  return (
    <div className="sq-pill">
      <button type="button" className="sq-ctl" aria-label={paused ? 'Play' : 'Pause'} title={`${paused ? 'Play' : 'Pause'} (space)`} onClick={onPause}><Icon name={paused ? 'play' : 'pause'} /></button>
      {/* One button for all speeds where there is no room for three. */}
      <button type="button" className="sq-ctl sq-ctl--cycle" aria-label={`Speed ${speed}. Change to ${next}`} onClick={() => onSpeed(next)}>{speed}×</button>
      {SPEEDS.map((s) => <button key={s} type="button" className={`sq-ctl sq-ctl--speed ${s === speed ? 'is-on' : ''}`} aria-pressed={s === speed} title={`Speed ${s} (key ${s})`} onClick={() => onSpeed(s)}>{s}×</button>)}
      <button type="button" className="sq-ctl" aria-label="Skip" title="Skip to the end" onClick={onSkip}><Icon name="skip" /></button>
    </div>
  );
}

export default memo(Controls);

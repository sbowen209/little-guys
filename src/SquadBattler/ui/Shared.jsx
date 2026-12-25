/** Pieces that have nothing to do with pets, so racing uses them too. */

import { useState } from 'react';

/** Asks once more on the first click, and forgets it when you go elsewhere. */
export function ConfirmButton({ ask, onConfirm, className, children }) {
  const [asking, setAsking] = useState(false);
  return (
    <button type="button" className={className ? `${className} ${asking ? 'is-asking' : ''}` : `sq-btn ${asking ? 'sq-btn--danger' : 'sq-btn--quiet'}`} onClick={() => (asking ? onConfirm() : setAsking(true))} onBlur={() => setAsking(false)} onMouseLeave={() => setAsking(false)}>
      {asking ? ask : children}
    </button>
  );
}

const SHARED_STATUS = {
  connecting: ['Connecting…', 'Connecting to the save everyone here shares'],
  saving: ['Saving…', 'Saving to the save everyone here shares'],
  saved: ['Saved', 'Everyone who plays here shares the same wins, and they are up to date'],
  offline: ['Offline', 'Saved on this device. It will be shared when you are back online'],
  missing: ['Not shared', 'Saved on this device only'],
};

/** How saving is going. Shows nothing when there is no shared save, as in development. */
export function SharedStatus({ status }) {
  if (!status) return null;
  const [text, more] = SHARED_STATUS[status];
  return <span className={`sq-shared is-${status}`} role="status" title={more}>{text}</span>;
}

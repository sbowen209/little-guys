/**
 * A card that slides up from the bottom of a small screen, within reach of a thumb. It closes
 * with its button, a tap beside it, a pull downwards or Escape.
 */

import { useEffect, useRef } from 'react';
import { usePageLock } from './usePageLock.js';

/** A pull this far, in pixels, lets go of the sheet. */
const FAR_ENOUGH = 90;

/** `label` names it for screen readers. `turned` is for a fight that lies on its side (useSideways.js). `children` is what it shows; a `footer` stays in sight below it. */
export default function Sheet({ label, onClose, footer, turned = false, className = '', children }) {
  const dialog = useRef(null);
  const pull = useRef(null);
  usePageLock();
  useEffect(() => {
    const node = dialog.current;
    if (!node.open) node.showModal();
    node.focus();
    return () => node.close();
  }, []);

  const move = (e) => {
    if (pull.current === null) return;
    dialog.current.style.translate = `0 ${Math.max(0, e.clientY - pull.current)}px`;
  };
  const release = (e) => {
    if (pull.current === null) return;
    const far = e.clientY - pull.current;
    pull.current = null;
    dialog.current.style.translate = '';
    dialog.current.classList.remove('is-pulled');
    if (far > FAR_ENOUGH) onClose();
  };
  return (
    <dialog
      ref={dialog}
      className={`sq-sheet ${turned ? 'is-turned' : ''} ${className}`}
      aria-label={label}
      tabIndex={-1}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === dialog.current) onClose(); }}
    >
      <div className="sq-sheet__box">
        <div
          className="sq-sheet__grip"
          onPointerDown={(e) => { pull.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); dialog.current.classList.add('is-pulled'); }}
          onPointerMove={move}
          onPointerUp={release}
          onPointerCancel={release}
        />
        <button type="button" className="sq-sheet__close" aria-label="Close" onClick={onClose}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
        </button>
        <div className="sq-sheet__body">{children}</div>
        {footer && <div className="sq-sheet__footer">{footer}</div>}
      </div>
    </dialog>
  );
}

/** Shown once, over the first fight or race on a phone. */

import Sheet from './Sheet.jsx';

export default function FullScreenPrompt({ onChoose, title = 'Fight in full screen?', text = 'The squads stand side by side and everything is larger.' }) {
  return (
    <Sheet label={title} onClose={() => onChoose(false)}>
      <div className="sq-turn">
        <svg viewBox="0 0 120 84" width="120" height="84" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" aria-hidden="true">
          <rect x="42" y="8" width="36" height="66" rx="7" opacity="0.35" /><rect x="22" y="23" width="76" height="38" rx="7" /><path d="M32 42h10M78 42h10M60 34v16" strokeLinecap="round" />
        </svg>
        <h2>{title}</h2>
        <p>Turn your phone sideways. {text} The button with four corners, next to Log, switches it on and off.</p>
        <button type="button" className="sq-btn sq-btn--go" onClick={() => onChoose(true)}>Go full screen</button>
        <button type="button" className="sq-btn sq-btn--quiet" onClick={() => onChoose(false)}>Stay upright</button>
      </div>
    </Sheet>
  );
}

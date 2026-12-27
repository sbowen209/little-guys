/** Your edited lords and your own teams as text: to take to another device, or to send to someone. */

import { useState } from 'react';

export default function MoveTeams({ text, read, onTake, onClose }) {
  const [copied, setCopied] = useState(false);
  const [pasted, setPasted] = useState('');
  const found = pasted.trim() ? read(pasted) : null;
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); } catch { setCopied(false); }
  };
  const say = found && [[Object.keys(found.lords).length, 'edited rival'], [found.teams.length, 'team']].filter(([n]) => n).map(([n, what]) => `${n} ${what}${n > 1 ? 's' : ''}`).join(' and ');
  return (
    <dialog ref={(node) => { if (node && !node.open) node.showModal(); }} className="sq-dialog sq-moveteams" aria-labelledby="sq-move-title" onClose={onClose}>
      <h2 id="sq-move-title">Copy teams</h2>
      <p>Your edits are kept on this device only. Copy this text to use them on another one, or to send them to someone.</p>
      <textarea readOnly rows={3} value={text} aria-label="Your teams as text" onFocus={(e) => e.target.select()} />
      <button type="button" className="sq-btn" onClick={copy}>{copied ? 'Copied' : 'Copy the text'}</button>
      <p>To load teams, paste such a text here. A rival you have edited here too is replaced.</p>
      <textarea rows={3} value={pasted} aria-label="Teams to load" onChange={(e) => setPasted(e.target.value)} />
      {pasted.trim() && <p className={found ? '' : 'sq-dialog__warning'}>{found ? `Found ${say}.` : 'There are no teams in this text.'}</p>}
      <div className="sq-dialog__actions">
        <button type="button" className="sq-btn" onClick={onClose}>Close</button>
        <button type="button" className="sq-btn sq-btn--go" disabled={!found} onClick={() => { onTake(found); onClose(); }}>Load them</button>
      </div>
    </dialog>
  );
}

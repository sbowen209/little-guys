/** The Cloud save button and its window: get a code, use a code, or see how saving is going. */

import { useRef, useState } from 'react';
import { tidyCode } from '../cloud/saveData.js';

const STATUS = {
  saved: 'Saved in the cloud.',
  saving: 'Saving…',
  offline: 'The cloud can’t be reached. Your game is saved on this device, and will catch up later.',
  missing: 'The cloud has no save with this code any more. Your game is still saved on this device.',
};
const UNREACHABLE = 'The cloud can’t be reached right now. Your game is still saved on this device.';

function Linked({ cloud }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(cloud.code); setCopied(true); } catch { setCopied(false); }
  };
  return (
    <>
      <p>Type this code on another device to play with the same squad and wins.</p>
      <p className="sq-cloud__code">{cloud.code}</p>
      <button type="button" className="sq-btn" onClick={copy}>{copied ? 'Copied' : 'Copy code'}</button>
      <p role="status"><strong>{STATUS[cloud.status]}</strong></p>
      <p className="sq-cloud__small">Keep a copy somewhere safe. Anyone who has the code can open and change this save, and a lost code can’t be recovered.</p>
      <button type="button" className="sq-btn sq-btn--quiet" onClick={cloud.leave}>Stop using it on this device</button>
    </>
  );
}

function Unlinked({ cloud }) {
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const attempt = async (action) => {
    setBusy(true);
    setProblem('');
    try { setProblem((await action()) ?? ''); } catch (error) {
      setProblem(error.message === 'too_many_new_saves' ? 'Too many new codes were made just now. Try again in an hour.' : UNREACHABLE);
    }
    setBusy(false);
  };
  const open = (e) => {
    e.preventDefault();
    const code = tidyCode(typed);
    if (!code) { setProblem('A code has 12 letters and numbers, like ABCD-EFGH-JKMN.'); return; }
    attempt(async () => ((await cloud.open(code)) ? '' : 'No save has that code. Check it and try again.'));
  };

  return (
    <>
      <p>Keep your squad and wins in the cloud, and carry on from another device. You get a private code. There’s no account and no email.</p>
      <button type="button" className="sq-btn sq-btn--go" disabled={busy} onClick={() => attempt(cloud.create)}>Get a code</button>
      <form onSubmit={open}>
        <label htmlFor="sq-cloud-code">Already have a code?</label>
        <div className="sq-cloud__row">
          <input id="sq-cloud-code" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="ABCD-EFGH-JKMN" autoComplete="off" autoCapitalize="characters" spellCheck="false" maxLength={20} />
          <button type="submit" className="sq-btn" disabled={busy || !typed.trim()}>Load save</button>
        </div>
        <p className="sq-cloud__small">Loading replaces the squad and wins on this device.</p>
      </form>
      <p role="status"><strong>{problem}</strong></p>
    </>
  );
}

export default function CloudSave({ cloud }) {
  const dialog = useRef(null);
  if (!cloud) return null;
  const trouble = cloud.code && (cloud.status === 'offline' || cloud.status === 'missing');
  return (
    <>
      <button type="button" className="sq-btn sq-btn--quiet" onClick={() => dialog.current.showModal()}>
        {trouble ? 'Cloud save: not synced' : cloud.code ? 'Cloud save: on' : 'Cloud save'}
      </button>
      <dialog ref={dialog} className="sq-cloud" aria-labelledby="sq-cloud-title">
        <header>
          <h2 id="sq-cloud-title">Cloud save</h2>
          <button type="button" className="sq-btn sq-btn--quiet" onClick={() => dialog.current.close()}>Close</button>
        </header>
        {cloud.code ? <Linked cloud={cloud} /> : <Unlinked cloud={cloud} />}
      </dialog>
    </>
  );
}

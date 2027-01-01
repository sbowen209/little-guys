/**
 * The move to darkstalkers.pages.dev (address.js). The new address asks once, before anything else. If there is something to bring, it opens the old address for
 * a moment, which hands over what this browser kept there and closes again. Each of the two only speaks to the other.
 */
import { useEffect, useRef, useState } from 'react';
import { assetUrl } from '../utils/assets.js';
import { LETTERS } from './Bar.jsx';
import { MOVED, NEW, OLD, collect, handoverPage, takeIn } from './address.js';
import './bar.css';
import './move.css';

/** How long the old address may take to answer, in milliseconds. */
const PATIENCE = 20_000;
const [ASK, GIVE, THANKS] = ['dark-stalkers:ask', 'dark-stalkers:give', 'dark-stalkers:thanks'];

const storeMoved = (how) => { try { localStorage.setItem(MOVED, JSON.stringify({ at: new Date().toISOString(), ...how })); } catch { /* Then it asks again. */ } };

const Page = ({ title, children }) => (
  <main className="mv">
    <link rel="stylesheet" href={LETTERS} />
    <div>
      <img src={assetUrl('/images/front/crest.webp')} alt="" draggable="false" />
      <h1>{title}</h1>
      {children}
    </div>
  </main>
);

/** At the new address, once. `onDone` opens the game. */
export function MoveIn({ onDone }) {
  const [step, setStep] = useState('ask');
  const [came, setCame] = useState(null);
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);
  const go = (how) => { storeMoved(how); onDone(); };

  const fetchAll = () => {
    stop.current();
    const old = window.open(handoverPage(), 'dark-stalkers-old', 'width=520,height=420');
    if (!old) { setStep('blocked'); return; }
    setStep('busy');
    const hear = ({ origin, source, data }) => {
      if (origin !== OLD || data?.what !== GIVE) return;
      stop.current();
      const result = takeIn(localStorage, data.items);
      source.postMessage({ what: THANKS }, OLD);
      setCame(result);
      setStep('done');
    };
    // The old page may still be on its way, so it is asked until it answers.
    const asking = setInterval(() => { try { old.postMessage({ what: ASK }, OLD); } catch { /* not there yet */ } }, 300);
    const giveUp = setTimeout(() => { stop.current(); setStep('silent'); }, PATIENCE);
    window.addEventListener('message', hear);
    stop.current = () => { clearInterval(asking); clearTimeout(giveUp); window.removeEventListener('message', hear); };
  };

  if (step === 'done') {
    const { taken, kept, left } = came;
    return (
      <Page title={taken ? 'It is all here' : kept ? 'It was here already' : 'Nothing to bring'}>
        <p role="status">{taken ? 'Everything this browser kept at the old address is here now.' : kept ? 'This address has all of it, so nothing was changed.' : 'This browser kept nothing at the old address.'}{left > 0 && ` ${left} of the recorded fights did not fit, and are still there.`}</p>
        <nav><button type="button" className="is-main" autoFocus onClick={() => go({ taken, kept, left })}>Play</button></nav>
      </Page>
    );
  }
  const isStuck = step === 'blocked' || step === 'silent';
  return (
    <Page title="A new address">
      <p>Have you played in this browser before? Then bring over what it kept: saved fights, your own teams, Gil&rsquo;s page and the game of this device.</p>
      <p className="is-note">The canon save, the league and the mounts are online, and here already.</p>
      {isStuck && <p className="is-loud" role="alert">{step === 'blocked' ? 'The browser did not let the old address open. Allow it for this page, and try again.' : 'The old address did not answer. Nothing was changed. Try again in a moment.'}</p>}
      <nav>
        <button type="button" className="is-main" autoFocus disabled={step === 'busy'} onClick={fetchAll}>{step === 'busy' ? 'One moment' : isStuck ? 'Try again' : 'Bring it over'}</button>
        <button type="button" onClick={() => go({ skipped: true })}>{isStuck ? 'Go on without' : 'I am new here'}</button>
      </nav>
      <p className="is-note">It opens the old address for a moment, and nothing is deleted there.</p>
    </Page>
  );
}

/** At the old address, when the new one has opened it. It only answers the new address, and only reads. */
export function HandOver() {
  const [isGiven, setGiven] = useState(false);
  useEffect(() => {
    const hear = ({ origin, source, data }) => {
      if (origin !== NEW) return;
      if (data?.what === ASK) { source.postMessage({ what: GIVE, items: collect(localStorage) }, NEW); setGiven(true); }
      if (data?.what === THANKS) window.close();
    };
    window.addEventListener('message', hear);
    return () => window.removeEventListener('message', hear);
  }, []);
  return (
    <Page title={isGiven ? 'Handed over' : 'One moment'}>
      <p>{isGiven ? 'You can close this window.' : 'Your saves are on their way to the new address.'}</p>
      {!window.opener && <nav><a className="is-main" href={NEW}>Go to the new address</a></nav>}
    </Page>
  );
}

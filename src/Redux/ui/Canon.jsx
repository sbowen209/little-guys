/** All that is said about the canon save: the sign on the title, the page about this device's own game, the warning before you open it, and what to do when two devices played at once. The rules are in save/canon.js. */
import { useState } from 'react';
import { Carved, Panel, Plaque } from '../../Adventure/ui/kit/Kit.jsx';
import { useScreen } from '../../Adventure/ui/kit/screen.js';
import { HEROES } from '../data/heroes.js';

/** Somebody who played this many seconds ago may still be at it. */
const JUST_NOW = 180;
const some = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const agoOf = (seconds) => { const minutes = Math.round(seconds / 60); return minutes < 1 ? 'less than a minute ago' : minutes < 60 ? `${some(minutes, 'minute')} ago` : minutes < 2880 ? `${some(Math.round(minutes / 60), 'hour')} ago` : `${some(Math.round(minutes / 1440), 'day')} ago`; };

function Page({ title, children, actions }) {
  const { isNarrow, isLow } = useScreen();
  return (
    <div className="rx-page cn-page">
      <header><Carved as="h1" size={isNarrow ? 30 : isLow ? 32 : 54}>{title}</Carved></header>
      <main><Panel>{children}</Panel></main>
      <footer>{actions}</footer>
    </div>
  );
}
const Button = ({ isMain = false, ...more }) => { const { isNarrow, isLow } = useScreen(); const isSmall = isNarrow || isLow; return <Plaque size={isMain ? (isSmall ? 19 : 26) : isSmall ? 16 : 20} color={isMain ? 'green' : 'slate'} autoFocus={isMain} {...more} />; };

/** Where a game is: its cycle, how many runs are in the book, and who is out there now. */
export function Where({ title, about, quiet }) {
  return (
    <section className="cn-where">
      <h2>{title}</h2>
      <p><b>Cycle {about.cycle}</b></p>
      <p>{about.runs ? `${some(about.runs, 'run')} in the book` : 'No run in the book yet'}</p>
      {about.hero && <p>{`${HEROES[about.hero]?.name ?? 'Somebody'} is in zone ${about.zone} now`}</p>}
      {quiet != null && <p>Last played {agoOf(quiet)}</p>}
    </section>
  );
}

/** The sign in the corner of the title: which game is open, and the way to the page about it. It says no more than that, unless something is going on. */
export function Sign({ canon }) {
  const { slot, cloud: { status } } = canon;
  if (slot !== 'canon') return <button type="button" className="cn-sign" onClick={() => canon.show('mine')}><i /><b>{status === 'there' ? 'Not canon' : 'This device only'}</b></button>;
  const isAway = status === 'offline' || status === 'missing';
  return <button type="button" className={`cn-sign is-canon ${isAway ? 'is-away' : ''}`} onClick={() => canon.show('about')}><i /><b>Canon save</b><span role="status">{isAway ? 'Not online. Kept on this device until it is' : status === 'saving' ? 'Saving' : ''}</span></button>;
}
/** In a run and on every page between: a small mark that what happens here counts. */
export const Mark = ({ cloud: { status } }) => (status === 'offline' || status === 'missing' ? <p className="cn-mark is-away" role="status">Canon, not online</p> : <p className="cn-mark">Canon</p>);

function Warning({ canon }) {
  const { cloud: { status, about, quiet }, slot } = canon;
  const own = canon.own();
  return (
    <Page title="This is the canon save" actions={<><Button onClick={canon.stayOwn}>This device only</Button><Button isMain onClick={canon.open}>Open the canon save</Button></>}>
      <p className="cn-loud">Everything in it is real. Every fight, catch and roll counts for everybody who plays on it, and cannot be taken back.</p>
      {status === 'there' ? <Where title="Where it is" about={about} quiet={quiet} /> : <p>It cannot be reached now, so it may have gone on since this device last saw it.</p>}
      {status === 'there' && quiet < JUST_NOW && <p className="cn-loud">Somebody may be playing on it right now. Take turns: only one device at a time.</p>}
      <p className="is-note">{own && slot === 'own' ? `This device has a game of its own, in cycle ${own.cycle}. It stays as it is, and is not canon.` : 'To only try things out, play on this device only. Nothing there is canon.'}</p>
    </Page>
  );
}

function Make({ canon }) {
  const [step, setStep] = useState('ask');
  const own = canon.own();
  const make = async () => { setStep('busy'); if (!await canon.make()) setStep('failed'); };
  const isTaken = canon.cloud.status === 'there';
  return (
    <Page
      title="Make this the canon save?"
      actions={<><Button onClick={canon.back}>{step === 'failed' ? 'Back' : 'Not now'}</Button>{!(step === 'failed' && isTaken) && <Button isMain disabled={step === 'busy'} onClick={make}>{step === 'busy' ? 'Saving' : step === 'failed' ? 'Try again' : 'Make it canon'}</Button>}</>}
    >
      {step === 'failed' ? <p className="cn-loud" role="alert">{isTaken ? 'There is a canon save already, from another device. Nothing was changed, here or there.' : 'It did not work. Your game is still here, and nothing was changed.'}</p> : (<>
        <p className="cn-loud">This game becomes the one that everybody shares. That can only be done once, so do it on the device that has the real cycles.</p>
        {own && <Where title="The game on this device" about={own} />}
        <p className="is-note">It is copied. The game on this device also stays here as it is now.</p>
      </>)}
    </Page>
  );
}

function About({ canon }) {
  const isAway = canon.cloud.status === 'offline' || canon.cloud.status === 'missing';
  return (
    <Page title="The canon save" actions={<><Button onClick={canon.stayOwn}>This device only</Button><Button isMain onClick={canon.back}>Go on</Button></>}>
      <p className="cn-loud">Everything here is real, and counts for everybody who plays on this save.</p>
      <p>{isAway ? 'It cannot be reached now. What you do is kept on this device, and sent as soon as it can be.' : 'It is saved online after everything you do. When another device plays, this one stops and says so within half a minute.'}</p>
      <p>Take turns: only one device at a time.</p>
      <p className="is-note">&ldquo;This device only&rdquo; opens the game of this device instead, to try things out. Nothing there is canon, and the canon save waits.</p>
    </Page>
  );
}

/** The game of this device: the way from it to the canon save, and the only place to start over. */
function Mine({ canon }) {
  const [isSure, setSure] = useState(false);
  const { cloud: { status } } = canon;
  const own = canon.own();
  const next = status === 'there' ? ['warning', 'Open the canon save'] : status === 'empty' && own?.runs ? ['make', 'Make it the canon save'] : null;
  return (
    <Page
      title={isSure ? 'Erase everything?' : 'The game on this device'}
      actions={isSure
        ? <><Button color="red" onClick={canon.startOver}>Erase everything</Button><Button isMain onClick={() => setSure(false)}>Keep it</Button></>
        : <><Button onClick={() => setSure(true)}>Start over</Button><Button autoFocus={!next} onClick={canon.back}>Back</Button>{next && <Button isMain onClick={() => canon.show(next[0])}>{next[1]}</Button>}</>}
    >
      {isSure
        ? <p className="cn-loud">Every cycle, every level and all that is at home on this device is gone then. It cannot be brought back.</p>
        : <p className="cn-loud">{status === 'there' ? 'Nothing here is canon. It is for trying things out, and only this device has it.' : 'It is kept in this browser, and nowhere else.'}</p>}
      {own && <Where title="Where it is" about={own} />}
      {isSure && status === 'there' && <p className="is-note">The canon save stays as it is.</p>}
    </Page>
  );
}

function Watching({ canon }) {
  const { quiet } = canon;
  return (
    <Page title="Another device played" actions={<><Button onClick={canon.stayOwn}>This device only</Button><Button isMain onClick={canon.open}>Go on here</Button></>}>
      <p className="cn-loud">The canon save has gone on since it was last open here.</p>
      <Where title="Where it is now" about={canon.here()} quiet={quiet} />
      {quiet < JUST_NOW && <p>Somebody may be playing right now. This page only follows along until you go on here, so ask them first.</p>}
    </Page>
  );
}

function Clash({ canon }) {
  const [isSure, setSure] = useState(false);
  const { mine, theirs, quiet } = canon.cloud;
  return (
    <Page
      title="Two games at once"
      actions={isSure
        ? <><Button onClick={() => setSure(false)}>No, go back</Button><Button color="red" onClick={() => canon.settle('mine')}>Yes, put it in its place</Button></>
        : <><Button onClick={() => setSure(true)}>Keep the one on this device</Button><Button isMain onClick={() => canon.settle('theirs')}>Go on with the one online</Button></>}
    >
      <p className="cn-loud">{isSure ? 'What was played on the other device since is no longer canon then. Ask whoever played it first.' : 'The canon save was played on another device and on this one at the same time. Only one of them can be canon.'}</p>
      <div className="cn-both"><Where title="Online" about={theirs} quiet={quiet} /><Where title="On this device" about={mine} /></div>
      <p className="is-note">A copy of the other one is kept, so it can be brought back.</p>
    </Page>
  );
}

function Away({ canon }) {
  return (
    <Page title="The canon save is out of reach" actions={<><Button onClick={canon.stayOwn}>This device only</Button><Button isMain onClick={canon.open}>Try again</Button></>}>
      <p className="cn-loud">It does not answer, and this device has not opened it before.</p><p>Nothing is lost. Look whether you are online, and try again in a while.</p>
    </Page>
  );
}

function Old() {
  return (
    <Page title="This page is too old" actions={<Button isMain onClick={() => window.location.reload()}>Load it again</Button>}>
      <p className="cn-loud">The canon save was played on a newer version of the game.</p><p>Load the page again to go on. If this comes back, wait ten minutes first: the new version is on its way.</p>
    </Page>
  );
}

const Looking = () => <div className="rx-page cn-page"><header /><main><p className="cn-looking" role="status">Looking for the canon save</p></main><footer /></div>;

const PAGES = { looking: Looking, opening: Looking, warning: Warning, make: Make, about: About, mine: Mine, watching: Watching, clash: Clash, away: Away, old: Old };
export default function CanonPage({ canon }) {
  const Shown = PAGES[canon.page];
  return <Shown canon={canon} />;
}

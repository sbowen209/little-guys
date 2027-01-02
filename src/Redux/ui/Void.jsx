/**
 * The Void Level of the swamp (data/void.js): an orb with a number, and what it does when you press it. It is there where you choose who sets out, where they are sent, and in the run.
 * At the camp it can be changed by hand, like everything else that is counted there.
 */
import { useState } from 'react';
import { FROM, MARKS } from '../data/void.js';
import Stepper from './Stepper.jsx';
import './void.css';

export const VoidOrb = () => <i className="vd-orb" aria-hidden="true" />;

/** What it does at this level, and what is still to come. In a run only what it does. */
export function VoidWords({ level, isRun = false }) {
  return (
    <div className="vd-words">
      <p>{level ? `The Emblem of the Void stands behind them in every fight. As it starts, a random enemy gains a level${level > 1 ? `, ${level} times over. It can be the same one again` : ''}. And easy fights come a little less often.` : 'Nothing is harder yet. Every run that comes all the way to the Temple makes it one higher.'}</p>
      <ol>{MARKS.filter(([from]) => !isRun || level >= from).map(([from, says]) => <li key={from} className={level >= from ? 'is-on' : ''}><b>{from}</b><span>{says}</span></li>)}</ol>
      {!isRun && level < FROM.fades && level > 0 && <p className="is-note">Every run that comes all the way to the Temple makes it one higher.</p>}
    </div>
  );
}

/** `onVoid` is { set, add } where it can be changed by hand. */
export default function VoidSign({ level, onVoid = null, className = '' }) {
  const [isOpen, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (<>
    <button type="button" className={`vd-sign ${level ? '' : 'is-none'} ${className}`} aria-haspopup="dialog" onClick={() => setOpen(true)}><VoidOrb /><b>{`Void Level ${level}`}</b></button>
    {isOpen && (
      <div className="vd-ask" role="dialog" aria-modal="true" aria-label={`The Swamp, Void Level ${level}`} onClick={(e) => { if (e.target === e.currentTarget) close(); }} onKeyDown={(e) => { if (e.key === 'Escape') close(); }}>
        <div>
          <h2><VoidOrb />{`Void Level ${level}`}</h2>
          <VoidWords level={level} />
          {onVoid && <div className="vd-hand"><span>Change it by hand</span><Stepper of="Void Level" n={level} onSet={onVoid.set} onAdd={onVoid.add} /></div>}
          <nav><button type="button" autoFocus onClick={close}>Close</button></nav>
        </div>
      </div>
    )}
  </>);
}

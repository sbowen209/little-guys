/**
 * The bottom left, the same on every page of a climb. From the bottom up: who supports you, and in one sentence how. What you can use, and the signs
 * for what is good or bad for you. And what you have found, tiny: EXP first, always, because that is yours whatever happens. Press one of them to read what it
 * does, and to use it when that is possible.
 */

import { useEffect, useRef, useState } from 'react';
import { ALLIES } from '../data/allies.js';
import { belongings } from './belongings.js';
import { Carved, Panel, Plaque } from './kit/Kit.jsx';
import { useScreen } from './kit/screen.js';
import { Loot } from './Parts.jsx';
import { Token } from './Roulette.jsx';
import { supportLeft } from './words.js';

/** `open` is what can be chosen now, and `haul` and `exp` what you have at this moment. */
export default function Side({ run, haul, exp, open, onUse }) {
  const { isNarrow, isLow } = useScreen();
  const [shown, setShown] = useState(null);
  const page = useRef(null);
  useEffect(() => {
    if (!shown) return undefined;
    const away = (event) => { if (!page.current?.contains(event.target)) setShown(null); };
    window.addEventListener('pointerdown', away);
    return () => window.removeEventListener('pointerdown', away);
  }, [shown]);
  const all = belongings(run);
  const size = isLow ? 30 : isNarrow ? 36 : 46;
  const loot = [['exp', exp], ...Object.entries(haul)];
  const support = ALLIES[run.ally];
  const can = (one) => (one.uses ?? []).filter(([choice]) => open.includes(choice));
  const read = shown === 'support' ? support && { name: support.name, says: support.says, note: supportLeft(run), isSupport: true } : all.find(({ id }) => id === shown);
  const toggle = (id) => setShown(shown === id ? null : id);
  return (
    <aside className="sd-page" ref={page} aria-label="What you have">
      <button type="button" className="sd-loot" aria-expanded={shown === 'haul'} aria-label={`${exp} EXP, and your haul: ${loot.length - 1} ${loot.length === 2 ? 'kind' : 'kinds'} of things`} onClick={() => toggle('haul')}><Loot entries={loot} /></button>
      {all.length > 0 && (
        <div className="sd-things">
          {all.map((one) => {
            const isReady = can(one).length > 0;
            return (
              <button key={one.id} type="button" title={`${one.name}: ${one.says}`} aria-label={`${one.name}${isReady ? ', can be used now' : ''}`} aria-expanded={shown === one.id} className={`${one.uses ? (isReady ? 'is-ready' : 'is-dim') : 'is-sign'}${one.isBad ? ' is-bad' : ''}`} onClick={() => toggle(one.id)}>
                <Token token={one.token} size={size} />{one.n > 1 && <b>{one.n}</b>}
              </button>
            );
          })}
        </div>
      )}
      {support && <button type="button" className="sd-support" aria-label={`Your support: ${support.name}. ${support.brief}`} aria-expanded={shown === 'support'} onClick={() => toggle('support')}><Token token={{ medal: 'green', art: ['folk', run.ally] }} size={isLow ? 34 : isNarrow ? 42 : 58} /><span><b>{support.name}</b>{support.brief}</span></button>}
      {read && (
        <Panel className="sd-says" role="dialog" aria-label={read.name}>
          <Carved as="h3" size={24}>{read.name}</Carved>
          {read.isSupport && <small>Your support, from the home base</small>}
          <p>{read.says}</p>
          {read.note && <p className="is-note">{read.note}</p>}
          {read.uses && (can(read).length ? <div className="sd-uses">{can(read).map(([choice, label]) => <Plaque key={choice} color="green" size={20} onClick={() => { setShown(null); onUse(choice); }}>{label}</Plaque>)}</div> : read.uses.length > 0 && <p className="is-note">Not now.</p>)}
        </Panel>
      )}
      {shown === 'haul' && <Panel className="sd-says is-haul" role="dialog" aria-label="Your haul"><Carved as="h3" size={24}>Your haul</Carved><Loot entries={loot} words /><p className="is-note">EXP is never lost, also when you are defeated.</p></Panel>}
    </aside>
  );
}

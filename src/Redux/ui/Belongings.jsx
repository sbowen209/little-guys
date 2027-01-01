/** The bottom left: who supports you, what you can use, omens, and what you have found. Press one to use it, or to read what it does. `isNew` before you go: it comes once the card has said who supports you. */
import { useState } from 'react';
import { Loot } from '../../Adventure/ui/Parts.jsx';
import { Carved, Panel, Plaque } from '../../Adventure/ui/kit/Kit.jsx';
import { EMBLEMS, SUPPORTS, THINGS } from '../data/things.js';
import { CHAMPIONS } from '../data/teams.js';
import { championsIn } from './words.js';
import { Sign } from './Emblems.jsx';
import { usableNow, voidOf } from '../rules/run.js';
import { VoidOrb, VoidWords } from './Void.jsx';
import Icon from './Icon.jsx';
import { picture, thing } from './looks.js';

const WHEN = { setup: 'Use it before a fight.', rest: 'Use it at a Rest.', cards: 'Use it at a treasure chest.' };
export default function Belongings({ run, can, using, onUse, isNew = false }) {
  const [open, setOpen] = useState(null);
  const { items, marks, haul, exp, support, emblems = [] } = run;
  /** Each emblem once, and how many of it. */
  const flags = Object.entries(emblems.reduce((all, id) => ({ ...all, [id]: (all[id] ?? 0) + 1 }), {}));
  const usable = can.includes('use') ? usableNow(run) : [];
  const loot = [['exp', exp], ...Object.entries(haul)];
  const one = SUPPORTS[support];
  const toggle = (id) => setOpen(open === id ? null : id);
  const omen = marks.curse ? 'curse' : marks.blessing ? 'blessing' : null;
  const OMENS = { curse: ['A curse', 'The next treasure chest you find is empty.'], blessing: ['A blessing', 'Take two cards from the next treasure chest you find.'] };
  const champions = marks.champions ?? [];
  const read = open === 'champions' && champions.length ? [champions.length > 1 ? `${champions.length} champions wait` : 'A champion waits', champions.length > 1 ? `Your next fight has an Ace for each of them: ${championsIn(champions)}.` : `The Ace of your next fight is ${championsIn(champions)}.`] : open === 'support' ? [one.name, one.says] : OMENS[open] ?? (THINGS[open] && items[open] ? [THINGS[open].name, THINGS[open].says, WHEN[THINGS[open].when]] : null);
  return (
    <aside className={`rx-own ${isNew ? 'is-new' : ''}`} aria-label="What you have">
      <button type="button" className="rx-own__face" title={`Your support: ${one.name}`} aria-expanded={open === 'support'} onClick={() => toggle('support')}><img src={picture(one.art)} alt={one.name} /></button>
      <div>
        <button type="button" className="rx-own__loot" aria-expanded={open === 'haul'} title="What you have found" onClick={() => toggle('haul')}><Loot entries={loot} /></button>
        <div className="rx-own__things">
          {Object.entries(items).map(([id, n]) => (
            <button key={id} type="button" title={`${THINGS[id].name}: ${THINGS[id].says}`} className={`${usable.includes(id) ? 'is-ready' : ''} ${using === id ? 'is-on' : ''}`} aria-pressed={using === id} onClick={() => { if (usable.includes(id) && THINGS[id].on !== null) { setOpen(null); onUse(id); } else toggle(id); }}><Icon of={id} />{n > 1 && <b>{n}</b>}</button>
          ))}
          {flags.length > 0 && <button type="button" className="rx-flag" style={{ '--hex': EMBLEMS[flags[0][0]].hex }} title="Your emblems" aria-label="Your emblems" aria-expanded={open === 'flags'} onClick={() => toggle('flags')}><Sign id={flags[0][0]} />{emblems.length > 1 && <b>{emblems.length}</b>}</button>}
          {champions.length > 0 && <button type="button" className="rx-flag" style={{ '--hex': EMBLEMS[CHAMPIONS[champions[0]].emblem].hex }} title="A champion waits" aria-label="A champion waits" onClick={() => toggle('champions')}><span aria-hidden="true">♛</span>{champions.length > 1 && <b>{champions.length}</b>}</button>}
          {voidOf(run) > 0 && <button type="button" className="vd-flag" title={`Void Level ${voidOf(run)}`} aria-label={`Void Level ${voidOf(run)}`} aria-expanded={open === 'void'} onClick={() => toggle('void')}><VoidOrb /><b>{voidOf(run)}</b></button>}
          {omen && <button type="button" className={`is-omen is-${omen}`} title={OMENS[omen][0]} onClick={() => toggle(omen)}><img src={thing('event')} alt={OMENS[omen][0]} /></button>}
        </div>
      </div>
      {read && <Panel className="rx-own__says"><Carved as="h3" size={24}>{read[0]}</Carved><p>{read[1]}</p>{usable.includes(open) ? <Plaque color="green" size={20} onClick={() => { setOpen(null); onUse(open); }}>{open === 'smoke_bomb' ? 'Flee, and end the run' : 'Use it'}</Plaque> : read[2] && <p className="is-note">{read[2]}</p>}</Panel>}
      {open === 'flags' && flags.length > 0 && <Panel className="rx-own__says is-flags"><Carved as="h3" size={24}>Emblems</Carved><ul>{flags.map(([id, n]) => <li key={id}><i className="rx-flag" style={{ '--hex': EMBLEMS[id].hex }}><Sign id={id} /></i><span><b>{EMBLEMS[id].name}{n > 1 && `, ${n} of them`}</b>{EMBLEMS[id].says}</span></li>)}</ul><p className="is-note">They work by themselves, for the rest of this run.</p></Panel>}
      {open === 'void' && <Panel className="rx-own__says is-void"><Carved as="h3" size={24}>{`Void Level ${voidOf(run)}`}</Carved><VoidWords level={voidOf(run)} isRun /></Panel>}
      {open === 'haul' && <Panel className="rx-own__says is-haul"><Carved as="h3" size={24}>What you have found</Carved><Loot entries={loot} words /><p className="is-note">EXP is never lost.</p></Panel>}
    </aside>
  );
}

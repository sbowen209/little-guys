/** The bottom left: who supports you, what you can use, omens, and what you have found. Press one to use it, or to read what it does. */
import { useState } from 'react';
import { Loot } from '../../Adventure/ui/Parts.jsx';
import { Carved, Panel, Plaque } from '../../Adventure/ui/kit/Kit.jsx';
import { SUPPORTS, THINGS } from '../data/things.js';
import { usableNow } from '../rules/run.js';
import Icon from './Icon.jsx';
import { picture, thing } from './looks.js';

const WHEN = { setup: 'Use it before a fight.', rest: 'Use it at a Rest.', cards: 'Use it at a treasure chest.' };
export default function Belongings({ run, can, using, onUse }) {
  const [open, setOpen] = useState(null);
  const { items, marks, haul, exp, support } = run;
  const usable = can.includes('use') ? usableNow(run) : [];
  const loot = [['exp', exp], ...Object.entries(haul)];
  const one = SUPPORTS[support];
  const toggle = (id) => setOpen(open === id ? null : id);
  const omen = marks.curse ? 'curse' : marks.blessing ? 'blessing' : null;
  const OMENS = { curse: ['A curse', 'The next treasure chest you find is empty.'], blessing: ['A blessing', 'Take two cards from the next treasure chest you find.'] };
  const read = open === 'support' ? [one.name, one.says] : OMENS[open] ?? (THINGS[open] && items[open] ? [THINGS[open].name, THINGS[open].says, WHEN[THINGS[open].when]] : null);
  return (
    <aside className="rx-own" aria-label="What you have">
      <button type="button" className="rx-own__face" title={`Your support: ${one.name}`} aria-expanded={open === 'support'} onClick={() => toggle('support')}><img src={picture(one.art)} alt={one.name} /></button>
      <div>
        <button type="button" className="rx-own__loot" aria-expanded={open === 'haul'} title="What you have found" onClick={() => toggle('haul')}><Loot entries={loot} /></button>
        <div className="rx-own__things">
          {Object.entries(items).map(([id, n]) => (
            <button key={id} type="button" title={`${THINGS[id].name}: ${THINGS[id].says}`} className={`${usable.includes(id) ? 'is-ready' : ''} ${using === id ? 'is-on' : ''}`} aria-pressed={using === id} onClick={() => { if (usable.includes(id) && THINGS[id].on !== null) { setOpen(null); onUse(id); } else toggle(id); }}><Icon of={id} />{n > 1 && <b>{n}</b>}</button>
          ))}
          {omen && <button type="button" className={`is-omen is-${omen}`} title={OMENS[omen][0]} onClick={() => toggle(omen)}><img src={thing('event')} alt={OMENS[omen][0]} /></button>}
        </div>
      </div>
      {read && <Panel className="rx-own__says"><Carved as="h3" size={24}>{read[0]}</Carved><p>{read[1]}</p>{usable.includes(open) ? <Plaque color="green" size={20} onClick={() => { setOpen(null); onUse(open); }}>{open === 'smoke_bomb' ? 'Flee, and end the run' : 'Use it'}</Plaque> : read[2] && <p className="is-note">{read[2]}</p>}</Panel>}
      {open === 'haul' && <Panel className="rx-own__says is-haul"><Carved as="h3" size={24}>What you have found</Carved><Loot entries={loot} words /><p className="is-note">EXP is never lost.</p></Panel>}
    </aside>
  );
}

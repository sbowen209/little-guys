/** Who supports you from the home base: a portrait in the bar. Point at it or press it to read what they do, and what is left of it. */

import { useState } from 'react';
import { ALLIES, POTIONS, POTION_IDS } from '../data/allies.js';
import { folkArt, itemArt } from './art.js';
import { Carved, Medal, Panel } from './kit/Kit.jsx';
import { supportLeft } from './words.js';

/** A mouse points and a finger presses. Both read the same. */
export function Support({ run, size }) {
  const [isOpen, setOpen] = useState(false);
  const { name, says } = ALLIES[run.ally];
  const left = supportLeft(run);
  return (
    <div className="su-page" onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)} onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}>
      <button type="button" aria-expanded={isOpen} aria-label={`Your support: ${name}`} onClick={(e) => e.nativeEvent.pointerType !== 'mouse' && setOpen(!isOpen)} onBlur={() => setOpen(false)}>
        <Medal color="green" size={size}><img src={folkArt(run.ally)} alt="" draggable="false" /></Medal>
      </button>
      {isOpen && <Panel className="su-says"><Carved as="h3" size={24}>{name}</Carved><small>Your support, from the home base</small><p>{says}</p>{left && <p className="is-note">{left}</p>}</Panel>}
    </div>
  );
}

/** The five potions there are, and the one you got. With `ms` the die is still rolling, and yours lights up when it lies still. */
export const Potions = ({ got, ms }) => (
  <ul className={`su-potions${ms ? ' is-rolling' : ''}`} style={{ '--ms': `${ms ?? 0}ms` }}>
    {POTION_IDS.map((id, i) => <li key={id} className={id === got ? 'is-got' : ''}><b>{i + 1}</b><img src={itemArt(`potion_${id}`)} alt="" draggable="false" /><span><b>{POTIONS[id].name}</b><small>{POTIONS[id].says}</small></span></li>)}
  </ul>
);

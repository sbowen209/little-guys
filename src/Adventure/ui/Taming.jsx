/**
 * Who can be tamed, how far you are with each, and where they live (the friend's notes, 29 December 2026). Down the left side of the whole map, where otherwise
 * nothing is. Where that side is too narrow, as on a phone, a button opens it, and a tap closes it again. `room` is how wide it can be there, or 0.
 */

import { PETS, TAMES } from '../data/asks.js';
import { nameOfZone } from '../data/swamp.js';
import { tokenArt } from './art.js';

export default function Taming({ run, room, isOpen, onClose }) {
  return (
    <section className={`pt-page${room ? '' : ' is-tucked'}${isOpen && !room ? ' is-open' : ''}`} style={room ? { width: room } : undefined} aria-label="Pets you can tame" onClick={isOpen ? onClose : undefined}>
      <h2>Pets to tame</h2>
      <ul>
        {PETS.map((id) => {
          const { name, need, art, place } = TAMES[id];
          const isTame = run.tamed.includes(id);
          const n = Math.min(need, run.taming[id] ?? 0);
          return (
            <li key={id} className={isTame ? 'is-tame' : n ? '' : 'is-new'}>
              <span><img src={tokenArt(art)} alt="" draggable="false" /></span>
              <div><b>{name}</b><i role="img" aria-label={isTame ? 'Tamed' : `${n} of ${need} points`} style={{ '--much': isTame ? 1 : n / need }}><em>{isTame ? 'Tamed' : `${n} / ${need}`}</em></i><small>{`Level ${place[0]} - ${nameOfZone(place)}`}</small></div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

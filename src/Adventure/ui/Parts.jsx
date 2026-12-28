/** Small pieces that more than one page uses. */

import { ITEMS, amount } from '../data/items.js';
import { TURNED, heroArt, itemArt } from './art.js';

const SEED = { red_seed: '#e2463a', blue_seed: '#4f86f0', yellow_seed: '#f0c63e' };

export function Hearts({ now, full, whose }) {
  return (
    <span className="ad-hearts" role="img" aria-label={`${whose}: ${now} of ${full} Hearts`}>
      {Array.from({ length: full }, (_, i) => <i key={i} className={i < now ? '' : 'is-gone'} />)}
    </span>
  );
}

export const HeroImage = ({ id, className = '' }) => <img className={`${className}${TURNED.includes(id) ? ' is-turned' : ''}`} src={heroArt(id)} alt="" draggable="false" />;

export function ItemIcon({ id }) {
  if (ITEMS[id].art) return <img src={itemArt(ITEMS[id].art)} alt="" draggable="false" />;
  return <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4c9 7 12 14 11 20-1 7-6 12-11 12S10 31 9 24C8 18 11 11 20 4z" fill={SEED[id]} stroke="#1a120a" strokeWidth="2" /><path d="M20 9c-5 6-7 11-6 17" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2.500" strokeLinecap="round" /></svg>;
}

/** Things you found, as pictures with a number. `entries` are [item, n]. */
export function Loot({ entries, words = false }) {
  return (
    <ul className={`ad-loot${words ? ' has-words' : ''}`}>
      {entries.map(([id, n]) => (
        <li key={id} title={amount(id, n)}>
          <ItemIcon id={id} />
          {words ? <span>{amount(id, n)}</span> : <><b aria-hidden="true">{n.toLocaleString('en')}</b><span className="ad-hide">{amount(id, n)}</span></>}
        </li>
      ))}
    </ul>
  );
}

export const BackButton = ({ onBack }) => (
  <button type="button" className="ad-back" onClick={onBack}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" /></svg>
    Menu
  </button>
);

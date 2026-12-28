/** Pieces that more than one page uses. */

import { ITEMS, amount } from '../data/items.js';
import { TURNED, heroArt, itemArt } from './art.js';

const SEED = { red_seed: '#e2463a', blue_seed: '#4f86f0', yellow_seed: '#f0c63e' };

/** `lost` of them were lost just now, and break. */
export function Hearts({ now, full, whose, lost = 0 }) {
  return (
    <span className="ad-hearts" role="img" aria-label={`${whose}: ${now} of ${full} Hearts`}>
      {Array.from({ length: full }, (_, i) => <i key={i} className={i < now ? '' : i < now + lost ? 'is-gone is-breaking' : 'is-gone'} />)}
    </span>
  );
}

export const HeroImage = ({ id, className = '' }) => <img className={`${className}${TURNED.includes(id) ? ' is-turned' : ''}`} src={heroArt(id)} alt="" draggable="false" />;

/** Hearts, name and Power, on the ground under whoever they belong to. No box around them. Phones show the `short` name. */
export function Plate({ name, short, hearts, full, power, lost, children }) {
  return (
    <div className="ad-plate">
      <Hearts now={hearts} full={full} lost={lost} whose={name} />
      <h2 className={`ad-ink${short && short !== name ? ' has-short' : ''}`} data-short={short}><span>{name}</span></h2>
      <p><b key={power}>{power}</b> Power{children}</p>
    </div>
  );
}
export const Toxic = () => <span className="ad-state is-toxic" title="After each round, 1 time in 4 you lose a Heart">Toxic</span>;
export const Vulnerable = () => <span className="ad-state is-vulnerable" title="The next harm outside a fight costs 1 more Heart">Vulnerable</span>;

/** Somebody standing on the ground, with a plate under the feet. */
export const Stand = ({ who, wide, tall, className = '', children, plate }) => (
  <div className={`ad-stand is-${who} ${className}`} style={{ '--wide': wide, '--tall': tall }}>
    <div className="ad-figure">{children}</div>
    {plate}
  </div>
);

export function ItemIcon({ id }) {
  if (ITEMS[id].art) return <img src={itemArt(ITEMS[id].art)} alt="" draggable="false" />;
  return <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4c9 7 12 14 11 20-1 7-6 12-11 12S10 31 9 24C8 18 11 11 20 4z" fill={SEED[id]} stroke="#1a120a" strokeWidth="2.500" /><path d="M20 9c-5 6-7 11-6 17" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2.500" strokeLinecap="round" /></svg>;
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

export const MenuButton = ({ onBack }) => (
  <button type="button" className="ad-pill" onClick={onBack}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
    Menu
  </button>
);

/** A round gold medal with a word and a number. */
export const Medal = ({ word, n }) => <div className="ad-medal"><span>{word}</span><b key={n}>{n}</b></div>;

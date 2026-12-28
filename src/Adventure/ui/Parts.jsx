/** Pieces that more than one page uses. */

import { ITEMS, amount } from '../data/items.js';
import { itemArt } from './art.js';
import { Carved, Medal } from './kit/Kit.jsx';

const SEED = { red_seed: ['#e8402c', '#6d0f08'], blue_seed: ['#3f86ff', '#0a2570'], yellow_seed: ['#ffd23c', '#7a4c02'] };

/** His crystal hearts. One that is lost leaves a dark socket. `lost` of them were lost just now, and shatter. */
export function Hearts({ now, full, whose, lost = 0 }) {
  return (
    <span className="ad-hearts" role="img" aria-label={`${whose}: ${now} of ${full} Hearts`} style={{ '--n': full }}>
      {Array.from({ length: Math.max(full, now) }, (_, i) => <i key={i} className={i < now ? '' : i < now + lost ? 'is-gone is-breaking' : 'is-gone'} />)}
    </span>
  );
}

/** Power, in a medallion. */
export const Power = ({ value, size = 68, color = 'blue' }) => (
  <Medal color={color} size={size} className="ad-power"><Carved key={value} size={size * 0.36}>{value}</Carved><small>Power</small></Medal>
);

export const State = ({ kind, title, children }) => <span className={`ad-state is-${kind}`} title={title}>{children}</span>;
export const Toxic = () => <State kind="toxic" title="After each round, 1 time in 4 you lose a Heart">Toxic</State>;
export const Vulnerable = () => <State kind="vulnerable" title="The next harm outside a fight costs 1 more Heart">Vulnerable</State>;

export function ItemIcon({ id }) {
  if (ITEMS[id].art) return <img src={itemArt(ITEMS[id].art)} alt="" draggable="false" />;
  const [light, dark] = SEED[id];
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <defs><radialGradient id={`seed-${id}`} cx=".36" cy=".30" r=".85"><stop offset="0" stopColor="#fff6d8" /><stop offset=".22" stopColor={light} /><stop offset="1" stopColor={dark} /></radialGradient></defs>
      <path d="M21 3c8 6 12 14 11 21-1 8-6 13-12 13S9 32 8 25C7 18 12 8 21 3z" fill={`url(#seed-${id})`} stroke="#140803" strokeWidth="1.600" /><path d="M20 7c-4 7-5 15-2 26" fill="none" stroke={dark} strokeWidth="1.400" />
    </svg>
  );
}

/** Things you found, in rows as he lays them out. `entries` are [item, n]. `crossed` draws a red X over each, one after the other. */
export function Loot({ entries, words = false, crossed = false, className = '' }) {
  return (
    <ul className={`ad-loot${words ? ' has-words' : ''}${crossed ? ' is-crossed' : ''} ${className}`}>
      {entries.map(([id, n], i) => (
        <li key={id} title={amount(id, n)} style={{ '--i': i }}>
          <ItemIcon id={id} />
          {words ? <span>{amount(id, n)}</span> : <><b aria-hidden="true">{n.toLocaleString('en')}</b><span className="ad-hide">{amount(id, n)}</span></>}
        </li>
      ))}
    </ul>
  );
}

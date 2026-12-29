/** Pieces that more than one page uses. */

import { ITEMS, amount } from '../data/items.js';
import { itemArt } from './art.js';
import { Carved, Medal, Round } from './kit/Kit.jsx';

/** His crystal hearts. One that is lost leaves a dark socket. `lost` of them were lost just now, and shatter. */
export function Hearts({ now, full, whose, lost = 0 }) {
  return (
    <span className="ad-hearts" role="img" aria-label={`${whose}: ${now} of ${full} Hearts`} style={{ '--n': Math.max(full, now) }}>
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

/** On every page that has room for it. `sound` is that of useSound.js. */
export const Sound = ({ sound: { isOn, toggle } }) => <Round icon={isOn ? 'sound' : 'mute'} label={isOn ? 'Sound off' : 'Sound on'} aria-pressed={isOn} onClick={toggle} />;

export const ItemIcon = ({ id }) => <img src={itemArt(ITEMS[id].art)} alt="" draggable="false" />;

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

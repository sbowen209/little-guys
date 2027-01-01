/** Pieces that more than one page uses. */

import { useEffect, useState } from 'react';
import { ITEMS, amount } from '../data/items.js';
import { itemArt } from './art.js';
import { Carved, Medal, Round } from './kit/Kit.jsx';

/** His crystal hearts. One that is lost leaves a dark socket. `lost` of them were lost just now, and shatter. */
export function Hearts({ now, full, whose, lost = 0 }) {
  return (
    <span className="av-hearts" role="img" aria-label={`${whose}: ${now} of ${full} Hearts`} style={{ '--n': Math.max(full, now) }}>
      {Array.from({ length: Math.max(full, now) }, (_, i) => <i key={i} className={i < now ? '' : i < now + lost ? 'is-gone is-breaking' : 'is-gone'} />)}
    </span>
  );
}

/** Power, in a medallion. */
export const Power = ({ value, size = 68, color = 'blue' }) => (
  <Medal color={color} size={size} className="av-power"><Carved key={value} size={size * 0.36}>{value}</Carved><small>Power</small></Medal>
);

/** Who it is: name, Hearts and Power. Yours is in the upper left on every page, and in a fight the enemy's in the upper right. */
export function Plate({ who, name, hearts, full, power, lost, gained, size, children }) {
  return (
    <div className={`av-plate is-${who}`}>
      <Power value={power} size={size * 2.5} color={who === 'mine' ? 'blue' : 'red'} />
      <div>
        <Carved as="h2" size={size}>{name}</Carved>
        <span className="av-count"><Hearts now={hearts} full={full} lost={lost} whose={name} />{gained > 0 && <em key={hearts}>+{gained}</em>}</span>
        {children && <span className="av-states">{children}</span>}
      </div>
    </div>
  );
}

/** On every page that has room for it. `sound` is that of useSound.js. */
export const Sound = ({ sound: { isOn, toggle } }) => <Round icon={isOn ? 'sound' : 'mute'} label={isOn ? 'Sound off' : 'Sound on'} aria-pressed={isOn} onClick={toggle} />;

export const ItemIcon = ({ id }) => <img src={itemArt(ITEMS[id].art)} alt="" draggable="false" />;

/** How long an amount counts up, and in how many steps. */
const COUNTS = 900;
const STEPS = 18;
const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** An amount that chance decided counts up to what it is. `after` is when it comes into sight. */
function Counted({ id, n, after }) {
  const [step, setStep] = useState(0);
  // It counts once, whatever the page does meanwhile.
  const [late] = useState(after);
  const isOver = n < 2 || isStill();
  useEffect(() => {
    if (isOver) return undefined;
    const timers = Array.from({ length: STEPS }, (_, i) => setTimeout(() => setStep(i + 1), late + COUNTS * ((i + 1) / STEPS) ** 1.5));
    return () => timers.forEach(clearTimeout);
  }, [isOver, late]);
  return <><span aria-hidden="true">{amount(id, isOver ? n : Math.max(1, Math.round((n * step) / STEPS)))}</span><span className="av-hide">{amount(id, n)}</span></>;
}

/** Things you found, in rows as he lays them out. `entries` are [item, n]. `crossed` draws a red X over each, one after the other. With `counts` they count up, after so many milliseconds. */
export function Loot({ entries, words = false, crossed = false, counts = null, className = '' }) {
  return (
    <ul className={`av-loot${words ? ' has-words' : ''}${crossed ? ' is-crossed' : ''} ${className}`}>
      {entries.map(([id, n], i) => (
        <li key={id} title={amount(id, n)} style={{ '--i': i }}>
          <ItemIcon id={id} />
          {ITEMS[id].tag && <em className={ITEMS[id].tag.length > 1 ? 'is-name' : `is-${ITEMS[id].tag}`} aria-hidden="true">{ITEMS[id].tag}</em>}
          {words ? <span>{counts === null ? amount(id, n) : <Counted id={id} n={n} after={counts} />}</span> : <>{(n !== 1 || !ITEMS[id].tag) && <b aria-hidden="true">{n.toLocaleString('en')}</b>}<span className="av-hide">{amount(id, n)}</span></>}
        </li>
      ))}
    </ul>
  );
}

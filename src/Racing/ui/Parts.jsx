/** Small pieces shared by the pages. */

import { useState } from 'react';
import { PASSIVES } from '../data/passives.js';
import { STATS, STAT_IDS, money, signed } from './describe.js';
import Mount from './Mount.jsx';
import RaceIcon from './RaceIcon.jsx';

/** An ability by name. Pointing at it, or tapping it, says what it does, over whatever is there. */
export function Ability({ id, up = false }) {
  const { name, text } = PASSIVES[id];
  return <button type="button" className={`rc-ability ${up ? 'is-up' : ''}`}><RaceIcon of={id} /> {name}<span role="tooltip"><b>{name}.</b> {text}</span></button>;
}
export const Abilities = ({ of, up, none = 'No abilities' }) => <span className="rc-abilities">{of.map((id) => <Ability key={id} id={id} up={up} />)}{!of.length && <span className="rc-abilities__none">{none}</span>}</span>;

/** An ability you can switch on and off, with what it does. */
export const AbilityToggle = ({ id, on, onChange }) => (
  <button type="button" role="switch" aria-checked={on} className={`rc-toggle ${on ? 'is-on' : ''}`} onClick={() => onChange(!on)}>
    <i aria-hidden="true" /><span><b><RaceIcon of={id} /> {PASSIVES[id].name}</b> {PASSIVES[id].text}</span>
  </button>
);

/** Two mounts' numbers against each other, each pair in its own colour. The higher one stands out. */
export function Versus({ own, rival }) {
  return (
    <dl className="rc-versus">
      {STAT_IDS.map((stat) => {
        const [a, b] = [own[stat], rival[stat]];
        const most = Math.max(a, b, 26);
        return (
          <div key={stat} style={{ '--stat': STATS[stat].hex }} title={STATS[stat].text}>
            <dd className={a >= b ? 'is-more' : ''}>{a}</dd>
            <span className={`rc-versus__bar is-own ${a >= b ? 'is-more' : ''}`}><i style={{ width: `${(a / most) * 100}%` }} /></span>
            <dt><RaceIcon of={stat} /> {STATS[stat].label}</dt>
            <span className={`rc-versus__bar ${b >= a ? 'is-more' : ''}`}><i style={{ width: `${(b / most) * 100}%` }} /></span>
            <dd className={b >= a ? 'is-more' : ''}>{b}</dd>
          </div>
        );
      })}
    </dl>
  );
}

/** A number with a minus and a plus, which you can also type. */
export function Stepper({ label, value, min = 0, max = 99999, step = 1, onChange, prefix = '', className = '' }) {
  /** What is being typed, as { text, value }. It shows for as long as the number is still that one: any other way to change it wins. */
  const [typed, setTyped] = useState(null);
  const within = (n) => Math.min(max, Math.max(min, Math.round(n)));
  const put = (n) => { setTyped(null); onChange(within(n)); };
  const type = (text) => {
    const [digits] = text.replace(/[$,\s]/g, '').match(/^-?\d*/);
    const n = Number(digits);
    if (!digits || digits === '-') { setTyped({ text: digits, value }); return; }
    setTyped({ text: n > max ? String(max) : digits, value: within(n) });
    onChange(within(n));
  };
  const shown = typed?.value === value ? typed.text : String(value);
  return (
    <div className={`rc-stepper ${className}`} role="group" aria-label={label}>
      <button type="button" aria-label={`${label}: ${step} less`} disabled={value <= min} onClick={() => put(value - step)}>−</button>
      <label>
        {prefix && <span aria-hidden="true">{prefix}</span>}
        <input
          type="text" inputMode={min < 0 ? 'text' : 'numeric'} aria-label={label} value={shown}
          onChange={(e) => type(e.target.value)}
          onFocus={(e) => e.target.select()} onBlur={() => setTyped(null)}
          onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur(); }}
          style={{ width: `${Math.max(1, shown.length) + 0.3}ch` }}
        />
      </label>
      <button type="button" aria-label={`${label}: ${step} more`} disabled={value >= max} onClick={() => put(value + step)}>+</button>
    </div>
  );
}

export const Money = ({ of, plain = false }) => <b className={`rc-money ${of > 0 ? 'is-won' : of < 0 ? 'is-lost' : ''}`}>{plain ? money(of) : signed(of)}</b>;

/** Two faces and who won, for a heat in a list. `won` is null before it is run. */
export function Pair({ own, rival, won = null }) {
  return (
    <span className="rc-pair">
      <span className={won === false ? 'is-beaten' : ''}><Mount look={own} /></span>
      <i>{won === null ? 'against' : won ? 'beat' : 'lost to'}</i>
      <span className={won ? 'is-beaten' : ''}><Mount look={rival} faces={-1} /></span>
    </span>
  );
}

/** Two shares of one bar. A name that does not fit in its share is left out. `share` is the first one's, from 0 to 1, or null while it is worked out. */
export function OddsBar({ share, names }) {
  const known = share !== null;
  const whole = known ? Math.round(share * 100) : 50;
  // Even a slim chance leaves room for its number.
  const wide = Math.min(82, Math.max(18, whole));
  return (
    <div className={`rc-odds ${known ? '' : 'is-counting'}`}>
      <span style={{ width: `${wide}%` }}><b>{known ? `${whole}%` : '…'}</b><i>{names[0]}</i></span>
      <span><b>{known ? `${100 - whole}%` : '…'}</b><i>{names[1]}</i></span>
    </div>
  );
}

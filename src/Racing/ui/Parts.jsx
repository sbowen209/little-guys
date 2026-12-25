/** Small pieces shared by the pages. */

import { useState } from 'react';
import { PASSIVES } from '../data/passives.js';
import { STATS, STAT_IDS, money, signed } from './describe.js';
import Mount from './Mount.jsx';
import RaceIcon from './RaceIcon.jsx';

/** An ability by name. Pointing at it, or tapping it, says what it does, over whatever is there. */
export function Ability({ id, up = false }) {
  const { name, text } = PASSIVES[id];
  return <button type="button" className={`rc-ability ${up ? 'is-up' : ''}`}>{name}<span role="tooltip"><b>{name}.</b> {text}</span></button>;
}
export const Abilities = ({ of, up, none = 'No abilities' }) => <span className="rc-abilities">{of.map((id) => <Ability key={id} id={id} up={up} />)}{!of.length && <span className="rc-abilities__none">{none}</span>}</span>;

/** An ability you can switch on and off, with what it does. */
export const AbilityToggle = ({ id, on, onChange }) => (
  <button type="button" role="switch" aria-checked={on} className={`rc-toggle ${on ? 'is-on' : ''}`} onClick={() => onChange(!on)}>
    <i aria-hidden="true" /><span><b>{PASSIVES[id].name}</b> {PASSIVES[id].text}</span>
  </button>
);

/** Two mounts' numbers against each other. The higher of each pair stands out. */
export function Versus({ own, rival }) {
  return (
    <dl className="rc-versus">
      {STAT_IDS.map((stat) => {
        const [a, b] = [own[stat], rival[stat]];
        const most = Math.max(a, b, 26);
        return (
          <div key={stat}>
            <dd className={a >= b ? 'is-more' : ''}>{a}</dd>
            <span className="rc-versus__bar is-own"><i style={{ width: `${(a / most) * 100}%` }} /></span>
            <dt><RaceIcon of={stat} /> {STATS[stat].label}</dt>
            <span className="rc-versus__bar is-foe"><i style={{ width: `${(b / most) * 100}%` }} /></span>
            <dd className={b >= a ? 'is-more' : ''}>{b}</dd>
          </div>
        );
      })}
    </dl>
  );
}

/** A number with a minus and a plus, which you can also type. */
export function Stepper({ label, value, min = 0, max = 99999, step = 1, onChange, prefix = '', className = '' }) {
  /** What is being typed, until you leave the box. */
  const [typed, setTyped] = useState(null);
  const put = (n) => onChange(Math.min(max, Math.max(min, Math.round(n))));
  return (
    <div className={`rc-stepper ${className}`} role="group" aria-label={label}>
      <button type="button" aria-label={`${label}: ${step} less`} disabled={value <= min} onClick={() => put(value - step)}>−</button>
      <label>
        {prefix && <span aria-hidden="true">{prefix}</span>}
        <input
          type="text" inputMode={min < 0 ? 'text' : 'numeric'} aria-label={label} value={typed ?? value}
          onChange={(e) => { setTyped(e.target.value); const n = Number(e.target.value.replace(/[$,\s]/g, '')); if (e.target.value.trim() && Number.isFinite(n)) put(n); }}
          onFocus={(e) => e.target.select()} onBlur={() => setTyped(null)}
          onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur(); }}
          style={{ width: `${Math.max(1, String(typed ?? value).length) + 0.3}ch` }}
        />
      </label>
      <button type="button" aria-label={`${label}: ${step} more`} disabled={value >= max} onClick={() => put(value + step)}>+</button>
    </div>
  );
}

export const Money = ({ of, plain = false }) => <b className={`rc-money ${of > 0 ? 'is-won' : of < 0 ? 'is-lost' : ''}`}>{plain ? money(of) : signed(of)}</b>;

/** Two faces and who won, for a heat in a list. \`won\` is null before it is run. */
export function Pair({ own, rival, won = null }) {
  return (
    <span className="rc-pair">
      <span className={won === false ? 'is-beaten' : ''}><Mount look={own} /></span>
      <i>{won === null ? 'against' : won ? 'beat' : 'lost to'}</i>
      <span className={won ? 'is-beaten' : ''}><Mount look={rival} faces={-1} /></span>
    </span>
  );
}

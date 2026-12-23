// src/components/gil/ui.jsx
// Shared controls for the character sheets, so Gil's sheet and the ally sheets
// read and behave the same way.
import { useState } from 'react';
import { tokenize, steepingTurns } from '../../data/gil/rules';
import { HealthVine } from './art';

export function Stepper({ value, onChange, label }) {
  return (
    <span className="g-stepper">
      <button type="button" onClick={() => onChange(-1)} disabled={value <= 0} aria-label={`Remove one ${label}`}>−</button>
      <button type="button" onClick={() => onChange(+1)} aria-label={`Add one ${label}`}>+</button>
    </span>
  );
}

// A charge is a petal: filled while it can be spent, an outline once it has been.
export function Charges({ total, used, onSet, label }) {
  if (total == null) return <span className="g-atwill">At will</span>;
  return (
    <span className="g-charges">
      {Array.from({ length: total }, (_, i) => {
        const left = i < total - used;
        return (
          <button key={i} type="button" className={left ? 'left' : ''} onClick={() => onSet(left ? used + 1 : used - 1)}
            aria-label={`${left ? 'Spend' : 'Restore'} a use of ${label}`} title={left ? 'Spend a use' : 'Restore a use'}>
            <svg viewBox="0 0 20 26" aria-hidden="true"><path d="M10 1.500C17.500 8 18.500 16 10 24.500C1.500 16 2.500 8 10 1.500Z" /></svg>
          </button>
        );
      })}
    </span>
  );
}

// Rules text with its dice, reach, damage types and conditions picked out.
export function Rules({ children: text }) {
  const turns = steepingTurns(text);
  if (turns) {
    return (
      <ol className="g-steep">
        {turns.map((t) => <li key={t.turn} className={t.effect === 'COLD' ? 'cold' : ''}><b>Turn {t.turn}</b><span>{t.effect === 'COLD' ? 'Cold' : t.effect}</span></li>)}
      </ol>
    );
  }
  return (
    <p className="g-rules">
      {tokenize(text).map((t, i) => (
        t.kind ? <span key={i} className={`k-${t.kind} ${t.kind === 'affinity' ? `aff-${t.text}` : ''}`}>{t.text}</span> : t.text
      ))}
    </p>
  );
}

// One named rule. Text shows when the sheet is set to full rules; otherwise the
// name opens it. Clicking a name always flips just that entry.
export function Ability({ name, desc, note, mark, side, full = true, spent = false, className = '' }) {
  const [flipped, setFlipped] = useState(false);
  const open = full !== flipped;
  return (
    <article className={`g-ability ${spent ? 'spent' : ''} ${className}`}>
      <header>
        {mark != null && <span className="mark">{mark}</span>}
        <button type="button" className="name" aria-expanded={open} onClick={() => setFlipped((v) => !v)}>{name}</button>
        {note && <span className="note">{note}</span>}
        {side}
      </header>
      {open && <Rules>{desc}</Rules>}
    </article>
  );
}

// A field that only commits on Enter or on leaving it, so half-typed totals
// never reach the tracker.
export function CommitField({ value, onCommit, label, placeholder = 'x', numeric = false, className = '' }) {
  const [draft, setDraft] = useState(null);
  const commit = () => {
    if (draft == null) return;
    const text = draft.trim();
    setDraft(null);
    if (!numeric) onCommit(text);
    else if (/^\d+$/.test(text)) onCommit(Number(text));
  };
  return (
    <input
      className={`g-field ${className}`} aria-label={label} placeholder={placeholder}
      inputMode={numeric ? 'numeric' : 'text'} autoComplete="off" maxLength={8}
      value={draft ?? value ?? ''}
      onFocus={(e) => e.target.select()}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') setDraft(null); }}
    />
  );
}

// Health: the total, its vine of roses, and one box to take or heal an amount.
export function Health({ id, who, hp, max, onSet, onDamage, onHeal, children }) {
  const [amount, setAmount] = useState('');
  const n = /^\d+$/.test(amount.trim()) ? Number(amount) : 0;
  const apply = (fn) => { if (!n) return; fn(n); setAmount(''); };
  const known = hp != null;
  const low = known && max > 0 && hp / max <= 0.3;
  return (
    <div className={`g-health ${low ? 'low' : ''}`}>
      <div className="total">
        <CommitField numeric value={hp} onCommit={onSet} label={`${who} Health`} className="hp" />
        <span className="of">{known ? `of ${max} Health` : 'Health'}</span>
      </div>
      <HealthVine hp={hp ?? 0} max={max ?? 0} />
      <form onSubmit={(e) => { e.preventDefault(); apply(onDamage); }}>
        <input id={`${id}-amount`} className="amount" inputMode="numeric" autoComplete="off" maxLength={4} placeholder="Amount"
          aria-label={`Amount of damage or healing for ${who}`} value={amount} onChange={(e) => setAmount(e.target.value)} disabled={!known} />
        <button type="submit" className="hurt" disabled={!n || !known}>Damage</button>
        <button type="button" className="mend" disabled={!n || !known} onClick={() => apply(onHeal)}>Heal</button>
      </form>
      {children}
    </div>
  );
}

export function Heading({ id, children, right }) {
  return <div className="g-heading" id={id}><h2>{children}</h2>{right && <div className="right">{right}</div>}</div>;
}

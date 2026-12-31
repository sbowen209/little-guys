/** A number with a minus and a plus, that you can also type. It counts once you are done typing. */
import { useState } from 'react';

export default function Stepper({ of, n, onSet, onAdd }) {
  const [draft, setDraft] = useState(null);
  const settle = () => { if (draft !== null) { if (draft !== '') onSet(draft); setDraft(null); } };
  return (
    <span className="rx-stepper">
      <button type="button" aria-label={`One less: ${of}`} disabled={!n} onClick={() => onAdd(-1)}>−</button>
      <input type="text" inputMode="numeric" aria-label={`How many: ${of}`} value={draft ?? n} onFocus={(e) => e.target.select()} onChange={(e) => setDraft(e.target.value.replace(/\D/g, '').slice(0, 6))} onBlur={settle} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
      <button type="button" aria-label={`One more: ${of}`} onClick={() => onAdd(1)}>+</button>
    </span>
  );
}

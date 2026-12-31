import { useState } from 'react';
import { RUNES } from '../data/runes.js';
import { readRow } from '../rules/match.js';
import { MOST } from './Builder.jsx';
import { Stone } from './Parts.jsx';

/** All 33 runes with how many we have. A press puts one in the builder; while editing, each has a minus and a plus. */
export default function Stash({ owned, add, row, setRow, isChanged, putBack }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSure, setIsSure] = useState(false);
  const goesOn = new Set(row.length ? readRow(row).next.map((word) => word.runes[row.length]) : []);
  const total = Object.values(owned).reduce((sum, n) => sum + n, 0);
  return (
    <section aria-labelledby="rn-stash">
      <div className="rn-head">
        <h2 id="rn-stash">Our runes <small>{total}</small></h2>
        <button type="button" className="is-quiet" aria-pressed={isEditing} onClick={() => { setIsEditing(!isEditing); setIsSure(false); }}>{isEditing ? 'Done' : 'Change'}</button>
      </div>
      <ul className={`rn-stash${isEditing ? ' is-editing' : ''}`}>
        {RUNES.map((rune) => {
          const n = owned[rune] ?? 0;
          const look = `${n ? '' : ' is-missing'}${goesOn.has(rune) && !isEditing ? ' is-next' : ''}`;
          return (
            <li key={rune}>
              {isEditing ? (
                <div className={`rn-tile${look}`}>
                  <span><Stone has={n > 0} />{rune}</span>
                  <span className="rn-count">
                    <button type="button" disabled={!n} onClick={() => add(rune, -1)} aria-label={`One ${rune} less`}>−</button>
                    <b>{n}</b>
                    <button type="button" onClick={() => add(rune, 1)} aria-label={`One ${rune} more`}>+</button>
                  </span>
                </div>
              ) : (
                <button type="button" className={`rn-tile${look}`} disabled={row.length >= MOST} onClick={() => setRow([...row, rune])} aria-label={`Put in ${rune}. You have ${n}`}>
                  <Stone has={n > 0} />{rune}{n > 0 && <b>{n}</b>}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <p className="rn-hint">
        {goesOn.size > 0 && !isEditing ? 'A gold edge marks runes that continue a runeword.' : 'Changes to runes and targets stay in this browser.'}
        {isChanged && isEditing && (
          <button type="button" className="rn-link" onClick={() => { if (isSure) putBack(); setIsSure(!isSure); }}>{isSure ? 'Press again to lose your changes' : 'Go back to the saved list'}</button>
        )}
      </p>
    </section>
  );
}

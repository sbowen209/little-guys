import { haveEach, missing, readRow } from '../rules/match.js';
import { Does, Stone } from './Parts.jsx';
import { listed } from './words.js';

export const MOST = 6;
const SHOWN = 8;

function Result({ row, owned, onBuild }) {
  if (!row.length) return <p className="rn-hint">Press Sigils to put them in, first to last. The order counts.</p>;
  const { made, next, mixed } = readRow(row);
  const lacks = missing(row, owned);
  return (
    <>
      {made.map((word) => (
        <div key={word.name} className="rn-made">
          <h3>{word.name}</h3>
          <p>{word.goes} with {word.runes.length} sockets, level {word.level}</p>
          <p className="rn-state">{lacks.length ? `Needs ${listed(lacks)}` : 'You can make this now'}</p>
          <Does word={word} />
        </div>
      ))}
      {!made.length && mixed.map((word) => (
        <p key={word.name} className="rn-hint">Right Sigils, wrong order. <button type="button" className="rn-link" onClick={() => onBuild(word)}>{word.name}</button> is {word.runes.join(' ')}.</p>
      ))}
      {!made.length && !mixed.length && !next.length && <p className="rn-hint">No runeword starts with {row.join(' ')}.</p>}
      {next.length > 0 && (
        <div className="rn-next">
          <h4>{made.length ? 'Or go on to' : 'Can become'}</h4>
          <ul>
            {next.slice(0, SHOWN).map((word) => (
              <li key={word.name}><button type="button" onClick={() => onBuild(word)}><b>{word.name}</b> + {word.runes.slice(row.length).join(' ')}</button></li>
            ))}
          </ul>
          {next.length > SHOWN && <p className="rn-hint">and {next.length - SHOWN} more</p>}
        </div>
      )}
    </>
  );
}

/** Six sockets. What is in them comes from the Sigils next to it, or from a runeword's button. */
export default function Builder({ row, setRow, owned, onBuild, place }) {
  const has = haveEach(row, owned);
  return (
    <section className="rn-builder" aria-labelledby="rn-builder" ref={place}>
      <div className="rn-head">
        <h2 id="rn-builder">Builder</h2>
        <button type="button" className="is-quiet" disabled={!row.length} onClick={() => setRow([])}>Clear</button>
      </div>
      <ol className="rn-sockets">
        {Array.from({ length: MOST }, (_, i) => (
          <li key={i}>
            {row[i]
              ? <button type="button" className={has[i] ? '' : 'is-missing'} onClick={() => setRow(row.filter((_, at) => at !== i))} aria-label={`Take out ${row[i]}${has[i] ? '' : ', which you do not have'}`}><Stone has={has[i]} />{row[i]}</button>
              : <span className={i === row.length ? 'is-here' : ''} aria-label="Empty socket" />}
          </li>
        ))}
      </ol>
      <div className="rn-result" aria-live="polite"><Result row={row} owned={owned} onBuild={onBuild} /></div>
    </section>
  );
}

import { WORD } from '../data/runewords.js';
import { countOf, missing, needed } from '../rules/match.js';
import { Does, RuneRow, Stone } from './Parts.jsx';
import { listed, oddsOf } from './words.js';

/** What we save for, and the Sigils still to find for all of it together. */
export default function Targets({ owned, targets, onToggle, onBuild }) {
  const all = Object.entries(needed(targets)).flatMap(([rune, n]) => Array(n).fill(rune));
  const find = Object.entries(countOf(missing(all, owned)));
  return (
    <section aria-labelledby="rn-targets">
      <div className="rn-head">
        <h2 id="rn-targets">Saving for</h2>
        {targets.length > 0 && !find.length && <p>You have every Sigil for {targets.length > 1 ? 'all of these' : 'this one'}.</p>}
        {find.length > 0 && (
          <p className="rn-find">Still to find:
            {find.map(([rune, n]) => <span key={rune}><Stone />{n > 1 && `${n} `}<b>{rune}</b> {oddsOf(rune)}</span>)}
          </p>
        )}
      </div>
      {!targets.length && <p className="rn-empty">No targets yet. Press the star next to a runeword below.</p>}
      <div className="rn-targets">
        {targets.map((name) => {
          const word = WORD[name];
          const lacks = missing(word.runes, owned);
          return (
            <article key={name} className={lacks.length ? '' : 'is-ready'}>
              <header><h3>{name}</h3><p>{word.goes}, level {word.level}</p></header>
              <RuneRow runes={word.runes} owned={owned} />
              <p className="rn-state">{lacks.length ? `Needs ${listed(lacks)}` : 'Ready to make'}</p>
              <Does word={word} />
              <footer>
                <button type="button" onClick={() => onBuild(word)}>Open in builder</button>
                <button type="button" className="is-quiet" onClick={() => onToggle(name)} aria-label={`Remove ${name} from the targets`}>Remove</button>
              </footer>
            </article>
          );
        })}
      </div>
    </section>
  );
}

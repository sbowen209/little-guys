import { haveEach } from '../rules/match.js';

/** The friend's rune stone, as everywhere else. Without a light in it, it is one we do not have. */
export const Stone = ({ has }) => <i className={`rn-stone${has ? '' : ' is-dark'}`} aria-hidden="true" />;

/** The runes of a runeword in their order, the ones we lack dark and dashed. */
export function RuneRow({ runes, owned }) {
  const has = haveEach(runes, owned);
  return (
    <ol className="rn-row">
      {runes.map((rune, i) => (
        <li key={i} className={has[i] ? '' : 'is-missing'}><Stone has={has[i]} />{rune}{!has[i] && <span className="rn-hide"> (missing)</span>}</li>
      ))}
    </ol>
  );
}

export const Does = ({ word }) => <ul className="rn-does">{word.does.split('; ').map((line) => <li key={line}>{line[0].toUpperCase() + line.slice(1)}</li>)}</ul>;

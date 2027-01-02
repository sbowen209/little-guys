import { useState } from 'react';
import { KINDS, RUNEWORDS } from '../data/runewords.js';
import { missing, takesFrom } from '../rules/match.js';
import { RuneRow } from './Parts.jsx';
import { listed } from './words.js';

const SHOWS = { all: 'All', ready: 'Ready', close: 'One Sigil away', targets: 'Targets' };

const Choice = ({ label, options, value, onChange }) => (
  <div className="rn-choice" role="group" aria-label={label}>
    {options.map(([id, words]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>{words}</button>)}
  </div>
);

/** All runewords, the ones we are closest to first. */
export default function Recipes({ owned, targets, onToggle, onBuild }) {
  const [show, setShow] = useState('all');
  const [kind, setKind] = useState('any');
  const [text, setText] = useState('');
  const all = RUNEWORDS.map((word) => ({ word, lacks: missing(word.runes, owned), isTarget: targets.includes(word.name) }));
  const fits = { all: () => true, ready: (one) => !one.lacks.length, close: (one) => one.lacks.length === 1, targets: (one) => one.isTarget };
  const asked = text.trim().toLowerCase();
  const isAsked = ({ word }) => !asked || word.name.toLowerCase().includes(asked) || word.runes.join(' ').toLowerCase().includes(asked) || word.does.toLowerCase().includes(asked);
  const list = all
    .filter((one) => fits[show](one) && (kind === 'any' || one.word.kinds.includes(kind)) && isAsked(one))
    .sort((a, b) => a.lacks.length - b.lacks.length || a.word.level - b.word.level || a.word.name.localeCompare(b.word.name));
  return (
    <section aria-labelledby="rn-recipes">
      <div className="rn-head"><h2 id="rn-recipes">Runewords <small>{list.length}</small></h2></div>
      <div className="rn-filters">
        <input type="search" value={text} onChange={(event) => setText(event.target.value)} placeholder="Name, Sigil or effect" aria-label="Search the runewords" />
        <Choice label="Which runewords" value={show} onChange={setShow} options={Object.entries(SHOWS).map(([id, words]) => [id, id === 'all' ? words : `${words} ${all.filter(fits[id]).length}`])} />
        <Choice label="What they go in" value={kind} onChange={setKind} options={[['any', 'Any item'], ...KINDS.map((one) => [one, one])]} />
      </div>
      {!list.length && <p className="rn-empty">No runeword fits. Try fewer filters.</p>}
      <ul className="rn-list">
        {list.map(({ word, lacks, isTarget }) => {
          const shared = lacks.length < 2 ? takesFrom(word, owned, targets) : [];
          return (
            <li key={word.name} className={lacks.length ? '' : 'is-ready'}>
              <button type="button" className="rn-star" aria-pressed={isTarget} onClick={() => onToggle(word.name)} aria-label={`${word.name} as a target`}>{isTarget ? '★' : '☆'}</button>
              <div className="rn-name"><h3>{word.name}</h3><p>{word.goes}, level {word.level}</p></div>
              <div className="rn-needs">
                <RuneRow runes={word.runes} owned={owned} />
                <p className="rn-state">{!lacks.length ? 'Ready to make' : lacks.length === 1 ? `Needs ${lacks[0]}` : `${lacks.length} Sigils missing`}</p>
                {shared.map(({ rune, targets: who }) => <p key={rune} className="rn-shared">Shares {rune} with {listed(who)}</p>)}
              </div>
              <p className="rn-what">{word.does}</p>
              <button type="button" className="rn-open" onClick={() => onBuild(word)} aria-label={`Open ${word.name} in the builder`}>Build</button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

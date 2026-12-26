/** Every circuit you have run, newest first, and what each mount has won. */

import { useMemo, useState } from 'react';
import { ConfirmButton } from '../../SquadBattler/ui/Basics.jsx';
import { lookOf } from '../data/mounts.js';
import { watchAgain } from '../rules/circuit.js';
import { startedAt } from '../save/shared.js';
import { Money, Pair } from './Parts.jsx';
import Mount from './Mount.jsx';
import RaceIcon from './RaceIcon.jsx';

/** So many circuits are drawn at first. */
const PAGE = 12;
const WHEN = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' };
const whenOf = ({ id, when }) => (/^\d{13}/.test(id) ? new Date(startedAt(id)).toLocaleString(undefined, WHEN) : when);

/** `replays` is what this device kept of its heats. */
function Circuit({ race, replays, example, onWatch, onRemove }) {
  const total = race.heats.reduce((n, heat) => n + heat[6], 0);
  const won = race.heats.filter((heat) => heat[2] === 150).length;
  const again = useMemo(() => race.heats.map((heat, i) => watchAgain(heat, replays?.[i])), [race, replays]);
  return (
    <article className={`rc-past ${total >= 0 ? 'is-won' : 'is-lost'}`}>
      <header>
        <div><h2>Won {won} of {race.heats.length}</h2><time>{whenOf(race)}</time></div>
        {example && <span className="rc-badge" title="An invented circuit from the first version of the game. It is not counted.">Example</span>}
        <span className="rc-past__total"><Money of={total} /></span>
      </header>
      <ol>
        {race.heats.map(([own, level, at, rival, rivalLevel, rivalAt, profit], i) => (
          <li key={i}>
            <Pair own={own} rival={rival} won={at > rivalAt} />
            <span className="rc-past__who"><b>{lookOf(own).name}</b> <small><span>Lv {level}, </span>space {at}</small><br /><b>{lookOf(rival).name}</b> <small><span>Lv {rivalLevel}, </span>space {rivalAt}</small></span>
            <Money of={profit} />
            {again[i] && <button type="button" className="rc-past__watch" title="Watch this race again" onClick={() => onWatch({ ...again[i], note: race.heats.length > 1 ? `Heat ${i + 1} of ${race.heats.length}` : null })}><RaceIcon of="again" size={19} /><span className="sq-hidden">Watch again</span></button>}
          </li>
        ))}
      </ol>
      <ConfirmButton className="sq-link rc-past__remove" ask="Really remove it?" onConfirm={onRemove}>Remove</ConfirmButton>
    </article>
  );
}

export default function HistoryScreen({ saved, mounts, replays, onWatch, onRemove, onClear, onCircuit }) {
  const [shown, setShown] = useState(PAGE);
  const { races, examples } = saved;
  const all = [...races, ...examples];
  const mine = Object.entries(mounts);
  const earned = mine.reduce((n, [, m]) => n + m.earned, 0);
  return (
    <main className="sq-page rc-history">
      <header className="sq-pagehead">
        <h1>Race history</h1>
        <p>{races.length} {races.length === 1 ? 'circuit' : 'circuits'}</p>
        {all.length > 0 && <div className="sq-pagehead__end"><ConfirmButton ask="Really clear all of it?" onConfirm={onClear}>Clear history</ConfirmButton></div>}
      </header>
      <section className="rc-totals" aria-label="All circuits">
        <div className="rc-totals__sum"><span>Winnings</span><Money of={earned} /></div>
        {mine.map(([id, mount]) => (
          <div key={id}><Mount look={mount.look} /><p><b>{mount.name}</b><span>{mount.won} won, {mount.lost} lost</span></p><Money of={mount.earned} /></div>
        ))}
      </section>
      {all.length ? (
        <>
          <div className="rc-pasts">{all.slice(0, shown).map((race) => <Circuit key={race.id} race={race} replays={replays[race.id]} onWatch={onWatch} example={examples.includes(race)} onRemove={() => onRemove(race.id)} />)}</div>
          <p className="rc-history__note">Removing a circuit leaves records and winnings as they are. This device can show its own latest 40 circuits again.</p>
          {all.length > shown && <button type="button" className="sq-btn rc-history__more" onClick={() => setShown(shown + PAGE)}>Show {Math.min(PAGE, all.length - shown)} more</button>}
        </>
      ) : (
        <section className="sq-empty"><p>No circuits yet. Every circuit you run is kept here, with who raced, how it ended and what it paid.</p><button type="button" className="sq-btn sq-btn--go" onClick={onCircuit}>Plan a circuit</button></section>
      )}
    </main>
  );
}

/**
 * The Codex: every circuit you have run, newest first, with what your mounts won and lost against whom.
 * Circuits from August 2026 and earlier are on a page of their own, the archive.
 */

import { useMemo, useState } from 'react';
import { ConfirmButton } from '../../SquadBattler/ui/Basics.jsx';
import { lookOf } from '../data/mounts.js';
import { TRACK } from '../rules/track.js';
import { watchAgain } from '../rules/circuit.js';
import { heatsIn, likelyOf, netOf, rateOf, tallyOf } from '../rules/tally.js';
import { startedAt } from '../save/shared.js';
import { percent, plural } from './describe.js';
import { withArrows } from './withArrows.js';
import { Money, Pair } from './Parts.jsx';
import Mount from './Mount.jsx';
import RaceIcon from './RaceIcon.jsx';

/** So many circuits are drawn at first. */
const PAGE = 12;
const WHEN = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' };
const whenOf = ({ id, when }) => (/^\d{13}/.test(id) ? new Date(startedAt(id)).toLocaleString(undefined, WHEN) : when);

/* ── ADDED UP ────────────────────────────────────────────────────── */

const Sum = ({ label, note, children }) => <div><span>{label}</span>{children}<small>{note}</small></div>;

function Sums({ tally }) {
  const likely = likelyOf(tally);
  return (
    <section className="rc-sums" aria-label="All of it added up">
      <Sum label="In all" note={plural(tally.circuits, 'circuit')}><Money of={netOf(tally)} /></Sum>
      <Sum label="Won" note={plural(tally.won, 'heat')}><Money of={tally.gained} /></Sum>
      <Sum label="Lost" note={plural(tally.lost, 'heat')}><Money of={-tally.spent} /></Sum>
      <Sum label="Win rate" note={`${tally.won} of ${plural(heatsIn(tally), 'heat')}`}><b>{percent(rateOf(tally))}</b></Sum>
      {likely !== null && <Sum label="Umbra expected" note={tally.rated < heatsIn(tally) ? `from ${tally.rated} of them` : 'in the same heats'}><b>{percent(likely)}</b></Sum>}
    </section>
  );
}

/** One row for each mount, or for each kind of rival. */
const Breakdown = ({ title, rows }) => (
  <section className="rc-break">
    <table>
      <thead><tr><th scope="col">{title}</th><th scope="col">Heats</th><th scope="col">Win rate</th><th scope="col" className="rc-break__more">Won</th><th scope="col" className="rc-break__more">Lost</th><th scope="col">In all</th></tr></thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.look}>
            <th scope="row"><Mount look={row.look} /> {lookOf(row.look).name}</th>
            <td>{row.won}–{row.lost}</td>
            <td><span className="rc-break__rate" style={{ '--rate': rateOf(row) }}>{percent(rateOf(row))}</span></td>
            <td className="rc-break__more"><Money of={row.gained} /></td>
            <td className="rc-break__more"><Money of={-row.spent} /></td>
            <td><Money of={netOf(row)} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  </section>
);

/* ── ONE BY ONE ──────────────────────────────────────────────────── */

/** `replays` is what this device kept of its heats. `onRemove` is only there for what can be removed. */
function Circuit({ race, replays, example, onWatch, onRemove }) {
  const total = race.heats.reduce((n, heat) => n + heat[6], 0);
  const won = race.heats.filter((heat) => heat[2] === TRACK.length).length;
  const again = useMemo(() => race.heats.map((heat, i) => watchAgain(heat, replays?.[i])), [race, replays]);
  return (
    <article className={`rc-past ${total >= 0 ? 'is-won' : 'is-lost'}`}>
      <header>
        <div><h2>Won {won} of {race.heats.length}</h2><time>{whenOf(race)}</time></div>
        {example && <span className="rc-badge" title="An invented circuit from the first version of the game. It is not counted.">Example</span>}
        <span className="rc-past__total"><Money of={total} /></span>
      </header>
      <ol>
        {race.heats.map(([own, level, at, rival, rivalLevel, rivalAt, profit, umbra], i) => (
          <li key={i}>
            <Pair own={own} rival={rival} won={at > rivalAt} />
            <span className="rc-past__who"><b>{lookOf(own).name}</b> <small><span>Lv {level}, </span>space {at}</small><br /><b>{lookOf(rival).name}</b> <small><span>Lv {rivalLevel}, </span>space {rivalAt}</small></span>
            <span className="rc-past__paid"><Money of={profit} />{umbra !== undefined && <small title={`This exact matchup wins in ${umbra}% of Umbra timelines`}>Umbra {umbra}%</small>}</span>
            {again[i] && <button type="button" className="rc-past__watch" title="Watch this race again" onClick={() => onWatch({ ...again[i], note: race.heats.length > 1 ? `Heat ${i + 1} of ${race.heats.length}` : null })}><RaceIcon of="again" size={19} /><span className="sq-hidden">Watch again</span></button>}
          </li>
        ))}
      </ol>
      {onRemove && <ConfirmButton className="sq-link rc-past__remove" ask="Really remove it?" onConfirm={onRemove}>Remove</ConfirmButton>}
    </article>
  );
}

/** What was raced but is not listed: circuits that were removed, or run elsewhere and gone from the shared save since. */
const unlisted = ({ mounts, races, archived }) => {
  const raced = Object.values(mounts).reduce((n, m) => n + m.raced.won + m.raced.lost, 0);
  return raced - [...races, ...archived].flatMap((race) => race.heats).length;
};

export default function CodexScreen({ saved, replays, onWatch, onRemove, onClear, onCircuit }) {
  const [old, setOld] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const { races, archived, examples } = saved;
  const counted = old ? archived : races;
  const all = old ? [...archived, ...examples] : races;
  const tally = useMemo(() => tallyOf(counted), [counted]);
  const missing = unlisted(saved);
  const turn = (to) => { setOld(to); setShown(PAGE); };
  return (
    <main className="sq-page rc-codex">
      <header className="sq-pagehead">
        <h1>Past circuits</h1>
        <div className="sq-tabs rc-codex__tabs" role="radiogroup" aria-label="Which circuits" onKeyDown={withArrows}>
          <button type="button" role="radio" aria-checked={!old} tabIndex={old ? -1 : 0} onClick={() => turn(false)}>Since September 2026 <b>{races.length}</b></button>
          <button type="button" role="radio" aria-checked={old} tabIndex={old ? 0 : -1} onClick={() => turn(true)}>Archive <b>{archived.length}</b></button>
        </div>
        {!old && races.length > 0 && <div className="sq-pagehead__end"><ConfirmButton ask="Really clear them all?" onConfirm={onClear}>Clear these</ConfirmButton></div>}
      </header>
      {counted.length > 0 && (
        <>
          <Sums tally={tally} />
          <div className="rc-breaks"><Breakdown title="Your mounts" rows={tally.mounts} /><Breakdown title="Against" rows={tally.rivals} /></div>
        </>
      )}
      {all.length ? (
        <>
          <div className="rc-pasts">{all.slice(0, shown).map((race) => { const example = examples.includes(race); return <Circuit key={race.id} race={race} replays={replays[race.id]} onWatch={onWatch} example={example} onRemove={old && !example ? null : () => onRemove(race.id)} />; })}</div>
          {all.length > shown && <button type="button" className="sq-btn rc-codex__more" onClick={() => setShown(shown + PAGE)}>Show {Math.min(PAGE, all.length - shown)} more</button>}
          <p className="rc-codex__note">
            {old
              ? 'Every circuit up to the end of August 2026. Records in the Stable still count them.'
              : `Every circuit you run is saved here by itself. Removing one leaves the records in the Stable as they are.${missing > 0 ? ` ${plural(missing, 'heat')} in those records ${missing === 1 ? 'is' : 'are'} not listed here: removed, or run on another device.` : ''}`}
          </p>
        </>
      ) : (
        <section className="sq-empty"><p>No circuits since September 2026 yet. Every circuit you run is saved here, with who raced, how it ended and what it paid.</p><button type="button" className="sq-btn sq-btn--go" onClick={onCircuit}>Plan a circuit</button></section>
      )}
    </main>
  );
}

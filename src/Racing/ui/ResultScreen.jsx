/** After a race: who won and why. Between the heats of a circuit it is also where the next one starts. */

import { useEffect } from 'react';
import { nextHeat, profitOf } from '../rules/circuit.js';
import { ConfirmButton } from '../../SquadBattler/ui/Basics.jsx';
import { money, percent, spaces } from './describe.js';
import { recapRows } from './recap.js';
import { Money, Pair } from './Parts.jsx';
import Mount from './Mount.jsx';
import RaceIcon from './RaceIcon.jsx';
import { useUmbra } from './useUmbra.js';

/** Enter goes on to the next race, from anywhere but a button, which does what it says. */
function useEnter(goOn) {
  useEffect(() => {
    if (!goOn) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Enter' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('a, button, input, dialog')) return;
      e.preventDefault();
      goOn();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goOn]);
}

/** How often this mount would beat this rival. Worked out after the race, so it never helps with a bet. */
function Umbra({ racers }) {
  const odds = useUmbra(racers);
  if (odds === null) return <p className="sq-odds is-counting" role="status">Counting Umbra timelines…</p>;
  return <p className="sq-odds">This exact matchup wins in <strong>{percent(odds)}</strong> of Umbra timelines.</p>;
}

/** Both mounts and what they did, side by side. */
function Recap({ race, racers }) {
  return (
    <section className="rc-recap" aria-label="How it went">
      {[0, 1].map((side) => (
        <div key={side} className={`rc-recap__mount rc-recap__mount--${side ? 'foe' : 'own'} ${race.winner === side ? 'is-winner' : ''}`}>
          <Mount look={racers[side].look} faces={side ? -1 : 1} shown={210} />
          <strong>{racers[side].name}</strong>
          <span>{race.winner === side ? 'Finished' : `Reached space ${race.racers[side].at}`}</span>
        </div>
      ))}
      <table>
        <tbody>
          {recapRows(race).map(({ key, label, values, best }) => (
            <tr key={key}><td className={best === 0 ? 'is-best' : ''}>{values[0]}</td><th scope="row">{label}</th><td className={best === 1 ? 'is-best' : ''}>{values[1]}</td></tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

const Watch = ({ onWatch }) => <button type="button" className="sq-btn sq-btn--quiet" onClick={onWatch}><RaceIcon of="again" /> Watch again</button>;

/** `last` is { race, racers } of the race that was just run. */
function Verdict({ last, line, children }) {
  const { race, racers } = last;
  const won = race.winner === 0;
  const gap = Math.abs(race.racers[0].at - race.racers[1].at);
  return (
    <header className="sq-verdict">
      <h1>{won ? 'Victory' : 'Defeat'}</h1>
      <div>
        <p className="sq-headline">{racers[0].name} {won ? 'beat' : 'lost to'} {racers[1].name} by {spaces(gap)}. {line}</p>
        <p>{race.rounds} rounds. {racers[race.first].name} went first.</p>
        <Umbra racers={racers} />
      </div>
      <div className="sq-verdict__actions">{children}</div>
    </header>
  );
}

export function QuickResult({ last, onAgain, onWatch, onChange }) {
  useEnter(onAgain);
  return (
    <main className={`sq-page sq-page--result ${last.race.winner === 0 ? 'is-win' : 'is-loss'}`}>
      <Verdict last={last}>
        <button type="button" className="sq-btn sq-btn--go" title="Race again (Enter)" onClick={onAgain}>Race again</button>
        <Watch onWatch={onWatch} />
        <button type="button" className="sq-btn sq-btn--quiet" onClick={onChange}>Change mounts</button>
      </Verdict>
      <Recap {...last} />
    </main>
  );
}

/** One heat of the circuit: run, next, or still to come. The next one starts when you click it. */
function Heat({ heat, index, result, next, onRun }) {
  return (
    <li className={`rc-leg ${result ? (result.won ? 'is-won' : 'is-lost') : next ? 'is-next' : ''}`}>
      <span className="rc-leg__name">Heat {index + 1}</span>
      <Pair own={heat.player.look} rival={heat.rival.look} won={result ? result.won : null} />
      <span className="rc-leg__who">{heat.player.name} <small>Level {heat.player.level}</small><br />{heat.rival.name} <small>Level {heat.rival.level}</small></span>
      <span className="rc-leg__money">{result ? <Money of={result.profit} /> : <><b>{money(heat.stake)}</b><small>pays back {money(heat.returns)}</small></>}</span>
      {next && <button type="button" className="rc-leg__run" title={`Run heat ${index + 1}`} onClick={onRun}><span className="sq-hidden">Run heat {index + 1}</span></button>}
    </li>
  );
}

/** A circuit between its heats, after the last one, or when you come back to it. */
export default function CircuitBoard({ circuit, last, onRun, onWatch, onEnd }) {
  const next = nextHeat(circuit);
  const over = next < 0;
  useEnter(over ? null : onRun);
  const { heats, results, practice } = circuit;
  const total = profitOf(circuit);
  const won = results.filter((r) => r.won).length;
  const run = !over && <button type="button" className="sq-btn sq-btn--go" title="Run the next heat (Enter)" onClick={onRun}>{results.length ? `Run heat ${next + 1}` : 'Run the first heat'}</button>;
  const end = over
    ? <button type="button" className="sq-btn sq-btn--go" onClick={onEnd}>New circuit</button>
    : <ConfirmButton ask="Really stop here?" onConfirm={onEnd}>Stop the circuit</ConfirmButton>;
  const result = results.at(-1);
  return (
    <main className={`sq-page sq-page--result ${last && !result.won ? 'is-loss' : 'is-win'}`}>
      {last && <Verdict last={last} line={practice ? 'Practice, so nothing changes hands.' : result.won ? `You win ${money(result.profit)}.` : `You lose your ${money(-result.profit)} bet.`}>{run}<Watch onWatch={onWatch} />{end}</Verdict>}
      <section className="rc-circuit" aria-label="This circuit">
        <header>
          <h2>{over ? 'Circuit complete' : `${results.length} of ${heats.length} heats run`}{practice && <span className="rc-badge">Practice</span>}</h2>
          <p>{results.length > 0 && <>Won {won} of {results.length}. {practice ? 'It would be ' : over ? 'In all ' : 'So far '}<Money of={total} /></>}</p>
          {!last && <div className="rc-circuit__actions">{run}{end}</div>}
        </header>
        <ol>{heats.map((heat, i) => <Heat key={i} heat={heat} index={i} result={results[i]} next={i === next} onRun={onRun} />)}</ol>
        {!over && <p className="rc-circuit__note">Heats you have run stay in the record if you stop. Bets on the others are returned.</p>}
      </section>
      {last && <Recap {...last} />}
    </main>
  );
}

/** Between the heats of a circuit, and at its end: what was won, what is next, and the total. */

import { ConfirmButton } from '../../SquadBattler/ui/Shared.jsx';
import { heatOf } from '../rules/heat.js';
import { money, signed, totalOf } from '../rules/circuit.js';
import Mount from './Mount.jsx';
import { HeatRow, Timelines } from './Parts.jsx';
import Recap from './Recap.jsx';

export default function CircuitTable({ circuit, onNext, onAgain, onQuit, onHistory }) {
  const { races, done, practice } = circuit;
  const heats = races.slice(0, done).map(({ race, wager, odds }) => heatOf(race, { wager, pays: odds.pays }));
  const last = heats.at(-1);
  const over = done === races.length;
  const total = totalOf(heats);
  const next = races[done];
  const [own, foe] = last ? races[done - 1].race.racers : [];
  const good = over ? total >= 0 : !last || last.won;

  return (
    <main className={`sq-page sq-page--result rc-table ${good ? 'is-win' : 'is-loss'}`}>
      <header className="sq-verdict">
        <h1>{over ? signed(total) : last ? (last.won ? 'Victory' : 'Defeat') : 'Heat 1'}</h1>
        <div>
          {last && <p className="sq-headline">{last.won ? `${own.name} beat ${foe.name}` : `${foe.name} beat ${own.name}`} by {Math.abs(last.ends[0] - last.ends[1])} {over && races.length > 1 ? 'in the last heat' : 'spaces'}</p>}
          <p>{over ? `Circuit complete: ${heats.filter((h) => h.won).length} of ${heats.length} won.${practice ? ' Practice, so nothing was saved.' : ''}` : `${done} of ${races.length} heats run${last ? `, ${signed(total)} so far` : ''}.`}</p>
          {last && <Timelines racers={[own, foe]} />}
        </div>
        <div className="sq-verdict__actions">
          {over ? (
            <>
              <button type="button" className="sq-btn sq-btn--go" onClick={onAgain}>Another circuit</button>
              {!practice && <button type="button" className="sq-btn sq-btn--quiet" onClick={onHistory}>Race history</button>}
            </>
          ) : (
            <>
              <button type="button" className="sq-btn sq-btn--go" onClick={onNext}>Run heat {done + 1}</button>
              <ConfirmButton ask="Leave the rest unrun?" onConfirm={onQuit}>End the circuit here</ConfirmButton>
            </>
          )}
        </div>
      </header>

      <div className="rc-rows">
        {heats.map((heat, i) => <HeatRow key={i} number={i + 1} heat={heat} />)}
        {races.slice(done).map(({ race: { racers: [a, b] }, wager }, i) => (
          <div key={i} className={`rc-heatrow is-ahead ${i === 0 ? 'is-next' : ''}`}>
            <span className="rc-heatrow__number">Heat {done + i + 1}</span>
            <span className="rc-heatrow__side is-own"><Mount racer={a} looks={1} /><span><strong>{a.name}</strong><small>Level {a.level}</small></span></span>
            <span className="rc-heatrow__result">against</span>
            <span className="rc-heatrow__side is-foe"><Mount racer={b} looks={-1} /><span><strong>{b.name}</strong><small>Level {b.level}</small></span></span>
            <b className="rc-money">{money(wager)}</b>
          </div>
        ))}
        {done > 0 && <div className="rc-total-row"><span>Total</span><b className={`rc-money ${total >= 0 ? 'is-up' : 'is-down'}`}>{signed(total)}</b></div>}
      </div>
      {last && <Recap race={races[done - 1].race} />}
      {next && !last && <p className="rc-small">Every heat is saved as soon as it is run.</p>}
    </main>
  );
}

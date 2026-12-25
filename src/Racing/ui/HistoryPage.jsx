/** Every circuit that was run, newest first. What was run on this device can be watched again. */

import { useState } from 'react';
import { ConfirmButton } from '../../SquadBattler/ui/Shared.jsx';
import { OWN, signed, totalOf } from '../rules/circuit.js';
import { replayOf } from '../rules/heat.js';
import { SHARED_RACES, timeOf } from '../save/saveData.js';
import { HeatRow } from './Parts.jsx';
import RaceScreen from './RaceScreen.jsx';

const DAY = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
const TIME = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });

export default function HistoryPage({ device, onRemove, onClear, onGo, shared }) {
  const [watching, setWatching] = useState(null);
  const stop = () => setWatching(null);
  if (watching) return <RaceScreen race={watching} onDone={stop} onLeave={stop} />;

  const { races, tally } = device;
  const totals = Object.values(tally).reduce((sum, t) => ({ won: sum.won + t.won, ran: sum.ran + t.won + t.lost, earned: sum.earned + t.earned }), { won: 0, ran: 0, earned: 0 });
  return (
    <main className="sq-page rc-history">
      <header className="sq-pagehead">
        <h1>Race history</h1>
        {totals.ran > 0 && (
          <dl className="rc-facts" title="Every circuit heat run here, also those no longer in the list">
            <div><dt>Heats won</dt><dd>{totals.won} of {totals.ran}</dd></div><div><dt>Winnings</dt><dd className={totals.earned < 0 ? 'is-down' : ''}>{signed(totals.earned)}</dd></div>
          </dl>
        )}
        {races.length > 0 && <div className="sq-pagehead__end"><ConfirmButton ask={shared ? 'Clear it for everyone?' : 'Clear the whole list?'} onConfirm={onClear}>Clear the list</ConfirmButton></div>}
      </header>

      {races.length === 0 ? (
        <div className="sq-empty"><p>No circuits yet. Every heat of a wagering circuit is kept here, with who won and what it brought in.</p><button type="button" className="sq-btn sq-btn--go" onClick={() => onGo('circuit')}>Set up a circuit</button></div>
      ) : (
        <>
          <ol className="rc-circuits">
            {races.map(({ id, heats }) => {
              const total = totalOf(heats);
              const at = timeOf(id);
              return (
                <li key={id} className={total >= 0 ? 'is-win' : 'is-loss'}>
                  <header><h2>{DAY.format(at)}</h2><span>{TIME.format(at)}</span><b className={`rc-money ${total >= 0 ? 'is-up' : 'is-down'}`}>{signed(total)}</b><ConfirmButton className="rc-remove" ask="Remove?" onConfirm={() => onRemove(id)}>✕</ConfirmButton></header>
                  {heats.map((heat, i) => <HeatRow key={i} number={i + 1} heat={heat} onWatch={heat.replay ? () => setWatching(replayOf(heat, OWN)) : undefined} />)}
                </li>
              );
            })}
          </ol>
          <p className="rc-small">Removing a circuit from the list leaves records and winnings as they are.{shared && ` The newest ${SHARED_RACES} are shared. Older ones stay on the device they were run on, and a race can only be watched again there.`}</p>
        </>
      )}
    </main>
  );
}

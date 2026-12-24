/** The league: ten lords, how good they are, how you have done against them, and past matches. */

import { unitDef } from '../rules/simulate.js';
import { scoreOf } from '../rules/league.js';
import { LORDS, recordOf } from '../data/lords.js';
import { gameTitle } from './describe.js';
import { SharedStatus, Sprite } from './Parts.jsx';

const share = ({ won, lost }) => won / (won + lost);

/** A team as a line of faces, its Ace ringed in gold. Pets that are no longer in the game are left out. */
function Faces({ cells, ace, side }) {
  return (
    <span className="sq-faces">
      {Object.values(cells).filter(unitDef).map((id) => (
        <span key={id} className={id === ace ? 'is-ace' : ''} title={`${unitDef(id).name}${id === ace ? ', Ace' : ''}`}><Sprite def={unitDef(id)} side={side} /></span>
      ))}
    </span>
  );
}

function LordRow({ rank, lord, record, result, match, onEnter }) {
  const crest = unitDef(lord.teams[0].ace);
  const score = match && scoreOf(match);
  return (
    <tr>
      <td className="sq-league__rank">{rank}</td>
      <th scope="row">
        <span className="sq-crest" style={{ '--crest': lord.colour }}><Sprite def={crest} side={1} /></span>
        <span><strong>{lord.name}</strong><i>{lord.style}</i></span>
      </th>
      <td className="sq-league__stable">
        {lord.teams.slice(0, 2).map((team) => <Faces key={team.name} cells={team.cells} ace={team.ace} side={1} />)}
      </td>
      <td className="sq-league__record">
        <b>{record.won}–{record.lost}</b>
        <span className="sq-league__bar" aria-hidden="true"><span style={{ width: `${share(record) * 100}%` }} /></span>
      </td>
      <td className="sq-league__you">{result ? `Won ${result.won} of ${result.fought}` : 'Not played'}</td>
      <td>
        <button type="button" className={`sq-btn ${match ? 'sq-btn--go' : ''}`} onClick={() => onEnter(lord.id)}>
          {match ? `Continue${match.games.length ? `, ${score.own}–${score.lord}` : ''}` : 'Challenge'}
        </button>
      </td>
    </tr>
  );
}

function PastMatch({ entry }) {
  const own = entry.games.filter((g) => g.won).length;
  const lost = entry.games.length - own;
  return (
    <details className="sq-past">
      <summary>
        <b className={own > lost ? 'is-won' : 'is-lost'}>{own > lost ? 'Won' : 'Lost'} {own}–{lost}</b>
        <span>{entry.name}</span>
        <time>{new Date(entry.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</time>
      </summary>
      {entry.games.map((game, i) => (
        <div key={i} className="sq-past__game">
          <span>{gameTitle(i)}: <b className={game.won ? 'is-won' : 'is-lost'}>{game.won ? 'won' : 'lost'}</b></span>
          <Faces {...game.squad} side={0} />
          <span>against {game.foe.name}</span>
          <Faces {...game.foe} side={1} />
        </div>
      ))}
    </details>
  );
}

export default function LeagueScreen({ open, log, results, onEnter, onBack, cloudStatus }) {
  const table = LORDS.map((lord) => ({ lord, record: recordOf(lord, results) })).sort((a, b) => share(b.record) - share(a.record));
  const mine = LORDS.map(({ id }) => results[id]).filter(Boolean);
  const won = mine.reduce((n, r) => n + r.won, 0);
  const fought = mine.reduce((n, r) => n + r.fought, 0);

  return (
    <div className="sq-setup">
      <header className="sq-top">
        <button type="button" className="sq-btn sq-btn--quiet" onClick={onBack}>Back to single fights</button>
        <h1>League</h1>
        <SharedStatus status={cloudStatus} />
        <p className="sq-league__mine">Your record <strong>{won}–{fought - won}</strong></p>
      </header>
      <p className="sq-lesson">
        <strong>Two squads against a lord&apos;s two teams, and a tiebreaker at 1–1.</strong> Each of your squads is given two pets that have to play, and one of them is its Ace.
        You pick the other three, and choose which team each squad meets.
      </p>

      <div className="sq-league">
        <table>
          <thead>
            <tr><th scope="col">Rank</th><th scope="col">Lord</th><th scope="col">Stable</th><th scope="col">Record</th><th scope="col">You</th><th scope="col"><span className="sq-hidden">Play</span></th></tr>
          </thead>
          <tbody>
            {table.map(({ lord, record }, i) => (
              <LordRow key={lord.id} rank={i + 1} lord={lord} record={record} result={results[lord.id]} match={open[lord.id]} onEnter={onEnter} />
            ))}
          </tbody>
        </table>
      </div>

      {log.length > 0 && (
        <section className="sq-log">
          <h2>Past matches <small>played on this device</small></h2>
          {log.map((entry) => <PastMatch key={entry.at} entry={entry} />)}
        </section>
      )}
    </div>
  );
}

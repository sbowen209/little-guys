/** Who won, what every unit did, and where to go next. */

import { useMemo } from 'react';
import { simulate, unitDef } from '../rules/simulate.js';
import { teamSlots } from '../data/enemies.js';
import { cellName } from './layout.js';
import { Sprite } from './Parts.jsx';

const ODDS_FIGHTS = 300;

function Table({ side, title, rows, most }) {
  return (
    <section className={`sq-table sq-table--${side === 0 ? 'own' : 'foe'}`}>
      <h2>{title}</h2>
      <table>
        <thead>
          <tr><th scope="col">Unit</th><th scope="col">Damage</th><th scope="col">Healing</th><th scope="col">Shielded</th><th scope="col">Taken</th><th scope="col">KOs</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.uid} className={r.alive ? '' : 'is-down'}>
              <th scope="row">
                <Sprite def={unitDef(r.id)} side={side} />
                <span>{unitDef(r.id).name} <small>{cellName(r)}</small><i>{r.alive ? `${r.hp} of ${r.maxHp} health left` : 'Knocked out'}</i></span>
              </th>
              <td className="sq-table__damage"><span style={{ '--share': r.damage / most }} /><b>{r.damage}</b></td>
              <td>{r.healing || '–'}</td><td>{r.shielding || '–'}</td><td>{r.taken}</td><td>{r.kos || '–'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default function ResultScreen({ fight, team, squad, onRetry, onReplay, onChange }) {
  const won = fight.winner === 0;
  const own = fight.stats.filter((s) => s.side === 0);
  const foes = fight.stats.filter((s) => s.side === 1);
  const most = Math.max(1, ...fight.stats.map((s) => s.damage));

  // One fight is partly luck. This says how good the layout itself is.
  const odds = useMemo(() => {
    let wins = 0;
    for (let i = 0; i < ODDS_FIGHTS; i += 1) wins += simulate({ teamA: squad, teamB: teamSlots(team), seed: 7000 + i, record: false }).winner === 0;
    return Math.round((wins / ODDS_FIGHTS) * 100);
  }, [squad, team]);

  return (
    <div className={`sq-result ${won ? 'is-win' : 'is-loss'}`}>
      <header>
        <h1>{won ? 'Victory' : 'Defeat'}</h1>
        <p>{won ? `${own.filter((s) => s.alive).length} of ${own.length} pets left standing` : `${foes.filter((s) => s.alive).length} of ${foes.length} enemies left standing`} after {fight.rounds} rounds against {team.name}.</p>
        <p className="sq-odds">In {ODDS_FIGHTS} practice fights, this exact formation wins <strong>{odds}%</strong> against this team.</p>
        <div className="sq-result__actions">
          <button type="button" className="sq-btn sq-btn--go" onClick={onChange}>Change formation</button>
          <button type="button" className="sq-btn" onClick={onRetry}>Fight again</button>
          <button type="button" className="sq-btn sq-btn--quiet" onClick={onReplay}>Watch this fight again</button>
        </div>
      </header>
      <div className="sq-tables">
        <Table side={0} title="Your squad" rows={own} most={most} />
        <Table side={1} title={team.name} rows={foes} most={most} />
      </div>
    </div>
  );
}

/** The recap board: what every unit did in a fight. Used right after it, and in the Codex. */

import { unitDef } from '../rules/simulate.js';
import { cellName } from './layout.js';
import { AceTag, MvpTag, Sprite } from './Parts.jsx';

function Board({ side, title, rows, rounds, most, mvp }) {
  return (
    <section className={`sq-table sq-table--${side === 0 ? 'own' : 'foe'}`}>
      <h2>{title}</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Unit</th><th scope="col">Damage</th><th scope="col">Healing</th><th scope="col">Shielded</th><th scope="col">Taken</th><th scope="col">KOs</th>
            <th scope="col">Turns survived</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.uid} className={r.alive ? '' : 'is-down'}>
              <th scope="row">
                <Sprite def={unitDef(r.id)} side={side} />
                <span>{unitDef(r.id).name} <small>{cellName(r)}</small>{mvp?.id === r.id && mvp.side === side && <MvpTag />}<i>{r.ace && <><AceTag /> </>}{r.alive ? `${r.hp} of ${r.maxHp}` : 'Knocked out'}<span>{r.alive ? ' health left' : ` on turn ${r.fellIn}`}</span></i></span>
              </th>
              <td className="sq-table__damage" data-label="Damage"><span style={{ '--share': r.damage / most }} /><b>{r.damage}</b></td>
              <td data-label="Healing">{r.healing || '–'}</td><td data-label="Shielded">{r.shielding || '–'}</td><td data-label="Taken">{r.taken}</td><td data-label="KOs">{r.kos || '–'}</td>
              <td className="sq-table__turns" data-label="Turns"><b>{r.alive ? rounds : r.fellIn}</b><small>/{rounds}</small></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/** `titles` names your side, then theirs. `mvp` is the most valuable pet of the match, if it is over. */
export function RecapBoards({ stats, rounds, titles, mvp }) {
  const most = Math.max(1, ...stats.map((s) => s.damage));
  return (
    <div className="sq-tables">
      {[0, 1].map((side) => <Board key={side} side={side} title={titles[side]} rows={stats.filter((s) => s.side === side)} rounds={rounds} most={most} mvp={mvp} />)}
    </div>
  );
}

/** Without `odds` they are still being counted. */
export function Timelines({ odds }) {
  if (odds === null) return <p className="sq-odds is-counting" role="status">Counting Umbra timelines…</p>;
  return <p className="sq-odds">This exact formation wins in <strong>{odds}%</strong> of Umbra timelines.</p>;
}

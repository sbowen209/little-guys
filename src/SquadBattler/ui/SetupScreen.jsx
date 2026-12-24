/** The squad screen: choose an enemy team, pick up to five pets and place them. */

import { useState } from 'react';
import { put, sizeOf, without } from '../rules/formation.js';
import { unitDef } from '../rules/simulate.js';
import { SUGGESTED } from '../data/pets.js';
import { TEAMS } from '../data/enemies.js';
import SquadBoard from './SquadBoard.jsx';
import { SharedStatus, Sprite } from './Parts.jsx';

export default function SetupScreen({ squad, setSquad, team, setTeamId, record, onFight, onUnits, onLeague, onBack, cloudStatus }) {
  /** A new key gives a fresh board, with nothing selected. */
  const [fresh, setFresh] = useState(0);
  const count = sizeOf(squad);
  const replace = (cells) => { setSquad(cells); setFresh(fresh + 1); };

  const place = (id, cell) => {
    const next = put(squad, id, cell);
    if (!next) return 'Five is the most. Place it on another pet to swap them.';
    setSquad(next);
    return null;
  };

  return (
    <div className="sq-setup">
      <header className="sq-top">
        <button type="button" className="sq-btn sq-btn--quiet" onClick={onBack}>Back to menu</button>
        <h1>Squad Battler</h1>
        <button type="button" className="sq-btn" onClick={onLeague}>League</button>
        <button type="button" className="sq-btn" onClick={onUnits}>Unit guide</button>
        <SharedStatus status={cloudStatus} />
        <div className="sq-actions">
          <button type="button" className="sq-btn sq-btn--quiet" onClick={() => replace(SUGGESTED)}>Suggest a squad</button>
          <button type="button" className="sq-btn sq-btn--quiet" disabled={!count} onClick={() => replace({})}>Clear</button>
          <button type="button" className="sq-btn sq-btn--go" disabled={!count} onClick={onFight}>Fight {team.name}</button>
        </div>
      </header>

      <div className="sq-teams" role="radiogroup" aria-label="Enemy team">
        {TEAMS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={t.id === team.id}
            className={`sq-team ${t.id === team.id ? 'is-chosen' : ''}`}
            onClick={() => setTeamId(t.id)}
          >
            <span className="sq-team__faces">
              {Object.values(t.cells).map((id, i) => <Sprite key={i} def={unitDef(id)} side={1} />)}
            </span>
            <span className="sq-team__text">
              <strong>{t.name}</strong>
              <span>{t.label}{record[t.id] ? ` · won ${record[t.id].won} of ${record[t.id].fought}` : ''}</span>
            </span>
          </button>
        ))}
      </div>

      <SquadBoard key={`${team.id}${fresh}`} cells={squad} team={team} onPlace={place} onRemove={(id) => { setSquad(without(squad, id)); }}>
        <strong>{team.lesson}</strong> {team.tip}
      </SquadBoard>
    </div>
  );
}

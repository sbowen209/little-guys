/** Single fights: choose a wild team, pick up to five pets and place them. */

import { useState } from 'react';
import { put, sizeOf, without } from '../rules/formation.js';
import { SUGGESTED } from '../data/pets.js';
import { averageLevel } from '../rules/levels.js';
import { TEAMS, levelIn } from '../data/enemies.js';
import SquadBoard from './SquadBoard.jsx';
import { Faces, Pips } from './Parts.jsx';

const HARDEST = Math.max(...TEAMS.map((t) => t.difficulty));

export default function SetupScreen({ squad, setSquad, team, setTeamId, record, onFight }) {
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
    <main className="sq-page sq-page--board">
      <h1 className="sq-hidden">Single fights</h1>
      <div className="sq-picks" role="radiogroup" aria-label="Wild team to fight">
        {TEAMS.map((t) => (
          <button key={t.id} type="button" role="radio" aria-checked={t.id === team.id} className={`sq-pick ${t.id === team.id ? 'is-chosen' : ''}`} onClick={() => setTeamId(t.id)}>
            <span className="sq-pick__name"><strong>{t.name}</strong><Pips count={t.difficulty} of={HARDEST} label={`${t.label}, difficulty`} /></span>
            <Faces cells={t.cells} side={1} />
            <span className="sq-pick__level">Average level {averageLevel(Object.values(t.cells), (id) => levelIn(t, id))}</span>
            <span className="sq-pick__record">{t.label}{record[t.id] ? `, won ${record[t.id].won} of ${record[t.id].fought}` : ', not fought yet'}</span>
          </button>
        ))}
      </div>

      <SquadBoard
        key={`${team.id}${fresh}`}
        cells={squad}
        team={team}
        onPlace={place}
        onRemove={(id) => { setSquad(without(squad, id)); }}
        actions={(
          <>
            <button type="button" className="sq-btn sq-btn--go" disabled={!count} onClick={onFight}>Fight<span className="sq-wordy"> {team.name}</span></button>
            <button type="button" className="sq-btn sq-btn--quiet" onClick={() => replace(SUGGESTED)}>Suggest</button>
            <button type="button" className="sq-btn sq-btn--quiet" disabled={!count} onClick={() => replace({})}>Clear</button>
          </>
        )}
      >
        <strong>{team.lesson}</strong> {team.tip}
      </SquadBoard>
    </main>
  );
}

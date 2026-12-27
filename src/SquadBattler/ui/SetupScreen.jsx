/** Single fights: pick any lord's team from the reel, place up to five pets, and fight it. */

import { useLayoutEffect, useRef, useState } from 'react';
import { put, sizeOf, without } from '../rules/formation.js';
import { offBadGround } from '../rules/home.js';
import { averageLevel } from '../rules/levels.js';
import { SUGGESTED } from '../data/pets.js';
import { levelIn } from '../data/enemies.js';
import { LORDS, LORD_TEAMS } from '../data/lords.js';
import SquadBoard from './SquadBoard.jsx';
import { Crest, Faces, Pips } from './Parts.jsx';

const told = (result) => (!result ? '' : result.won ? `Won ${result.won} of ${result.fought}` : `Lost ${result.fought}`);

/** Every lord's teams side by side, weakest lord first, and a row of crests to jump between them. */
function TeamReel({ team, record, onPick }) {
  const reel = useRef(null);
  const show = (id, behavior) => {
    const card = reel.current.querySelector(`[data-team="${id}"]`);
    reel.current.scrollTo({ left: card.offsetLeft - (reel.current.clientWidth - card.offsetWidth) / 2, behavior });
  };
  // The chosen team is in sight from the start. After that the reel stays where you leave it.
  const first = useRef(team.id);
  useLayoutEffect(() => show(first.current, 'instant'), []);
  const nudge = (way) => reel.current.scrollBy({ left: way * reel.current.clientWidth * 0.8, behavior: 'smooth' });
  const groups = LORDS.map((lord) => ({ lord, teams: LORD_TEAMS.filter((t) => t.lord === lord) }));
  const beaten = (teams) => teams.filter(({ id }) => record[id]?.won).length;

  return (
    <section className="sq-choose" aria-label="Team to fight">
      <header>
        <h1>Single fights</h1>
        <div className="sq-choose__lords" role="group" aria-label="Jump to a rival">
          {groups.map(({ lord, teams }) => (
            <button
              key={lord.id}
              type="button"
              className={`sq-choose__lord ${lord === team.lord ? 'is-here' : ''}`}
              style={{ '--crest': lord.colour }}
              title={`${lord.name}: ${beaten(teams)} of ${teams.length} teams beaten`}
              onClick={() => { if (lord !== team.lord) onPick(teams[0].id); show(lord === team.lord ? team.id : teams[0].id, 'smooth'); }}
            >
              <Crest lord={lord} small /><Pips count={beaten(teams)} of={teams.length} label={`${lord.name}, teams beaten:`} />
            </button>
          ))}
        </div>
        <p>{beaten(LORD_TEAMS)} of {LORD_TEAMS.length} beaten</p>
      </header>
      <div className="sq-reel">
        <button type="button" className="sq-reel__arrow" aria-label="Weaker rivals" onClick={() => nudge(-1)}>‹</button>
        <div ref={reel} className="sq-reel__track" role="radiogroup" aria-label="Your rivals' teams">
          {groups.map(({ lord, teams }) => (
            <div key={lord.id} className="sq-reel__group" style={{ '--crest': lord.colour }}>
              <h2>{lord.name}</h2>
              <div>
                {teams.map((t) => (
                  <button key={t.id} type="button" role="radio" data-team={t.id} aria-checked={t.id === team.id} className={`sq-pick ${t.id === team.id ? 'is-chosen' : ''}`} onClick={() => onPick(t.id)}>
                    <strong>{t.name}</strong>
                    <Faces cells={t.cells} ace={t.ace} side={1} />
                    <span className="sq-pick__facts"><span>Average level {averageLevel(Object.values(t.cells), (id) => levelIn(t, id))}</span><span className={record[t.id]?.won ? 'is-beaten' : ''}>{told(record[t.id])}</span></span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <button type="button" className="sq-reel__arrow" aria-label="Stronger rivals" onClick={() => nudge(1)}>›</button>
      </div>
    </section>
  );
}

export default function SetupScreen({ squad, setSquad, team, home, setTeamId, record, onFight }) {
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
      <TeamReel team={team} record={record} onPick={setTeamId} />
      <SquadBoard
        key={`${team.id}${fresh}`}
        cells={squad}
        team={team}
        home={home}
        onPlace={place}
        onRemove={(id) => { setSquad(without(squad, id)); }}
        actions={(
          <>
            <button type="button" className="sq-btn sq-btn--go" disabled={!count} onClick={onFight}>Fight<span className="sq-wordy"> {team.name}</span></button>
            <button type="button" className="sq-btn sq-btn--quiet" onClick={() => replace(offBadGround(SUGGESTED, home))}>Suggest</button>
            <button type="button" className="sq-btn sq-btn--quiet" disabled={!count} onClick={() => replace({})}>Clear</button>
          </>
        )}
      >
        <strong>{team.lord.name}.</strong> {team.lord.style}
      </SquadBoard>
    </main>
  );
}

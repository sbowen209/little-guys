/** The free build page: any pets on either side, at any level, to try things out. Nothing here counts for your record. */

import { useCallback, useState } from 'react';
import { PLACES } from '../Front/routes.js';
import { simulate } from './rules/simulate.js';
import { emptyTeam, shiftLevels } from './rules/builder.js';
import { sizeOf } from './rules/formation.js';
import { teamSlots } from './data/enemies.js';
import { ConfirmButton } from './ui/Basics.jsx';
import { Faces } from './ui/Parts.jsx';
import FightScreen from './ui/FightScreen.jsx';
import ResultScreen from './ui/ResultScreen.jsx';
import TeamBuilder, { LoadTeam, Stepper } from './ui/TeamBuilder.jsx';

const newSeed = () => (Math.random() * 0xffffffff) >>> 0;
const NAMES = ['Blue team', 'Red team'];
const named = (team, side) => ({ ...team, name: team.name.trim() || NAMES[side] });
const copyOf = ({ name, cells, ace, level, raised }) => ({ name, cells, ace, level, raised });

/** The teams you saved, to put on either side or to throw away. */
function Shelf({ teams, onUse, onDrop }) {
  if (!teams.length) return null;
  return (
    <section className="sq-myteams" aria-label="My teams">
      <h2>My teams</h2>
      <ul>
        {teams.map((team) => (
          <li key={team.name}>
            <strong>{team.name}</strong>
            <Faces cells={team.cells} ace={team.ace} side={0} />
            <span>
              {['Blue', 'Red'].map((label, side) => <button key={label} type="button" className="sq-link" onClick={() => onUse(side, team)}>Use as {label.toLowerCase()}</button>)}
              <ConfirmButton className="sq-link" ask="Really delete it?" onConfirm={() => onDrop(team.name)}>Delete</ConfirmButton>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function FreeBuild({ workshop }) {
  const { sides, teams, setSides, keepTeam, dropTeam } = workshop;
  const [screen, setScreen] = useState('build');
  const [fight, setFight] = useState(null);
  const [speed, setSpeed] = useState(1);
  /** The side whose team was just saved, as it was then. */
  const [kept, setKept] = useState(null);

  const set = (side, team) => setSides(sides.map((old, i) => (i === side ? team : old)));
  const start = () => {
    const [blue, red] = sides.map(named);
    const line = { teamA: teamSlots(blue), teamB: teamSlots(red) };
    setFight({ ...simulate({ ...line, seed: newSeed() }), sides: line, blue, red });
    setScreen('fight');
  };
  const finish = useCallback((lastSpeed) => { setSpeed(lastSpeed); setScreen('result'); }, []);

  if (screen === 'fight') return <FightScreen key={fight.seed} fight={fight} team={fight.red} title={fight.blue.name} startSpeed={speed} onDone={finish} onLeave={() => setScreen('result')} />;
  if (screen === 'result') {
    return (
      <ResultScreen fight={fight} team={fight.red} title={fight.blue.name} headline={`${fight.winner === 0 ? fight.blue.name : fight.red.name} wins.`}>
        <button type="button" className="sq-btn sq-btn--go" onClick={start}>Fight again</button>
        <button type="button" className="sq-btn sq-btn--quiet" onClick={() => setScreen('build')}>Change the teams</button>
        <button type="button" className="sq-btn sq-btn--quiet" onClick={() => setScreen('fight')}>Watch it again</button>
      </ResultScreen>
    );
  }

  const board = (side) => {
    const team = sides[side];
    const count = sizeOf(team.cells);
    return {
      side, team, label: NAMES[side],
      name: <input className="sq-bteam__name" aria-label={`Name of the ${NAMES[side].toLowerCase()}`} value={team.name} placeholder={NAMES[side]} maxLength={40} onChange={(e) => set(side, { ...team, name: e.target.value })} />,
      tools: (
        <>
          <LoadTeam teams={teams} onLoad={(loaded) => set(side, copyOf(loaded))} />
          <span className="sq-controls__level">All levels <Stepper label={`Level of the ${NAMES[side].toLowerCase()}`} value={team.level} onChange={(by) => set(side, shiftLevels(team, by))} /></span>
          <button type="button" className="sq-btn sq-btn--quiet" disabled={!count} onClick={() => { keepTeam(named(team, side)); setKept(team); }}>{kept === team ? 'Saved' : 'Save'}</button>
          <button type="button" className="sq-btn sq-btn--quiet" disabled={!count} onClick={() => set(side, emptyTeam(NAMES[side]))}>Clear</button>
        </>
      ),
    };
  };
  const ready = sides.every(({ cells }) => sizeOf(cells));

  return (
    <main className="sq-page sq-page--build">
      <header className="sq-pagehead">
        <h1>Free battle</h1>
        <p>Any pets, any levels, on both sides. Nothing here counts for your record.</p>
        <p className="sq-pagehead__end"><a className="sq-link" href={PLACES.battle}>With swamp creatures, by the swamp's rules</a></p>
      </header>
      <TeamBuilder
        boards={[board(0), board(1)]}
        onChange={set}
        status={ready ? '' : 'Each side needs at least one pet.'}
        actions={(
          <>
            <button type="button" className="sq-btn sq-btn--go" disabled={!ready} onClick={start}>Fight</button>
            <button type="button" className="sq-btn sq-btn--quiet" onClick={() => setSides([sides[1], sides[0]])}>Swap sides</button>
          </>
        )}
      />
      <Shelf teams={teams} onUse={(side, team) => set(side, copyOf(team))} onDrop={dropTeam} />
    </main>
  );
}

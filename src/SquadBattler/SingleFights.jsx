/** The single fights page: choose any lord's team, watch the fight, see how it went. */

import { useCallback, useState } from 'react';
import { simulate } from './rules/simulate.js';
import { homeFor } from './rules/home.js';
import { teamSlots } from './data/enemies.js';
import { LORD_TEAMS } from './data/lords.js';
import { singleEntry } from './codex/entries.js';
import SetupScreen from './ui/SetupScreen.jsx';
import FightScreen from './ui/FightScreen.jsx';
import ResultScreen from './ui/ResultScreen.jsx';

/** Against the same team your special squares are always the same, so you can try again and improve. */
const homeAgainst = (team) => homeFor(team.id);

const newSeed = () => (Math.random() * 0xffffffff) >>> 0;

/** `onCount(teamId, won)` adds a fight to your record. `onSave(entry)` writes it to the Codex, and `onRecap(id)` opens it there. */
export default function SingleFights({ saved, onChange, onCount, onSave, onRecap }) {
  const [screen, setScreen] = useState('setup');
  const [fight, setFight] = useState(null);
  const [speed, setSpeed] = useState(1);
  const team = LORD_TEAMS.find((t) => t.id === saved.teamId);

  // A fight keeps its own squad and team, because a cloud save can change `saved` while it plays.
  const start = (cells, against) => {
    const home = homeAgainst(against);
    const sides = { teamA: teamSlots({ cells, home }), teamB: teamSlots(against) };
    setFight({ ...simulate({ ...sides, seed: newSeed() }), sides, cells, home, team: against, counted: false, entryId: null });
    setScreen('fight');
  };

  const finish = useCallback((lastSpeed) => {
    setSpeed(lastSpeed);
    setScreen('result');
    if (fight.counted) return;
    setFight((f) => ({ ...f, counted: true }));
    onCount(fight.team.id, fight.winner === 0);
  }, [fight, onCount]);

  const save = () => {
    const made = singleEntry(fight, fight.cells);
    onSave(made);
    setFight((f) => ({ ...f, entryId: made.entry.id }));
  };

  if (screen === 'fight') {
    return <FightScreen key={fight.seed} fight={fight} team={fight.team} startSpeed={speed} onDone={finish} onLeave={() => setScreen(fight.counted ? 'result' : 'setup')} />;
  }
  if (screen === 'result') {
    const next = LORD_TEAMS[LORD_TEAMS.findIndex((t) => t.id === fight.team.id) + 1];
    return (
      <ResultScreen fight={fight} team={fight.team}>
        <button type="button" className="sq-btn sq-btn--go" onClick={() => start(fight.cells, fight.team)}>Fight again</button>
        <button type="button" className="sq-btn sq-btn--quiet" onClick={() => setScreen('setup')}>Change formation</button>
        {fight.winner === 0 && next && <button type="button" className="sq-btn sq-btn--quiet" onClick={() => { onChange({ teamId: next.id }); setScreen('setup'); }}>Next team</button>}
        {fight.entryId
          ? <button type="button" className="sq-btn sq-btn--quiet" onClick={() => onRecap(fight.entryId)}>Saved. Open the Codex</button>
          : <button type="button" className="sq-btn sq-btn--quiet" onClick={save}>Save to the Codex</button>}
        <button type="button" className="sq-btn sq-btn--quiet" onClick={() => setScreen('fight')}>Watch it again</button>
      </ResultScreen>
    );
  }
  return (
    <SetupScreen
      squad={saved.squad}
      setSquad={(squad) => onChange({ squad })}
      team={team}
      home={homeAgainst(team)}
      setTeamId={(teamId) => onChange({ teamId })}
      record={saved.record}
      onFight={() => start(saved.squad, team)}
    />
  );
}

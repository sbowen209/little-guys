/**
 * Squad Battler: a prototype where two squads fight on 3x3 grids.
 * This file only moves between the screens; League.jsx does the same for league matches. Rules are in rules/, the pets
 * and enemies in data/, and everything visible in ui/.
 */

import { useCallback, useState } from 'react';
import { simulate } from './rules/simulate.js';
import { TEAMS, teamSlots } from './data/enemies.js';
import { cleanSave } from './cloud/saveData.js';
import { useCloudSave } from './cloud/useCloudSave.js';
import SetupScreen from './ui/SetupScreen.jsx';
import FightScreen from './ui/FightScreen.jsx';
import ResultScreen from './ui/ResultScreen.jsx';
import UnitsScreen from './ui/UnitsScreen.jsx';
import League from './League.jsx';
import './ui/squad.css';

const SAVE_KEY = 'squad_battler_v2';
const LINKS = { '#squad-battler-units': 'units', '#squad-battler-league': 'league' };

const load = () => {
  try {
    return cleanSave(JSON.parse(localStorage.getItem(SAVE_KEY)));
  } catch {
    return cleanSave(null);
  }
};

const save = (state) => {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch { /* Storage can be off; the game still works. */ }
};

/** One more fight in a tally of { id: { won, fought } }. */
const addFight = (tally, id, won) => {
  const old = tally[id] ?? { won: 0, fought: 0 };
  return { ...tally, [id]: { won: old.won + (won ? 1 : 0), fought: old.fought + 1 } };
};
const newSeed = () => (Math.random() * 0xffffffff) >>> 0;

export default function SquadBattler({ onBack }) {
  const [saved, setSaved] = useState(load);
  // Links ending in #squad-battler-units and #squad-battler-league open those screens.
  const [screen, setScreen] = useState(() => LINKS[window.location.hash] ?? 'setup');
  const [fight, setFight] = useState(null);
  const [speed, setSpeed] = useState(1);
  const team = TEAMS.find((t) => t.id === saved.teamId);

  const adopt = useCallback((next) => { setSaved(next); save(next); }, []);
  const cloudStatus = useCloudSave(saved, adopt);

  const update = (patch) => {
    const next = { ...saved, ...patch };
    setSaved(next);
    save(next);
  };

  // A fight keeps its own squad and team, because a cloud save can change `saved` while it plays.
  const start = (sides, against) => {
    setFight({ ...simulate({ ...sides, seed: newSeed() }), sides, team: against, counted: false });
    setScreen('fight');
  };

  const finish = useCallback((lastSpeed) => {
    setSpeed(lastSpeed);
    setScreen('result');
    setFight((f) => ({ ...f, counted: true }));
    if (fight.counted) return;
    setSaved((s) => {
      const next = { ...s, record: addFight(s.record, fight.team.id, fight.winner === 0) };
      save(next);
      return next;
    });
  }, [fight]);

  const countMatch = (lordId, won) => update({ league: addFight(saved.league, lordId, won) });

  // Its own look, borrowed from the Little Guys main menu, so it sits outside .sq-root.
  if (screen === 'units') return <UnitsScreen onBack={() => setScreen('setup')} />;

  return (
    <div className="sq-root">
      {screen === 'setup' && (
        <SetupScreen
          squad={saved.squad}
          setSquad={(squad) => update({ squad })}
          team={team}
          setTeamId={(teamId) => update({ teamId })}
          record={saved.record}
          onFight={() => start({ teamA: teamSlots({ cells: saved.squad }), teamB: teamSlots(team) }, team)}
          onUnits={() => setScreen('units')}
          onLeague={() => setScreen('league')}
          onBack={onBack}
          cloudStatus={cloudStatus}
        />
      )}
      {screen === 'fight' && (
        <FightScreen key={fight.seed} fight={fight} team={fight.team} startSpeed={speed} onDone={finish} onLeave={() => setScreen('setup')} />
      )}
      {screen === 'result' && (
        <ResultScreen fight={fight} team={fight.team}>
          <button type="button" className="sq-btn sq-btn--go" onClick={() => setScreen('setup')}>Change formation</button>
          <button type="button" className="sq-btn" onClick={() => start(fight.sides, fight.team)}>Fight again</button>
          <button type="button" className="sq-btn sq-btn--quiet" onClick={() => setScreen('fight')}>Watch this fight again</button>
        </ResultScreen>
      )}
      {screen === 'league' && (
        <League results={saved.league} onResult={countMatch} onBack={() => setScreen('setup')} cloudStatus={cloudStatus} />
      )}
    </div>
  );
}

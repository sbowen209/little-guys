/**
 * Squad Battler: a prototype where two squads fight on 3x3 grids.
 * This file only moves between the screens. Rules are in rules/, the pets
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
import './ui/squad.css';

const SAVE_KEY = 'squad_battler_v2';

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

const squadSlots = (squad) => Object.entries(squad).map(([cell, id]) => ({ id, cell: Number(cell) }));
const newSeed = () => (Math.random() * 0xffffffff) >>> 0;

export default function SquadBattler({ onBack }) {
  const [saved, setSaved] = useState(load);
  // A link ending in #squad-battler-units opens the unit guide.
  const [screen, setScreen] = useState(() => (window.location.hash === '#squad-battler-units' ? 'units' : 'setup'));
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
  const start = (squad, against) => {
    setFight({ ...simulate({ teamA: squad, teamB: teamSlots(against), seed: newSeed() }), squad, team: against, counted: false });
    setScreen('fight');
  };

  const finish = useCallback((lastSpeed) => {
    setSpeed(lastSpeed);
    setScreen('result');
    setFight((f) => ({ ...f, counted: true }));
    if (fight.counted) return;
    setSaved((s) => {
      const { id } = fight.team;
      const old = s.record[id] ?? { won: 0, fought: 0 };
      const next = { ...s, record: { ...s.record, [id]: { won: old.won + (fight.winner === 0 ? 1 : 0), fought: old.fought + 1 } } };
      save(next);
      return next;
    });
  }, [fight]);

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
          onFight={() => start(squadSlots(saved.squad), team)}
          onUnits={() => setScreen('units')}
          onBack={onBack}
          cloudStatus={cloudStatus}
        />
      )}
      {screen === 'fight' && (
        <FightScreen key={fight.seed} fight={fight} team={fight.team} startSpeed={speed} onDone={finish} onLeave={() => setScreen('setup')} />
      )}
      {screen === 'result' && (
        <ResultScreen
          fight={fight}
          team={fight.team}
          squad={fight.squad}
          onRetry={() => start(fight.squad, fight.team)}
          onReplay={() => setScreen('fight')}
          onChange={() => setScreen('setup')}
        />
      )}
    </div>
  );
}

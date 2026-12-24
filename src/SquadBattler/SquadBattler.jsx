/**
 * Squad Battler: a prototype where two squads fight on 3x3 grids.
 * This file only moves between the screens. Rules are in rules/, the pets
 * and enemies in data/, and everything visible in ui/.
 */

import { useCallback, useState } from 'react';
import { simulate } from './rules/simulate.js';
import { PETS } from './data/pets.js';
import { TEAMS, teamSlots } from './data/enemies.js';
import SetupScreen from './ui/SetupScreen.jsx';
import FightScreen from './ui/FightScreen.jsx';
import ResultScreen from './ui/ResultScreen.jsx';
import UnitsScreen from './ui/UnitsScreen.jsx';
import './ui/squad.css';

const SAVE_KEY = 'squad_battler_v2';

const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY)) ?? {};
    const squad = Object.fromEntries(Object.entries(saved.squad ?? {}).filter(([, id]) => PETS[id]));
    const teamId = TEAMS.some((t) => t.id === saved.teamId) ? saved.teamId : TEAMS[0].id;
    return { squad, teamId, record: saved.record ?? {} };
  } catch {
    return { squad: {}, teamId: TEAMS[0].id, record: {} };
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

  const update = (patch) => {
    const next = { ...saved, ...patch };
    setSaved(next);
    save(next);
  };

  const start = () => {
    setFight({ ...simulate({ teamA: squadSlots(saved.squad), teamB: teamSlots(team), seed: newSeed() }), counted: false });
    setScreen('fight');
  };

  const finish = useCallback((lastSpeed) => {
    setSpeed(lastSpeed);
    setScreen('result');
    setFight((f) => ({ ...f, counted: true }));
    if (fight.counted) return;
    setSaved((s) => {
      const old = s.record[s.teamId] ?? { won: 0, fought: 0 };
      const next = { ...s, record: { ...s.record, [s.teamId]: { won: old.won + (fight.winner === 0 ? 1 : 0), fought: old.fought + 1 } } };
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
          onFight={start}
          onUnits={() => setScreen('units')}
          onBack={onBack}
        />
      )}
      {screen === 'fight' && (
        <FightScreen key={fight.seed} fight={fight} team={team} startSpeed={speed} onDone={finish} onLeave={() => setScreen('setup')} />
      )}
      {screen === 'result' && (
        <ResultScreen
          fight={fight}
          team={team}
          squad={squadSlots(saved.squad)}
          onRetry={start}
          onReplay={() => setScreen('fight')}
          onChange={() => setScreen('setup')}
        />
      )}
    </div>
  );
}

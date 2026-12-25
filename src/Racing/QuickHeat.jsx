/** A quick heat: any two mounts, with any dice and abilities. Nothing is at stake and nothing is saved. */

import { useState } from 'react';
import { MOUNTS } from '../data/mounts.js';
import { lookOf } from './rules/circuit.js';
import { newSeed } from './rules/dice.js';
import { raceOf } from './rules/heat.js';
import QuickResult from './ui/QuickResult.jsx';
import QuickSetup from './ui/QuickSetup.jsx';
import RaceScreen from './ui/RaceScreen.jsx';

/** A mount as it comes: its own dice, its first look, and no abilities. */
const plain = (species) => ({ ...lookOf(species, 'default'), id: species, stats: { ...MOUNTS[species].baseStats }, passives: [] });

export default function QuickHeat({ quick, onQuick }) {
  const [first] = useState(() => [plain('tauros'), plain('harehorse')]);
  const racers = quick ?? first;
  const [race, setRace] = useState(null);
  const [over, setOver] = useState(false);
  const [speed, setSpeed] = useState(1);
  const start = () => { setOver(false); setRace(raceOf(racers, newSeed())); };

  if (race && !over) return <RaceScreen key={race.seed} race={race} startSpeed={speed} onDone={(at) => { setSpeed(at); setOver(true); }} onLeave={() => setRace(null)} />;
  if (race) return <QuickResult race={race} onAgain={start} onWatch={() => setOver(false)} onChange={() => setRace(null)} />;
  return <QuickSetup racers={racers} onRacers={onQuick} plain={plain} onStart={start} />;
}

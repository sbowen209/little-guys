/**
 * The Wagering Circuit: choose who races whom and for how much, run the heats, and see what they
 * brought in. Every heat is saved the moment it is run, so leaving early loses nothing.
 *
 *   circuit = {
 *     running    false while you are choosing
 *     practice   nothing is saved
 *     foes       the opponents, one for each heat
 *     heats      [{ mount, foe, wager }], `foe` as a place in `foes`
 *     id, races  once it runs: its id, and every race already decided
 *     done       how many heats have been run
 *     watching   a heat is on screen
 *   }
 */

import { useCallback, useRef, useState } from 'react';
import { HEATS, OWN_IDS, WAGER, drawOpponents, oddsFor } from './rules/circuit.js';
import { newSeed } from './rules/dice.js';
import { heatOf, raceOf } from './rules/heat.js';
import { addHeat } from './save/deviceSave.js';
import { ownMount, raceId } from './save/saveData.js';
import CircuitSetup from './ui/CircuitSetup.jsx';
import CircuitTable from './ui/CircuitTable.jsx';
import RaceScreen from './ui/RaceScreen.jsx';

const MOST_HEATS = HEATS.at(-1);
const newCircuit = (count = MOST_HEATS, practice = false) => ({
  running: false, practice, foes: drawOpponents(count), done: 0, watching: false,
  heats: Array.from({ length: count }, (_, i) => ({ mount: OWN_IDS[i % OWN_IDS.length], foe: i, wager: WAGER.usual })),
});

export default function Circuit({ device, circuit, onCircuit, onChange, onGo }) {
  const [first] = useState(newCircuit);
  const now = circuit ?? first;
  const [speed, setSpeed] = useState(1);
  const edit = (patch) => onCircuit({ ...now, ...patch });

  const start = () => {
    const races = now.heats.map(({ mount, foe, wager }) => {
      const own = ownMount(device, mount);
      const against = now.foes[foe];
      return { race: raceOf([own, against], newSeed()), odds: oddsFor(own, against), wager };
    });
    onCircuit({ ...now, running: true, id: raceId(), races, done: 0, watching: true });
  };

  /** The heat that has been counted, so a finish that is told twice counts once. */
  const counted = useRef(null);
  const finish = useCallback((at) => {
    setSpeed(at);
    const { id, races, done, practice } = now;
    const key = `${id}-${done}`;
    if (counted.current === key) return;
    counted.current = key;
    const { race, odds, wager } = races[done];
    if (!practice) onChange((device) => addHeat(device, id, heatOf(race, { wager, pays: odds.pays })));
    onCircuit({ ...now, done: done + 1, watching: false });
  }, [now, onChange, onCircuit]);

  if (!now.running) {
    return (
      <CircuitSetup
        device={device} circuit={now} onEdit={edit} onStart={start}
        onCount={(count) => onCircuit(newCircuit(count, now.practice))}
        onRedraw={() => edit({ foes: drawOpponents(now.foes.length) })}
      />
    );
  }
  if (now.watching) return <RaceScreen key={now.done} race={now.races[now.done].race} startSpeed={speed} onDone={finish} onLeave={() => edit({ watching: false })} />;
  return (
    <CircuitTable
      circuit={now}
      onNext={() => edit({ watching: true })}
      onAgain={() => onCircuit(newCircuit(now.heats.length, now.practice))}
      onQuit={() => onCircuit(null)}
      onHistory={() => { onCircuit(null); onGo('history'); }}
    />
  );
}

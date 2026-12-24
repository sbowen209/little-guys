/**
 * Plays a finished simulation back on a fixed 1600x900 stage that scales to fit.
 * Nothing here decides anything: it only draws the current beat.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { unitDef } from '../rules/simulate.js';
import { STAGE } from './layout.js';
import { SPEEDS, usePlayback } from './usePlayback.js';
import { moveColour } from './describe.js';
import { Sprite } from './Parts.jsx';
import Coliseum from './Coliseum.jsx';
import { Bond, Floor } from './Field.jsx';
import FightUnit, { UnitReadout } from './FightUnit.jsx';
import { ActionBar, Controls, FightLog, TopBar } from './FightHud.jsx';
import Fx from './Fx.jsx';

function useStageScale() {
  const ref = useRef(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const node = ref.current;
    const fit = () => setScale(Math.min(node.clientWidth / STAGE.width, node.clientHeight / STAGE.height));
    const observer = new ResizeObserver(fit);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, scale];
}

function CutIn({ beat, byUid }) {
  const actor = byUid.get(beat.actor);
  const def = unitDef(actor.id);
  return (
    <div className={`sq-cutin sq-cutin--${actor.side === 0 ? 'own' : 'foe'}`} style={{ '--c': moveColour(beat.move) }}>
      <div className="sq-cutin__band" />
      <Sprite def={def} side={actor.side} className="sq-cutin__art" />
      <div className="sq-cutin__text"><span>{def.name}</span><strong>{beat.move.name}</strong></div>
    </div>
  );
}

export default function FightScreen({ fight, team, title = 'Your squad', startSpeed, onDone, onLeave }) {
  const { index, beat, speed, setSpeed, paused, setPaused, finished, skip } = usePlayback(fight.beats, { startSpeed });
  const [ref, scale] = useStageScale();
  const [logOpen, setLogOpen] = useState(false);
  const byUid = useMemo(() => new Map(beat.units.map((u) => [u.uid, u])), [beat]);
  const sides = useMemo(() => [0, 1].map((s) => beat.units.filter((u) => u.side === s)), [beat]);

  useEffect(() => { if (finished) onDone(speed); }, [finished, onDone, speed]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === ' ') { e.preventDefault(); setPaused((p) => !p); }
      if (SPEEDS.includes(Number(e.key))) setSpeed(Number(e.key));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setPaused, setSpeed]);

  const toggleLog = () => { setPaused(!logOpen); setLogOpen(!logOpen); };

  const knockout = beat.hits.some((h) => h.ko);
  const heavy = beat.type === 'impact' && beat.special && beat.move.attack !== 'support';
  // Two names for the same shake, so one straight after another starts again.
  const shake = heavy || knockout ? `sq-shake--${index % 2}` : '';
  const roar = heavy || knockout || beat.type === 'end' ? 'is-roar' : '';

  return (
    <div ref={ref} className={`sq-fight ${paused ? 'is-paused' : ''} ${roar}`} style={{ '--sp': speed }}>
      <div className="sq-stage" style={{ transform: `scale(${scale})` }}>
        <div className={`sq-layer ${shake}`}>
          <Coliseum />
          <Floor beat={beat} byUid={byUid} />
          <Bond units={beat.units} />
          <div className="sq-layer sq-units">
            {beat.units.map((unit) => <FightUnit key={unit.uid} unit={unit} beat={beat} index={index} target={byUid.get(beat.target)} />)}
          </div>
          <div className="sq-layer">
            {beat.units.map((unit) => <UnitReadout key={unit.uid} unit={unit} beat={beat} allies={sides[unit.side]} />)}
          </div>
        </div>
        {/* The last beat's numbers stay up while the next one starts, or a quick fight is hard to read. */}
        {[index - 1, index].filter((i) => i >= 0).map((i) => <Fx key={i} beat={fight.beats[i]} />)}

        {beat.type === 'round' && <div key={index} className="sq-round"><strong>Round {beat.round}</strong></div>}
        {beat.type === 'windup' && beat.special && !beat.again && <CutIn key={index} beat={beat} byUid={byUid} />}
        {beat.type === 'end' && <div className={`sq-round sq-round--end ${beat.winner === 0 ? 'is-win' : 'is-loss'}`}><strong>{beat.winner === 0 ? 'Victory' : 'Defeat'}</strong></div>}

        <TopBar beat={beat} sides={sides} names={[title, team.name]} />
        {logOpen && <FightLog beats={fight.beats} index={index} />}
        <div className="sq-dock">
          <Controls paused={paused} onPause={() => setPaused(!paused)} speed={speed} onSpeed={setSpeed} onSkip={skip} />
          <ActionBar beat={beat} byUid={byUid} />
          <div className="sq-pill sq-pill--right">
            <button type="button" className={`sq-ctl ${logOpen ? 'is-on' : ''}`} aria-pressed={logOpen} title="Everything so far. Pauses the fight" onClick={toggleLog}>Log</button>
            <button type="button" className="sq-ctl" onClick={onLeave}>Leave</button>
          </div>
        </div>
      </div>
    </div>
  );
}

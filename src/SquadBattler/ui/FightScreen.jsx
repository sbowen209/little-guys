/**
 * Plays a finished simulation back in an arena that fits the screen (layout.js), with its bars
 * laid over it at their own size. Nothing here decides anything: it only draws the current beat.
 */

import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { unitDef } from '../rules/simulate.js';
import { ELEMENT_META } from '../rules/types.js';
import { STATUSES } from '../data/statuses.js';
import { arenaFor } from './layout.js';
import { usePageLock } from './usePageLock.js';
import { TOUCH, useMedia } from './media.js';
import { chooseFullScreen, useFullScreen, useFullScreenHere } from './fullScreen.js';
import { SPEEDS, usePlayback } from './usePlayback.js';
import { isHit, moveColour } from './describe.js';
import { AttackChip, Sprite, TypeChip } from './Parts.jsx';
import Coliseum from './Coliseum.jsx';
import { Bond, Floor } from './Field.jsx';
import Terrain from './Terrain.jsx';
import { auraOf, guardsOf, poseOf } from './poses.js';
import FightUnit, { UnitReadout } from './FightUnit.jsx';
import { COBWEB, Dock, FightLog, StagnationEffects, TopBar } from './FightHud.jsx';
import Fx from './Fx.jsx';
import Sheet from './Sheet.jsx';
import { UnitCard, UnitInfo } from './UnitInfo.jsx';
import './fight.css';

/** On a big screen the bars grow with the arena. On a small one they have sizes of their own (fight.css). */
const barZoom = (width, height) => (width < 1200 || height < 640 ? 1 : Math.max(0.8, Math.min(width / 1600, height / 900)));

/**
 * Measures the screen and the bars over it, and works out the arena for the space between them.
 * Layout sizes, not places on screen, so it is right for a fight that lies on its side too.
 */
function useArena() {
  const frame = useRef(null);
  const top = useRef(null);
  const bottom = useRef(null);
  const [arena, setArena] = useState(null);
  const [zoom, setZoom] = useState(1);
  useLayoutEffect(() => {
    let before = '';
    const fit = () => {
      const { clientWidth: width, clientHeight: height } = frame.current;
      setZoom(barZoom(width, height));
      const screen = { width, height, top: top.current.offsetHeight, bottom: bottom.current.offsetHeight };
      const now = JSON.stringify(screen);
      if (now !== before) setArena(arenaFor(screen));
      before = now;
    };
    fit();
    const observer = new ResizeObserver(fit);
    for (const { current } of [frame, top, bottom]) observer.observe(current);
    return () => observer.disconnect();
  }, []);
  return { frame, top, bottom, arena, zoom };
}

function CutIn({ beat, byUid, light }) {
  const actor = byUid.get(beat.actor);
  const def = unitDef(actor.id);
  return (
    <div className={`sq-cutin sq-cutin--${actor.side === 0 ? 'own' : 'foe'}`} style={{ '--c': moveColour(beat.move) }}>
      <div className="sq-cutin__band" />
      {/* The full picture takes a phone a moment to unpack, and this is gone within a second. */}
      <Sprite def={def} side={actor.side} shown={light ? 0 : Math.min(window.innerWidth, window.innerHeight) * 0.47} className="sq-cutin__art" />
      <div className="sq-cutin__text"><span>{def.name}</span><strong>{beat.move.name}</strong></div>
    </div>
  );
}

/** A ribbon across the sand for a new round. Stagnation says on it what it does. */
function RoundRibbon({ beat: { round, stagnation } }) {
  if (!stagnation?.level) return <div className="sq-round"><strong>Round {round}</strong></div>;
  return (
    <div className={`sq-round is-stagnant ${stagnation.level === 1 ? 'is-first' : ''}`}>
      <strong><span aria-hidden="true">{COBWEB}</span> Stagnation {stagnation.level === 1 ? 'begins' : stagnation.level}</strong>
      <StagnationEffects stagnation={stagnation} />
    </div>
  );
}

/** Shown once, over the first fight on a phone. */
function FullScreenPrompt({ onChoose }) {
  return (
    <Sheet label="Fight in full screen?" onClose={() => onChoose(false)}>
      <div className="sq-turn">
        <svg viewBox="0 0 120 84" width="120" height="84" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" aria-hidden="true">
          <rect x="42" y="8" width="36" height="66" rx="7" opacity="0.35" /><rect x="22" y="23" width="76" height="38" rx="7" /><path d="M32 42h10M78 42h10M60 34v16" strokeLinecap="round" />
        </svg>
        <h2>Fight in full screen?</h2>
        <p>Turn your phone sideways: the squads stand side by side and everything is larger. The button with four corners, next to Log, switches it on and off.</p>
        <button type="button" className="sq-btn sq-btn--go" onClick={() => onChoose(true)}>Go full screen</button>
        <button type="button" className="sq-btn sq-btn--quiet" onClick={() => onChoose(false)}>Stay upright</button>
      </div>
    </Sheet>
  );
}

/**
 * Every symbol and size of text a fight can show, out of sight. The first time a browser meets a
 * symbol it goes looking for a font that has it, which would hold up the fight for a moment.
 */
const Warm = memo(function Warm() {
  const all = Object.entries(STATUSES);
  return (
    <div className="sq-warm" aria-hidden="true">
      <span className="sq-tag"><b>0123456789+</b></span>
      {['', 'super', 'weak'].map((tone) => (
        <div key={tone} className={`sq-pop ${tone}`}>
          <span className="sq-pop__damage">0123456789</span><span className="sq-pop__word">Super effective Resisted</span>
          <span className="sq-pop__block">0123456789 blocked</span><span className="sq-pop__heal">+0123456789</span><span className="sq-pop__shield">+0123456789 shield</span><span className="sq-pop__ko">Knocked out</span>
          {all.map(([key, { label }]) => <span key={key} className="sq-pop__status">{label}</span>)}
        </div>
      ))}
      <span className="sq-hp__name">♛ </span>
      <span className="sq-outcome"><b>{all.map(([key, { label }]) => <em key={key}>{label}</em>)}<em className="is-damage">−0123456789</em><em className="is-shield">⛨ +0123456789</em></b></span>
      <span className="sq-now__how">{Object.keys(ELEMENT_META).map((type) => <TypeChip key={type} type={type} />)}<AttackChip attack="melee" /></span>
      <span className="sq-stagnation">{COBWEB} Stagnation</span><span className="sq-round is-stagnant"><strong>{COBWEB} Round 0123456789</strong></span>
    </div>
  );
});

/** The arena shows first, and the symbols follow while the first round is announced. */
const WARM_AFTER = 120;

/** What opens over a paused fight. Stopped as it fades in, it would stay out of sight. */
const OVERLAY = '.sq-fightlog, .sq-hovercard, .sq-sheet';
/** Holds everything in the arena still while the fight is paused. */
function useStillness(frame, paused) {
  useEffect(() => {
    if (!paused) return undefined;
    const moving = frame.current.getAnimations({ subtree: true }).filter((a) => a.playState === 'running' && !a.effect.target?.closest(OVERLAY));
    moving.forEach((a) => a.pause());
    return () => moving.forEach((a) => a.play());
  }, [frame, paused]);
}

/** For every beat: the last one in which the sand turned to swamp, and who had been knocked out last. */
const pastOf = (beats) => {
  const past = [];
  for (const [i, beat] of beats.entries()) {
    const before = past[i - 1] ?? { swamp: -1, fallen: null };
    past.push({ swamp: beat.name === 'Toxic Terrain' ? i : before.swamp, fallen: beat.hits.find((h) => h.ko)?.uid ?? before.fallen });
  }
  return past;
};

/** A tap this close to a unit, in arena units, is meant for it. A mouse has to be on it. */
const TAP = 125;
const POINT = 82;
/** How long a mouse rests on a unit before its card comes up, unless the fight is paused. */
const DWELL = 350;

export default function FightScreen({ fight, team, title = 'Your squad', startSpeed, onDone, onLeave }) {
  const { index, beat, speed, setSpeed, paused, setPaused, finished, skip } = usePlayback(fight.beats, { startSpeed });
  const { frame, top, bottom, arena, zoom } = useArena();
  const light = useMedia(TOUCH);
  useStillness(frame, paused);
  const [warm, setWarm] = useState(false);
  useEffect(() => { const timer = setTimeout(() => setWarm(true), WARM_AFTER); return () => clearTimeout(timer); }, []);
  usePageLock(frame);
  const { phone, turned, undecided } = useFullScreen();
  useFullScreenHere();
  const [logOpen, setLogOpen] = useState(false);
  /** The unit you are reading about, and whether the fight goes on after. */
  const [reading, setReading] = useState(null);
  const byUid = useMemo(() => new Map(beat.units.map((u) => [u.uid, u])), [beat]);
  const sides = useMemo(() => [0, 1].map((s) => beat.units.filter((u) => u.side === s)), [beat]);

  useEffect(() => { if (finished) onDone(speed); }, [finished, onDone, speed]);
  // The first fight on a phone waits for your answer.
  useEffect(() => { if (undecided) setPaused(true); }, [undecided, setPaused]);

  useEffect(() => {
    const onKey = (e) => {
      if (reading || undecided) return;
      if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); setPaused((p) => !p); }
      if (SPEEDS.includes(Number(e.key))) setSpeed(Number(e.key));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reading, undecided, setPaused, setSpeed]);

  const toggleLog = () => { setPaused(!logOpen); setLogOpen(!logOpen); };
  const togglePause = useCallback(() => setPaused((p) => !p), [setPaused]);

  /** Whoever is nearest to a pointer, no further off than this many arena units. */
  const nearest = (e, reach) => {
    const box = frame.current.getBoundingClientRect();
    // On its side, the fight's left edge is along the top of the screen.
    const [x, y] = (turned ? [e.clientY - box.top, box.right - e.clientX] : [e.clientX - box.left, e.clientY - box.top]).map((n) => n / arena.scale);
    const near = beat.units.filter((u) => u.alive).map((u) => { const at = arena.unit(u); return { uid: u.uid, far: Math.hypot(at.x - x, at.y - y) }; }).sort((a, b) => a.far - b.far)[0];
    return near && near.far <= reach ? near.uid : null;
  };
  const read = (e) => {
    const uid = nearest(e, TAP);
    if (!uid) return;
    leave();
    setReading({ uid, goOn: !paused });
    setPaused(true);
  };

  /** The unit the mouse rests on. */
  const [pointed, setPointed] = useState(null);
  const dwell = useRef({ uid: null, timer: 0 });
  const point = (uid) => {
    if (dwell.current.uid === uid) return;
    clearTimeout(dwell.current.timer);
    // Moving on from one card to the next takes no waiting.
    if (!uid || paused || pointed) setPointed(uid);
    dwell.current = { uid, timer: uid && !paused && !pointed ? setTimeout(() => setPointed(uid), DWELL) : 0 };
  };
  const leave = () => point(null);
  useEffect(() => () => clearTimeout(dwell.current.timer), []);
  const shown = pointed && !reading && byUid.get(pointed).alive ? byUid.get(pointed) : null;
  const closeReading = () => {
    if (reading.goOn) setPaused(false);
    setReading(null);
  };

  const past = useMemo(() => pastOf(fight.beats), [fight]);

  const knockout = beat.hits.some((h) => h.ko);
  const heavy = beat.type === 'impact' && beat.special && isHit(beat.move);
  // Two names for the same shake, so one straight after another starts again.
  const shake = heavy || knockout ? `sq-shake--${index % 2}` : '';
  const roar = heavy || knockout || beat.type === 'end' ? 'is-roar' : '';
  const stagnant = beat.stagnation?.level > 0;

  return (
    <div ref={frame} className={`sq-fight ${light ? 'is-light' : ''} ${turned ? 'is-turned' : ''} ${logOpen ? 'is-logged' : ''} ${roar}`} style={{ '--sp': speed }}>
      {arena && (
        <div className="sq-stage" style={{ width: arena.width, height: arena.height, transform: `scale(${arena.scale})`, '--p': arena.readouts }} onClick={read} onPointerMove={(e) => { if (e.pointerType === 'mouse') point(nearest(e, POINT)); }} onPointerLeave={leave}>
          <div className={`sq-layer ${shake}`}>
            <Coliseum width={arena.width} height={arena.height} sand={arena.sand} ringY={arena.ring.y} ringHeight={arena.ring.height} tall={arena.tall} still={light} />
            <Terrain arena={arena} units={beat.units} surge={past[index].swamp} />
            <div className={`sq-layer sq-gloom ${stagnant ? 'is-on' : ''}`} />
            <Floor arena={arena} beat={beat} byUid={byUid} />
            <Bond arena={arena} units={beat.units} />
            {shown && <span className="sq-pointed" style={{ left: arena.unit(shown).x, top: arena.unit(shown).y + 44 }} />}
            <div className="sq-layer sq-units">
              {beat.units.map((unit) => {
                const { uid, id, side, cell, alive, shield } = unit;
                const pose = poseOf(unit, beat);
                const still = pose === 'idle' || pose === 'gone';
                return <FightUnit key={uid} arena={arena} id={id} side={side} cell={cell} pose={pose} turn={still ? pose : index} towards={pose === 'lunge' ? byUid.get(beat.target).cell : null} acting={alive && beat.actor === uid} shielded={alive && shield > 0} aura={auraOf(unit)} />;
              })}
            </div>
            <div className="sq-layer">
              {beat.units.map((unit) => <UnitReadout key={unit.uid} arena={arena} unit={unit} falling={beat.hits.some((h) => h.uid === unit.uid && h.ko)} guards={guardsOf(unit, sides[unit.side])} />)}
            </div>
          </div>
          {/* The last beat's numbers stay up while the next one starts, or a quick fight is hard to read. */}
          {[index - 1, index].filter((i) => i >= 0).map((i) => <Fx key={i} arena={arena} beat={fight.beats[i]} fallen={past[i].fallen} />)}
          {warm && <Warm />}
        </div>
      )}

      {beat.type === 'round' && <RoundRibbon key={index} beat={beat} />}
      {beat.type === 'windup' && beat.special && !beat.again && <CutIn key={index} beat={beat} byUid={byUid} light={light} />}
      {beat.type === 'end' && <div className={`sq-round sq-round--end ${beat.winner === 0 ? 'is-win' : 'is-loss'}`}><strong>{beat.winner === 0 ? 'Victory' : 'Defeat'}</strong></div>}

      <div ref={top} className="sq-bars sq-bars--top"><div style={{ zoom, '--zoom': zoom }}><TopBar beat={beat} sides={sides} names={[title, team.name]} /></div></div>
      {logOpen && <FightLog beats={fight.beats} index={index} />}
      <div ref={bottom} className="sq-bars sq-bars--bottom">
        <div style={{ zoom, '--zoom': zoom }}>
          <Dock beat={beat} byUid={byUid} logOpen={logOpen} onLog={toggleLog} onLeave={onLeave} touch={phone} play={{ paused, onPause: togglePause, speed, onSpeed: setSpeed, onSkip: skip }} />
        </div>
      </div>
      {shown && <UnitCard arena={arena} unit={shown} guards={guardsOf(shown, sides[shown.side])} />}
      {reading && (
        <Sheet label={unitDef(byUid.get(reading.uid).id).name} onClose={closeReading} turned={turned} className="sq-sheet--unit">
          <UnitInfo unit={byUid.get(reading.uid)} guards={guardsOf(byUid.get(reading.uid), sides[byUid.get(reading.uid).side])} />
        </Sheet>
      )}
      {undecided && <FullScreenPrompt onChoose={(on) => { chooseFullScreen(on); setPaused(false); }} />}
    </div>
  );
}

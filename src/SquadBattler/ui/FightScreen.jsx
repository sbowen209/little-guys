/**
 * Plays a finished simulation back in an arena that fits the screen (layout.js), with its bars
 * laid over it at their own size. Nothing here decides anything: it only draws the current beat.
 */

import { Fragment, memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { assetUrl } from '../../utils/assets.js';
import { unitDef } from '../rules/simulate.js';
import { groundUnder } from '../rules/home.js';
import { ELEMENT_META } from '../rules/types.js';
import { STATUSES } from '../data/statuses.js';
import { arenaFor } from './layout.js';
import { usePageLock } from './usePageLock.js';
import { TOUCH, useMedia } from './media.js';
import { chooseFullScreen, useFullScreen, useFullScreenHere } from './fullScreen.js';
import { letGo } from './letGo.js';
import { SPEEDS, usePlayback } from './usePlayback.js';
import { onStage, useStage, useStillness } from './useStage.js';
import { waitOf } from './timing.js';
import { isHit, moveColour } from './describe.js';
import { AttackChip, Sprite, TypeChip } from './Parts.jsx';
import Coliseum from './Coliseum.jsx';
import { Bond, Floor, Roads } from './Field.jsx';
import Terrain from './Terrain.jsx';
import { flightOf, furyOf, guardsOf, paceOf, poseOf, ridersOf, seenIn, shownAs, towardsOf, tuckedBy, wornBy } from './poses.js';
import { Die } from './Dice.jsx';
import FightUnit, { UnitReadout } from './FightUnit.jsx';
import { COBWEB, Dock, FightLog, StagnationEffects, TopBar } from './FightHud.jsx';
import Fx, { Numbers } from './Fx.jsx';
import Behind, { Pit } from './Behind.jsx';
import { BloodPool, Dusk } from './Blood.jsx';
import { Mines } from './Sea.jsx';
import { ridesOf } from './winds.js';
import { Clouds, Rain } from './Sky.jsx';
import Sheet from './Sheet.jsx';
import FullScreenPrompt from './FullScreenPrompt.jsx';
import { UnitCard, UnitInfo } from './UnitInfo.jsx';
import './fight.css';
import './sky.css';
import './blades.css';
import './badge.css';
import './worn.css';
import './strikes.css';
import './farm.css';
import './newcomers.css';
import './heroes.css';
import './guys.css';
import './swamp.css';
import './mire.css';

/** Whoever has a special every turn gets the same, and is through with it a little sooner. */
const BRISK = 1.22;
function CutIn({ beat, byUid, light, speed }) {
  const actor = byUid.get(beat.actor);
  const def = shownAs(actor);
  return (
    <div className={`sq-cutin sq-cutin--${actor.side === 0 ? 'own' : 'foe'}`} style={{ '--c': moveColour(beat.move), ...(beat.move.brisk && { '--sp': speed * BRISK }) }}>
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

/**
 * Every symbol and size of text a fight can show, out of sight. The first time a browser meets a
 * symbol it goes looking for a font that has it, which would hold up the fight for a moment.
 */
const Warm = memo(function Warm() {
  const all = Object.entries(STATUSES).filter(([, { retired }]) => !retired);
  return (
    <div className="sq-warm" aria-hidden="true">
      <span className="sq-badge"><b>0123456789+</b></span><span className="sq-puzzled"><b>?</b></span><span className="fx-shout">QUACK! AWOOO! GRRR! CRUNCH! HONK! I YIELD! HA PAWNCH! RAAGH! NOT YET! TA-DA! SURPRISE! HEE MIND YOUR STEP! RAM FORCE! SNAP! BZZZ! PTUI! GOTCHA! FREE! CRIT! DODGE! SQUISH! CLEAVE! BIG PUNCH! BEHIND YOU!</span>
      {['', 'super', 'weak'].map((tone) => (
        <div key={tone} className={`sq-pop ${tone}`}>
          <span className="sq-pop__damage">0123456789</span><span className="sq-pop__edge"><Die value="0123456789" />Advantage Disadvantage</span><span className="sq-pop__word">Super effective Resisted</span>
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

/**
 * For every beat: the last one in which the sand turned to swamp, and under which side, who had been knocked out last, the
 * cell someone was moved out of, and how many lives a pet with nine of them had before it lost some.
 */
const swampIn = (beat, i) => {
  // It was a passive once, and spoiled the sand for everyone.
  if (beat.name === 'Toxic Terrain') return { at: i, side: null };
  return beat.type === 'impact' && beat.move.name === 'Toxic Terrain' ? { at: i, side: beat.cellSide } : null;
};
const pastOf = (beats) => {
  const past = [];
  for (const [i, beat] of beats.entries()) {
    const before = past[i - 1] ?? { swamp: null, fallen: null, livesOf: {} };
    const mover = i > 0 && beat.hits.find((h) => h.statuses.includes('moved'))?.uid;
    past.push({
      swamp: swampIn(beat, i) ?? before.swamp, fallen: beat.hits.find((h) => h.ko)?.uid ?? before.fallen,
      moved: mover ? beats[i - 1].units.find((u) => u.uid === mover).cell : null,
      // The blow itself has counted them already, so this is from the last time it got away.
      lives: beat.name === 'Nine Lives' ? before.livesOf[beat.actor] : null,
      livesOf: beat.name === 'Nine Lives' ? { ...before.livesOf, [beat.actor]: beat.units.find((u) => u.uid === beat.actor).tallies?.nine_lives } : before.livesOf,
    });
  }
  return past;
};

/** Everybody in a beat by their uid, and by side. */
const sorted = ({ units }) => ({ byUid: new Map(units.map((u) => [u.uid, u])), sides: [0, 1].map((s) => units.filter((u) => u.side === s)) });

/** A tap this close to a unit, in arena units, is meant for it. A mouse has to be on it. */
const TAP = 125;
const POINT = 82;
/** Whoever hides among decoys is new there, as they are, or it would be the only one that is seen on its way to its cell. */
const keyOf = ({ uid, hidden }) => (hidden ? `${uid} hidden` : uid);
/** How long a mouse rests on a unit before its card comes up, unless the fight is paused. */
const DWELL = 350;

/** Puddles on the cells they are in, for a fight that has them (src/Redux). */
const Puddles = memo(function Puddles({ arena, of }) {
  return JSON.parse(of).map(({ side, cell, kind, small }) => { const { x, y, scale } = arena.centre(side, cell); return <img key={`${side}${cell}`} className={`sq-puddle ${small ? 'is-small' : ''}`} src={assetUrl(`/images/redux/puddle_${kind}.webp`)} alt="" style={{ left: x, top: y + 40, '--k': scale }} />; });
});

/**
 * Another game can bring its own surroundings (src/Redux): `backdrop({ arena, light })` instead of the coliseum, what stands above the bars as a
 * `crown`, a `layout` of its own instead of arenaFor, and `quiet` for something that is no fight, without bars at the top or an outcome.
 * Without `onLeave` there is no way out but to the end.
 */
export default function FightScreen({ fight, team, title = 'Your squad', startSpeed, onDone, onLeave, backdrop: Backdrop = null, crown = null, layout = arenaFor, quiet = false }) {
  const { index, beat: told, speed, setSpeed, paused, setPaused, finished, skip } = usePlayback(fight.beats, { startSpeed });
  /** What the field shows of it, where somebody can be hidden. The bars above and below go by `told`. */
  const beat = useMemo(() => seenIn(told), [told]);
  const { frame, top, bottom, stage: arena, zoom } = useStage(layout);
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
  const { byUid, sides } = useMemo(() => sorted(beat), [beat]);
  const bars = useMemo(() => sorted(told), [told]);

  useEffect(() => { if (finished) onDone(speed); }, [finished, onDone, speed]);
  // The first fight on a phone waits for your answer.
  useEffect(() => { if (undecided) setPaused(true); }, [undecided, setPaused]);

  useEffect(() => {
    const onKey = (e) => {
      if (reading || undecided || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); setPaused((p) => !p); }
      if (SPEEDS.includes(Number(e.key))) setSpeed(Number(e.key));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reading, undecided, setPaused, setSpeed]);

  /** The log holds the fight, and lets go only of what it held. */
  const held = useRef(false);
  const toggleLog = () => {
    if (!logOpen) { held.current = !paused; setPaused(true); } else if (held.current) setPaused(false);
    setLogOpen(!logOpen);
  };
  const togglePause = useCallback(() => setPaused((p) => !p), [setPaused]);

  /** Whoever is nearest to a pointer, no further off than this many arena units. */
  const nearest = (e, reach) => {
    const [x, y] = onStage(frame.current, arena, turned, e);
    const near = beat.units.filter((u) => u.alive && !u.away && !u.entering).map((u) => { const at = arena.unit(u); return { uid: u.uid, far: Math.hypot(at.x - x, at.y - y) }; }).sort((a, b) => a.far - b.far)[0];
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

  /** The special square of yours a pet stands on. A decoy or a minion gains nothing from one. */
  const groundOf = (unit) => (unit.side === 0 && !unit.decoy && !unit.minion ? groundUnder(fight.home, unit.cell) : null);

  const past = useMemo(() => pastOf(fight.beats), [fight]);
  const rides = useMemo(() => ridesOf(fight.beats), [fight]);
  const mines = rides.get(index) ?? beat.mines;

  const effects = [index - 1, index].filter((i) => i === index || fight.beats[i]?.quick);
  const knockout = beat.hits.some((h) => h.ko);
  const heavy = (beat.type === 'impact' && beat.special && isHit(beat.move) && beat.move.power !== 0) || beat.type === 'storm' || beat.type === 'fit' || (beat.type === 'impact' && ['thunder', 'howl'].includes(beat.move.vfx))
    || ['Super Simian', 'Transformed', 'Knocked into', 'Collision', 'Back from Perdition', 'Sea Mine'].includes(beat.name) || (beat.type === 'impact' && beat.move.vfx === 'ramforce');
  // Two names for the same shake, so one straight after another starts again.
  const shake = heavy || knockout ? `sq-shake--${index % 2}` : '';
  const roar = (heavy && beat.type !== 'storm' && (beat.special || beat.type === 'fit' || beat.type === 'effect')) || knockout || beat.rises || beat.type === 'end' ? 'is-roar' : '';
  const stagnant = beat.stagnation?.level > 0;

  const readoutOf = (unit) => <UnitReadout key={keyOf(unit)} arena={arena} unit={unit} pace={paceOf(unit, beat)} falling={beat.hits.some((h) => h.uid === unit.uid && (h.ko || h.statuses.includes('surrendered')))} guards={guardsOf(unit, sides[unit.side])} />;
  /** The bar that somebody's head comes in front of. One that moves about in a way of its own stays on top. */
  const tucked = arena ? tuckedBy(arena, beat.units) : {};
  const isTucked = (unit) => tucked[unit.uid] !== undefined && !paceOf(unit, beat);

  return (
    <div ref={frame} className={`sq-fight ${light ? 'is-light' : ''} ${turned ? 'is-turned' : ''} ${logOpen ? 'is-logged' : ''} ${quiet ? 'is-quiet' : ''} ${roar}`} style={{ '--sp': speed }}>
      {arena && (
        <div className="sq-stage" style={{ width: arena.width, height: arena.height, transform: `scale(${arena.scale})`, '--p': arena.readouts, '--wait': `${waitOf(beat)}s` }} onClick={read} onPointerMove={(e) => { if (e.pointerType === 'mouse') point(nearest(e, POINT)); }} onPointerLeave={leave}>
          <div className={`sq-layer ${shake} ${beat.type === 'windup' && beat.move.pelts ? 'mi-quake' : ''}`}>
            {Backdrop ? <Backdrop arena={arena} light={light} /> : <Coliseum width={arena.width} height={arena.height} sand={arena.sand} ringY={arena.ring.y} ringHeight={arena.ring.height} tall={arena.tall} still={light} />}
            <Terrain arena={arena} units={beat.units} surge={past[index].swamp} />
            <div className={`sq-layer sq-gloom ${stagnant ? 'is-on' : ''}`} />
            {/* Two of them can hang over the same side: a thunderstorm, and a rain of blood. */}
            {beat.weather?.map(({ side, full, blood }) => <Clouds key={`${side} ${Boolean(blood)}`} arena={arena} side={side} full={full} blood={blood} />)}
            <Floor arena={arena} beat={beat} byUid={byUid} home={fight.home} />
            {['Pool of Blood', 'Descends'].includes(beat.name) && <Fragment key={beat.actor}><Dusk lifts={beat.name === 'Descends'} /><BloodPool arena={arena} side={1 - byUid.get(beat.actor).side} drains={beat.name === 'Descends'} /></Fragment>}
            {beat.puddles && <Puddles arena={arena} of={JSON.stringify(beat.puddles)} />}
            {beat.roads && <Roads arena={arena} roads={beat.roads.map(({ kind = 'rainbow', left }) => `${kind}${left < 2 ? ' fading' : ''}`).join()} />}
            <Bond arena={arena} units={beat.units} />
            {beat.units.filter((u) => u.away === 'mire').map((u) => { const { x, y, scale } = arena.unit(u); return <img key={u.uid} className="sq-puddle is-deep" src={assetUrl('/images/redux/puddle_poison.webp')} alt="" style={{ left: x, top: y + 44, '--k': scale }} />; })}
            {beat.units.filter((u) => u.away && !['mire', 'host'].includes(u.away)).map((u) => { const { x, y, scale } = arena.unit(u); return <span key={u.uid} className="fm-pit is-open" style={{ left: x, top: y + 44, '--k': scale }}><Pit /><i /><i /><i /></span>; })}
            {shown && <span className="sq-pointed" style={{ left: arena.unit(shown).x, top: arena.unit(shown).y + 44 }} />}
            {/* An effect goes when the next beat comes. Only if its beat was too short to show it, it stays for one more. */}
            {effects.map((i) => <Behind key={i} arena={arena} beat={fight.beats[i]} moved={past[i].moved} />)}
            {mines && <Mines arena={arena} of={JSON.stringify(mines)} />}
            <div className="sq-layer sq-units">
              {beat.units.flatMap((unit) => {
                const { uid, side, cell, alive, shield } = unit;
                const pose = poseOf(unit, beat);
                const still = ['idle', 'gone', 'felled'].includes(pose);
                const there = alive && !unit.away && !unit.entering;
                const def = shownAs(unit);
                const isLit = Boolean(unit.status.simian);
                const pieceOf = (light) => <FightUnit key={light === 'alone' ? `${keyOf(unit)} light` : keyOf(unit)} light={light} arena={arena} def={def} side={side} cell={cell} out={unit.out} pose={pose} turn={still ? pose : index} towards={towardsOf(pose, beat, byUid)} flight={flightOf(unit, pose, beat, byUid, arena)} acting={there && beat.actor === uid} shielded={there && shield > 0} ready={there && unit.ready} worn={there ? wornBy(unit) : ''} fury={furyOf(unit)} ascended={isLit} stone={there && Boolean(unit.status.petrify)} ice={there && Boolean(unit.status.frozen)} fading={Boolean(unit.fading)} egg={Boolean(unit.egg)} rider={there ? ridersOf(unit) : null} also={unit.also} wrapped={unit.wrapped ?? false} veiled={there && Boolean(unit.status.stealth)} champion={there ? unit.champion : null} rooted={there && Boolean(unit.status.ingrain)} />;
                // His light is behind the bar above him, and he is in front of it.
                return def.looms && isLit ? [pieceOf('alone'), pieceOf('without')] : [pieceOf(null)];
              })}
              {beat.units.filter(isTucked).map((unit) => <div key={`${keyOf(unit)} bar`} className="sq-tucked" style={{ '--z': tucked[unit.uid] }}>{readoutOf(unit)}</div>)}
            </div>
            <Bond arena={arena} units={beat.units} heart />
            {beat.weather?.map(({ side, full, blood }) => <Rain key={`${side} ${Boolean(blood)}`} arena={arena} side={side} full={full} blood={blood} />)}
            {effects.map((i) => <Fx key={i} arena={arena} beat={fight.beats[i]} fallen={past[i].fallen} lives={past[i].lives} />)}
            <div className="sq-layer sq-readouts">
              {beat.units.filter((unit) => !isTucked(unit)).map(readoutOf)}
            </div>
          </div>
          {/* The last beat's numbers stay up while the next one starts, or a quick fight is hard to read. */}
          {[index - 1, index].filter((i) => i >= 0).map((i) => <Numbers key={i} arena={arena} beat={fight.beats[i]} after={i < index ? beat : null} />)}
          {warm && <Warm />}
        </div>
      )}

      {beat.type === 'round' && <RoundRibbon key={index} beat={beat} />}
      {beat.type === 'windup' && beat.special && !beat.again && <CutIn key={index} beat={beat} byUid={byUid} light={light} speed={speed} />}
      {beat.type === 'end' && !quiet && <div className={`sq-round sq-round--end ${beat.winner === 0 ? 'is-win' : 'is-loss'}`}><strong>{beat.winner === 0 ? 'Victory' : 'Defeat'}</strong></div>}

      <div ref={top} className="sq-bars sq-bars--top"><div style={{ zoom, '--zoom': zoom }}>{crown}{!quiet && <TopBar beat={told} sides={bars.sides} names={[title, team.name]} />}</div></div>
      {logOpen && <FightLog beats={fight.beats} index={index} />}
      <div ref={bottom} className="sq-bars sq-bars--bottom" onClick={letGo}>
        <div style={{ zoom, '--zoom': zoom }}>
          <Dock beat={told} byUid={bars.byUid} logOpen={logOpen} onLog={toggleLog} onLeave={onLeave} touch={phone} play={{ paused, onPause: togglePause, speed, onSpeed: setSpeed, onSkip: skip }} />
        </div>
      </div>
      {shown && <UnitCard arena={arena} unit={shown} ground={groundOf(shown)} guards={guardsOf(shown, sides[shown.side])} />}
      {reading && (
        <Sheet label={unitDef(byUid.get(reading.uid).id).name} onClose={closeReading} turned={turned} className="sq-sheet--unit">
          <UnitInfo unit={byUid.get(reading.uid)} ground={groundOf(byUid.get(reading.uid))} guards={guardsOf(byUid.get(reading.uid), sides[byUid.get(reading.uid).side])} />
        </Sheet>
      )}
      {undecided && <FullScreenPrompt onChoose={(on) => { chooseFullScreen(on); setPaused(false); }} />}
    </div>
  );
}

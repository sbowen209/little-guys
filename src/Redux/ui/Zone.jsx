/**
 * One zone, from the army coming in on the left to it leaving on the right. What happens is decided by rules/run.js: this only shows it, one step after
 * the other. A fight, and anything the plants do, plays in the Squad Battler's own fight screen, on the same field.
 *
 *   step   'path' and 'support' before you embark, then 'enter', 'stand' and 'leave' for every zone
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CELLS } from '../../SquadBattler/rules/grid.js';
import FightScreen from '../../SquadBattler/ui/FightScreen.jsx';
import { Floor } from '../../SquadBattler/ui/Field.jsx';
import { UnitCard, UnitInfo } from '../../SquadBattler/ui/UnitInfo.jsx';
import Sheet from '../../SquadBattler/ui/Sheet.jsx';
import { onStage, useStage } from '../../SquadBattler/ui/useStage.js';
import { Carved, Plaque, Round } from '../../Adventure/ui/kit/Kit.jsx';
import { useScreen } from '../../Adventure/ui/kit/screen.js';
import { HEROES } from '../data/heroes.js';
import { EXPLORES, HONEY } from '../data/finds.js';
import { THINGS } from '../data/things.js';
import { choices, isCertain, living, theirEmblems, usableNow } from '../rules/run.js';
import Army from './Army.jsx';
import Backdrop from './Backdrop.jsx';
import Belongings from './Belongings.jsx';
import Cards from './Cards.jsx';
import End from './End.jsx';
import Path from './Path.jsx';
import Water from './Water.jsx';
import { Opposite, Reveal, SupportCard, Talk } from './Opposite.jsx';
import Orbs from './Orbs.jsx';
import Riddle from './Riddle.jsx';
import Temple from './Temple.jsx';
import { Snacking, VexComes, VexSays } from './Visits.jsx';
import { useOrbs } from './useOrbs.js';
import { rushOf, shownFoe, shownHerring, shownMember, swampArena } from './looks.js';
import { roll } from './useRedux.js';
import { emblemsIn, headOf, isChest, isMystery, nameOf, usedWords } from './words.js';

const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** How long each step takes, in milliseconds. In rx.css as well. */
const TIMES = { path: 3200, enter: 1500, leave: 1500, pause: 550, won: 2300 };
/** A pointer this close to a unit, in arena units, is meant for it, and one that moved further than this is moving it. */
const [TAP, DRAG] = [115, 14];
const SEED = 0x7fffffff;
const NOBODY = new Map();
const EMPTY = { type: 'calm', units: [], hits: [], cells: [] };

/** Where poachers sit round their tent, until it comes to a fight (the friend), and their cage. */
const [CAMPED, CAGED] = [[7, 9, 4, 6, 8], 3];
const NO_FLAGS = [];

/** Squares that light up while something waits for one of them. */
const Lit = ({ arena, side, cells, tone }) => (
  <svg className={`sq-layer rx-lit is-${tone}`} viewBox={`0 0 ${arena.width} ${arena.height}`} aria-hidden="true">
    {cells.map((cell) => <polygon key={cell} points={arena.corners(side, cell).map((point) => point.map((n) => n.toFixed(1)).join(',')).join(' ')} />)}
  </svg>
);

export default function Zone({ run, go, book, onOver, onMenu, onBattle }) {
  const { here, phase, support } = run;
  const { frame, top, bottom, stage: arena, zoom } = useStage(swampArena);
  const { isNarrow, isLow } = useScreen();
  const isSmall = isNarrow || isLow;
  const [step, setStep] = useState(phase === 'start' ? 'path' : 'enter');
  /** The fight, or what the plants did, that is on screen now. */
  const [playing, setPlaying] = useState(null);
  const [speed, setSpeed] = useState(1);
  const [using, setUsing] = useState(null);
  const [picked, setPicked] = useState(null);
  const [held, setHeld] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [reading, setReading] = useState(null);
  const [said, setSaid] = useState(null);
  /** Vex has said what she had to say, and is off. And: the cards of the temple are put away, and there is the wheel. */
  const [isOff, setOff] = useState(false);
  const [isAtWheel, setAtWheel] = useState(false);
  const press = useRef(null);
  const isIn = step === 'stand' && !playing && phase !== 'end';
  const isDone = phase !== 'start' && here?.stage === 'done';
  const isSetup = isIn && here?.stage === 'setup';

  const flags = run.emblems;
  /** What stands behind whoever there is to fight: what is different about those Vex hunts, and the Void Level. A Mimic does not give itself away by it. */
  const isFight = phase === 'zone' && step !== 'leave' && (here?.kind === 'combat' || (here?.kind === 'explore' && EXPLORES[here.id].kind === 'fight' && !isChest(here)));
  const flown = isFight ? theirEmblems(run).join() : '';
  const theirs = useMemo(() => (flown ? flown.split(',') : NO_FLAGS), [flown]);
  const doIt = useCallback((what, args) => {
    const show = go(what, args);
    // The rules already know how it ends: what winning brings must not show while it is still going on.
    if (show?.fight) setPlaying({ ...show.fight, flags });
    if (show?.used) setSaid({ text: usedWords(show), at: performance.now() });
    return show;
  }, [go, flags]);
  const leave = useCallback(() => { setSaid(null); setUsing(null); setPicked(null); setStep('leave'); }, []);

  // From one step to the next.
  useEffect(() => {
    if (phase === 'end' || !['path', 'enter', 'leave'].includes(step)) return undefined;
    const timer = setTimeout(() => {
      if (step === 'path') setStep('support');
      else if (step === 'enter') setStep('stand');
      else go(phase === 'start' ? 'embark' : 'go');
    }, isStill() ? 250 : TIMES[step]);
    return () => clearTimeout(timer);
  }, [step, phase, go]);
  // Once everybody stands there, what waits begins by itself. A question mark has to be pressed (the friend), and so has a chest (the owner).
  const isHidden = isIn && phase === 'zone' && here.stage === 'waits' && (isMystery(here) || isChest(here));
  const waits = isIn && phase === 'zone' && here.stage === 'waits' && !isHidden;
  useEffect(() => {
    if (!waits) return undefined;
    const timer = setTimeout(() => doIt('meet', { seed: roll(SEED) }), TIMES.pause);
    return () => clearTimeout(timer);
  }, [waits, doIt]);
  // After a fight that was only a fight there is nothing to read for long.
  const goesOn = isIn && isDone && phase !== 'end' && ((here.kind === 'combat' && !here.boss && !emblemsIn(here.result ?? {}).length && !here.result?.freed?.length) || phase === 'rest');
  useEffect(() => {
    if (!goesOn) return undefined;
    const timer = setTimeout(leave, TIMES.won);
    return () => clearTimeout(timer);
  }, [goesOn, leave]);
  // First the orbs out of a chest, and then the cards.
  const hasOrbs = isIn && here?.kind === 'treasure' && here.stage === 'asks' && Boolean(here.orbs) && !here.taken.length;
  const { orbs, isOver: orbsGone, before } = useOrbs(here?.orbs, hasOrbs);
  const flies = hasOrbs && !orbsGone;
  useEffect(() => {
    if (!said) return undefined;
    const timer = setTimeout(() => setSaid(null), 3400);
    return () => clearTimeout(timer);
  }, [said]);

  const army = useMemo(() => living(run).map((one) => shownMember(one, here?.stage === 'setup' ? here.gifts[one.id] : undefined)), [run, here]);
  // In the moment the chest opens, before anything is drawn, all orbs are still in it.
  const mine = flies ? army.map(before) : army;
  const isCamped = here?.id === 'poacher_camp' && ['waits', 'asks'].includes(here.stage);
  const foes = useMemo(() => {
    const seats = [...CAMPED];
    // From round the tent to where they fight: it is the same unit, so it walks there.
    return (here?.foes ?? []).map((foe) => { const unit = shownFoe(foe, here.against?.[foe.cell]); return isCamped ? { ...unit, cell: foe.id === 'cage' ? CAGED : seats.shift() } : unit; });
  }, [here, isCamped]);
  const herrings = useMemo(() => (here?.stage === 'setup' ? here.herrings ?? [] : []).map(shownHerring), [here]);
  const isPlants = here?.kind === 'explore' && EXPLORES[here.id].kind === 'volley';
  /** A Mimic is a chest until it opens. */
  const isDisguised = here?.id === 'mimic' && here.stage === 'waits';
  /** Whoever was beaten is gone, and so is what the plants guarded. */
  const others = !here || isDisguised || (isDone && (here.result?.won || here.result?.left)) || step === 'leave' ? [] : foes;
  const wet = here?.puddles?.length && !isDone ? here.puddles : null;

  /** Once it is clear that a fight has to come next, the way shows it. */
  const ahead = isDone && phase === 'zone' && isCertain(run, run.next) ? { ...run.fate, [run.next]: 'combat' } : run.fate;
  const crown = <Path zone={run.zone} trail={run.trail} fights={run.fights} fate={ahead} rested={run.rested} isResting={phase === 'rest' ? here.at : null} isTemple={phase === 'temple'} big={step === 'path'} />;
  const backdrop = useMemo(() => function Swamp({ arena: size }) { return <Backdrop arena={size} ground={here?.ground} emblems={playing?.flags} theirs={theirs} />; }, [here?.ground, playing, theirs]);

  /* ── BY HAND ──────────────────────────────────────────────────── */

  /** 'pet' is one of yours too, but never the hero. */
  const asks = here?.stage === 'asks' && here.kind === 'explore' ? EXPLORES[here.id].asks : null;
  const askFor = using ? THINGS[using].on : ['ally', 'pet'].includes(asks) ? asks : null;
  const canPick = askFor === 'pet' ? mine.filter(({ id }) => id !== run.hero) : mine;
  const isFixed = (id) => run.army.some((one) => one.id === id && one.fixed);
  const spotOf = (e) => onStage(frame.current, arena, false, e);
  const nearest = ([x, y], list) => list.map((unit) => { const at = arena.unit(unit); return { unit, far: Math.hypot(at.x - x, at.y - y) }; }).sort((a, b) => a.far - b.far).find(({ far }) => far <= TAP)?.unit ?? null;
  const cellAt = ([x, y]) => CELLS.map((cell) => { const at = arena.centre(0, cell); return { cell, far: Math.hypot(at.x - x, at.y + 30 - y) }; }).sort((a, b) => a.far - b.far).find(({ far }) => far <= 150)?.cell ?? null;
  const spend = (on) => { doIt('use', { thing: using, on }); setUsing(null); };

  const down = (e) => {
    if (!isIn || !arena || e.button > 0) return;
    const at = spotOf(e);
    const unit = nearest(at, mine);
    press.current = { at, id: unit && !(isSetup && !askFor && isFixed(unit.id)) ? unit.id : null, moved: false };
    if (press.current.id && isSetup && !askFor) e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const move = (e) => {
    if (!arena) return;
    const at = spotOf(e);
    const now = press.current;
    if (now?.id && isSetup && !askFor) {
      const [dx, dy] = [at[0] - now.at[0], at[1] - now.at[1]];
      if (now.moved || Math.hypot(dx, dy) > DRAG) { now.moved = true; setHovered(null); setHeld({ id: now.id, dx, dy, over: cellAt([at[0], at[1]]) }); }
      return;
    }
    if (e.pointerType === 'mouse' && isIn) setHovered(nearest(at, [...mine, ...(isPlants ? [] : others)])?.uid ?? null);
  };
  const up = (e) => {
    const now = press.current;
    press.current = null;
    if (!now || !isIn) return;
    const at = spotOf(e);
    if (now.moved) {
      const cell = cellAt(at);
      setHeld(null);
      if (cell) doIt('place', { id: now.id, cell });
      setPicked(null);
      return;
    }
    if (askFor === 'pet') { if (canPick.some(({ id }) => id === now.id)) { if (using) spend(now.id); else doIt('pet', { id: now.id }); } return; }
    if (askFor === 'ally') { if (now.id) { if (using) spend(now.id); else doIt('ally', { id: now.id }); } return; }
    if (askFor === 'foe') { const foe = nearest(at, others); if (foe) spend(foe.cell); return; }
    if (isSetup && picked) {
      const cell = cellAt(at);
      if (cell && now.id !== picked) doIt('place', { id: picked, cell });
      setPicked(null);
      return;
    }
    if (now.id && isSetup) { setPicked(now.id); return; }
    const unit = nearest(at, [...mine, ...(isPlants ? [] : others)]);
    if (unit && e.pointerType !== 'mouse') setReading(unit.uid);
  };
  const byUid = new Map([...mine, ...others].map((unit) => [unit.uid, unit]));
  const shown = !held && !askFor && byUid.get(hovered);
  const use = (thing) => {
    if (using === thing) { setUsing(null); return; }
    setPicked(null);
    if (['ally', 'pet', 'foe'].includes(THINGS[thing].on)) setUsing(thing); else doIt('use', { thing, on: null });
  };

  /* ── ON SCREEN ────────────────────────────────────────────────── */

  const isOver = phase === 'end' && !playing;
  const head = here && step !== 'leave' ? headOf(here) : null;
  const can = choices(run);
  const hint = askFor === 'ally' ? (using ? `Choose who gets the ${THINGS[using].name}.` : 'Choose one of yours.') : askFor === 'pet' ? (using ? `Choose which pet gets the ${THINGS[using].name}.` : 'Choose one of your pets.') : askFor === 'foe' ? `Choose an enemy for the ${THINGS[using].name}.` : picked ? `Choose a square for ${nameOf(picked)}, or somebody to trade places with.` : isSetup ? 'Drag yours to where you want them.' : null;
  const isFishing = isIn && here?.fishing && here.stage === 'asks';
  const isVex = isIn && here?.stage === 'vex';
  const isAsked = isIn && here?.stage === 'asks' && Boolean(here.riddle);
  const inTemple = isIn && phase === 'temple';
  /** The bear has smelled it, and nobody is in his way for long. */
  const acts = isIn && isDone && here.id === 'honey' && here.result?.bear && arena ? rushOf(arena, mine, HONEY.eats, run.hero) : null;

  // A fight, and the end, lie over the field, which stays as it is under them.
  return (<>
    <div ref={frame} className={`sq-fight rx-field is-${step} ${askFor ? `is-choosing-${askFor === 'pet' ? 'ally' : askFor}` : ''}`} style={{ '--sp': 1 }}>
      {arena && (
        <div className="sq-stage" style={{ width: arena.width, height: arena.height, transform: `scale(${arena.scale})`, '--p': arena.readouts, '--far': `${arena.tall ? 0 : arena.width}px`, '--deep': `${arena.tall ? arena.height * 0.7 : 0}px` }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { press.current = null; setHeld(null); }} onPointerLeave={() => setHovered(null)}>
          <Backdrop arena={arena} ground={here?.ground} emblems={run.emblems} theirs={theirs} />
          <Floor arena={arena} beat={EMPTY} byUid={NOBODY} home={null} />
          {wet?.map(({ side, cell, kind }) => { const { x, y, scale } = arena.centre(side, cell); return <img key={cell} className="sq-puddle" src={`${import.meta.env.BASE_URL}images/redux/puddle_${kind}.webp`} alt="" style={{ left: x, top: y + 40, '--k': scale }} />; })}
          {isSetup && (held || picked) && <Lit arena={arena} side={0} cells={held?.over ? [held.over] : CELLS.filter((cell) => !wet?.some((one) => one.cell === cell))} tone={held?.over && wet?.some((one) => one.cell === held.over) ? 'no' : 'go'} />}
          {askFor && <Lit arena={arena} side={askFor === 'foe' ? 1 : 0} cells={(askFor === 'foe' ? others : canPick).map(({ cell }) => cell)} tone={askFor === 'foe' ? 'aim' : 'go'} />}
          <Opposite arena={arena} run={run} step={step} isDone={isDone} />
          {isHidden && <Reveal arena={arena} chest={isChest(here)} onReveal={() => doIt('meet', { seed: roll(SEED) })} />}
          {others.length > 0 && <div className="rx-foes"><Army arena={arena} units={others} bare={isPlants} /></div>}
          <div className={`rx-army is-${step}`}><Army arena={arena} units={herrings.length ? [...mine, ...herrings] : mine} held={held} acts={acts} /></div>
          {acts && <Snacking arena={arena} />}
          {isVex && <VexComes arena={arena} units={mine} goes={isOff} />}
          {flies && <Orbs arena={arena} orbs={orbs} mine={army} nth={here.nth} />}
        </div>
      )}

      <div ref={top} className="sq-bars sq-bars--top">
        <div style={{ zoom, '--zoom': zoom }}>
          {crown}
          {head && step === 'stand' && ['waits', 'setup'].includes(here.stage) && <div className="rx-head" key={head.title}><Carved as="h2" size={isSmall ? 24 : 38}>{head.title}</Carved>{head.line && <p>{head.line}</p>}</div>}
        </div>
      </div>

      {step === 'support' && <SupportCard support={support} arena={arena} />}
      {isIn && here && !isFishing && !isHidden && !isVex && !isAsked && !['treasure', 'temple'].includes(here.kind) && <Talk run={run} isDone={isDone} can={can} onDo={doIt} onLeave={leave} goesOn={goesOn} />}
      {isVex && <VexSays name={here.name} goes={isOff} onGo={() => setOff(true)} onGone={() => doIt('fight', { seed: roll(SEED) })} />}
      {isAsked && <Riddle riddle={here.riddle} onAnswer={(value) => doIt('answer', { value })} />}
      {inTemple && (isAtWheel || here.stage === 'done' ? <Temple here={here} prize={run.prize} onSpin={() => doIt('spin')} onHome={() => doIt('home')} /> : <Cards run={run} arena={arena} onCard={(at) => doIt('card', { at })} onCoin={null} onNext={() => setAtWheel(true)} onLeave={leave} />)}
      {isIn && here?.kind === 'treasure' && here.stage !== 'waits' && !flies && <Cards key={here.nth} run={run} arena={arena} onCard={(at) => doIt('card', { at })} onCoin={can.includes('use') && usableNow(run).includes('lucky_coin') && here.picks < here.cards.length ? () => doIt('use', { thing: 'lucky_coin', on: null }) : null} onNext={() => doIt('open')} onLeave={leave} />}
      {isFishing && <Water run={run} go={go} />}

      {shown && <UnitCard arena={arena} unit={shown} guards={[]} />}
      {reading && byUid.get(reading) && <Sheet label={nameOf(byUid.get(reading).id)} onClose={() => setReading(null)} className="sq-sheet--unit"><UnitInfo unit={byUid.get(reading)} guards={[]} /></Sheet>}
      {said && <p className="rx-said" key={said.at} role="status">{said.text}</p>}

      <div ref={bottom} className="sq-bars sq-bars--bottom">
        <div style={{ zoom, '--zoom': zoom }}>
          <div className="rx-dock">
            {/* Nobody knows who supports you, or what they give you, before they are there (the owner). Until then the corner is empty. */}
            {step === 'path' ? <span /> : <Belongings key={run.count} run={run} can={isIn ? can : []} using={using} onUse={use} isNew={phase === 'start'} />}
            <div className="rx-dock__middle">{hint && <p>{hint}</p>}</div>
            <div className="rx-dock__go">
              {step === 'support' && <Plaque color="green" size={isSmall ? 26 : 38} className="is-main" autoFocus onClick={leave}>Embark</Plaque>}
              {isSetup && !using && <Plaque color="red" size={isSmall ? 26 : 38} className="is-main rx-fight" autoFocus onClick={() => { setPicked(null); doIt('fight', { seed: roll(SEED) }); }}>Fight</Plaque>}
              {using && <Plaque color="slate" size={22} onClick={() => setUsing(null)}>Never mind</Plaque>}
            </div>
          </div>
        </div>
      </div>
      <div className="rx-tools">{picked && <Round icon="log" label={`About ${nameOf(picked)}`} onClick={() => setReading(`a-${picked}`)} />}{onBattle && <Round icon="swords" label="A free battle, while your run waits" onClick={onBattle} />}{onMenu && <Round icon="back" label="To the menu" onClick={onMenu} />}</div>
    </div>
    {playing && <FightScreen key={playing.seed} fight={playing} team={{ name: here.name ?? headOf(here).title }} title={HEROES[run.hero].name} startSpeed={speed} quiet={!playing.rounds} layout={swampArena} crown={crown} backdrop={backdrop} onDone={(last) => { setSpeed(last); setPlaying(null); }} />}
    {isOver && <End run={run} book={book} onOver={onOver} />}
  </>);
}

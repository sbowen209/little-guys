/**
 * Plays a finished race back on a course that fits the screen (course.js), with its bars laid over it
 * at their own size. Nothing here decides anything: what there is to see in each beat is in scenes.js,
 * and how long it takes in timing.js.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePageLock } from '../../SquadBattler/ui/usePageLock.js';
import { onStage, useStage, useStillness } from '../../SquadBattler/ui/useStage.js';
import { TOUCH, useMedia } from '../../SquadBattler/ui/media.js';
import { chooseFullScreen, useFullScreen, useFullScreenHere } from '../../SquadBattler/ui/fullScreen.js';
import { SPEEDS, usePlayback } from '../../SquadBattler/ui/usePlayback.js';
import Sheet from '../../SquadBattler/ui/Sheet.jsx';
import FullScreenPrompt from '../../SquadBattler/ui/FullScreenPrompt.jsx';
import '../../SquadBattler/ui/fight.css';
import { markNear } from '../rules/track.js';
import { FEATURES, courseFor } from './course.js';
import { FEATURE_TEXT, popOf } from './describe.js';
import { heightOf } from './looks.js';
import { scenesOf } from './scenes.js';
import { COUNT, SPIN, scheduleOf, travelTime } from './timing.js';
import Course from './Course.jsx';
import Racer from './Racer.jsx';
import Trail from './Trail.jsx';
import TurnFlags from './TurnFlags.jsx';
import { Burst, Confetti, Countdown, Pop, RollBubble } from './RaceFx.jsx';
import { RaceDock, RaceLog, TopBar } from './RaceHud.jsx';
import { FeatureInfo, HoverCard, RacerInfo } from './RaceInfo.jsx';
import './race.css';

/** A tap this close, in course units, is meant for it. A mouse has to be on it. */
const TAP = 120;
const POINT = 78;
/** How long a mouse rests on something before its card comes up, unless the race is paused. */
const DWELL = 300;
/** Whoever is still pressing Skip or Space as a race ends sees who won first. */
const SEE_WINNER = 450;

/**
 *   race     what rules/race.js returned
 *   racers   both of them: { look, name, level, racingStats, passives }
 *   note     where the race belongs, such as 'Heat 2 of 3'
 *   bet      what is on it, or nothing
 *   onSpeed  is told the speed whenever it changes, so the next race can start with it
 */
export default function RaceScreen({ race, racers, note, bet, startSpeed, onSpeed, onDone, onLeave }) {
  const { beats } = race;
  const [scenes, hold] = useMemo(() => {
    const times = new Map(scheduleOf(beats).map((ms, i) => [beats[i], ms]));
    return [scenesOf(beats), (beat) => times.get(beat)];
  }, [beats]);
  const { index, beat, speed, setSpeed, paused, setPaused, finished, skip } = usePlayback(beats, { startSpeed, hold });
  const { frame, top, bottom, stage: course, zoom } = useStage(courseFor);
  const light = useMedia(TOUCH);
  useStillness(frame, paused);
  usePageLock(frame);
  const { phone, turned, undecided } = useFullScreen();
  useFullScreenHere();
  const [logOpen, setLogOpen] = useState(false);
  /** What you are reading about, and whether the race goes on after. */
  const [reading, setReading] = useState(null);
  const { mounts, trails, throwing, since, dice, lasting } = scenes[index];
  const over = beat.type === 'finish';

  const told = useRef(false);
  const end = useCallback(() => { if (!told.current) { told.current = true; onDone(); } }, [onDone]);
  useEffect(() => { if (finished) end(); }, [finished, end]);
  useEffect(() => { onSpeed(speed); }, [onSpeed, speed]);
  useEffect(() => { if (undecided) setPaused(true); }, [undecided, setPaused]);
  /** Once the winner has been seen, Skip, a tap or a key goes on to the result. */
  const seen = useRef(false);
  useEffect(() => {
    if (!over) return undefined;
    const timer = setTimeout(() => { seen.current = true; }, SEE_WINNER);
    return () => clearTimeout(timer);
  }, [over]);
  const goOn = useCallback(() => { if (!over) skip(); else if (seen.current) end(); }, [over, skip, end]);
  useEffect(() => {
    const onKey = (e) => {
      if (reading || undecided || e.ctrlKey || e.metaKey || e.altKey) return;
      // On a button that was reached with the keyboard, these press it.
      if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest?.('button, a')) {
        e.preventDefault();
        if (over) goOn();
        else if (e.key === ' ' && !e.repeat) setPaused((p) => !p);
      }
      if (SPEEDS.includes(Number(e.key))) setSpeed(Number(e.key));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reading, undecided, over, goOn, setPaused, setSpeed]);
  /** The log holds the race, and lets go only of what it held. */
  const held = useRef(false);
  const toggleLog = () => {
    if (!logOpen) { held.current = !paused; setPaused(true); } else if (held.current) setPaused(false);
    setLogOpen(!logOpen);
  };
  const togglePause = useCallback(() => setPaused((p) => !p), [setPaused]);
  /** A button that was clicked, not pressed with a key, lets go, so Space is Pause again. */
  const letGo = (e) => { if (e.detail > 0) document.activeElement?.blur(); };

  /* Pointing. */
  const spotOf = (side) => course.spot(mounts[side].step, side);
  const featureSpot = (feature) => course.spot(feature.step, 0.5);
  const nearest = (e, reach) => {
    const [x, y] = onStage(frame.current, course, turned, e);
    const far = (at, up) => Math.hypot(at.x - x, at.y - up - y);
    const mounts = [0, 1].map((side) => ({ key: `racer-${side}`, side, far: far(spotOf(side), 58) }));
    const places = FEATURES.map((feature) => {
      const [a, b] = [course.spot(feature.step, -0.8), course.spot(feature.step, 1.75)];
      const along = Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y)) / ((a.x - b.x) ** 2 + (a.y - b.y) ** 2)));
      return { key: `${feature.kind}-${feature.at}`, feature, far: Math.hypot(a.x + (b.x - a.x) * along - x, a.y + (b.y - a.y) * along - y) };
    });
    const closest = (list) => list.sort((a, b) => a.far - b.far)[0];
    const [mount, thing] = [closest(mounts), closest(places)];
    if (mount.far <= reach) return mount;
    return thing.far <= reach * 0.36 ? thing : null;
  };
  const [pointed, setPointed] = useState(null);
  const dwell = useRef({ key: null, timer: 0 });
  const point = (what) => {
    const key = what?.key ?? null;
    if (dwell.current.key === key) return;
    clearTimeout(dwell.current.timer);
    const now = !key || paused || pointed;
    if (now) setPointed(what);
    dwell.current = { key, timer: now ? 0 : setTimeout(() => setPointed(what), DWELL) };
  };
  useEffect(() => () => clearTimeout(dwell.current.timer), []);
  const read = (e) => {
    if (over) { goOn(); return; }
    const what = nearest(e, TAP);
    if (!what) return;
    point(null);
    setReading({ ...what, goOn: !paused });
    setPaused(true);
  };
  const closeReading = () => { if (reading.goOn) setPaused(false); setReading(null); };
  const shown = !reading && pointed;
  const infoOf = (what) => (what.feature
    ? <FeatureInfo feature={what.feature} />
    : <RacerInfo racer={racers[what.side]} side={what.side} state={beat.racers[what.side]} rolling={beat.actor === what.side ? beat.throw?.stat : undefined} bet={what.side ? null : bet} />);

  const { actor } = beat;

  return (
    <div ref={frame} className={`sq-fight rc-race ${light ? 'is-light' : ''} ${turned ? 'is-turned' : ''} ${over ? 'is-over' : ''}`} style={{ '--sp': speed, '--spin': `${SPIN}ms`, '--count': `${COUNT}ms` }}>
      {course && (
        <div className="sq-stage" style={{ width: course.width, height: course.height, transform: `scale(${course.scale})`, '--p': course.readouts }} onClick={read} onPointerMove={(e) => { if (e.pointerType === 'mouse') point(nearest(e, POINT)); }} onPointerLeave={() => point(null)}>
          <div className={`sq-layer ${beat.type === 'fall' && !beat.saved ? `sq-shake--${index % 2}` : ''}`}>
            <Course course={course} />
            {shown?.feature && <span className="rc-pointed" style={{ left: featureSpot(shown.feature).x, top: featureSpot(shown.feature).y }} />}
            <div className="sq-layer rc-racers">
              <TurnFlags course={course} near={beat.racers.map(({ at }) => markNear(at))} />
              {trails.flatMap((list, side) => list.map((trail) => <Trail key={trail.key} course={course} lane={side} trail={trail} acting={actor === side && !over} />))}
              {racers.map((racer, side) => (
                <Racer
                  key={side} course={course} racer={racer} side={side} now={mounts[side]} speed={speed}
                  acting={actor === side && !over} light={light}
                />
              ))}
            </div>
            {lasting.map(({ key, beat: past }) => <Burst key={key} course={course} beat={past} />)}
          </div>
          {throwing && <RollBubble key={throwing.key} course={course} throwing={throwing} speed={speed} />}
          {lasting.map(({ key, beat: past }) => popOf(past) && <Pop key={key} course={course} beat={past} high={heightOf(racers[past.actor].look)} />)}
        </div>
      )}

      {beat.type === 'start' && <Countdown />}
      {over && (
        <>
          <Confetti />
          <div className={`sq-round sq-round--end ${beat.winner === 0 ? 'is-win' : 'is-loss'} rc-winner`}><strong>{racers[beat.winner].name} wins</strong></div>
        </>
      )}

      <div ref={top} className="sq-bars sq-bars--top"><div style={{ zoom, '--zoom': zoom }}><TopBar beat={beat} racers={racers} note={note} run={travelTime(beat)} /></div></div>
      {logOpen && <RaceLog beats={beats} index={index} racers={racers} />}
      <div ref={bottom} className="sq-bars sq-bars--bottom" onClick={letGo}>
        <div style={{ zoom, '--zoom': zoom }}>
          <RaceDock beat={beat} racers={racers} since={since} dice={dice} logOpen={logOpen} onLog={toggleLog} onLeave={onLeave} touch={phone} play={{ paused, onPause: togglePause, speed, onSpeed: setSpeed, onSkip: goOn }} />
        </div>
      </div>
      {shown && <HoverCard course={course} at={shown.feature ? featureSpot(shown.feature) : spotOf(shown.side)} reach={shown.feature ? 60 : 84} widest={shown.feature ? 330 : undefined}>{infoOf(shown)}</HoverCard>}
      {reading && <Sheet label={reading.feature ? FEATURE_TEXT[reading.feature.kind](reading.feature).title : racers[reading.side].name} onClose={closeReading} turned={turned} className="sq-sheet--unit">{infoOf(reading)}</Sheet>}
      {undecided && <FullScreenPrompt title="Race in full screen?" text="You see the whole oval, larger." onChoose={(on) => { chooseFullScreen(on); setPaused(false); }} />}
    </div>
  );
}

/**
 * Plays a finished race back on a course that fits the screen (course.js), with its bars laid over it
 * at their own size. Nothing here decides anything: it only draws the current beat.
 */

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { usePageLock } from '../../SquadBattler/ui/usePageLock.js';
import { useStillness } from '../../SquadBattler/ui/useStillness.js';
import { TOUCH, useMedia } from '../../SquadBattler/ui/media.js';
import { chooseFullScreen, useFullScreen, useFullScreenHere } from '../../SquadBattler/ui/fullScreen.js';
import { SPEEDS, usePlayback } from '../../SquadBattler/ui/usePlayback.js';
import Sheet from '../../SquadBattler/ui/Sheet.jsx';
import '../../SquadBattler/ui/fight.css';
import { FEATURES, courseFor, stepOf } from './course.js';
import { FEATURE_TEXT, popOf, statusesOf } from './describe.js';
import { heightOf } from './looks.js';
import { holdFor, travelTime } from './timing.js';
import Course from './Course.jsx';
import Racer from './Racer.jsx';
import { Confetti, Countdown, Dust, Feathers, JumpGlow, Mound, Pop, Reach, RollBubble } from './RaceFx.jsx';
import { RaceDock, RaceLog, TopBar } from './RaceHud.jsx';
import { FeatureInfo, HoverCard, RacerInfo } from './RaceInfo.jsx';
import './race.css';

/** On a big screen the bars grow with the course. On a small one they have sizes of their own (fight.css). */
const barZoom = (width, height) => (width < 1200 || height < 640 ? 1 : Math.max(0.8, Math.min(width / 1600, height / 900)));

/** Measures the screen and the bars over it, and works out the course for the space between them. */
function useCourse() {
  const frame = useRef(null);
  const top = useRef(null);
  const bottom = useRef(null);
  const [course, setCourse] = useState(null);
  const [zoom, setZoom] = useState(1);
  useLayoutEffect(() => {
    let before = '';
    const fit = () => {
      const { clientWidth: width, clientHeight: height } = frame.current;
      setZoom(barZoom(width, height));
      const screen = { width, height, top: top.current.offsetHeight, bottom: bottom.current.offsetHeight };
      const now = JSON.stringify(screen);
      if (now !== before) setCourse(courseFor(screen));
      before = now;
    };
    fit();
    const observer = new ResizeObserver(fit);
    for (const { current } of [frame, top, bottom]) observer.observe(current);
    return () => observer.disconnect();
  }, []);
  return { frame, top, bottom, course, zoom };
}

/** Shown once, over the first race on a phone. */
function FullScreenPrompt({ onChoose }) {
  return (
    <Sheet label="Race in full screen?" onClose={() => onChoose(false)}>
      <div className="sq-turn">
        <svg viewBox="0 0 120 84" width="120" height="84" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" aria-hidden="true">
          <rect x="42" y="8" width="36" height="66" rx="7" opacity="0.35" /><rect x="22" y="23" width="76" height="38" rx="7" /><rect x="34" y="32" width="52" height="20" rx="10" />
        </svg>
        <h2>Race in full screen?</h2>
        <p>Turn your phone sideways to see the whole oval larger. The button with four corners, next to Log, switches it on and off.</p>
        <button type="button" className="sq-btn sq-btn--go" onClick={() => onChoose(true)}>Go full screen</button>
        <button type="button" className="sq-btn sq-btn--quiet" onClick={() => onChoose(false)}>Stay upright</button>
      </div>
    </Sheet>
  );
}

/** What a mount's body does in a beat. A class in race.css. */
const poseOf = (beat, side) => {
  if (beat.type === 'finish') return beat.winner === side ? 'cheer' : 'idle';
  if (beat.actor !== side) return 'idle';
  if (beat.type === 'move') return beat.glide ? 'glide' : 'gallop';
  if (beat.type === 'over') return beat.how === 'tunnel' ? 'tunnel' : 'leap';
  if (beat.type === 'fall') return 'tumble';
  return { ready: 'ready', roll: 'ready', jump: 'gather', corner: 'skid' }[beat.type] ?? 'idle';
};

/** For every beat: where the mounts were before it, the roll it belongs to, and where that turn began. */
const pastOf = (beats) => {
  const past = [];
  for (const [i, beat] of beats.entries()) {
    const last = past[i - 1];
    past.push({
      before: beats[Math.max(0, i - 1)].racers,
      since: beat.type === 'roll' ? beat : last?.since,
      from: beat.type === 'ready' ? beat.racers[beat.actor] : last?.from,
    });
  }
  return past;
};

const STILL = [null, null];
/** A tap this close, in course units, is meant for it. A mouse has to be on it. */
const TAP = 120;
const POINT = 78;
/** How long a mouse rests on something before its card comes up, unless the race is paused. */
const DWELL = 300;

/**
 *   race     what rules/race.js returned
 *   racers   both of them: { look, name, level, racingStats, passives }
 *   note     where the race belongs, such as 'Heat 2 of 3'
 *   bet      what is on it, or nothing
 */
export default function RaceScreen({ race, racers, note, bet, startSpeed, onDone, onLeave }) {
  const { beats } = race;
  const { index, beat, speed, setSpeed, paused, setPaused, finished, skip } = usePlayback(beats, { startSpeed, hold: holdFor });
  const { frame, top, bottom, course, zoom } = useCourse();
  const light = useMedia(TOUCH);
  useStillness(frame, paused);
  usePageLock(frame);
  const { phone, turned, undecided } = useFullScreen();
  useFullScreenHere();
  const [logOpen, setLogOpen] = useState(false);
  /** What you are reading about, and whether the race goes on after. */
  const [reading, setReading] = useState(null);
  const past = useMemo(() => pastOf(beats), [beats]);
  const { before, since, from } = past[index];

  const told = useRef(false);
  useEffect(() => { if (finished && !told.current) { told.current = true; onDone(speed); } }, [finished, onDone, speed]);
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

  /** One new list for every beat in which somebody goes somewhere, so each starts its own animation. */
  const journeys = useMemo(() => {
    if (!travelTime(beat)) return STILL;
    return [0, 1].map((side) => (side === beat.actor ? [stepOf(before[side].at, before[side].over), stepOf(beat.racers[side].at, beat.racers[side].over)] : null));
  }, [beat, before]);

  /* Pointing. */
  const spotOf = (side) => course.spot(stepOf(beat.racers[side].at, beat.racers[side].over), side);
  const featureSpot = (feature) => course.spot(feature.step, 0.5);
  const nearest = (e, reach) => {
    const box = frame.current.getBoundingClientRect();
    // On its side, the race's left edge is along the top of the screen.
    const [x, y] = (turned ? [e.clientY - box.top, box.right - e.clientX] : [e.clientX - box.left, e.clientY - box.top]).map((n) => n / course.scale);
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

  /** The bubble goes in front of the mount, or behind it when the other one is there. */
  const bubbleWay = (side) => {
    const [me, other] = [spotOf(side), spotOf(1 - side)];
    const ahead = course.tall ? (side ? (me.x > course.width / 2 ? -1 : 1) : me.x > course.width / 2 ? 1 : -1) : me.faces;
    const reach = me.x + ahead * 100;
    const crowded = !course.tall && Math.abs(other.x - reach) < 90 && Math.abs(other.y - me.y) < 110;
    const way = crowded ? -ahead : ahead;
    return me.x + way * 160 < 0 ? 1 : me.x + way * 160 > course.width ? -1 : way;
  };

  const { actor } = beat;
  const pop = popOf(beat);
  const rolling = beat.type === 'ready' || beat.type === 'roll' || beat.type === 'jump';
  const lit = beat.type === 'ready' || beat.type === 'roll' ? beat : beat.type === 'move' && !beat.glide ? since : null;
  const roar = beat.type === 'finish' || beat.type === 'fall' || (beat.type === 'over' && (beat.how === 'tunnel' || beat.at === 100)) ? 'is-roar' : '';

  return (
    <div ref={frame} className={`sq-fight rc-race ${light ? 'is-light' : ''} ${turned ? 'is-turned' : ''} ${roar}`} style={{ '--sp': speed }}>
      {course && (
        <div className="sq-stage" style={{ width: course.width, height: course.height, transform: `scale(${course.scale})`, '--p': course.readouts }} onClick={read} onPointerMove={(e) => { if (e.pointerType === 'mouse') point(nearest(e, POINT)); }} onPointerLeave={() => point(null)}>
          <div className={`sq-layer ${beat.type === 'fall' && !beat.saved ? `sq-shake--${index % 2}` : ''}`}>
            <Course course={course} still={light} />
            {lit && <Reach key={beats.indexOf(lit)} course={course} beat={lit} from={from} />}
            {beat.type === 'jump' && <JumpGlow course={course} at={beat.at} side={actor} />}
            {shown?.feature && <span className="rc-pointed" style={{ left: featureSpot(shown.feature).x, top: featureSpot(shown.feature).y }} />}
            {beat.type === 'over' && beat.how === 'tunnel' && <Mound key={index} course={course} lane={actor} at={beat.at} />}
            <div className="sq-layer rc-racers">
              {racers.map((racer, side) => (
                <Racer
                  key={side} course={course} racer={racer} side={side} state={beat.racers[side]} statuses={statusesOf(beat.racers[side])}
                  step={stepOf(beat.racers[side].at, beat.racers[side].over)} journey={journeys[side]} time={travelTime(beat)} speed={speed}
                  pose={poseOf(beat, side)} acting={actor === side && beat.type !== 'finish'}
                />
              ))}
            </div>
            {beat.type === 'fall' && <Dust key={`fall${index}`} spot={spotOf(actor)} pieces={beat.saved ? 2 : 5} big={1.25} />}
            {beat.type === 'corner' && <Dust key={`corner${index}`} spot={spotOf(actor)} big={beat.lost >= 5 ? 1.2 : 0.8} />}
            {beat.type === 'over' && beat.glide > 0 && <Feathers key={`glide${index}`} spot={spotOf(actor)} />}
          </div>
          {rolling && <RollBubble key={`${beat.type}${index}`} course={course} spot={spotOf(actor)} way={bubbleWay(actor)} beat={beat} index={index} />}
          {pop && <Pop key={`pop${index}`} course={course} spot={spotOf(actor)} high={heightOf(racers[actor].look) + (beat.type === 'over' && beat.how === 'jump' ? 78 : 30)} words={pop} />}
        </div>
      )}

      {beat.type === 'start' && <Countdown />}
      {beat.type === 'finish' && (
        <>
          <Confetti />
          <div className={`sq-round sq-round--end ${beat.winner === 0 ? 'is-win' : 'is-loss'} rc-winner`}><strong>{racers[beat.winner].name} wins</strong></div>
        </>
      )}

      <div ref={top} className="sq-bars sq-bars--top"><div style={{ zoom, '--zoom': zoom }}><TopBar beat={beat} racers={racers} note={note} /></div></div>
      {logOpen && <RaceLog beats={beats} index={index} racers={racers} />}
      <div ref={bottom} className="sq-bars sq-bars--bottom">
        <div style={{ zoom, '--zoom': zoom }}>
          <RaceDock beat={beat} racers={racers} since={since} logOpen={logOpen} onLog={toggleLog} onLeave={onLeave} touch={phone} play={{ paused, onPause: togglePause, speed, onSpeed: setSpeed, onSkip: skip }} />
        </div>
      </div>
      {shown && <HoverCard course={course} at={shown.feature ? featureSpot(shown.feature) : spotOf(shown.side)} reach={shown.feature ? 60 : 84} widest={shown.feature ? 330 : undefined}>{infoOf(shown)}</HoverCard>}
      {reading && <Sheet label={reading.feature ? FEATURE_TEXT[reading.feature.kind](reading.feature).title : racers[reading.side].name} onClose={closeReading} turned={turned} className="sq-sheet--unit">{infoOf(reading)}</Sheet>}
      {undecided && <FullScreenPrompt onChoose={(on) => { chooseFullScreen(on); setPaused(false); }} />}
    </div>
  );
}

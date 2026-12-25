/**
 * Plays a finished race back on a course that fits the screen (course.js), with the bars laid over
 * it at their own size. Nothing here decides anything: it only draws the current frame (frames.js).
 */

import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import FullScreenPrompt from '../../SquadBattler/ui/FullScreenPrompt.jsx';
import Sheet from '../../SquadBattler/ui/Sheet.jsx';
import { chooseFullScreen, useFullScreen, useFullScreenHere } from '../../SquadBattler/ui/fullScreen.js';
import { TOUCH, useMedia } from '../../SquadBattler/ui/media.js';
import { usePageLock } from '../../SquadBattler/ui/usePageLock.js';
import { SPEEDS, usePlayback } from '../../SquadBattler/ui/usePlayback.js';
import { onStage, useStage, useStillness } from '../../SquadBattler/ui/useStage.js';
import { LANES, MOUNT, courseFor, placePlates, sideBySide } from './course.js';
import { announce, popFor, spaceText, statusesOf, wordsFor } from './describe.js';
import { framesOf, holdOf } from './frames.js';
import Course from './Course.jsx';
import Mount from './Mount.jsx';
import RaceIcon from './RaceIcon.jsx';
import Racer from './Racer.jsx';
import { Dock, RaceLog, TopBar } from './RaceHud.jsx';
import { RacerCard, RacerInfo } from './RacerInfo.jsx';
import '../../SquadBattler/ui/fight.css';
import './race.css';

/** A word over a racer for what just happened to it. */
const Pop = memo(function Pop({ course, frame, places }) {
  const pop = popFor(frame);
  if (!pop) return null;
  const { x, y, size } = course.at(places[frame.racer], LANES[frame.racer]);
  const { text, tone, icon } = pop;
  return (
    <div className="rc-pop" style={{ transform: `translate(${x}px, ${y - MOUNT * size * 0.62}px)` }}>
      <span className={`is-${tone} ${frame.type === 'leap' ? 'is-landing' : ''}`}>{icon && <RaceIcon of={icon} />}{text}</span>
    </div>
  );
});

const CONFETTI = ['#f2b632', '#d1483a', '#2f8fe0', '#63ad4a', '#fffaf0'];

function Finish({ frame, racers }) {
  const racer = racers[frame.racer];
  const { title, say } = wordsFor(frame, racers.map((r) => r.name));
  return (
    <div className={`rc-finish rc-finish--${frame.racer === 0 ? 'own' : 'foe'}`}>
      <div className="rc-confetti" aria-hidden="true">{Array.from({ length: 36 }, (_, i) => <i key={i} style={{ '--x': `${(i * 37) % 100}%`, '--c': CONFETTI[i % 5], '--d': `${(i % 9) * 0.09}s`, '--r': `${(i * 67) % 360}deg` }} />)}</div>
      <div className="rc-finish__band" />
      <Mount racer={racer} looks={1} shown={420} className="rc-finish__art" />
      <div className="rc-finish__text"><strong>{title}</strong><span>{say}</span></div>
    </div>
  );
}

/** A pointer this close to a racer's middle, in course units, is meant for it. */
const TAP = 74;
const POINT = 56;
/** How long a mouse rests on a racer before its card comes up, unless the race is paused. */
const DWELL = 300;

/**
 *   race      { beats, racers }: what rules/race.js made, and both racers as the screens know them
 *   onDone    called with the speed once the finish has been seen
 */
export default function RaceScreen({ race, startSpeed, onDone, onLeave, preview }) {
  const { beats, racers } = race;
  const frames = useMemo(() => framesOf(beats), [beats]);
  const { index, beat: frame, speed, setSpeed, paused, setPaused, finished, skip } = usePlayback(frames, { startSpeed, hold: holdOf });
  const { frame: node, top, bottom, stage: course, zoom } = useStage(courseFor);
  const light = useMedia(TOUCH);
  useStillness(node, paused);
  usePageLock(node);
  const { phone, turned, undecided } = useFullScreen();
  useFullScreenHere();
  const [logOpen, setLogOpen] = useState(false);
  /** What the pointer is on: a racer (0 or 1), and a space of the track. */
  const [pointed, setPointed] = useState(null);
  const [space, setSpace] = useState(null);
  /** The racer you are reading about in a sheet, and whether the race goes on after. */
  const [reading, setReading] = useState(null);

  useEffect(() => { if (finished) onDone(speed); }, [finished, onDone, speed]);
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

  const togglePause = useCallback(() => setPaused((p) => !p), [setPaused]);
  const toggleLog = () => { setPaused(!logOpen); setLogOpen(!logOpen); };

  /** Where both are drawn, for every frame. */
  const drawn = useMemo(() => course && frames.map((f) => sideBySide(course, f.places)), [course, frames]);
  const places = drawn?.[index];
  const statuses = useMemo(() => frame.states.map((state, lane) => statusesOf(state, racers[lane].passives)), [frame, racers]);
  const plates = useMemo(() => places && placePlates(course, places.map((space, lane) => ({ space, lane, name: racers[lane].name, tags: statuses[lane].length }))).way, [course, places, racers, statuses]);

  /** The racer under a pointer, or else the space of the track. */
  const under = (e, reach) => {
    const [x, y] = onStage(node.current, course, turned, e);
    const near = places.map((place, lane) => {
      const at = course.at(place, LANES[lane]);
      return { lane, far: Math.hypot(at.x - x, at.y - MOUNT * at.size * 0.45 - y) };
    }).sort((a, b) => a.far - b.far)[0];
    if (near.far <= reach) return { lane: near.lane };
    return { lane: null, space: course.spaceNear(x, y) };
  };
  const dwell = useRef({ lane: null, timer: 0 });
  useEffect(() => () => clearTimeout(dwell.current.timer), []);
  const point = (lane) => {
    if (dwell.current.lane === lane) return;
    clearTimeout(dwell.current.timer);
    if (lane === null || paused || pointed !== null) setPointed(lane);
    dwell.current = { lane, timer: lane !== null && !paused && pointed === null ? setTimeout(() => setPointed(lane), DWELL) : 0 };
  };
  const leave = () => { point(null); setSpace(null); };
  const move = (e) => {
    if (e.pointerType !== 'mouse') return;
    const found = under(e, POINT);
    point(found.lane);
    setSpace(found.lane === null ? found.space : null);
  };
  const tap = (e) => {
    const found = under(e, TAP);
    if (found.lane === null) { setSpace(found.space === space ? null : found.space); return; }
    leave();
    setReading({ lane: found.lane, goOn: !paused });
    setPaused(true);
  };
  const closeReading = () => { if (reading.goOn) setPaused(false); setReading(null); };

  const about = (lane) => ({ racer: racers[lane], lane, state: frame.states[lane], other: frame.states[1 - lane] });

  const { type, beat } = frame;
  const fell = type === 'leap' && beat.result === 'fall';
  const roar = fell || type === 'end' || type === 'final' || (type === 'leap' && beat.need > 10 && beat.result === 'clear') ? 'is-roar' : '';
  const soFar = beats.slice(0, beats.indexOf(beat) + 1);
  const spot = course && space !== null && course.at(space);

  return (
    <div ref={node} className={`sq-fight rc-race ${light ? 'is-light' : ''} ${turned ? 'is-turned' : ''} ${logOpen ? 'is-logged' : ''} ${roar}`} style={{ '--sp': speed }}>
      {course && (
        <div className="sq-stage" style={{ width: course.width, height: course.height, transform: `scale(${course.scale})`, '--p': course.readouts }} onClick={tap} onPointerMove={move} onPointerLeave={leave}>
          <div className={`sq-layer ${fell ? `sq-shake--${index % 2}` : ''}`}>
            <Course course={course} still={light} />
            {spot && <span className="rc-spot" style={{ left: spot.x, top: spot.y, '--s': spot.size }} />}
            {racers.map((racer, lane) => <Racer key={lane} course={course} racer={racer} lane={lane} frame={frame} index={index} at={places[lane]} from={drawn[Math.max(0, index - 1)][lane]} above={plates[lane]} statuses={statuses[lane]} position={frame.states[lane].position} speed={speed} pointed={pointed === lane} light={light} />)}
            <Pop key={index} course={course} frame={frame} places={places} />
          </div>
        </div>
      )}
      {type === 'final' && <div key={index} className="sq-round"><strong>The last turn</strong></div>}
      {type === 'end' && <Finish frame={frame} racers={racers} />}

      <div ref={top} className="sq-bars sq-bars--top"><div style={{ zoom, '--zoom': zoom }}><TopBar frame={frame} racers={racers} /></div></div>
      {logOpen && <RaceLog beats={soFar} racers={racers} />}
      <div ref={bottom} className="sq-bars sq-bars--bottom">
        <div style={{ zoom, '--zoom': zoom }}>
          <Dock frame={frame} racers={racers} logOpen={logOpen} onLog={toggleLog} onLeave={onLeave} touch={phone} play={{ paused, onPause: togglePause, speed, onSpeed: setSpeed, onSkip: skip }} />
        </div>
      </div>
      <p className="rc-spoken" role="status">{announce(frame, racers.map((r) => r.name))}</p>

      {spot && pointed === null && <SpaceCard space={space} spot={spot} course={course} />}
      {pointed !== null && reading === null && course && <RacerCard course={course} at={course.at(places[pointed], LANES[pointed])} {...about(pointed)} />}
      {reading && (
        <Sheet label={racers[reading.lane].name} onClose={closeReading} turned={turned} className="sq-sheet--unit"><RacerInfo {...about(reading.lane)} /></Sheet>
      )}
      {undecided && !preview && <FullScreenPrompt title="Race in full screen?" text="The whole course fits across it, and everything is larger." onChoose={(on) => { chooseFullScreen(on); setPaused(false); }} />}
    </div>
  );
}

/** What the space under the pointer does. */
function SpaceCard({ space, spot, course }) {
  const { title, text, icon } = spaceText(space);
  const wide = course.width * course.scale;
  const x = Math.max(118, Math.min(wide - 118, spot.x * course.scale));
  const over = spot.y > course.centre;
  return (
    <div className={`rc-space ${over ? 'is-over' : ''}`} style={{ left: x, top: (spot.y + (over ? -62 : 62) * spot.size) * course.scale }}>
      <strong><RaceIcon of={icon} />{title}<small>Space {space}</small></strong><p>{text}</p>
    </div>
  );
}

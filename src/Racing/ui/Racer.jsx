/**
 * One mount on the track, with its name above its head and what is on it behind its back. The browser
 * moves it: a journey is one animation along the track (course.js), a point for every space, and how
 * its body moves on the way is a class in race.css.
 */

import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { TRACK } from '../rules/track.js';
import { artOf, drawnFacing, heightOf } from './looks.js';
import Loop from './Loop.jsx';
import { useLoop } from './loops.js';
import RaceIcon from './RaceIcon.jsx';

const place = ({ x, y, size }) => `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${size.toFixed(3)})`;

/** The way there, as a list of places at equal times. */
const wayOf = (course, lane, { from, to }) => {
  const n = Math.max(3, Math.ceil(Math.abs(to - from)));
  return Array.from({ length: n + 1 }, (_, i) => course.spot(from + ((to - from) * i) / n, lane));
};
/** Where along the way it turns to face the other way. */
const turnsOf = (way, drawn) => {
  const last = way.length - 1;
  const frames = [{ offset: 0, transform: `scaleX(${way[0].faces * drawn})` }];
  for (let i = 1; i <= last; i += 1) {
    if (way[i].faces === way[i - 1].faces) continue;
    const at = Math.min(0.999, i / last);
    frames.push({ offset: Math.max(0.001, at - 0.05), transform: `scaleX(${way[i - 1].faces * drawn})` }, { offset: at, transform: `scaleX(${way[i].faces * drawn})` });
  }
  return [...frames, { offset: 1, transform: `scaleX(${way[last].faces * drawn})` }];
};

/** A journey starts when a new one is handed over, and goes on however many beats pass. `arrived` is the last one that ended. */
function useJourney({ course, lane, journey, speed, drawn }) {
  const body = useRef(null);
  const flip = useRef(null);
  const [arrived, setArrived] = useState(null);
  const trip = useRef({ journey: null, moving: [], spent: 0, held: false, over: false });
  const rate = useRef(speed);
  useLayoutEffect(() => {
    const now = trip.current;
    if (now.journey !== journey) Object.assign(now, { journey, spent: 0, held: false, over: false });
    if (!journey || now.over) return undefined;
    const way = wayOf(course, lane, journey);
    const options = { duration: journey.time, easing: journey.ease };
    const moving = [
      body.current.animate(way.map((spot) => ({ transform: place(spot) })), options),
      flip.current.animate(turnsOf(way, drawn), options),
    ];
    // On a screen that changed its size on the way, it goes on from where it was.
    moving.forEach((a) => { a.playbackRate = rate.current; if (now.spent) a.currentTime = now.spent; if (now.held) a.pause(); });
    moving[0].onfinish = () => { now.over = true; setArrived(journey); };
    now.moving = moving;
    return () => {
      Object.assign(now, { spent: moving[0].currentTime ?? 0, held: moving[0].playState === 'paused', moving: [] });
      moving.forEach((a) => a.cancel());
    };
  }, [course, lane, journey, drawn]);
  useEffect(() => {
    rate.current = speed;
    trip.current.moving.forEach((a) => a.updatePlaybackRate(speed));
  }, [speed]);
  return { body, flip, arrived };
}

/** These last as long as the journey does. The others end by themselves. */
const ON_THE_WAY = new Set(['gallop', 'glide', 'leap', 'tunnel']);

/** What is worn on the body: stars, sparks, wind. */
function Aura({ slowed, charged, strides, pose, n, speed, light }) {
  return (
    <>
      {slowed && <span className="sq-stars rc-stars">{[0, 1, 2].map((i) => <svg key={i} viewBox="0 0 24 24" width="24" height="24"><path d="m12 1.500 3.200 6.900 7.500.9-5.600 5.100 1.500 7.500-6.600-3.800-6.600 3.800 1.500-7.500-5.600-5.100 7.500-.9Z" fill="currentColor" /></svg>)}</span>}
      {charged && <span className="rc-sparks">{[0, 1, 2, 3].map((i) => <RaceIcon key={i} of="super_charged" size={20} />)}</span>}
      {strides > 0 && pose === 'gallop' && <span className="rc-wind">{[0, 1, 2].map((i) => <Loop key={i} of="wind" n={n} speed={speed} late={i / 3} />)}</span>}
      {pose === 'gallop' && <span className="rc-hooves">{(light ? [0, 1] : [0, 1, 2]).map((i) => <Loop key={i} of="hoof" n={n} speed={speed} late={i / 3} />)}</span>}
    </>
  );
}

/**
 *   now       its pose, its journey, where it stands and what is on it (scenes.js)
 *   below     its name goes under its feet (nameBelow in course.js)
 *   light     this is a phone (loops.js)
 */
function Racer({ course, racer, side, now, speed, below, acting, light }) {
  const lane = side;
  const { step, at, journey, statuses, slowed, charged, strides } = now;
  const drawn = drawnFacing(racer.look);
  const { body, flip, arrived } = useJourney({ course, lane, journey, speed, drawn });
  const pose = ON_THE_WAY.has(now.pose) && arrived === journey ? 'idle' : now.pose;
  const shape = useRef(null);
  useLoop(shape, pose, { n: drawn, speed, light });
  const spot = course.spot(step, lane);
  const high = heightOf(racer.look);
  return (
    <div ref={body} className={`rc-racer rc-racer--${side ? 'foe' : 'own'} is-${pose} ${acting ? 'is-acting' : ''} ${below ? 'is-below' : ''}`} style={{ transform: place(spot), zIndex: Math.round(spot.y), '--high': `${high}px`, '--away': -spot.faces, '--time': `${journey?.time ?? 0}ms` }}>
      <span className="rc-racer__shadow" />
      <span className="rc-racer__ring" />
      <div ref={flip} className="rc-racer__flip" style={{ transform: `scaleX(${spot.faces * drawn})`, '--n': drawn }}>
        <div ref={shape} className="rc-racer__body"><img src={artOf(racer.look, high * course.scale * 1.15)} alt="" draggable={false} style={{ height: high }} /></div>
        <Aura slowed={slowed} charged={charged} strides={strides} pose={pose} n={drawn} speed={speed} light={light} />
      </div>
      {statuses.length > 0 && (
        <span className={`rc-tags ${spot.faces > 0 ? 'is-left' : 'is-right'}`}>
          {statuses.map(({ id, icon, hex, good, amount }) => <span key={id} className={`sq-tag ${good ? 'is-good' : ''}`} style={{ '--s': hex }}><RaceIcon of={icon} />{amount && <b>{amount}</b>}</span>)}
        </span>
      )}
      <span className="rc-plate" style={{ '--p': course.readouts, maxWidth: course.plate }}><b>{racer.name}</b><i>{Math.min(at, TRACK.length)}</i></span>
    </div>
  );
}

export default memo(Racer);

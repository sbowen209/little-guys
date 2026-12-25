/**
 * One mount on the track, with its name above its head and what is on it behind its back. The browser
 * moves it: a journey is one animation along the track (course.js), a point for every space, and how
 * its body moves on the way is a class in race.css.
 */

import { memo, useEffect, useLayoutEffect, useRef } from 'react';
import { TRACK } from '../rules/track.js';
import { artOf, drawnFacing, heightOf } from './looks.js';
import RaceIcon from './RaceIcon.jsx';

const place = ({ x, y, size }) => `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${size.toFixed(3)})`;

/** The way there, as a list of places at equal times. */
const wayOf = (course, lane, [from, to]) => {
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

function useJourney({ course, lane, journey, time, speed, drawn }) {
  const body = useRef(null);
  const flip = useRef(null);
  const moving = useRef([]);
  // A journey starts when a new one is handed over; `speed` can change on the way.
  const rate = useRef(speed);
  useLayoutEffect(() => {
    if (!journey) return undefined;
    const way = wayOf(course, lane, journey);
    const options = { duration: time };
    moving.current = [
      body.current.animate(way.map((spot) => ({ transform: place(spot) })), options),
      flip.current.animate(turnsOf(way, drawn), options),
    ];
    moving.current.forEach((a) => { a.playbackRate = rate.current; });
    return () => { moving.current.forEach((a) => a.cancel()); moving.current = []; };
  }, [course, lane, journey, time, drawn]);
  useEffect(() => {
    rate.current = speed;
    moving.current.forEach((a) => a.updatePlaybackRate(speed));
  }, [speed]);
  return { body, flip };
}

/** What is worn on the body: stars, sparks, wind. */
function Aura({ state, pose }) {
  return (
    <>
      {state.slowed && <span className="sq-stars rc-stars">{[0, 1, 2].map((i) => <svg key={i} viewBox="0 0 24 24" width="24" height="24"><path d="m12 1.500 3.200 6.900 7.500.9-5.600 5.100 1.500 7.500-6.600-3.800-6.600 3.800 1.500-7.500-5.600-5.100 7.500-.9Z" fill="currentColor" /></svg>)}</span>}
      {state.charged && <span className="rc-sparks">{[0, 1, 2, 3].map((i) => <RaceIcon key={i} of="super_charged" size={20} />)}</span>}
      {(state.strides > 0 && pose === 'gallop') && <span className="rc-wind"><i /><i /><i /></span>}
      {pose === 'gallop' && <span className="rc-hooves"><i /><i /><i /></span>}
    </>
  );
}

/**
 *   step      where it stands when nothing is moving (course.js)
 *   journey   [from, to] in steps, or null. A new one is a new array
 *   pose      a class in race.css
 *   statuses  what is on it (describe.js)
 *   below     its name goes under its feet (nameBelow in course.js)
 */
function Racer({ course, racer, side, step, journey, time, speed, pose, state, statuses, below, acting }) {
  const lane = side;
  const drawn = drawnFacing(racer.look);
  const { body, flip } = useJourney({ course, lane, journey, time, speed, drawn });
  const spot = course.spot(step, lane);
  const high = heightOf(racer.look);
  return (
    <div ref={body} className={`rc-racer rc-racer--${side ? 'foe' : 'own'} is-${pose} ${acting ? 'is-acting' : ''} ${below ? 'is-below' : ''}`} style={{ transform: place(spot), zIndex: Math.round(spot.y), '--high': `${high}px`, '--away': -spot.faces }}>
      <span className="rc-racer__shadow" />
      <span className="rc-racer__ring" />
      <div ref={flip} className="rc-racer__flip" style={{ transform: `scaleX(${spot.faces * drawn})`, '--n': drawn }}>
        <div className="rc-racer__body"><img src={artOf(racer.look, high * course.scale * 1.15)} alt="" draggable={false} style={{ height: high }} /></div>
        <Aura state={state} pose={pose} />
      </div>
      {statuses.length > 0 && (
        <span className={`rc-tags ${spot.faces > 0 ? 'is-left' : 'is-right'}`}>
          {statuses.map(({ id, icon, hex, good, amount }) => <span key={id} className={`sq-tag ${good ? 'is-good' : ''}`} style={{ '--s': hex }}><RaceIcon of={icon} />{amount && <b>{amount}</b>}</span>)}
        </span>
      )}
      <span className="rc-plate" style={{ '--p': course.readouts, maxWidth: course.plate }}><b>{racer.name}</b><i>{Math.min(state.at, TRACK.length)}</i></span>
    </div>
  );
}

export default memo(Racer);

/**
 * One racer on the course. It stands where React puts it, and a run plays from where it was: the
 * browser moves it along the track by itself, so nothing is drawn again on the way.
 */

import { memo, useEffect, useLayoutEffect, useRef } from 'react';
import { LANES, MOUNT, boxesOf } from './course.js';
import { runTime } from './frames.js';
import Mount from './Mount.jsx';
import RaceIcon from './RaceIcon.jsx';

const SIDE = ['own', 'foe'];
const between = (from, to, share) => from + (to - from) * share;

/** Where everything about a racer is on one space. */
const poseAt = (course, racer, lane, space, above) => {
  const { x, y, size } = course.at(space, LANES[lane]);
  return { x, y, size, looks: course.looks(space), ...boxesOf(course, { space, lane, name: racer.name }, above) };
};
const spot = ({ x, y }) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
const sized = ({ size, looks }) => `scale(${(size * looks).toFixed(3)}, ${size.toFixed(3)})`;
const plated = ({ dx, dy }) => `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;

/** How a run gathers and loses speed. One that ends at a hedge does not slow down for it. */
const EASE = { jump: 'cubic-bezier(.35,.1,.8,.95)', finish: 'cubic-bezier(.4,.05,.9,.95)', turn: 'cubic-bezier(.3,.1,.45,1)' };
const USUAL = 'cubic-bezier(.3,.1,.35,1)';
/** The time a leap takes at 1x. */
const LEAP = 640;

/**
 *   frame, index   what is on screen now (frames.js)
 *   at, from       where it is drawn, and where it was drawn before this frame
 *   above          whether its name is over its head
 *   statuses       what is on it (describe.js)
 */
function Racer({ course, racer, lane, frame, index, at, from, above, statuses, position, speed, pointed, light }) {
  const group = useRef(null);
  const size = useRef(null);
  const plate = useRef(null);
  const count = useRef(null);
  const moving = useRef([]);
  const before = useRef(above);
  const mine = frame.racer === lane;
  const moves = mine && from !== at && (frame.type === 'run' || frame.type === 'leap');
  const pose = poseAt(course, racer, lane, at, above);

  useLayoutEffect(() => {
    const was = before.current;
    before.current = above;
    if (!moves) return undefined;
    const steps = Math.max(2, Math.ceil(Math.abs(at - from) * 1.5));
    const poses = Array.from({ length: steps + 1 }, (_, i) => {
      const space = between(from, at, i / steps);
      const now = poseAt(course, racer, lane, space, above);
      // The name changes places on the first stretch.
      const old = poseAt(course, racer, lane, space, was);
      return { ...now, dy: between(old.dy, now.dy, Math.min(1, (i / steps) * 3)) };
    });
    const timing = frame.type === 'run'
      ? { duration: runTime(frame), easing: EASE[frame.beat.ends] ?? USUAL }
      : { duration: LEAP, easing: 'cubic-bezier(.3,.3,.6,1)' };
    const all = [[group, spot], [size, sized], [plate, plated]].map(([node, draw]) => node.current.animate(poses.map((p) => ({ transform: draw(p) })), timing));
    moving.current = all;
    // The number on its name counts along.
    let tick = 0;
    const [start, end] = [frame.beat.from ?? position, position];
    const counting = () => {
      const share = all[0].effect.getComputedTiming().progress;
      if (share === null || !count.current) return;
      count.current.textContent = Math.round(between(start, end, share));
      tick = requestAnimationFrame(counting);
    };
    if (frame.type === 'run') counting();
    all[0].onfinish = () => { if (count.current) count.current.textContent = position; };
    const node = count.current;
    return () => { cancelAnimationFrame(tick); all.forEach((a) => a.cancel()); moving.current = []; if (node) node.textContent = position; };
    // A frame is played once, when it comes up, or again when the screen changes shape.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, course]);
  useEffect(() => { moving.current.forEach((a) => a.updatePlaybackRate(speed)); }, [speed, index, course]);

  const { type, beat } = frame;
  const does = !mine ? 'idle'
    : type === 'run' ? 'run'
      : type === 'leap' ? { clear: 'leap', tunnel: 'duck', fall: 'fall', steady: 'stumble' }[beat.result]
        : type === 'stop' && frame.skid ? 'skid'
          : type === 'end' ? 'win' : type === 'roll' || type === 'jump' ? 'ready' : 'idle';

  return (
    <div ref={group} className={`rc-racer rc-racer--${SIDE[lane]} ${mine ? 'is-acting' : ''} ${moves ? 'is-moving' : ''} ${pointed ? 'is-pointed' : ''}`} style={{ transform: spot(pose), zIndex: Math.round(pose.y) + 1 }}>
      <div ref={size} className="rc-racer__size" style={{ transform: sized(pose) }}>
        <span className="rc-racer__ring" />
        <span className="rc-racer__shadow" />
        {['run', 'skid', 'fall', 'duck'].includes(does) && <span key={`dust ${index}`} className={`rc-dust rc-dust--${does === 'duck' ? 'fall is-early' : does}`}>{Array.from({ length: light ? 3 : 6 }, (_, i) => <i key={i} />)}</span>}
        <div key={does === 'idle' || does === 'ready' ? does : index} className={`rc-racer__body is-${does}`}><Mount racer={racer} shown={MOUNT * course.scale} className="rc-racer__art" /></div>
        {statuses.some((s) => s.id === 'dazed') && does !== 'fall' && <span className="rc-stars"><i /><i /><i /></span>}
      </div>
      <div ref={plate} className="rc-plate" style={{ transform: plated(pose) }}>
        <div className={`rc-plate__box ${pose.tagsRight ? 'has-right' : 'has-left'}`}>
          <span className="rc-plate__name"><b>{racer.name}</b><span ref={count}>{position}</span></span>
          {statuses.length > 0 && (
            <span className="rc-plate__tags">
              {statuses.map(({ id, good, amount }) => <span key={id} className={`rc-tag ${good ? 'is-good' : 'is-bad'}`}><RaceIcon of={id} />{amount && <b>+{amount}</b>}</span>)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default memo(Racer);

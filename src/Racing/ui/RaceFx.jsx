/** What lights up on the track and what flies and flashes over it. Styles are in race.css. */

import { Fragment, memo } from 'react';
import { JUMP_ROOM, bandOf, jumpStep, pathOf, reachOf, spotOf, stepOf } from './course.js';
import { bubbleScale, bubbleSpot } from './bubble.js';
import { STATS, popOf } from './describe.js';
import { mostOf, travelTime } from './timing.js';
import Die from './Die.jsx';
import Loop from './Loop.jsx';
import RaceIcon from './RaceIcon.jsx';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const total = (plus) => plus.reduce((n, [, amount]) => n + amount, 0);

/* ── ON THE GROUND ───────────────────────────────────────────────── */

const EDGE = 34;
/** Something drawn on part of one lane. Only that part of the screen is drawn for it. */
function Patch({ course, lane, from, to, className, children }) {
  const points = [-0.5, 0.5].flatMap((t) => course.line(from, to, lane + t));
  const [xs, ys] = [points.map((p) => p.x), points.map((p) => p.y)];
  const [left, top] = [Math.min(...xs) - EDGE, Math.min(...ys) - EDGE].map(Math.floor);
  const [width, height] = [Math.max(...xs) + EDGE - left, Math.max(...ys) + EDGE - top].map(Math.ceil);
  return <svg className={`rc-reach rc-reach--${lane ? 'foe' : 'own'} ${className}`} style={{ left, top, width, height }} viewBox={`${left} ${top} ${width} ${height}`} aria-hidden="true">{children}</svg>;
}

/** Lights the spaces a roll can reach, and once the dice have landed those it does. `roll` is null until it is made. */
export const Reach = memo(function Reach({ course, ready, roll, from }) {
  const lane = ready.actor;
  const start = stepOf(from.at, from.over) + 1;
  const band = (to) => bandOf(course, start, to + 0.5, lane - 0.4, lane + 0.4);
  const open = reachOf(from, mostOf(ready));
  const set = roll && reachOf(from, roll.spaces);
  const end = set && course.spot(set.to, lane);
  return (
    <Patch course={course} lane={lane} from={start} to={open.to + 0.5} className={roll ? 'is-rolled' : ''}>
      <path className="rc-reach__open" d={band(open.to)} />
      {set && <g className="rc-reach__set"><path d={band(set.to)} />{!set.next && <ellipse cx={end.x} cy={end.y} rx={26 * end.size} ry={13 * end.size} />}</g>}
    </Patch>
  );
});

/** A ring round the jump that is being jumped. */
export const JumpGlow = memo(function JumpGlow({ course, at, side }) {
  const u = jumpStep(at);
  const [from, to] = [u - JUMP_ROOM / 2, u + JUMP_ROOM / 2];
  return (
    <Patch course={course} lane={side} from={from} to={to} className="is-jump">
      <path d={bandOf(course, from, to, side - 0.46, side + 0.46)} />
      <path d={pathOf(course.line(u, u + 0.01, side))} />
    </Patch>
  );
});

/* ── OVER A MOUNT ────────────────────────────────────────────────── */

/** Numbers that run past and stop at the last one. The others are always the same, so nothing jumps when it is drawn again. */
function Spin({ to, sides, seed }) {
  const shown = [...range(6).map((i) => ((seed * 7 + i * 11 + i * i * 3) % sides) + 1), to];
  return <span className="rc-spin" style={{ '--n': shown.length - 1 }}><span>{shown.map((n, i) => <i key={i}>{n}</i>)}</span></span>;
}

/** One thing until the dice have landed, and another after. */
export const Landing = ({ before, after }) => <span className="rc-landing"><span aria-hidden="true">{before}</span><span>{after}</span></span>;

/**
 * What a mount rolls, next to it: one bubble from the moment it takes the die until it is off.
 * `throwing` is in scenes.js. The place is from where both stood then, so it stays when one sets off.
 */
export const RollBubble = memo(function RollBubble({ course, throwing, speed }) {
  const { key, beat, landed, leaving, racers } = throwing;
  const { throw: { stat, sides, plus, twice }, rolls, value, actor } = beat;
  const at = bubbleSpot(course, spotOf(course, racers[actor], actor), spotOf(course, racers[1 - actor], 1 - actor));
  const bonus = total(plus);
  const best = rolls ? rolls.indexOf(Math.max(...rolls)) : 0;
  const late = beat.type === 'jump' ? (beat.cleared ? 'is-good' : 'is-bad') : beat.halved ? 'is-bad' : '';
  const most = `up to ${mostOf(beat)}${beat.halved ? ', halved' : ''}`;
  const sum = beat.halved ? `${value} halved${rolls?.length > 1 ? ` to ${beat.spaces}` : ''}` : bonus ? `${value - bonus} + ${bonus}` : 'spaces';
  return (
    <div className={`rc-bubble rc-bubble--${actor ? 'foe' : 'own'} ${leaving ? 'is-leaving' : ''}`} style={{ left: at.x, top: at.y, '--k': bubbleScale(course.readouts) }}>
      <span className="rc-bubble__stat" style={{ '--stat': STATS[stat].hex }}><RaceIcon of={stat} /> {STATS[stat].label}</span>
      {landed ? (
        <strong key="landed" className={late}>
          {rolls.length > 1
            ? rolls.map((n, i) => <Fragment key={i}><span className={i === best ? 'is-kept' : 'is-lost'}><Spin to={n} sides={sides + bonus} seed={key + i * 5} /></span></Fragment>)
            : <Spin to={beat.type === 'jump' ? value : beat.spaces} sides={sides + bonus} seed={key} />}
        </strong>
      ) : <Loop key="thrown" as="strong" of="shake" speed={speed} className="rc-bubble__dice"><Die stat={stat} sides={sides} />{twice.length > 0 && <Die stat={stat} sides={sides} />}</Loop>}
      <span className="rc-bubble__under">{beat.type === 'jump' ? `needs ${beat.need}` : landed ? <Landing before={most} after={sum} /> : most}</span>
    </div>
  );
});

/** Words that rise from a mount in a beat, if it has any. `high` is how tall the mount is. */
export const Pop = memo(function Pop({ course, beat, high: tall }) {
  const words = popOf(beat);
  const spot = spotOf(course, beat.racers[beat.actor], beat.actor);
  const high = tall + (beat.type === 'over' && beat.how === 'jump' ? 78 : 30);
  return (
    <div className="rc-pop" style={{ left: spot.x, top: spot.y - high * spot.size, '--p': course.readouts }}>
      {words.map(([text, tone]) => <span key={text} className={tone && `is-${tone}`}>{text}</span>)}
    </div>
  );
});

/** Dust, and the pieces of a jump that did not hold. */
function Dust({ spot, pieces = 0, big = 1 }) {
  return (
    <div className="rc-burst" style={{ left: spot.x, top: spot.y, '--k': big * spot.size }}>
      {range(7).map((i) => <i key={i} className="rc-burst__dust" style={{ '--out': `${(i - 3) * 26}px`, '--up': `${-12 - ((i * 13) % 26)}px`, '--late': `${(i % 3) * 0.05}s` }} />)}
      {range(pieces).map((i) => <i key={i} className="rc-burst__log" style={{ '--out': `${(i - (pieces - 1) / 2) * 44}px`, '--up': `${-60 - ((i * 29) % 50)}px`, '--spin': `${(i % 2 ? -1 : 1) * (190 + i * 60)}deg` }} />)}
    </div>
  );
}

/** Earth that moves along while something passes below it. */
function Mound({ course, lane, at, time }) {
  const [from, to] = [course.spot(stepOf(at, false), lane), course.spot(stepOf(at, true), lane)];
  return <div className="rc-mound" style={{ left: from.x, top: from.y, '--dx': `${to.x - from.x}px`, '--dy': `${to.y - from.y}px`, '--k': from.size, '--time': `${time}ms` }}><i /><i /><i /></div>;
}

function Feathers({ spot }) {
  return <div className="rc-burst" style={{ left: spot.x, top: spot.y - 80 * spot.size, '--k': spot.size }}>{range(8).map((i) => <i key={i} className="rc-burst__feather" style={{ '--out': `${(i - 3.5) * 21}px`, '--up': `${34 + ((i * 17) % 40)}px`, '--spin': `${(i - 4) * 34}deg`, '--late': `${(i % 4) * 0.07}s` }} />)}</div>;
}

/** What a leap, a fall or a skid throws up. It ends by itself, so it can stay while the race goes on. */
export const Burst = memo(function Burst({ course, beat }) {
  const { type, actor, at } = beat;
  const spot = spotOf(course, beat.racers[actor], actor);
  if (type === 'fall') return <Dust spot={spot} pieces={beat.saved ? 2 : 5} big={1.25} />;
  if (type === 'corner') return <Dust spot={spot} big={beat.lost >= 5 ? 1.2 : 0.8} />;
  return <>{beat.how === 'tunnel' && <Mound course={course} lane={actor} at={at} time={travelTime(beat)} />}{beat.glide > 0 && <Feathers spot={spot} />}</>;
});

const PAPERS = ['#f2b632', '#2f8fe0', '#e0523c', '#fffaf0', '#46a35e', '#9b5de5'];
export const Confetti = memo(function Confetti() {
  return <div className="rc-confetti" aria-hidden="true">{range(44).map((i) => <i key={i} style={{ left: `${(i * 37) % 101}%`, background: PAPERS[i % 6], '--late': `${((i * 7) % 12) * 0.07}s`, '--drift': `${((i * 53) % 160) - 80}px`, '--spin': `${360 + ((i * 97) % 720)}deg` }} />)}</div>;
});

/** 3, 2, 1, Go. */
export const Countdown = () => <div className="rc-count" aria-hidden="true">{['3', '2', '1', 'Go!'].map((n, i) => <strong key={n} style={{ '--i': i }}>{n}</strong>)}</div>;

export const StatusTag = ({ status }) => <span className={`sq-tag ${status.good ? 'is-good' : ''}`} style={{ '--s': status.hex }}><RaceIcon of={status.icon} />{status.amount && <b>{status.amount}</b>}</span>;

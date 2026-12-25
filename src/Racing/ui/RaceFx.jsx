/** What lights up on the track and what flies and flashes over it. Styles are in race.css. */

import { Fragment, memo } from 'react';
import { JUMP_ROOM, bandOf, jumpStep, pathOf, reachOf, stepOf } from './course.js';
import { STATS } from './describe.js';
import RaceIcon from './RaceIcon.jsx';
import StatusIcon from '../../SquadBattler/ui/StatusIcon.jsx';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const total = (plus) => plus.reduce((n, [, amount]) => n + amount, 0);

/* ── ON THE GROUND ───────────────────────────────────────────────── */

/** The most spaces a mount can move with the roll it is about to make. */
const farthest = ({ throw: { sides, plus }, halved }) => { const most = sides + total(plus); return halved ? Math.max(1, Math.floor(most / 2)) : most; };

/** Lights the spaces a roll can reach, then those it does. */
export const Reach = memo(function Reach({ course, beat, from }) {
  const lane = beat.actor;
  const side = lane ? 'foe' : 'own';
  const { to, next } = reachOf(from, beat.type === 'ready' ? farthest(beat) : beat.spaces);
  const end = course.spot(to, lane);
  return (
    <svg className={`rc-reach rc-reach--${side} ${beat.type === 'ready' ? 'is-open' : 'is-set'}`} viewBox={`0 0 ${course.width} ${course.height}`} aria-hidden="true">
      <path d={bandOf(course, stepOf(from.at, from.over) + 1, to + 0.5, lane - 0.4, lane + 0.4)} />
      {beat.type !== 'ready' && !next && <ellipse cx={end.x} cy={end.y} rx={26 * end.size} ry={13 * end.size} />}
    </svg>
  );
});

/** A ring round the jump that is being jumped. */
export function JumpGlow({ course, at, side }) {
  const u = jumpStep(at);
  return (
    <svg className={`rc-reach rc-reach--${side ? 'foe' : 'own'} is-jump`} viewBox={`0 0 ${course.width} ${course.height}`} aria-hidden="true">
      <path d={bandOf(course, u - JUMP_ROOM / 2, u + JUMP_ROOM / 2, side - 0.46, side + 0.46)} />
      <path d={pathOf(course.line(u, u + 0.01, side))} />
    </svg>
  );
}

/* ── OVER A MOUNT ────────────────────────────────────────────────── */

/** Numbers that run past and stop at the last one. The others are always the same, so nothing jumps when it is drawn again. */
function Spin({ to, sides, seed }) {
  const shown = [...range(6).map((i) => ((seed * 7 + i * 11 + i * i * 3) % sides) + 1), to];
  return <span className="rc-spin" style={{ '--n': shown.length - 1 }}><span>{shown.map((n, i) => <i key={i}>{n}</i>)}</span></span>;
}

/**
 * What a mount rolls, in front of it. \`spot\` is where it stands, and \`way\` is 1 to show it on the
 * right and -1 on the left.
 */
export function RollBubble({ course, spot, way, beat, index }) {
  const { throw: { stat, sides, plus }, rolls, value } = beat;
  const bonus = total(plus);
  const ready = beat.type === 'ready';
  const best = rolls ? rolls.indexOf(Math.max(...rolls)) : 0;
  const late = beat.type === 'jump' ? (beat.cleared ? 'is-good' : 'is-bad') : beat.halved ? 'is-bad' : '';
  const under = beat.type === 'jump' ? `needs ${beat.need}` : ready ? (beat.halved ? `up to ${farthest(beat)}, halved` : `up to ${sides + bonus}`) : beat.halved ? `${value} halved${rolls.length > 1 ? ` to ${beat.spaces}` : ''}` : bonus ? `${value - bonus} + ${bonus}` : 'spaces';
  return (
    <div className={`rc-bubble rc-bubble--${beat.actor ? 'foe' : 'own'} ${ready ? 'is-ready' : ''}`} style={{ left: spot.x + way * 110 * spot.size, top: spot.y - 70 * spot.size, '--p': course.readouts }}>
      <span className="rc-bubble__stat"><RaceIcon of={stat} /> {STATS[stat].label}</span>
      {ready ? <strong className="rc-bubble__dice"><RaceIcon of="dice" />{beat.throw.twice.length > 0 && <RaceIcon of="dice" />}</strong> : (
        <strong className={late}>
          {rolls.length > 1
            ? rolls.map((n, i) => <Fragment key={i}><span className={i === best ? 'is-kept' : 'is-lost'}><Spin to={n} sides={sides + bonus} seed={index + i * 5} /></span></Fragment>)
            : <Spin to={beat.type === 'jump' ? value : beat.spaces} sides={sides + bonus} seed={index} />}
        </strong>
      )}
      <span className="rc-bubble__under">{under}</span>
    </div>
  );
}

/** Words that rise from a mount: [[words, tone]]. */
export function Pop({ course, spot, high, words }) {
  return (
    <div className="rc-pop" style={{ left: spot.x, top: spot.y - high * spot.size, '--p': course.readouts }}>
      {words.map(([text, tone]) => <span key={text} className={tone && `is-${tone}`}>{text}</span>)}
    </div>
  );
}

/** Dust, and the pieces of a jump that did not hold. */
export function Dust({ spot, pieces = 0, big = 1 }) {
  return (
    <div className="rc-burst" style={{ left: spot.x, top: spot.y, '--k': big * spot.size }}>
      {range(7).map((i) => <i key={i} className="rc-burst__dust" style={{ '--out': `${(i - 3) * 26}px`, '--up': `${-12 - ((i * 13) % 26)}px`, '--late': `${(i % 3) * 0.05}s` }} />)}
      {range(pieces).map((i) => <i key={i} className="rc-burst__log" style={{ '--out': `${(i - (pieces - 1) / 2) * 44}px`, '--up': `${-60 - ((i * 29) % 50)}px`, '--spin': `${(i % 2 ? -1 : 1) * (190 + i * 60)}deg` }} />)}
    </div>
  );
}

/** Earth that moves along while something passes below it. */
export function Mound({ course, lane, at }) {
  const [from, to] = [course.spot(stepOf(at, false), lane), course.spot(stepOf(at, true), lane)];
  return <div className="rc-mound" style={{ left: from.x, top: from.y, '--dx': `${to.x - from.x}px`, '--dy': `${to.y - from.y}px`, '--k': from.size }}><i /><i /><i /></div>;
}

export function Feathers({ spot }) {
  return <div className="rc-burst" style={{ left: spot.x, top: spot.y - 80 * spot.size, '--k': spot.size }}>{range(8).map((i) => <i key={i} className="rc-burst__feather" style={{ '--out': `${(i - 3.5) * 21}px`, '--up': `${34 + ((i * 17) % 40)}px`, '--spin': `${(i - 4) * 34}deg`, '--late': `${(i % 4) * 0.07}s` }} />)}</div>;
}

const PAPERS = ['#f2b632', '#2f8fe0', '#e0523c', '#fffaf0', '#46a35e', '#9b5de5'];
export const Confetti = memo(function Confetti() {
  return <div className="rc-confetti" aria-hidden="true">{range(44).map((i) => <i key={i} style={{ left: `${(i * 37) % 101}%`, background: PAPERS[i % 6], '--late': `${((i * 7) % 12) * 0.07}s`, '--drift': `${((i * 53) % 160) - 80}px`, '--spin': `${360 + ((i * 97) % 720)}deg` }} />)}</div>;
});

/** 3, 2, 1, Go. */
export const Countdown = () => <div className="rc-count" aria-hidden="true">{['3', '2', '1', 'Go!'].map((n, i) => <strong key={n} style={{ '--i': i }}>{n}</strong>)}</div>;

export const StatusTag = ({ status }) => <span className={`sq-tag ${status.good ? 'is-good' : ''}`} style={{ '--s': status.hex }}><StatusIcon of={status.icon} />{status.amount && <b>{status.amount}</b>}</span>;

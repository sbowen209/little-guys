/** The bars over a race: both racers and how far they are, what is happening now, the log and the controls. */

import { memo, useEffect, useRef } from 'react';
import FullScreenButton from '../../SquadBattler/ui/FullScreenButton.jsx';
import { SPEEDS } from '../../SquadBattler/ui/usePlayback.js';
import { TRACK } from '../rules/track.js';
import { STATS, logOf, wordsFor } from './describe.js';
import { leadOf, progress, runTime } from './frames.js';
import Mount from './Mount.jsx';
import RaceIcon from './RaceIcon.jsx';

const SIDE = ['own', 'foe'];
const share = (space) => `${(space / TRACK.length) * 100}%`;

/** How far a racer is, on the whole race laid out straight: its turns are shaded and its jumps marked. */
function Distance({ state, name, time }) {
  return (
    <div className="sq-total rc-total" role="img" aria-label={`${name}: space ${state.position} of ${TRACK.length}`} style={{ '--run': `${time}ms` }}>
      <span className="sq-total__fill" style={{ transform: `scaleX(${progress(state)})` }} />
      {TRACK.turns.map(({ start, end }) => <i key={start} className="rc-total__turn" style={{ '--at': share(start), '--long': share(end - start) }} />)}
      {Object.keys(TRACK.jumps).map((space) => <i key={space} className="rc-total__jump" style={{ '--at': share(space) }} />)}
    </div>
  );
}

/** `ahead` is by how much it leads, or 0. Small screens show it here, and larger ones below the medal. */
const SidePanel = memo(function SidePanel({ lane, racer, state, acting, ahead, time }) {
  return (
    <div className={`sq-side-panel sq-side-panel--${SIDE[lane]} rc-side ${acting ? 'is-acting' : ''}`}>
      <div className="sq-side-panel__main">
        <div className="sq-side-panel__name"><strong>{racer.name}</strong><span>{state.position}<small> of {TRACK.length}</small>{ahead > 0 && <em className="rc-ahead" title="In the lead">+{ahead}</em>}</span></div>
        <Distance state={state} name={racer.name} time={time} />
      </div>
      <div className="sq-side-panel__faces"><span className={`sq-face sq-face--${SIDE[lane]} ${acting ? 'is-acting' : ''}`}><Mount racer={racer} looks={lane === 0 ? 1 : -1} /></span></div>
    </div>
  );
});

export function TopBar({ frame, racers }) {
  const { leader, by } = leadOf(frame.states);
  const time = frame.type === 'run' ? runTime(frame) : 200;
  return (
    <div className="sq-hud rc-hud">
      {racers.map((racer, lane) => <SidePanel key={lane} lane={lane} racer={racer} state={frame.states[lane]} acting={frame.racer === lane && frame.type !== 'end'} ahead={leader === lane ? by : 0} time={time} />)}
      <div className="sq-medal" style={{ '--near': 0 }}><span>Round</span><strong>{frame.round}</strong></div>
      {frame.type !== 'end' && frame.type !== 'final' && (
        <div className="sq-signs"><span className={`rc-lead ${leader === null ? '' : `rc-lead--${SIDE[leader]}`}`}>{leader === null ? 'Level' : <><b>{racers[leader].name}</b> leads by {by}</>}</span></div>
      )}
    </div>
  );
}

/** One die as it fell. `out` is the lower of two with Advantage. */
function Die({ value, sides, stat, out, best }) {
  return (
    <span className={`rc-die rc-die--${stat} ${out ? 'is-out' : ''} ${best ? 'is-best' : ''}`}>
      <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2.500 43 13.300v21.400L24 45.500 5 34.700V13.300Z" /><path d="M24 2.500v10M43 13.300l-7.500 5M43 34.700l-7-3M24 45.500V34M5 34.700l7-3M5 13.300l7.500 5M24 12.500l11.500 5.800L36 31.700 24 34l-12-2.300.5-13.400Z" className="rc-die__edges" /></svg>
      <b>{value}</b>
      <small>d{sides}</small>
    </span>
  );
}

/** The dice of a frame, thrown again only when they are new. */
function Dice({ frame }) {
  const { type, beat, roll } = frame;
  if (type === 'rolloff') return <span className="rc-dice" key="off">{beat.rolls.map((value, i) => <Die key={i} value={value} sides={beat.jumps[i]} stat="jump" out={beat.racer !== null && beat.racer !== i} />)}</span>;
  if (!roll?.rolls || !['roll', 'run', 'stop', 'jump', 'leap'].includes(type)) return null;
  // Under a hedge there is nothing to roll.
  if (type === 'leap' && beat.result === 'tunnel') return null;
  const kept = roll.rolls.indexOf(roll.best);
  const extra = roll.bonuses.reduce((sum, b) => sum + b.amount, 0);
  const stat = roll.type === 'jump' ? 'jump' : roll.stat;
  /** The highest it could be, and it was enough. */
  const best = roll.best - extra === roll.sides && !(roll.need > roll.best);
  return (
    <span className="rc-dice" key={`${roll.round}-${roll.racer}-${roll.type}-${roll.space ?? 0}`}>
      {roll.rolls.map((value, i) => <Die key={i} value={value - extra} sides={roll.sides} stat={stat} out={i !== kept} best={best && i === kept} />)}
      {roll.bonuses.map(({ id, amount }) => <span key={id} className="rc-bonus" title={id}><RaceIcon of={id} />+{amount}</span>)}
      {roll.halved && <span className="rc-bonus is-bad"><RaceIcon of="dazed" />½</span>}
    </span>
  );
}

/** Whose turn it is, what they roll, and what comes of it. The same place for every frame, so your eye can rest there. */
function ActionBar({ frame, racers }) {
  const { type, racer, roll } = frame;
  const { title, say, more } = wordsFor(frame, racers.map((r) => r.name));
  const who = racer !== null && racers[racer];
  const stat = type === 'roll' ? roll.stat : type === 'jump' ? 'jump' : null;
  return (
    <div className={`sq-now rc-now rc-now--${type} ${who ? `sq-now--${SIDE[racer]}` : 'is-plain'}`}>
      {who && <Mount racer={who} className="sq-now__art" />}
      <div className="sq-now__what">
        {who && <span className="sq-now__who">{who.name}</span>}
        <strong style={stat ? { '--stat': STATS[stat].hex } : undefined}>{stat && <RaceIcon of={stat} className="rc-now__stat" />}{title}</strong>
      </div>
      <div className="sq-now__result rc-now__result">
        <Dice frame={frame} />
        <span className={`rc-now__say ${type === 'roll' || type === 'rolloff' ? 'is-late' : ''}`} key={`${type}${frame.round}${racer}`}><b>{say}</b>{more && <small>{more}</small>}</span>
      </div>
    </div>
  );
}

/** Everything so far, newest at the bottom. Opening it pauses the race. */
export function RaceLog({ beats, racers }) {
  const list = useRef(null);
  useEffect(() => { list.current.scrollTop = list.current.scrollHeight; }, [beats.length]);
  const turns = logOf(beats, racers.map((r) => r.name));
  return (
    <aside ref={list} className="sq-fightlog" aria-label="Race log">
      <ol>
        {turns.map((turn, i) => (
          <li key={i} className="rc-log">
            {turn.round !== turns[i - 1]?.round && <h3 className="sq-fightlog__round">Round {turn.round}</h3>}
            <p>{turn.racer !== null && <b className={`is-${SIDE[turn.racer]}`}>{racers[turn.racer].name}</b>}</p>
            {turn.lines.map((text) => <p key={text} className="rc-log__line">{text}</p>)}
          </li>
        ))}
      </ol>
    </aside>
  );
}

const ICONS = { play: 'M7 4l13 8-13 8z', pause: 'M6 4h4.500v16H6zM13.500 4H18v16h-4.500z', skip: 'M4 4l9 8-9 8zM12 4l9 8-9 8z' };
const Icon = ({ name }) => <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d={ICONS[name]} /></svg>;

const Controls = memo(function Controls({ paused, onPause, speed, onSpeed, onSkip }) {
  const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
  return (
    <div className="sq-pill">
      <button type="button" className="sq-ctl" aria-label={paused ? 'Play' : 'Pause'} title={`${paused ? 'Play' : 'Pause'} (space)`} onClick={onPause}><Icon name={paused ? 'play' : 'pause'} /></button>
      {/* One button for all speeds where there is no room for three. */}
      <button type="button" className="sq-ctl sq-ctl--cycle" aria-label={`Speed ${speed}. Change to ${next}`} onClick={() => onSpeed(next)}>{speed}×</button>
      {SPEEDS.map((s) => <button key={s} type="button" className={`sq-ctl sq-ctl--speed ${s === speed ? 'is-on' : ''}`} aria-pressed={s === speed} title={`Speed ${s} (key ${s})`} onClick={() => onSpeed(s)}>{s}×</button>)}
      <button type="button" className="sq-ctl" aria-label="Skip" title="Skip to the finish" onClick={onSkip}><Icon name="skip" /></button>
    </div>
  );
});

/** `play` is for the controls. `touch` adds the button for full screen. */
export function Dock({ frame, racers, play, logOpen, onLog, onLeave, touch }) {
  return (
    <div className="sq-dock">
      <ActionBar frame={frame} racers={racers} />
      <Controls {...play} />
      <div className="sq-pill sq-pill--right">
        {touch && <FullScreenButton className="sq-ctl" inFight />}
        <button type="button" className={`sq-ctl ${logOpen ? 'is-on' : ''}`} aria-pressed={logOpen} title="Everything so far. Pauses the race" onClick={onLog}>Log</button>
        <button type="button" className="sq-ctl" onClick={onLeave}>Leave</button>
      </div>
    </div>
  );
}

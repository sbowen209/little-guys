/** The bars over a race: who is where, what is happening now, the log and the controls. They share the Squad Battler's look (its fight.css). */

import { memo, useEffect, useRef } from 'react';
import Controls from '../../SquadBattler/ui/Controls.jsx';
import FullScreenButton from '../../SquadBattler/ui/FullScreenButton.jsx';
import { JUMPS, TRACK, comingUp } from '../rules/track.js';
import { STATS, STAT_IDS, comingTo, diceOf, leadText, sayBeat, sayBefore, spaces, turnsIn } from './describe.js';
import Die from './Die.jsx';
import Mount from './Mount.jsx';
import { Landing } from './RaceFx.jsx';
import RaceIcon from './RaceIcon.jsx';

const SIDE = ['own', 'foe'];
const share = (at) => `${(at / TRACK.length) * 100}%`;

/* ── TOP: WHO IS WHERE ───────────────────────────────────────────── */

/** The whole race as a line, with its jumps and turns. */
const Line = ({ side, at, next }) => (
  <div className="sq-total rc-line" role="img" aria-label={`Space ${at} of ${TRACK.length}`}>
    <span className="sq-total__fill" style={{ transform: `scaleX(${at / TRACK.length})` }} />
    {TRACK.turns.map((turn) => <i key={turn.start} className={`rc-line__turn ${next?.at === turn.start ? 'is-next' : ''}`} style={{ [side ? 'right' : 'left']: share(turn.start), width: share(turn.end - turn.start) }} />)}
    {JUMPS.map((jump) => <i key={jump.at} className={`rc-line__jump ${jump.need > 10 ? 'is-high' : ''}`} style={{ [side ? 'right' : 'left']: share(jump.at) }} />)}
  </div>
);

/** `ahead` is how many spaces it leads by. */
const Panel = memo(function Panel({ side, racer, at, ahead, acting, rolling }) {
  const coming = comingTo(at);
  return (
    <div className={`sq-side-panel sq-side-panel--${SIDE[side]} rc-panel ${acting ? 'is-acting' : ''}`}>
      <span className="rc-panel__face"><Mount look={racer.look} faces={side ? -1 : 1} /></span>
      <div className="sq-side-panel__main">
        <div className="sq-side-panel__name"><strong>{racer.name}</strong>{ahead > 0 && <em className="rc-ahead" title={`Leads by ${ahead}`}>+{ahead}</em>}{coming && <em className="rc-coming" key={coming.icon} title={`${coming.words} ${coming.away}`}><RaceIcon of={coming.icon} size={15} /><span>{coming.words} </span>{coming.away}</em>}<span>{at}<small> of {TRACK.length}</small></span></div>
        <Line side={side} at={at} next={comingUp(at)} />
      </div>
      <div className="rc-panel__stats">
        {STAT_IDS.map((stat) => <span key={stat} className={rolling === stat ? 'is-on' : ''} style={{ '--stat': STATS[stat].hex }} title={`${STATS[stat].label} ${racer.racingStats[stat]}`}><RaceIcon of={stat} /><b>{racer.racingStats[stat]}</b></span>)}
      </div>
    </div>
  );
});

/** `note` is where this race belongs, such as 'Heat 2 of 3', and `run` how long the mounts take to get where they go. */
export function TopBar({ beat, racers, note, run }) {
  const lead = leadText(racers, beat.racers);
  const ahead = beat.racers[0].at - beat.racers[1].at;
  return (
    <div className="sq-hud" style={{ '--run': `${run}ms` }}>
      {[0, 1].flatMap((side) => {
        const panel = <Panel key={side} side={side} racer={racers[side]} at={beat.racers[side].at} ahead={side ? -ahead : ahead} acting={beat.actor === side} rolling={beat.actor === side ? beat.throw?.stat : undefined} />;
        const medal = <div key="medal" className="sq-medal rc-medal"><span>Round</span><strong>{beat.round}</strong></div>;
        return side ? [panel] : [panel, medal];
      })}
      <div className="sq-signs rc-signs">
        {lead && beat.type !== 'finish' && <div className={`rc-lead ${ahead ? `rc-lead--${SIDE[ahead > 0 ? 0 : 1]}` : ''}`} role="status">{lead}</div>}
        {note && <div className="rc-note">{note}</div>}
      </div>
    </div>
  );
}

/* ── BOTTOM: WHAT IS HAPPENING ───────────────────────────────────── */

const Words = ({ of: [words, tone], late = false }) => <em className={`${tone ? `is-${tone}` : ''} ${late ? 'is-late' : ''}`}>{words}</em>;

/** Who is moving, how far, and why. The same place for every beat. `roll` is a key for the dice that are shown. */
function ActionBar({ beat, racers, since, roll }) {
  const { title, notes } = sayBeat(beat, racers, since);
  const before = sayBefore(beat);
  const racer = beat.actor === null ? null : racers[beat.actor];
  const dice = diceOf(beat, since);
  const both = beat.type === 'first';
  return (
    <div className={`sq-now rc-now ${racer ? `sq-now--${SIDE[beat.actor]}` : 'is-plain'} ${beat.type === 'finish' ? 'is-special' : ''}`}>
      {racer && <Mount look={racer.look} className="sq-now__art" />}
      <div className="sq-now__what">
        {racer && <span className="sq-now__who">{racer.name}{dice && !both && <span className="rc-stat" style={{ '--stat': STATS[dice.stat].hex }}><RaceIcon of={dice.stat} />{STATS[dice.stat].label}</span>}</span>}
        <strong>{before ? <Landing key={roll} before={before} after={title} /> : title}</strong>
      </div>
      <div className="sq-now__result rc-why">
        {dice && !both && <span className={`rc-dice ${before ? 'is-thrown' : ''}`} key={roll}>{dice.values.map((value, i) => <Die key={i} stat={dice.stat} sides={dice.sides} value={value} late={Boolean(before)} out={dice.kept !== null && i !== dice.kept} />)}</span>}
        {dice && both && racers.map((r, i) => <span key={i} className={`rc-roll-off rc-roll-off--${SIDE[i]}`}><Mount look={r.look} faces={i ? -1 : 1} /><Die stat="jump" sides={dice.sides} value={dice.values[i]} out={!beat.tie && i !== beat.actor} /></span>)}
        {/* What was needed is known before. What came of it is not. */}
        {notes.map((note, i) => <Words key={note[0]} of={note} late={Boolean(before) && !(beat.type === 'jump' && !i)} />)}
      </div>
    </div>
  );
}

export function RaceDock({ beat, racers, since, dice, play, logOpen, onLog, onLeave, touch }) {
  return (
    <div className="sq-dock">
      <ActionBar beat={beat} racers={racers} since={since} roll={dice} />
      <Controls {...play} />
      <div className="sq-pill sq-pill--right">
        {touch && <FullScreenButton className="sq-ctl" inFight />}
        <button type="button" className={`sq-ctl ${logOpen ? 'is-on' : ''}`} aria-pressed={logOpen} title="Every turn so far. Pauses the race" onClick={onLog}>Log</button>
        <button type="button" className="sq-ctl" onClick={onLeave}>Leave</button>
      </div>
    </div>
  );
}

/* ── THE LOG ─────────────────────────────────────────────────────── */

/** Every turn so far, newest at the bottom. */
export function RaceLog({ beats, index, racers }) {
  const list = useRef(null);
  useEffect(() => { list.current.scrollTop = list.current.scrollHeight; }, [index]);
  const turns = turnsIn(beats, index);
  return (
    <aside ref={list} className="sq-fightlog rc-log" aria-label="Race log">
      <ol>
        {turns.map(({ index: key, round, actor, lines, at }, i) => (
          <li key={key}>
            {(!i || turns[i - 1].round !== round) && <h3 className="rc-log__round">Round {round}</h3>}
            <p><b className={`is-${SIDE[actor]}`}>{racers[actor].name}</b> <small>{at ? `now on space ${at}` : spaces(0)}</small></p>
            <div className="rc-why">{lines.map((line, n) => <Words key={n} of={line} />)}</div>
          </li>
        ))}
        {!turns.length && <li>Nobody has moved yet.</li>}
      </ol>
    </aside>
  );
}

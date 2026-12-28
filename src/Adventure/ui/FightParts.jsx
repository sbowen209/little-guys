/** The pieces of the fight screen: the two tubes, dice, brambles, hits, particles, the ability, the log and the buttons. */

import { useEffect, useState } from 'react';
import { nameOf, says } from '../data/abilities.js';
import { SPEEDS } from '../save/device.js';
import { itemArt } from './art.js';
import { ICONS, LOOKS } from './looks.js';
import { blows, shortName } from './words.js';

const INK = '#1f150b';

export const AbilityIcon = ({ id }) => (
  <span className="fs-emblem"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[id]} fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
);

/** What this enemy can do. It lights up in the moments it does it. */
export const Ability = ({ ability, active }) => (
  <div className={`fs-ability${active ? ' is-active' : ''}`} style={{ '--color': LOOKS[ability.id].color }}>
    <AbilityIcon id={ability.id} />
    <div><h3>{nameOf(ability.id)}</h3><p>{says(ability)}</p></div>
  </div>
);

/** A number that will not lie still. */
function useFlicker(on, sides) {
  const [value, setValue] = useState(() => 1 + Math.floor(Math.random() * sides));
  useEffect(() => {
    if (!on) return undefined;
    const timer = setInterval(() => setValue(1 + Math.floor(Math.random() * sides)), 60);
    return () => clearInterval(timer);
  }, [on, sides]);
  return value;
}

function Tube({ who, power, value, loose, scale, state, mark, dropped }) {
  const rolling = useFlicker(loose, power);
  const shown = loose ? rolling : value;
  return (
    <div className={`fs-tube is-${who}${loose ? ' is-loose' : ''}${state ? ` has-${state}` : ''}${dropped ? ' is-dropped' : ''}`} style={{ '--max': power / scale }}>
      <b className="ad-ink">{shown || ' '}</b>
      <span><i style={{ height: `${((shown || 0) / power) * 100}%` }} />{mark && <em style={mark} />}</span>
      {!dropped && <small className="ad-ink">of {power}</small>}
    </div>
  );
}

/**
 * Both rolls, as tubes on one scale: the higher one wins. A tube is as tall as its side can roll. Stripes show where a
 * roll does more: from where a Mantis crushes, and up to where the Thrasher's thorns reach you.
 */
export function Duel({ now, roll, ability, small }) {
  const powers = [roll?.mine.power ?? now.power, roll?.theirs.power ?? now.against];
  const scale = Math.max(...powers);
  const lies = roll?.landed === 2;
  const state = (who) => (lies && roll.winner ? (roll.winner === who ? 'won' : 'lost') : '');
  const other = roll && roll.theirs.rolls.length > 1 ? Math.min(...roll.theirs.rolls) : null;
  return (
    <div className={`fs-duel${small ? ' is-small' : ''}`} aria-hidden="true">
      <Tube who="mine" power={powers[0]} scale={scale} value={roll?.landed >= 1 ? roll.mine.value : 0} loose={roll?.landed === 0} state={state('hero')}
        mark={ability.id === 'thorns' && { bottom: 0, height: `${(ability.upTo / powers[0]) * 100}%` }} />
      <Tube who="theirs" power={powers[1]} scale={scale} value={lies ? roll.theirs.value : 0} loose={Boolean(roll) && !lies} state={state('enemy')}
        mark={ability.id === 'heavy' && { bottom: `${((ability.from - 1) / powers[1]) * 100}%`, top: 0 }} />
      {other !== null && <Tube who="theirs" power={powers[1]} scale={scale} value={lies ? other : 0} loose={!lies} dropped />}
    </div>
  );
}

const DIE = {
  2: <circle cx="24" cy="24" r="20" />,
  4: <path d="M24 4L45 41H3z" />,
  8: <path d="M24 2L44 24 24 46 4 24z" />,
};
/** A chance, as dice. A 1 is a hit, and takes the ability's colour. */
export const Dice = ({ why, sides, rolls, label }) => (
  <div className="fs-dice" style={{ '--color': LOOKS[why].color }} aria-hidden="true">
    <h3 className="ad-ink">{label}</h3>
    <div>
      {rolls.map((value, i) => (
        <svg key={i} viewBox="0 0 48 48" className={value === 1 ? 'is-hit' : ''} style={{ '--i': i }}>
          {DIE[sides]}
          <text x="24" y={sides === 4 ? 37 : 32} textAnchor="middle">{value}</text>
        </svg>
      ))}
    </div>
    <p className="ad-ink">A 1 hits</p>
  </div>
);

/** One roll against a bramble, or against a Heart that tries to come back. */
export const Clash = ({ why, mine, theirs, lost }) => (
  <div className={`fs-clash is-${why}${lost ? ' is-lost' : ''}`} aria-hidden="true">
    <b className={`ad-ink${lost ? ' has-lost' : ''}`}>{mine.value}</b>
    <img src={itemArt(why === 'rise' ? 'heart' : 'bramble_bush')} alt="" />
    <b className={`ad-ink${lost ? '' : ' has-lost'}`}>{theirs.value}</b>
  </div>
);

/** A comic burst where a blow lands. Open in the middle, so it hides nobody. */
export const Hit = ({ side, heavy }) => (
  <svg className={`fs-hit at-${side}${heavy ? ' is-heavy' : ''}`} viewBox="-100 -100 200 200" aria-hidden="true">
    <circle className="is-ring" r="52" fill="none" stroke="#fff" strokeWidth="9" />
    <g className="is-star">{Array.from({ length: heavy ? 12 : 9 }, (_, i) => <path key={i} d="M-9 -44L0 -92 9 -44z" transform={`rotate(${(i * 360) / (heavy ? 12 : 9) + 12}) scale(${i % 2 ? 0.8 : 1})`} fill={i % 2 ? '#fff' : heavy ? '#ffb020' : '#ffe27a'} stroke={INK} strokeWidth="5" strokeLinejoin="round" />)}</g>
  </svg>
);

const SHAPES = {
  drop: 'M0-17C6-8 10-3 10 5A10 10 0 0 1-10 5C-10-3-4-6 0-17Z',
  bubble: 'M0-13A13 13 0 1 1 0 13A13 13 0 1 1 0-13Z',
  shard: 'M-6 14L1-20 7 12Z',
  petal: 'M0-16C11-8 11 7 0 16C-11 7-11-8 0-16Z',
  leaf: 'M-15 12C-15-8 2-17 17-15C15 4 4 14-15 12ZM-15 12L5-5',
  flame: 'M0-20C4-9 12-5 12 5A12 12 0 0 1-12 5C-12-2-7-4-6-10C-3-6-1-8 0-20Z',
  spark: 'M0-19L4-5 18 0 4 5 0 19-4 5-18 0-4-5Z',
  smoke: 'M-12 9A10 10 0 0 1-11-9 13 13 0 0 1 12-7 9 9 0 0 1 12 9Z',
};
const COUNT = 13;
/** Where each piece goes: spread evenly, and a little uneven on purpose. */
const PIECES = Array.from({ length: COUNT }, (_, i) => {
  const angle = (i / COUNT) * Math.PI * 2 + (i % 3) * 0.22;
  const far = 0.66 + ((i * 7) % 10) / 23;
  return { '--x': (Math.cos(angle) * far).toFixed(3), '--y': (Math.sin(angle) * far).toFixed(3), '--turn': `${(i * 67) % 360}deg`, '--wait': (((i * 37) % 170) / 1000).toFixed(3), '--big': (0.7 + ((i * 5) % 8) / 11).toFixed(2) };
});
export function Particles({ id, side }) {
  const { color, shape, move } = LOOKS[id];
  const upright = shape === 'drop' || shape === 'flame' || shape === 'bubble' || shape === 'smoke';
  return (
    <div className={`fs-parts moves-${move} at-${side}`} aria-hidden="true">
      {PIECES.map((style, i) => (
        <svg key={i} viewBox="-24 -24 48 48" style={style}><g transform={upright ? '' : `rotate(${(i * 67) % 360})`}><path d={SHAPES[shape]} fill={color} stroke={INK} strokeWidth="4" strokeLinejoin="round" />{shape === 'bubble' && <circle cx="-4" cy="-5" r="3.500" fill="#fff" />}</g></svg>
      ))}
    </div>
  );
}

/** A big ability crosses the screen, with whoever does it. */
export const CutIn = ({ id, src, turned }) => (
  <div className="fs-cut" style={{ '--color': LOOKS[id].color }} aria-hidden="true">
    <div className="fs-cut__band" />
    <img className={turned ? 'is-turned' : ''} src={src} alt="" />
    <strong className="ad-ink">{nameOf(id)}</strong>
  </div>
);

export function Versus({ mine, theirs }) {
  return (
    <div className="fs-versus" aria-hidden="true">
      <div className="is-mine"><strong className="ad-ink">{mine.name}</strong><span>{mine.power} Power</span></div>
      <b className="ad-ink">VS</b>
      <div className="is-theirs"><strong className="ad-ink">{theirs.name}</strong><span>{theirs.power} Power</span></div>
    </div>
  );
}

/** Every round so far, the newest on top. */
export const Log = ({ log, onClose }) => (
  <div className="fs-log" role="dialog" aria-label="Log">
    <header><h3>What happened</h3><button type="button" onClick={onClose} aria-label="Close">×</button></header>
    <ol>
      {log.length === 0 && <li>Nothing yet.</li>}
      {log.map((entry) => {
        const { attack, lines } = blows(entry);
        const { fight } = entry.before;
        return <li key={`${entry.before.wins}-${fight.round}`}><b>{shortName(fight.enemy.name)}, round {fight.round + 1}</b><span className={attack.winner === 'hero' ? 'is-won' : 'is-lost'}>{attack.mine.value} : {attack.theirs.value}</span><p>{lines.join(' ')}</p></li>;
      })}
    </ol>
  </div>
);

const Icon = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="currentColor" /></svg>;
/** Pause, or play each round yourself, and how fast it goes. */
export function Controls({ pace, setPace, onSkip }) {
  return (
    <div className="fs-controls">
      <button type="button" onClick={() => setPace({ ...pace, byHand: !pace.byHand })} aria-label={pace.byHand ? 'Play' : 'Pause, and start each round yourself'}><Icon d={pace.byHand ? 'M7 4l13 8-13 8z' : 'M6 4h4v16H6zM14 4h4v16h-4z'} /></button>
      {SPEEDS.map((speed) => <button key={speed} type="button" className={pace.speed === speed ? 'is-on' : ''} aria-pressed={pace.speed === speed} onClick={() => setPace({ ...pace, speed })}>{speed}×</button>)}
      <button type="button" onClick={onSkip} aria-label="Skip to the end of the fight"><Icon d="M4 5l8 7-8 7zM12 5l8 7-8 7z" /></button>
    </div>
  );
}

/**
 * The end of the path (the friend): four cards face down, of which you turn over two, and then a big wheel. What it stops at is only said here. What that brings is not up to
 * the game. The cards are those of a treasure chest (Cards.jsx).
 */
import { useEffect, useState } from 'react';
import { Found } from '../../Adventure/ui/Show.jsx';
import { Carved, Panel, Plaque } from '../../Adventure/ui/kit/Kit.jsx';
import { useScreen } from '../../Adventure/ui/kit/screen.js';
import { PRIZES } from '../data/things.js';

/** How long it turns, in milliseconds, and how often it goes all the way round. */
const [SPINS, ROUNDS] = [6200, 6];
const TONES = ['#b3261e', '#1f5fa8', '#2f7d32', '#c98a12', '#6b3fa0', '#0f766e'];
const SHARE = 360 / PRIZES.length;
const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const on = (turn, far) => [Math.sin((turn * Math.PI) / 180) * far, -Math.cos((turn * Math.PI) / 180) * far].map((n) => n.toFixed(2)).join(' ');
/** A picture for each: a horseshoe, a paw, a bottle, a star, a bust and an eye. */
const SIGNS = [
  'M-11 11V-2A11 11 0 0 1 11-2V11H5V-2A5 5 0 0 0-5-2V11Z',
  'M-8 8C-8 0 8 0 8 8 8 14-8 14-8 8ZM-12-3a3.500 4.500 0 1 0 .1 0ZM-4.500-10a3.500 4.500 0 1 0 .1 0ZM4.600-10a3.500 4.500 0 1 0 .1 0ZM12-3a3.500 4.500 0 1 0 .1 0Z',
  'M-4-14H4V-6C12-2 13 14 0 14S-12-2-4-6Z',
  'M0-14 4-4.500 14-4 6 2.500 9 13 0 7-9 13-6 2.500-14-4-4-4.500Z',
  'M0-14A6 7 0 0 1 4-2C10 1 12 7 12 13H-12C-12 7-10 1-4-2A6 7 0 0 1 0-14Z',
  'M-14 0C-7-10 7-10 14 0 7 10-7 10-14 0ZM0-5.500A5.500 5.500 0 1 0 .1-5.500Z',
];

export default function Temple({ here, prize, onSpin, onHome }) {
  const { isNarrow, isLow } = useScreen();
  const isDone = here.stage === 'done';
  const at = here.result?.at;
  /** After a refresh the wheel stands where it stopped. */
  const [wasThere] = useState(isDone);
  const [isOver, setOver] = useState(isDone);
  useEffect(() => {
    if (!isDone || isOver) return undefined;
    const timer = setTimeout(() => setOver(true), isStill() ? 300 : SPINS + 250);
    return () => clearTimeout(timer);
  }, [isDone, isOver]);
  const size = isLow ? 24 : isNarrow ? 28 : 42;
  const turn = isDone ? 360 * ROUNDS - at * SHARE : 0;
  return (
    <div className="rx-temple" role="group" aria-label="The wheel of the temple">
      <Carved as="h2" size={size}>{isOver ? `${prize}!` : 'The wheel of the Temple'}</Carved>
      <div className={`rx-wheel ${isDone && !isOver ? 'is-turning' : ''} ${isOver ? 'is-over' : ''}`}>
        <svg viewBox="-150 -150 300 300" aria-hidden="true" style={{ transform: `rotate(${turn}deg)`, transition: wasThere || isStill() ? 'none' : undefined, '--ms': `${SPINS}ms` }}>
          <circle r="146" fill="#4a3213" stroke="#1d1208" strokeWidth="5" />
          {PRIZES.map((name, i) => (
            <g key={name} className={isOver && i === at ? 'is-it' : ''}>
              <path d={`M0 0L${on((i - 0.5) * SHARE, 134)}A134 134 0 0 1 ${on((i + 0.5) * SHARE, 134)}Z`} fill={TONES[i]} stroke="#1d1208" strokeWidth="4" strokeLinejoin="round" />
            </g>
          ))}
          {/* Over all of them, and in two lines where it is two words: a share is narrow. */}
          {PRIZES.map((name, i) => <g key={name} transform={`rotate(${i * SHARE})`}><path d={SIGNS[i]} transform="translate(0 -106) scale(1.25)" fill="#fff3d0" stroke="#1d1208" strokeWidth="2.200" fillRule="evenodd" strokeLinejoin="round" paintOrder="stroke" />{name.split(' ').map((word, k) => <text key={word} y={-68 + k * 16} textAnchor="middle">{word}</text>)}</g>)}
          {Array.from({ length: 24 }, (_, i) => { const [x, y] = on(i * 15, 140).split(' '); return <circle key={i} cx={x} cy={y} r="3.600" fill={i % 2 ? '#ffe9a8' : '#e0a01f'} stroke="#1d1208" strokeWidth="1.200" />; })}
          <circle r="25" fill="#e0a01f" stroke="#1d1208" strokeWidth="5" /><circle r="11" fill="#7b5426" stroke="#1d1208" strokeWidth="3" />
        </svg>
        <svg viewBox="-20 -8 40 50" className="rx-wheel__pin" aria-hidden="true"><path d="M-14 0H14L0 38Z" fill="#ffe08a" stroke="#1d1208" strokeWidth="5" strokeLinejoin="round" /></svg>
      </div>
      {!isDone && <Plaque color="gold" size={size} autoFocus onClick={onSpin}>Spin it</Plaque>}
      {isOver && (
        <Panel className="rx-temple__won" role="status">
          <p className="is-large">{`The wheel stops at: ${prize}.`}</p><p>What that brings you is told outside of the swamp.</p>
          {here.result.loot?.length > 0 && <Found loot={here.result.loot} after={null} />}
          <nav><Plaque color="green" size={size * 0.8} autoFocus onClick={onHome}>Go home</Plaque></nav>
        </Panel>
      )}
    </div>
  );
}

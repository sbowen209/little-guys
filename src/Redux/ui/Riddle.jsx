/**
 * What the Sphinx plays with you (the friend). Mind: a meter that is filled so far, of so much, and thirty seconds to say how far. Body: an arrow that runs over a bar, and has to be stopped on
 * the small red part of it. Will: an hourglass of ten seconds whose number fades, and a press within a quarter of a second of the end. It goes on below nothing, up to a minute, so a press can also
 * come too late, and then it shows what it stands at. What came of it is told to the rules, and she says the rest.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Carved, Panel, Plaque } from '../../Adventure/ui/kit/Kit.jsx';
import { useScreen } from '../../Adventure/ui/kit/screen.js';
import { RIDDLE, isInTime, leftAt } from '../data/finds.js';

/** The number of the hourglass begins to fade when so many seconds are left, three after it began, and is gone a second later. */
const FADES = RIDDLE.counts - 3;
/** How long the arrow takes from one end of the bar to the other, in milliseconds. "VERY QUICKLY", and "should be faster" when it was 820 (the friend). The number is ours: one and a half times as fast. */
const SWEEP = 550;
/** How wide the red part is, of a hundred, as `spot` in rules/run.js counts it. Ours. */
export const RED = 6;
/** To see where it stopped, before she speaks, and to read what the hourglass stood at. */
const [SEES, READS] = [1000, 1900];

/** An hourglass that never says how far it is: its sand runs all the time. */
export const Hourglass = ({ size }) => (
  <svg viewBox="0 0 100 140" height={size} className="rx-glass" aria-hidden="true" strokeLinejoin="round">
    <path d="M24 16h52v10c0 22-18 32-18 44s18 22 18 44v10H24v-10c0-22 18-32 18-44S24 48 24 26Z" fill="rgb(214 240 255 / 0.28)" stroke="#dff1ff" strokeWidth="3" />
    <path d="M31 40h38c-4 12-15 20-19 28-4-8-15-16-19-28Z" fill="#f2c14e" /><path className="rx-glass__heap" d="M30 122c2-14 13-20 20-24 7 4 18 10 20 24Z" fill="#f2c14e" />
    {[0, 1, 2, 3].map((i) => <circle key={i} className="rx-glass__grain" cx="50" cy="70" r="2.600" fill="#ffd978" style={{ '--n': i }} />)}
    <path d="M14 6h72v12H14ZM14 122h72v12H14Z" fill="#a97c45" stroke="#2a1808" strokeWidth="4" /><path d="M20 18v104M80 18v104" stroke="#7b5426" strokeWidth="6" /><path d="M31 32c0 14 8 22 12 30" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
  </svg>
);

/** Seconds that are left, in whole ones, and `onOver` once there are none. It begins when it is first drawn. */
function useSeconds(seconds, onOver) {
  const [left, setLeft] = useState(seconds);
  const over = useRef(onOver);
  useEffect(() => { over.current = onOver; }, [onOver]);
  useEffect(() => {
    const start = performance.now();
    const timer = setInterval(() => {
      const now = seconds - (performance.now() - start) / 1000;
      setLeft(Math.max(0, Math.ceil(now)));
      if (now <= 0) { clearInterval(timer); over.current(); }
    }, 100);
    return () => clearInterval(timer);
  }, [seconds]);
  return left;
}

function Mind({ riddle: { hp, wide, fill }, size, onAnswer }) {
  const [said, setSaid] = useState('');
  const isOver = useRef(false);
  const answer = useCallback((value) => { if (isOver.current) return; isOver.current = true; onAnswer(value); }, [onAnswer]);
  const read = () => (said.trim() === '' ? null : Number(said));
  const left = useSeconds(RIDDLE.seconds, () => answer(read()));
  return (
    <>
      <div className="rx-meter" style={{ width: `${wide * 100}%` }}><b>{hp.toLocaleString('en')}</b><i><u style={{ width: `${(fill / hp) * 100}%` }} /></i></div>
      <Panel>
        <Carved as="h2" size={size}>Mind</Carved>
        <p>{`The whole of it is ${hp.toLocaleString('en')}. How much is in it?`}</p>
        <form onSubmit={(e) => { e.preventDefault(); if (read() !== null) answer(read()); }}>
          <span className="rx-riddle__clock"><Hourglass size={size * 2.2} /><strong className={left <= 5 ? 'is-late' : ''}>{left}</strong></span>
          <input type="number" inputMode="numeric" min="0" max={hp} value={said} aria-label="How much is in it" autoFocus onChange={(e) => setSaid(e.target.value.slice(0, 5))} />
          <Plaque type="submit" color="green" size={size} disabled={said.trim() === ''}>That is it</Plaque>
        </form>
      </Panel>
    </>
  );
}

function Body({ riddle: { spot }, size, onAnswer }) {
  const arrow = useRef(null);
  const start = useRef(0);
  const [stopped, setStopped] = useState(null);
  /** Where it is, of a hundred: there and back again. */
  const placeAt = (time) => { const t = ((time - start.current) / SWEEP) % 2; return 100 * (t < 1 ? t : 2 - t); };
  useEffect(() => {
    if (stopped !== null) return undefined;
    if (!start.current) start.current = performance.now();
    let frame = 0;
    const draw = (time) => { if (arrow.current) arrow.current.style.left = `${placeAt(Math.max(time, start.current))}%`; frame = requestAnimationFrame(draw); };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [stopped]);
  const stop = useCallback((e) => { setStopped((old) => old ?? placeAt(Math.max(start.current, Math.min(e.timeStamp || Infinity, performance.now())))); }, []);
  const isRight = stopped !== null && stopped >= spot && stopped <= spot + RED;
  useEffect(() => {
    if (stopped !== null) { const timer = setTimeout(() => onAnswer(isRight), SEES); return () => clearTimeout(timer); }
    const onKey = (e) => { if ([' ', 'Enter'].includes(e.key)) { e.preventDefault(); stop(e); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stopped, isRight, stop, onAnswer]);
  return (
    <>
      <button type="button" className="rx-riddle__all" aria-label="Stop the arrow" onPointerDown={stop} />
      <div className={`rx-track ${stopped === null ? '' : isRight ? 'is-right' : 'is-wrong'}`}><i style={{ left: `${spot}%`, width: `${RED}%` }} /><svg ref={arrow} viewBox="-20 -52 40 54" style={stopped === null ? undefined : { left: `${stopped}%` }}><path d="M0 0-16-24H-7V-50H7V-24H16Z" fill="#ffe08a" stroke="#2a1808" strokeWidth="4" strokeLinejoin="round" /></svg></div>
      <Panel><Carved as="h2" size={size}>Body</Carved><p>Press anywhere, or the space bar, when the arrow is over the red.</p></Panel>
    </>
  );
}

function Will({ size, onAnswer }) {
  const [start] = useState(() => performance.now());
  const [left, setLeft] = useState(RIDDLE.counts);
  /** What it stood at when it was pressed: below nothing when that was too late. */
  const [stopped, setStopped] = useState(null);
  const isStopped = stopped !== null;
  const isRight = isStopped && isInTime(stopped);
  /** The page around it can be drawn again at any time, and that must not set the clock back. */
  const told = useRef(onAnswer);
  useEffect(() => { told.current = onAnswer; }, [onAnswer]);
  useEffect(() => {
    if (isStopped) { const timer = setTimeout(() => told.current(isRight), READS); return () => clearTimeout(timer); }
    // The number is only there for as long as it can be read.
    const ticks = Array.from({ length: RIDDLE.counts - FADES + 1 }, (_, i) => setTimeout(() => setLeft(RIDDLE.counts - i - 1), (i + 1) * 1000));
    const late = setTimeout(() => setStopped(leftAt(RIDDLE.ends)), RIDDLE.ends * 1000);
    return () => { ticks.forEach(clearTimeout); clearTimeout(late); };
  }, [isStopped, isRight]);
  /** A quarter of a second is little, so what counts is when a finger or a key comes down, and not when it is lifted again. */
  const press = (e) => { const at = Math.max(start, Math.min(e.timeStamp || Infinity, performance.now())); setStopped((old) => old ?? leftAt((at - start) / 1000)); };
  return (
    <>
      <button type="button" className={`rx-riddle__glass ${isStopped ? (isRight ? 'is-right' : 'is-wrong') : ''}`} aria-label="The hourglass" autoFocus onPointerDown={press} onKeyDown={(e) => { if ([' ', 'Enter'].includes(e.key)) { e.preventDefault(); press(e); } }} onClick={(e) => { if (!e.detail) press(e); }}><Hourglass size={size * 8} />{isStopped ? <strong key="stopped" role="status">{stopped.toFixed(2).replace('-', '−')}</strong> : <strong className={left <= FADES ? 'is-fading' : ''}>{left}</strong>}</button>
      <Panel><Carved as="h2" size={size}>Will</Carved><p>{isStopped ? (isRight ? 'Just in time.' : stopped > 0 ? 'Too soon.' : 'Too late.') : `${RIDDLE.counts} seconds. Press the hourglass the moment they are over. A quarter of a second too soon or too late still counts.`}</p></Panel>
    </>
  );
}

const GAMES = { mind: Mind, body: Body, will: Will };
export default function Riddle({ riddle, onAnswer }) {
  const { isNarrow, isLow } = useScreen();
  const Game = GAMES[riddle.kind];
  return <div className={`rx-riddle is-${riddle.kind}`} role="dialog" aria-label="The Sphinx's riddle"><Game riddle={riddle} size={isNarrow || isLow ? 24 : 38} onAnswer={onAnswer} /></div>;
}

/**
 * What moves over the field between fights besides your army: Vex, who comes in from your side before the monster she hunts, and the Honey Buddy Bear, who has seen a pot of honey.
 */
import { useEffect, useState } from 'react';
import { Carved, Panel, Plaque } from '../../Adventure/ui/kit/Kit.jsx';
import { useScreen } from '../../Adventure/ui/kit/screen.js';
import { DROPLET, HEART, HONEY, range } from '../../SquadBattler/ui/shapes.js';
import { amidThem, asShiva, thing } from './looks.js';

/** How long she takes to come in and to leave again, in milliseconds. In depths.css as well. */
const [COMES, GOES] = [1100, 900];
const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** "Full heal the team and remove all debuffs": crosses that rise off everybody. */
const Healed = ({ arena, units }) => units.flatMap((unit) => { const { x, y, scale } = arena.unit(unit); return range(6).map((i) => <i key={`${unit.uid}${i}`} className="sq-rising" style={{ left: x + (((i * 47) % 100) - 50) * scale, top: y + (30 - ((i * 31) % 40)) * scale, '--s': (0.9 + ((i * 3) % 4) * 0.2) * scale, '--late': `${1 + i * 0.09}s` }} />); });

/** On the field: she runs in between the two sides, sees to everybody, and is off to hold back the others. */
export function VexComes({ arena, units, goes }) {
  const [own, foe] = [arena.centre(0, 8), arena.centre(1, 8)];
  const [x, y] = [own.x + (foe.x - own.x) * 0.5, own.y + (foe.y - own.y) * 0.42];
  return (
    <div className="sq-layer rx-vex" style={{ '--way': `${-(x + 260)}px` }}>
      <img key={goes ? 'goes' : 'comes'} src={thing('vex')} alt="Vex" className={goes ? 'is-going' : 'is-coming'} draggable="false" style={{ left: x, top: y + 52, height: asShiva(arena) * 1.02 * own.scale }} />
      {!goes && <Healed arena={arena} units={units} />}
    </div>
  );
}
/** And what she says. `onGone` once she has left. */
export function VexSays({ name, goes, onGo, onGone }) {
  const { isNarrow, isLow } = useScreen();
  const [isThere, setThere] = useState(false);
  useEffect(() => { const timer = setTimeout(() => setThere(true), isStill() ? 100 : COMES); return () => clearTimeout(timer); }, []);
  useEffect(() => { if (!goes) return undefined; const timer = setTimeout(onGone, isStill() ? 100 : GOES); return () => clearTimeout(timer); }, [goes, onGone]);
  if (!isThere || goes) return null;
  const size = isNarrow || isLow ? 22 : 34;
  return (
    <Panel className="rx-talk is-vex" role="dialog" aria-label="Vex">
      <Carved as="h2" size={size}>Vex</Carved>
      <p>{`"There it is: ${name}. Hold still." Everyone has all their health back, and no more debuffs.`}</p>
      <p>&quot;I will hold off the rest of its brood. This one is yours.&quot;</p>
      <nav><Plaque color="red" size={size} autoFocus onClick={onGo}>Fight</Plaque></nav>
    </Panel>
  );
}

/** Honey all over the place, for as long as he eats. */
export const Snacking = ({ arena }) => {
  const { x, y, scale } = amidThem(arena);
  return range(14).map((i) => <svg key={i} className="rx-crumb" viewBox="-15 -15 30 30" style={{ left: x, top: y + 10, '--x': `${(((i * 53) % 100) - 50) * 2.4 * scale}px`, '--y': `${(-60 - ((i * 37) % 70)) * scale}px`, '--late': `${1.05 + (i % 7) * 0.13}s` }} aria-hidden="true"><path d={i % 5 ? DROPLET : HEART} fill={i % 5 ? [HONEY.body, HONEY.light, HONEY.dark][i % 3] : '#ff7fbf'} stroke={HONEY.edge} strokeWidth="2.200" /></svg>);
};

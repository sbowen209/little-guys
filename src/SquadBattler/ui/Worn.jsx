/**
 * What a unit wears on its body, so that you can see what is on it without reading a badge. The pet
 * comes first: its face is in front and at the top, so nothing is worn there. Every status has one place:
 *
 *   over the back      small, above the tail end of it
 *   on the flank       a cut or a wound, on the back half of the body, no larger than a paw or two
 *   behind it          what burns, bubbles, grows or crackles round its feet, seen on both sides of it
 *   at its feet        a low wall, no higher than its paws
 *   beside it          on the side of the enemy
 *
 * Only one thing at a time takes each place (WORN in poses.js), so a unit never disappears under
 * them. `level` is 1 to 3, for how much of it there is.
 */

import { memo } from 'react';
import { Carved, Rage } from './Blades.jsx';
import StatusIcon from './StatusIcon.jsx';
import { BRICK, FIRE, FLAME, FLAME_IN, INK, QUILL, range } from './shapes.js';

/* ── OVER THE BACK ───────────────────────────────────────────────── */

export const Stars = () => <span className="sq-stars">{range(3).map((i) => <StatusIcon key={i} of="special" size={26} />)}</span>;
const Puzzled = () => <span className="sq-puzzled"><b>?</b><b>?</b></span>;
/** The mask of the Cackling Curse, that never stops laughing. */
export const Mask = () => (
  <svg viewBox="0 0 64 64" className="sq-mask" aria-hidden="true">
    <path d="M32 3C14 3 6 13 6 28c0 18 12 33 26 33s26-15 26-33C58 13 50 3 32 3Z" fill="#b51fd0" stroke="#2a1d0d" strokeWidth="3.500" />
    <path d="M12 21c5-5 11-5 16 1M36 22c5-6 11-6 16-1" fill="none" stroke="#2a1d0d" strokeWidth="4" strokeLinecap="round" />
    <path d="M13 28c4 5 10 5 13 0ZM38 28c4 5 10 5 13 0Z" fill="#fff36b" stroke="#2a1d0d" strokeWidth="2" strokeLinejoin="round" />
    <path className="sq-mask__mouth" d="M14 38c12 5 24 5 36 0-1 12-8 18-18 18S15 50 14 38Z" fill="#2a1d0d" />
    <path d="M18 40.500 22 45l4-3.500 4 4.500 4-4.500 4 4 4-3.500 4 2V40c-10 3-18 3-28 .5Z" fill="#fff" />
  </svg>
);
const Hexed = () => <span className="sq-hexed"><svg viewBox="0 0 24 24"><path d="M14.500 2A10.200 10.200 0 1 0 22 16.800 8.600 8.600 0 0 1 14.500 2Z" /></svg></span>;

/** A swirl that cannot make up its mind which way to turn. */
const Swirl = () => <svg viewBox="0 0 24 24" className="sq-swirl" aria-hidden="true">{['is-edge', ''].map((kind) => <path key={kind} className={kind} d="M12 12c1.600 0 2 2.200.4 2.700-2.600.8-4.700-1.500-4.200-3.900C8.900 7.400 13 6 16 8c3.600 2.400 3.600 7.600.7 10.300-3.500 3.200-9.200 2.500-12-1.200" />)}</svg>;

/** An eye with a line through it. It hangs over the back, so the pet's own eyes stay in sight. */
const Shut = () => <svg viewBox="0 0 24 24" className="sq-shut" aria-hidden="true"><path className="is-edge" d="M2 12c2.800-4.700 6-7 10-7s7.200 2.300 10 7c-2.800 4.700-6 7-10 7s-7.200-2.300-10-7Z" /><circle cx="12" cy="12" r="3.200" /><path className="is-edge" d="M4 21.500 20 2.500" /><path className="is-line" d="M4 21.500 20 2.500" /></svg>;

/* ── ON THE FLANK ────────────────────────────────────────────────── */

/** A line with an outline of its own: the wide one lies under the narrow one. */
const Line = ({ d }) => <><path className="is-edge" d={d} /><path d={d} /></>;
export const Crackle = () => (
  <svg viewBox="0 0 120 120" className="sq-crackle" aria-hidden="true">
    <Line d="M8 40 26 30 34 46 52 26 60 48 80 30 88 44 112 28M14 92 32 78 42 94 58 74 72 92 86 76 108 88" />
  </svg>
);
const Bleeding = ({ level }) => (
  <span className="sq-bleeding">
    <svg viewBox="0 0 80 50" aria-hidden="true"><path d="M6 14C22 4 50 4 74 12 54 12 24 16 6 14Z" />{level > 1 && <path d="M14 32C28 22 52 22 68 30 50 30 30 34 14 32Z" />}</svg>
    {range(level + 1).map((i) => <i key={i} style={{ '--n': i }} />)}
  </span>
);
/** Quills that stuck in its back and its rump, all leaning away from its face. More of them stand out as they add up. */
const STUCK = [[-42, 66, -62], [-26, 92, -34], [-50, 40, -84], [-34, 80, -50], [-14, 104, -16], [-46, 54, -72], [-20, 70, -42], [-38, 28, -96], [-6, 88, -24]];
const Stuck = ({ level }) => (
  <span className="sq-stuck">{STUCK.slice(0, level * 3).map(([x, y, turn], i) => <svg key={i} viewBox="0 0 12 60" style={{ left: x, bottom: y, '--turn': `${turn}deg` }}><path d="M6 0 9.500 44 6 60 2.500 44Z" fill={QUILL.light} /><path d="M6 0 7.500 18H4.500ZM3 36h6l.5 8h-7Z" fill={QUILL.edge} /></svg>)}</span>
);
const Cracked = () => (
  <svg viewBox="0 0 110 110" className="sq-cracked" aria-hidden="true">
    <Line d="M58 6 50 28 64 40 46 58 60 72 48 104M50 28 26 24M64 40 92 34M46 58 18 66M60 72 88 82" />
  </svg>
);
/** Hit here. */
const Bullseye = () => <svg viewBox="-24 -24 48 48" className="sq-bullseye" aria-hidden="true"><circle r="21" fill="#e11d2e" stroke={INK} strokeWidth="4" /><circle r="13.500" fill="#fff6e6" /><circle r="7" fill="#e11d2e" /></svg>;
const Gash = () => (
  <svg viewBox="0 0 100 60" className="sq-gash" aria-hidden="true">
    <path d="M4 40 22 26 32 36 46 18 56 32 72 14 80 26 97 12 84 38 74 32 60 48 50 38 36 52 26 42Z" fill="#7f0d24" stroke="#ffc2cc" strokeWidth="3" strokeLinejoin="round" />
    <path d="M18 36 32 40 46 26 57 38 73 22 82 28" fill="none" stroke="#ff4d6d" strokeWidth="3" />
  </svg>
);

/* ── AT ITS FEET, AND BEHIND IT ──────────────────────────────────── */

/** A low wall that grows with every Block, up to three: three bricks, then five, then a second course at both ends. */
const BRICKS = [[1, 0], [2, 0], [3, 0], [0, 0], [4, 0], [0, 1], [4, 1]];
const Wall = ({ level }) => (
  <svg viewBox="0 0 190 34" className="sq-wall" aria-hidden="true">
    {BRICKS.slice(0, [3, 5, 7][level - 1]).map(([i, row]) => <rect key={`${row}${i}`} x={6 + i * 36} y={18 - row * 15} width="34" height="13" rx="3.500" fill={(i + row) % 2 ? BRICK.light : BRICK.dark} stroke={BRICK.edge} />)}
  </svg>
);
/** A snail at its heels. */
const Snail = () => (
  <svg viewBox="0 0 60 44" className="sq-snail" aria-hidden="true" stroke={INK} strokeWidth="3.500" strokeLinejoin="round" strokeLinecap="round">
    <path d="M46 18 43 6M51 18 55 7" fill="none" /><path d="M3 40C5 33 14 32 24 32H40C42 26 41 17 48 16 56 16 57 24 55 31 53 38 48 41 41 41H6C4 41 3 41 3 40Z" fill="#c9d36a" /><circle cx="24" cy="21" r="15" fill="#b8733a" /><path d="M24 21c2 0 3 3 0 4-4 1-7-3-6-7 2-5 9-6 12-1 2 4 1 9-3 12" fill="none" strokeWidth="3" />
  </svg>
);
const Spikes = () => (
  <svg viewBox="0 0 190 60" className="sq-trapped" aria-hidden="true">
    {range(9).map((i) => { const x = 12 + i * 20.500; const far = Math.abs(i - 4); return <path key={i} d={`M${x - 8} ${46 - far * 3}L${x + (i - 4) * 3} ${8 + far * 3}L${x + 8} ${46 - far * 3}Z`} />; })}
  </svg>
);
const Charged = () => (
  <span className="sq-charged"><svg viewBox="0 0 200 80" aria-hidden="true"><Line d="M10 40 24 22 34 36 58 12 66 28 98 8 104 24 140 14 140 30 172 24 168 40 190 42 168 54 174 62 140 58 134 72 102 60 92 74 66 60 48 68 42 54 20 58 28 44Z" /></svg></span>
);

/** Fire on both sides of it. More of it burns higher, and licks up behind its back. */
const Flames = ({ level }) => (
  <span className={`sq-flames is-${level}`}>{range(level * 2).map((i) => (
    <svg key={i} viewBox="-13 -20 26 38" aria-hidden="true"><path d={FLAME} fill={FIRE.outer} stroke={FIRE.edge} strokeWidth="2" /><path d={FLAME_IN} fill={FIRE.inner} /></svg>
  ))}</span>
);
const Fumes = ({ level }) => <span className={`sq-fumes is-${level}`}><i /><i /><i /></span>;
const Puddle = () => <span className="sq-puddle"><i /><i /><i /></span>;
const PETALS = { pink: ['#ff9fd2', '#a92f74'], white: ['#ffe3f2', '#c04d8d'] };
/** The flower of Lifebloom, 56 high. */
export const Flower = ({ tone = 'pink', style }) => (
  <svg viewBox="0 0 40 56" style={style} aria-hidden="true">
    <path d="M20 54C20 44 19 36 20 26M20 44c-7 0-10-4-11-9 7 0 11 3 11 9ZM20 40c6 0 9-3 10-8-6 0-10 2-10 8Z" fill="#22a35a" stroke="#0f5a2f" strokeWidth="2.500" strokeLinecap="round" />
    {range(5).map((p) => <circle key={p} cx={20 + Math.cos(p * 1.257 - 1.57) * 9} cy={17 + Math.sin(p * 1.257 - 1.57) * 9} r="7" fill={PETALS[tone][0]} stroke={PETALS[tone][1]} strokeWidth="2.200" />)}
    <circle cx="20" cy="17" r="5.500" fill="#ffd23f" stroke={INK} strokeWidth="1.500" />
  </svg>
);
const Flowers = ({ level }) => <span className="sq-flowers">{range(level).map((i) => <Flower key={i} tone={i % 2 ? 'white' : 'pink'} style={{ '--n': i }} />)}</span>;

/* ── BESIDE IT ───────────────────────────────────────────────────── */

/** Two chevrons that climb for Strength and sink for Weaken, on the side away from the badges. */
const Chevrons = ({ way }) => (
  <svg viewBox="0 0 34 46" className={`sq-chevrons is-${way}`} aria-hidden="true"><path d="M3 19 17 4 31 19V28L17 14 3 28Z" /><path d="M3 35 17 20 31 35V44L17 30 3 44Z" /></svg>
);
const Wisps = ({ level }) => <span className="sq-wisps">{range(level).map((i) => <span key={i} style={{ '--n': i }}><StatusIcon of="soul" size={24} /></span>)}</span>;

/** Behind the body: Fruit Punch's spikes, that grow with every hit it takes. */
const FAN = [[-34, 1], [34, 1], [0, 1.12], [-58, 0.9], [58, 0.9], [-80, 0.76], [80, 0.76]];
export const Spiked = memo(function Spiked({ level }) {
  return (
    <span className={`sq-spiked is-${level}`}>{FAN.slice(0, [2, 5, 7][level - 1]).map(([turn, size]) => (
      <svg key={turn} viewBox="0 0 30 120" style={{ '--turn': `${turn}deg`, '--size': size }} aria-hidden="true"><path d="M15 0 28 104 15 120 2 104Z" fill="#ff6b3d" stroke="#5c1407" strokeWidth="3" strokeLinejoin="round" /><path d="M15 8 19 100 15 110Z" fill="#ffd0a8" /></svg>
    ))}</span>
  );
});

const PIECES = {
  stun: Stars, blind: Shut, distracted: Puzzled, disoriented: Swirl, vulnerable: Bullseye, slow: Snail, cackled: () => <span className="sq-masked"><Mask /></span>, curse: Hexed,
  paralyzed: Crackle, bleed: Bleeding, quills: Stuck, rend: Cracked, mortal: Gash,
  slice: () => <Carved kind="slice" />, dice: () => <Carved kind="dice" />,
  block: Wall, trap: Spikes, zaptap: Charged,
  burn: Flames, poison: Fumes, damp: Puddle, lifebloom: Flowers,
  strength: () => <Chevrons way="up" />, weaken: () => <Chevrons way="down" />, soul: Wisps,
};

/** `wears` is a list like 'burn2 stun1', made in poses.js. `room` is what is free above the unit, up to 16. */
export const Worn = memo(function Worn({ wears, height, room }) {
  return (
    <span className="sq-worn" style={{ '--h': `${height}px`, '--room': `${room}px` }}>
      {wears.split(' ').filter(Boolean).map((token) => {
        const [kind, level] = [token.slice(0, -1), Number(token.slice(-1))];
        const Piece = PIECES[kind];
        return Piece && <Piece key={kind} level={level} />;
      })}
      {wears.includes('tantrum') && <Rage height={height} />}
    </span>
  );
});

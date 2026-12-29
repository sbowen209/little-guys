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
import { BRICK, CRYSTAL, FIRE, FLAME, FLAME_IN, HEX, HONEY, ICE, INK, KI, PAW, QUILL, SPARKLE, range } from './shapes.js';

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

/** Somebody has got on its nerves. */
const Vexed = () => <svg viewBox="0 0 40 40" className="nw-vexed" aria-hidden="true" fill="none" strokeLinecap="round">{[[INK, 10.5], ['#ff5a36', 5.5]].map(([tone, wide]) => <path key={tone} d="M15 5C16 13 13 16 5 15M25 5C24 13 27 16 35 15M15 35C16 27 13 24 5 25M25 35C24 27 27 24 35 25" stroke={tone} strokeWidth={wide} />)}</svg>;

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
/** A plate of armour in two halves. What it kept safe, it does not any more. */
const Broken = () => <svg viewBox="0 0 80 84" className="fm-broken" aria-hidden="true" strokeLinejoin="round"><path d="M36 8 10 18V44C10 60 20 70 32 76L26 58 38 46 26 34Z" fill="#cbd5e1" stroke={INK} strokeWidth="5" /><path d="M46 8 72 20V46C70 62 60 72 46 78L40 60 52 46 40 34Z" fill="#94a3b8" stroke={INK} strokeWidth="5" transform="rotate(9 58 44) translate(3 2)" /></svg>;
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
/** The wind behind it, more of it for every time. */
const Gusts = ({ level }) => <svg viewBox="0 0 90 70" className="nw-gusts" aria-hidden="true" fill="none" strokeLinecap="round">{range(level + 1).map((i) => <g key={i} style={{ '--n': i }}>{[['#0c4a6e', 9], ['#bff1ff', 4.500]].map(([tone, wide]) => <path key={tone} d={`M${8 + (i % 2) * 14} ${60 - i * 17}H${76 - (i % 2) * 10}`} stroke={tone} strokeWidth={wide} />)}</g>)}</svg>;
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
/** Toxic, in the Redux: the same bubbles, and purple. */
const ToxicFumes = ({ level }) => <span className={`sq-fumes is-toxic is-${level}`}><i /><i /><i /></span>;
const Fumes = ({ level }) => <span className={`sq-fumes is-${level}`}><i /><i /><i /></span>;
/** It stands in honey, and more of it runs down on both sides the stickier it is. */
const Honeyed = ({ level }) => (
  <svg viewBox="0 0 200 110" className="sq-honeyed" aria-hidden="true" stroke={HONEY.edge} strokeWidth="4" strokeLinejoin="round">
    <path d="M10 88C0 74 22 66 42 70 60 62 142 62 160 70 180 66 200 74 190 88 196 104 152 110 100 110S4 104 10 88Z" fill={HONEY.body} />
    <path d="M30 82C46 75 70 74 88 76M150 78C158 78 166 80 172 83" fill="none" stroke={HONEY.shine} strokeWidth="5" strokeLinecap="round" />
    {range(level * 2).map((i) => { const [x, y, size] = [[16, 40, 1.25], [184, 40, 1.25], [34, 18, 1], [166, 18, 1], [4, 62, 0.9], [196, 62, 0.9]][i]; return <g key={i} className="is-drip" style={{ '--n': i }}><path transform={`translate(${x} ${y}) scale(${size})`} d="M0-18C3-8 9-2 9 5A9 9 0 0 1-9 5C-9-2-3-8 0-18Z" fill={i % 4 < 2 ? HONEY.body : HONEY.light} strokeWidth={3.5 / size} /></g>; })}
  </svg>
);
/** One of the bees that come with the honey, 34 wide, flying to the right. */
export const Bee = ({ className = '', style }) => (
  <svg viewBox="-20 -19 40 32" className={`fm-bee ${className}`} style={style} aria-hidden="true" stroke={INK} strokeWidth="2.400" strokeLinejoin="round">
    <g className="fm-bee__wings" fill="#eaf8ff"><ellipse cx="-4" cy="-10" rx="5" ry="8" transform="rotate(-24 -4 -10)" /><ellipse cx="4" cy="-10" rx="5" ry="8" transform="rotate(16 4 -10)" /></g>
    <path d="M-12 2-18 3-12 5Z" fill={INK} /><ellipse cx="0" cy="2" rx="13" ry="9" fill={HONEY.light} /><path d="M-5-6V10M2-7V11" strokeWidth="4.500" /><circle cx="8.500" cy="0" r="1.500" fill={INK} stroke="none" />
  </svg>
);
/** Where each bee of a swarm comes from and where it stings, from the middle of whoever has honey on it. From above and from both sides, never from the bear. */
const SWARM = [[-150, -150, -38, -8], [140, -170, 40, -20], [-60, -210, -14, 34], [170, -80, 44, 30], [-175, -60, -46, 26], [50, -215, 10, 10]];
/** The bees come for the honey on someone. `late` is when the first sets off, in seconds, and they sting 0.4 after that. */
export const BeeSwarm = ({ at, late = 0, count = SWARM.length }) => (
  <>
    {SWARM.slice(0, count).map(([fromX, fromY, x, y], i) => <Bee key={i} className="is-swarming" style={{ left: at.x + x, top: at.y + y, '--tx': `${fromX - x}px`, '--ty': `${fromY - y}px`, '--way': fromX < x ? 1 : -1, '--late': `${late + i * 0.03}s` }} />)}
    <svg className="fm-stings" viewBox="-90 -90 180 180" style={{ left: at.x, top: at.y }} fill="#fff27a" stroke={INK} strokeWidth="2.400" strokeLinejoin="round" aria-hidden="true">
      {SWARM.slice(0, count).map(([, , x, y], i) => <g key={i} transform={`translate(${x} ${y + 6})`}><path d={SPARKLE} style={{ '--late': `${late + 0.4 + i * 0.05}s` }} /></g>)}
    </svg>
  </>
);
/** Honey Buddy Bear's pot. It wrote on it itself. */
export const HoneyPot = ({ size = 92 }) => (
  <svg viewBox="0 0 92 92" width={size} height={size} className="fm-pot" aria-hidden="true" stroke={INK} strokeWidth="4.500" strokeLinejoin="round">
    <path d="M16 28C4 46 8 88 46 88S88 46 76 28Z" fill="#b8652a" /><path d="M20 44C40 50 56 50 72 44" fill="none" stroke="#8a4617" strokeWidth="3" />
    <path d="M10 18C10 8 82 8 82 18V28C78 34 74 30 72 40 71 48 62 48 61 40 60 32 52 32 50 42 49 54 38 54 37 42 36 32 28 34 26 38 23 44 16 42 15 34 14 30 10 32 10 28Z" fill={HONEY.body} /><path d="M20 18C30 14 44 14 52 15" fill="none" stroke={HONEY.shine} strokeWidth="4" strokeLinecap="round" />
    <text x="46" y="73" textAnchor="middle" fill="#fff3d0" strokeWidth="3" paintOrder="stroke" transform="rotate(-4 46 73)">HUNY</text>
  </svg>
);
/** A coat of honey: bits of comb stuck to its flank, and a bee that will not leave it alone. */
const Coated = () => (
  <span className="fm-coated">
    <svg viewBox="-34 -40 72 88" aria-hidden="true" stroke={HONEY.edge} strokeWidth="3.500" strokeLinejoin="round">
      {[[-14, -12, HONEY.body], [15, -14, HONEY.light], [0, 12, HONEY.dark]].map(([x, y, fill]) => <path key={x} transform={`translate(${x} ${y}) scale(0.740)`} d={HEX} fill={fill} />)}
      <path d="M-20 6V20A5 5 0 0 0-10 20V8ZM14 20V34A5 5 0 0 0 24 34V8L14 14Z" fill={HONEY.body} />
    </svg>
    <Bee />
  </span>
);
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

/** The hunt is on: a ring on the sand round it, with a paw at each side. */
const Hunted = () => <svg viewBox="-120 -46 240 92" className="fm-hunted" aria-hidden="true"><ellipse rx="104" ry="34" fill="none" stroke="#4d0610" strokeWidth="13" /><ellipse rx="104" ry="34" fill="none" stroke="#ff4d5e" strokeWidth="6.500" strokeDasharray="34 15" />{[-104, 104].map((x) => <path key={x} transform={`translate(${x} 0) scale(1.350)`} d={PAW} fill="#ff4d5e" stroke="#4d0610" strokeWidth="2.600" paintOrder="stroke" />)}</svg>;

/* ── BESIDE IT ───────────────────────────────────────────────────── */

/** Two chevrons that climb for Strength and sink for Weaken, on the side away from the badges. */
const Chevrons = ({ way }) => (
  <svg viewBox="0 0 34 46" className={`sq-chevrons is-${way}`} aria-hidden="true"><path d="M3 19 17 4 31 19V28L17 14 3 28Z" /><path d="M3 35 17 20 31 35V44L17 30 3 44Z" /></svg>
);
const Wisps = ({ level }) => <span className="sq-wisps">{range(level).map((i) => <span key={i} style={{ '--n': i }}><StatusIcon of="soul" size={24} /></span>)}</span>;

/* ── WHAT A UNIT IS, NOT WHAT IS ON IT ───────────────────────────── */

/** Behind the body of a Super Simian, for the rest of the fight: it burns gold, and never quite the same way twice. */
const AURA = ['M100 6 118 46 140 18 142 62 172 44 162 88 192 84 172 122 198 134 172 160 186 186 150 200H50L14 186 28 160 2 134 28 122 8 84 38 88 28 44 58 62 60 18 82 46Z', 'M96 14 112 56 146 28 138 74 180 62 158 100 198 106 170 136 190 162 160 172 168 194 140 200H60L32 194 40 172 10 162 30 136 2 106 42 100 20 62 62 74 54 28 88 56Z'];
export const Ascended = memo(function Ascended({ height }) {
  return (
    <span className="fm-ki" style={{ '--h': `${height}px` }} aria-hidden="true">
      {AURA.map((d, i) => <svg key={d} viewBox="0 0 200 204" preserveAspectRatio="none"><path d={d} fill={i ? KI.inner : KI.outer} stroke={i ? 'none' : KI.edge} strokeWidth="4" strokeLinejoin="round" opacity={i ? 0.85 : 0.8} /></svg>)}
      {range(3).map((i) => <i key={i} style={{ '--n': i }} />)}
    </span>
  );
});

/** What Sprinkles leaves behind until the next round. */
/** Frozen: a block of ice all round it, clear in the middle, so you still see who it is. */
export const IceBlock = ({ height }) => (
  <svg viewBox="0 0 200 180" className="nw-ice" aria-hidden="true" style={{ height: height * 1.12, width: height * 1.24, marginLeft: height * -0.62 }} strokeLinejoin="round">
    <path d="M22 170 8 96 34 34 84 8 134 14 176 48 192 108 176 170Z" fill={ICE.body} fillOpacity="0.36" stroke={ICE.edge} strokeWidth="5" />
    <path d="M34 34 52 92 22 170M84 8 52 92M176 48 150 98 176 170M134 14 150 98" fill="none" stroke={ICE.light} strokeWidth="4" strokeOpacity="0.9" />
    <path d="M44 52 72 30 60 78Z" fill="#fff" fillOpacity="0.75" /><path d="M160 116 172 140 164 158Z" fill="#fff" fillOpacity="0.6" />
    {[[26, 170, 1.5, -14], [58, 174, 1.1, -4], [146, 174, 1.2, 6], [178, 170, 1.6, 15]].map(([x, y, size, lean]) => <path key={x} transform={`translate(${x} ${y - size * 12}) rotate(${lean}) scale(${size})`} d={CRYSTAL} fill={ICE.light} stroke={ICE.edge} strokeWidth="3" />)}
  </svg>
);
export const Egg = () => <svg viewBox="0 0 80 100" className="fm-egg" aria-hidden="true" stroke={INK} strokeWidth="4" strokeLinejoin="round"><path d="M40 4C60 4 74 38 74 62 74 84 60 96 40 96S6 84 6 62C6 38 20 4 40 4Z" fill="#fdf4ff" /><g stroke="none"><path d="M12 44 24 34 36 46 48 34 60 46 69 38C72 46 73 52 74 58L60 66 48 54 36 66 24 54 7 64C6 58 8 50 12 44Z" fill="#f472b6" /><path d="M8 68 24 60 36 72 48 60 60 72 73 65C72 72 70 78 66 83L48 74 36 86 24 74 12 80C10 77 8 73 8 68Z" fill="#38bdf8" /><circle cx="30" cy="24" r="5" fill="#facc15" /><circle cx="50" cy="22" r="5" fill="#4ade80" /></g></svg>;

const PIECES = {
  taunt: Vexed, swift: Gusts,
  stun: Stars, blind: Shut, distracted: Puzzled, disoriented: Swirl, vulnerable: Bullseye, slow: Snail, cackled: () => <span className="sq-masked"><Mask /></span>, curse: Hexed,
  paralyzed: Crackle, bleed: Bleeding, quills: Stuck, rend: Cracked, torn: Broken, mortal: Gash, marked: Hunted,
  honeycoat: Coated,
  slice: () => <Carved kind="slice" />, dice: () => <Carved kind="dice" />,
  block: Wall, trap: Spikes, zaptap: Charged,
  burn: Flames, poison: Fumes, toxic: ToxicFumes, damp: Puddle, sticky: Honeyed, lifebloom: Flowers,
  strength: () => <Chevrons way="up" />, weaken: () => <Chevrons way="down" />, soul: Wisps,
};

/** `wears` is a list like 'burn2 stun1', made in poses.js. `room` is what is free above the unit, up to 16. `fury` is how angry it is, 0 to 3. */
export const Worn = memo(function Worn({ wears, height, room, fury = 0 }) {
  return (
    <span className="sq-worn" style={{ '--h': `${height}px`, '--room': `${room}px` }}>
      {wears.split(' ').filter(Boolean).map((token) => {
        const [kind, level] = [token.slice(0, -1), Number(token.slice(-1))];
        const Piece = PIECES[kind];
        return Piece && <Piece key={kind} level={level} />;
      })}
      {(fury > 0 || wears.includes('tantrum')) && <Rage height={height} level={wears.includes('tantrum') ? 3 : fury} />}
    </span>
  );
});

/**
 * How the pets of Konga fight, and the farm pets since they got moves of their own: a mark for what each attack does to whoever it hits, and a passage for
 * what crosses the sand. looks.js says which move has which, and Fx.jsx draws them over the units.
 * What comes out of the ground is in Behind.jsx, behind the units.
 *
 * A move has one main picture on whoever it hits, open in the middle or made of thin strokes, so you see who
 * that is. Whatever else it throws flies outwards. Marks are drawn on a field of 180 by 180 with the hit in the
 * middle and the attacker to the left of it.
 */

import { SwampPassage } from './Swamp.jsx';
import { MINIONS } from '../data/minions.js';
import { unitDef } from '../rules/simulate.js';
import { Sprite } from './Parts.jsx';
import { waitOf } from './timing.js';
import { Arrows } from './Blood.jsx';
import { BeeSwarm } from './Worn.jsx';
import { BLOOD, CHUNK, CRYSTAL, CURL, DROPLET, FEATHER, FIRE, FLAME, FLAME_IN, GEM, GHOST, HEART, HONEY, ICE, INK, LEAF, MIST, PARTY, PLATE, QUILL, SEA, SPARKLE, TOXIN, TUFT, VENOM, WIND, WISP, WOOL, around, hexagon, range, star } from './shapes.js';

/* ── SHARED PIECES ───────────────────────────────────────────────── */

/** The burst of a comic punch, open in the middle. `points` says how blunt it is. */
const Pow = ({ points, far = 84, near = 54, open = 40, fill }) => (
  <path className="fx-pow" d={`${star(points, far, near, 0.2)}${star(points, open, open * 0.72, 0.2)}`} fill={fill} fillRule="evenodd" stroke={INK} strokeWidth="7" strokeLinejoin="round" />
);
/** Pieces thrown out from the middle. */
const Scatter = ({ shape, count = 8, far = 70, size = 1, fill, stroke = INK, spin = 200 }) => (
  <g transform="translate(90 90)">{range(count).map((i) => {
    const { x, y } = around(i, count, far * (0.75 + ((i * 7) % 5) * 0.11), 0.4);
    return <path key={i} className="fx-bit" d={shape} fill={Array.isArray(fill) ? fill[i % fill.length] : fill} stroke={stroke} strokeWidth={2.8 / size} strokeLinejoin="round" style={{ '--x': `${x.toFixed(0)}px`, '--y': `${y.toFixed(0)}px`, '--spin': `${i % 2 ? spin : -spin}deg`, '--size': size }} />;
  })}</g>
);

/* A mouth. Its teeth point at each other, with room between them to see who is being bitten. */

/** Where the gum ends at this place along the jaw. */
const rootAt = (x) => 74 - 47 * Math.sqrt(Math.max(0, 1 - ((x - 90) / 84) ** 2));
/** `tips` says how far down each tooth reaches, 0 for a gap. `jagged` ones are little bolts of lightning. */
const teeth = (tips, low, jagged) => {
  const y = (n) => (low ? 180 - n : n).toFixed(1);
  const step = 142 / tips.length;
  return tips.map((tip, i) => {
    if (!tip) return '';
    const [mid, half] = [19 + (i + 0.5) * step, step * 0.4];
    const root = rootAt(mid) - 8;
    if (!jagged) return `M${mid - half} ${y(root)}L${mid} ${y(tip)}L${mid + half} ${y(root)}Z`;
    const waist = root + (tip - root) * 0.55;
    return `M${mid - half} ${y(root)}L${mid - half * 0.9} ${y(waist + 5)}L${mid - half * 0.1} ${y(waist + 2)}L${mid - half * 0.5} ${y(tip + 4)}L${mid + half} ${y(waist - 9)}L${mid + half * 0.3} ${y(waist - 6)}L${mid + half} ${y(root)}Z`;
  }).join('');
};
const [GUM, LOW_GUM] = [(n) => n, (n) => 180 - n].map((y) => `M4 ${y(86)}C0 ${y(34)} 42 ${y(8)} 90 ${y(8)}S180 ${y(34)} 176 ${y(86)}L163 ${y(76)}C158 ${y(45)} 128 ${y(29)} 90 ${y(29)}S22 ${y(45)} 17 ${y(76)}Z`);
const MOUTHS = {
  even: [72, 78, 62, 62, 78, 72],
  canine: [66, 84, 54, 54, 84, 66],
  crooked: [76, 60, 84, 0, 66, 86, 62],
};
/** `flames` lick out of it. `at` is in seconds, for a second bite after the first. */
const Jaws = ({ gum, edge = INK, tooth = '#fffdf6', mouth = 'even', jagged, flames, at = 0, turn = 0, size = 1 }) => {
  const tips = MOUTHS[mouth];
  return (
    <g transform={`translate(90 90) rotate(${turn}) scale(${size}) translate(-90 -90)`} style={{ '--wait': `${at}s` }}>
      {[false, true].map((low) => (
        <g key={low} className={`fx-jaw ${low ? 'fx-jaw--low' : ''}`} stroke={edge} strokeWidth="5" strokeLinejoin="round">
          {flames && range(5).map((i) => { const lean = (i - 2) * 32 + (low ? 180 : 0); return <g key={i} transform={`rotate(${lean} 90 90) translate(90 6) scale(${i % 2 ? 1.2 : 1.5})`} stroke={FIRE.edge} strokeWidth="2.8"><path d={FLAME} fill={FIRE.outer} /><path d={FLAME_IN} fill={FIRE.inner} stroke="none" /></g>; })}
          <path d={teeth(low ? [...tips].reverse() : tips, low, jagged)} fill={tooth} />
          <path d={low ? LOW_GUM : GUM} fill={gum} />
        </g>
      ))}
    </g>
  );
};
/** Claw marks, side by side, each torn from the top down. */
const Rakes = ({ count, colour, edge }) => {
  const step = 112 / count;
  return <g className="fx-rakes">{range(count).map((i) => { const x = 148 - i * step; const foot = 162 - (count - i) * 3; return <path key={i} d={`M${x} ${12 + i * 5}C${x - 16} 56 ${x - 40} 108 ${x - 56} ${foot} ${x - 24} 122 ${x + 2} 70 ${x} ${12 + i * 5}Z`} fill={colour} stroke={edge} strokeWidth="9" strokeLinejoin="round" style={{ '--n': i }} />; })}</g>;
};
/** Mad Cat's claws, going round whoever it hits in a curve. */
const Swipes = () => <g className="fx-swipes" fill="#fffaf0" stroke="#e07a12" strokeWidth="10" strokeLinejoin="round">{range(4).map((i) => { const y = 42 + i * 27; return <path key={i} d={`M14 ${y + 6}C58 ${y - 16} 118 ${y - 14} 168 ${y + 16} 116 ${y + 1} 62 ${y - 2} 14 ${y + 6}Z`} style={{ '--n': i }} />; })}</g>;
/** Its claws on both sides, closing. There is nothing between them but whoever it takes. */
const Hooks = () => [false, true].map((far) => (
  <g key={far} transform={far ? 'matrix(-1 0 0 1 180 0)' : undefined}>
    <g className="fx-hooks" fill="#fffaf0" stroke="#c2620a" strokeWidth="6.500" strokeLinejoin="round">{[[-6, 44, 14], [-14, 84, 0], [-6, 124, -14]].map(([x, y, turn]) => <path key={y} transform={`translate(${x} ${y}) rotate(${turn})`} d="M-6 0C14-22 50-16 66 12 42 0 18 2-6 0Z" />)}</g>
  </g>
));

const SPLAT = 'M90 30C97 50 107 38 114 48 117 60 137 50 136 65 132 79 152 82 142 95 130 104 140 122 125 124 112 120 108 142 95 137 85 130 73 147 65 134 63 120 40 129 41 112 46 100 26 94 38 82 51 77 40 57 55 55 70 59 66 39 78 42 85 45 86 38 90 30ZM90 66C76 64 66 76 68 90 66 104 80 112 92 110 106 112 114 100 111 88 114 74 102 64 90 66Z';
/** A wisp of the dark. */
/** Something that comes up out of the ground on both sides, takes hold and pulls. */
const Talons = () => [false, true].map((far) => (
  <g key={far} transform={far ? 'matrix(-1 0 0 1 180 0)' : undefined}>
    <g className="fm-talons" stroke={FIRE.edge} strokeWidth="6" strokeLinejoin="round">
      <path d="M-4 188C-14 148-10 116 10 92L30 104C18 128 18 156 28 188Z" fill="#4a1206" />
      {[[8, 96, -8, 1], [20, 104, 16, 1.08], [26, 122, 42, 0.92]].map(([x, y, turn, size]) => <path key={y} transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} d="M-9 8C-10-14 2-38 30-46 20-30 18-12 14 8Z" fill={FIRE.outer} />)}
      <path d="M4 176C-2 150 2 126 14 110" fill="none" stroke={FIRE.inner} strokeWidth="5" strokeLinecap="round" />
    </g>
  </g>
));

/* ── MARKS ───────────────────────────────────────────────────────── */

const MARKS = {
  /** Squash: one heavy blow, in shadow, or in gold once it is a Super Simian. */
  punch: () => <><Pow points={8} near={46} fill="currentColor" /><Scatter shape={WISP} count={6} far={90} size={1.2} fill={['currentColor', '#2b1746']} /></>,
  /** Its special: everything it has, straight through. */
  pawnch: () => (
    <>
      <g className="fm-streaks" fill="#fffaf0" stroke={INK} strokeWidth="4" strokeLinejoin="round">{[[34, 118], [62, 150], [92, 172], [122, 146], [150, 112]].map(([y, far], i) => <path key={y} d={`M${-96 + i * 6} ${y}L${far} ${y - 5}L${far + 16} ${y}L${far} ${y + 5}Z`} style={{ '--n': i }} />)}</g>
      <Pow points={13} far={108} near={76} open={64} fill="currentColor" />
      <Scatter shape={CHUNK} count={9} far={112} size={1.4} fill={['#c79a5c', '#8f6a39', 'currentColor']} />
    </>
  ),
  /** Fuzzy: teeth out of the dark. */
  maul: () => <><Jaws gum="#2b1746" tooth="#f3ecff" mouth="canine" size={0.88} /><Scatter shape={WISP} count={6} far={88} size={1.15} fill={['#6d3fe0', '#2b1746']} /></>,
  /** Its special: the bite, three claws, and what was their armour. */
  rending: () => <><Jaws gum="#2b1746" tooth="#f3ecff" mouth="canine" size={0.98} turn={-14} /><g style={{ '--at': '0.3s' }} className="fm-late"><Rakes count={3} colour="#fff" edge="#7c3aed" /></g><Scatter shape={PLATE} count={7} far={104} size={1.25} fill={['#e2e8f0', '#94a3b8', '#64748b']} stroke="#1e293b" spin={320} /></>,
  /** Fluffy: fire on every side. */
  scorch: () => <><g className="fx-pow">{range(8).map((i) => <g key={i} transform={`rotate(${i * 45 + 12} 90 90) translate(90 ${i % 2 ? 34 : 24}) scale(${i % 2 ? 1.3 : 1.75})`} stroke={FIRE.edge} strokeWidth="2.800" strokeLinejoin="round"><path d={FLAME} fill={FIRE.outer} /><path d={FLAME_IN} fill={FIRE.inner} stroke="none" /></g>)}</g><Scatter shape={SPARKLE} count={5} far={92} size={0.9} fill={[FIRE.core, FIRE.inner]} stroke={FIRE.edge} /></>,
  /** Its special: something has hold of it. */
  dragged: Talons,
  /** Syrup: it sticks, and it fizzes. */
  venomous: () => <><path className="fx-splat" d={SPLAT} fill={VENOM.body} fillRule="evenodd" stroke={VENOM.edge} strokeWidth="6" strokeLinejoin="round" /><g className="fx-splat" fill={VENOM.light} stroke={VENOM.edge} strokeWidth="3.500">{[[56, 70, 8], [122, 68, 6], [118, 116, 9], [66, 118, 6], [50, 96, 5]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g><Scatter shape={DROPLET} count={7} far={94} size={1.2} fill={[VENOM.body, VENOM.light]} stroke={VENOM.edge} /></>,
  /** The same, and purple: Toxic, in the Redux. */
  toxined: () => <><path className="fx-splat" d={SPLAT} fill={TOXIN.body} fillRule="evenodd" stroke={TOXIN.edge} strokeWidth="6" strokeLinejoin="round" /><g className="fx-splat" fill={TOXIN.light} stroke={TOXIN.edge} strokeWidth="3.500">{[[56, 70, 8], [122, 68, 6], [118, 116, 9], [66, 118, 6], [50, 96, 5]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g><Scatter shape={DROPLET} count={7} far={94} size={1.2} fill={[TOXIN.body, TOXIN.light]} stroke={TOXIN.edge} /></>,
  /** Sprinkles: a ring of every colour. */
  sparkled: () => <><g className="fx-pow" fill="none"><circle cx="90" cy="90" r="62" stroke={INK} strokeWidth="37" />{PARTY.map((hex, i) => <circle key={hex} cx="90" cy="90" r={76 - i * 5.400} stroke={hex} strokeWidth="5.800" />)}</g><Scatter shape={SPARKLE} count={8} far={96} size={1.15} fill={PARTY} /></>,
  /** Foxy: a diamond, and hearts for whoever falls for it. */
  charmed: () => <><path className="fx-pow" d="M90 8 142 90 90 172 38 90ZM90 50 64 90 90 130 116 90Z" fill="#ff4fa0" fillRule="evenodd" stroke="#6b0f45" strokeWidth="6" strokeLinejoin="round" /><Scatter shape={HEART} count={6} far={90} size={0.9} fill={['#ff9fd2', '#c084fc', '#ffd6ea']} stroke="#6b0f45" spin={40} /></>,
  /** Shiva: the edge of something very heavy, and what it knocks loose. */
  cleaved: () => <><path className="hr-cut" d="M158 4C182 76 142 152 26 176 104 138 130 78 118 20Z" fill="#fff6df" stroke={INK} strokeWidth="7" strokeLinejoin="round" /><Scatter shape={CHUNK} count={6} far={88} size={1.2} fill={['currentColor', '#8f6a39']} /></>,
  /** Her special: the same cut twice as wide, with its colour behind it. */
  cleft: () => (
    <>
      <path className="hr-cut" d="M172-34C216 74 158 186-12 212 98 160 140 70 116-14Z" fill="currentColor" stroke={INK} strokeWidth="8" strokeLinejoin="round" />
      <path className="hr-cut" d="M164-8C192 78 142 164 18 194 106 146 134 72 124 8Z" fill="#fffaf0" />
      <Scatter shape={CHUNK} count={9} far={116} size={1.5} fill={['currentColor', '#c79a5c', '#8f6a39']} />
    </>
  ),
  /** The Mantis: both scythes at once, across each other. */
  scythed: () => <><path className="hr-cut" d="M160 6C190 74 146 156 20 178 100 134 128 74 122 20Z" fill="#ecfccb" stroke="#1a2e05" strokeWidth="7" strokeLinejoin="round" /><g transform="matrix(-1 0 0 1 180 0)"><path className="hr-cut" d="M160 6C190 74 146 156 20 178 100 134 128 74 122 20Z" fill="#a3e635" stroke="#1a2e05" strokeWidth="7" strokeLinejoin="round" /></g><Scatter shape={LEAF} count={7} far={96} size={1.2} fill={['#a3e635', '#4d7c0f', '#ecfccb']} stroke="#1a2e05" /></>,
  /** The Paralisk: long yellow needles from both sides, and sparks where they went in. */
  needled: () => <><g className="fx-fangs" fill="#fde047" stroke="#4a044e" strokeWidth="5" strokeLinejoin="round">{[[34, -6], [66, 8], [104, 8], [138, -6]].map(([x, y]) => <path key={x} d={`M${x - 9} ${y}L${x + 9} ${y}L${x + (90 - x) * 0.2} ${y + 82}Z`} />)}</g><g className="fx-fangs fx-fangs--low" fill="#e879f9" stroke="#4a044e" strokeWidth="5" strokeLinejoin="round">{[[50, 184], [88, 192], [126, 184]].map(([x, y]) => <path key={x} d={`M${x - 9} ${y}L${x + 9} ${y}L${x + (90 - x) * 0.2} ${y - 76}Z`} />)}</g><Scatter shape={SPARKLE} count={6} far={88} size={1.1} fill={['#fef08a', '#fff']} stroke="#713f12" /></>,
  /** Its special: every nerve there is lights up. */
  nerved: () => <><Jaws gum="#86198f" tooth="#fef08a" mouth="canine" size={0.98} turn={-8} /><g className="fx-pow" fill="none" strokeLinejoin="round" strokeLinecap="round">{[['#4a044e', 11], ['#fde047', 6], ['#fff', 2.2]].map(([tone, wide]) => range(6).map((i) => <path key={`${tone}${i}`} transform={`rotate(${i * 60 + 14} 90 90)`} d="M90 62 80 44 98 34 84 12 96-8" stroke={tone} strokeWidth={wide} />))}</g><Scatter shape={SPARKLE} count={9} far={110} size={1.4} fill={['#fef08a', '#fff', '#f0abfc']} stroke="#713f12" /></>,
  /** The Blightmaw, in passing: mandibles from both sides, and bits of armour. */
  mangled: ({ late }) => <g style={{ '--wait': `${late}s` }}><g className="fx-pow" fill="#cfe58a" stroke="#1c2608" strokeWidth="6" strokeLinejoin="round"><path d="M8 34C36 26 70 44 84 84 66 72 52 72 44 78 40 60 26 46 8 34Z" /><path d="M172 34C144 26 110 44 96 84 114 72 128 72 136 78 140 60 154 46 172 34Z" /><path d="M18 146C42 156 72 140 84 104 66 116 52 114 46 108 42 124 32 138 18 146Z" fill="#8fae45" /><path d="M162 146C138 156 108 140 96 104 114 116 128 114 134 108 138 124 148 138 162 146Z" fill="#8fae45" /></g><Scatter shape={PLATE} count={6} far={96} size={1.15} fill={['#e2e8f0', '#94a3b8', '#64748b']} stroke="#1e293b" spin={320} /></g>,
  /** Its special: the tail closes round them. */
  coiled: () => <><g className="fx-pow" fill="none" strokeLinecap="round">{[[46, 70], [84, 82], [122, 70]].map(([y, r], i) => <g key={y} transform={`rotate(${i % 2 ? 7 : -7} 90 ${y})`}>{[['#141c07', 24], ['#5b7d2a', 17], ['#a5cf55', 4]].map(([tone, wide]) => <path key={tone} d={`M${90 - r} ${y - 6}Q90 ${y + 28} ${90 + r} ${y - 6}`} stroke={tone} strokeWidth={wide} />)}</g>)}</g><Scatter shape={TUFT} count={5} far={86} fill={['#e9cf9c', '#c79a5c']} /></>,
  /** The Willow Wasp: one long stinger, straight through. */
  stinger: () => <><g className="fx-tusks" strokeLinejoin="round"><path d="M-30 78C30 70 100 78 178 90 100 102 30 110-30 102-20 94-20 86-30 78Z" fill="#facc15" stroke="#1c1305" strokeWidth="6" /><path d="M14 74 22 106M46 74 54 107M78 77 84 103" stroke="#1c1305" strokeWidth="8" /></g><Pow points={9} far={64} near={42} open={34} fill="#fff7c2" /><Scatter shape={SPARKLE} count={5} far={86} fill={['#fde047', '#fff']} stroke="#713f12" /></>,
  /** Its special: and something stays behind in there. */
  infested: () => <><g className="fx-tusks" strokeLinejoin="round"><path d="M-30 78C30 70 100 78 178 90 100 102 30 110-30 102-20 94-20 86-30 78Z" fill="#facc15" stroke="#1c1305" strokeWidth="6" /></g><g className="fx-splat" fill="#f3dc8a" stroke="#4a3305" strokeWidth="4.500">{[[58, 62, 13], [118, 58, 15], [130, 112, 13], [74, 126, 15], [46, 98, 11], [98, 34, 11]].map(([x, y, r]) => <g key={x}><ellipse cx={x} cy={y} rx={r * 0.82} ry={r} /><path d={`M${x - r * 0.4} ${y - r * 0.4}q${r * 0.3}-${r * 0.3} ${r * 0.6} 0`} fill="none" stroke="#fff8d8" strokeWidth="3" /></g>)}</g><Scatter shape={DROPLET} count={8} far={104} size={1.2} fill={['#f3dc8a', '#c9a13a']} stroke="#4a3305" /></>,
  /** The Contagion Strain: a wave that goes through them. */
  pulsed: () => <><g className="fx-pow" fill="none">{[[74, 14, '#2e1065'], [74, 8, '#e879f9'], [48, 10, '#2e1065'], [48, 5, '#67e8f9']].map(([r, wide, tone], i) => <circle key={i} cx="90" cy="90" r={r} stroke={tone} strokeWidth={wide} strokeDasharray={`${r * 0.9} ${r * 0.3}`} strokeLinecap="round" />)}</g><Scatter shape={SPARKLE} count={6} far={92} fill={['#e879f9', '#67e8f9']} stroke="#2e1065" /></>,
  /** The Hydra: a mouth, and every time it is another one of the five. */
  hydrajaws: ({ late, swing }) => <><Jaws gum={['#7e2a6b', '#9d3a86', '#6b1f5a', '#a8478f', '#5e1450'][swing % 5]} tooth="#fdf2ff" mouth={['canine', 'even', 'crooked'][swing % 3]} size={swing === 4 ? 1.24 : 0.92} turn={[-10, 24, -34, 14, 0][swing % 5]} at={late} /><Scatter shape={DROPLET} count={7} far={swing === 4 ? 118 : 94} size={1.25} fill={[TOXIN.body, TOXIN.light]} stroke={TOXIN.edge} /></>,
  /** The Corpse Garden: they burst all over them. */
  spored: () => <><g className="fx-splat" fill="#c084fc" stroke="#3b0f4f" strokeWidth="5">{range(9).map((i) => { const { x, y } = around(i, 9, 56 + ((i * 7) % 3) * 8, 0.3); return <circle key={i} cx={90 + x} cy={90 + y} r={11 + ((i * 5) % 3) * 4} fill={i % 3 ? '#c084fc' : '#f5e1ff'} />; })}</g><Scatter shape={SPARKLE} count={7} far={100} fill={['#f5e1ff', '#a3e635']} stroke="#3b0f4f" /></>,
  /** Garou: three claws, and wisps of wind off them. */
  windswept: () => <><Rakes count={3} colour={WIND.light} edge={WIND.edge} /><Scatter shape={WISP} count={6} far={92} size={1.1} fill={[WIND.body, WIND.dark]} stroke={WIND.edge} /></>,
  /** Renekton: brass on bone, and the sea that comes with it. */
  hammered: () => (
    <>
      <path className="hr-cut" d="M176-20C204 62 150 172-4 194 86 150 122 78 108-10Z" fill={SEA.body} stroke={SEA.edge} strokeWidth="7" strokeLinejoin="round" /><path className="hr-cut" d="M166-10C186 64 138 148 28 178 104 132 128 74 120 0Z" fill={SEA.foam} />
      <Pow points={10} far={82} near={54} open={42} fill="#f3cf7a" />
      <Scatter shape={DROPLET} count={9} far={104} size={1.35} fill={[SEA.body, SEA.light, SEA.foam]} stroke={SEA.edge} spin={60} />
    </>
  ),
  /** Marinska: they stay in for a moment, and it sprays. */
  pierced: () => (
    <>
      <path className="fx-splat" d={SPLAT} fill={BLOOD.body} fillRule="evenodd" stroke={BLOOD.edge} strokeWidth="6" strokeLinejoin="round" />
      {[[104, 62, -9], [84, 92, 2], [106, 120, 11]].map(([x, y, turn], i) => <g key={y} transform={`translate(${x} ${y}) rotate(${turn})`}><path className="fx-stick" d="M0 0-20-9-16-4-92-5C-100-2-100 2-92 5L-16 4-20 9Z" fill={BLOOD.bright} stroke={BLOOD.edge} strokeWidth="4" strokeLinejoin="round" style={{ '--n': i }} /></g>)}
      <Scatter shape={DROPLET} count={8} far={96} size={1.2} fill={[BLOOD.bright, BLOOD.body, BLOOD.light]} stroke={BLOOD.edge} spin={50} />
    </>
  ),
  /** Remielle on the ground: one rap with the cane, and a little earth. */
  rapped: () => <><path className="hr-cut" d="M150 10C166 72 128 140 40 160 104 122 122 72 116 18Z" fill="#fff" stroke={GHOST.edge} strokeWidth="6" strokeLinejoin="round" /><Pow points={8} far={66} near={44} open={34} fill={GHOST.light} /><Scatter shape={CHUNK} count={6} far={84} size={1.1} fill={['#c79a5c', '#8f6a39', GHOST.light]} /></>,
  /** And in the air: horns, wool, and the ground that comes along. */
  rammed: () => (
    <>
      <Pow points={12} far={96} near={64} open={50} fill={GHOST.light} />
      <Scatter shape={CHUNK} count={7} far={112} size={1.45} fill={['#c79a5c', '#8f6a39', '#e3c08a']} spin={320} />
      <Scatter shape={CURL} count={6} far={92} size={1.3} fill={[WOOL.body, WOOL.shade]} stroke={WOOL.edge} spin={140} />
    </>
  ),
  /** Sorrow's Children: a headbutt, and the mist it comes out of. */
  misted: () => <><Pow points={9} far={76} near={52} open={40} fill={MIST.light} /><Scatter shape={WISP} count={7} far={92} size={1.35} fill={[MIST.body, MIST.deep, MIST.light]} stroke={MIST.edge} spin={120} /></>,
  /** And the mist that closes round somebody. */
  shrouded: () => <><g className="fx-pow" fill="none" strokeLinecap="round">{[[44, 72], [90, 84], [134, 70]].map(([y, r], i) => <g key={y} transform={`rotate(${i % 2 ? 8 : -8} 90 ${y})`}>{[[MIST.edge, 24], [MIST.body, 17], [MIST.light, 5]].map(([tone, wide]) => <path key={tone} d={`M${90 - r} ${y - 8}Q90 ${y + 30} ${90 + r} ${y - 8}`} stroke={tone} strokeWidth={wide} />)}</g>)}</g><Scatter shape={WISP} count={6} far={92} size={1.4} fill={[MIST.body, MIST.light]} stroke={MIST.edge} /></>,
  /** Punchadillo: a quick one, all sparks. */
  jab: () => <><Pow points={13} far={72} near={52} open={42} fill="#ffb020" /><Scatter shape={SPARKLE} count={5} far={86} fill="#fff27a" /></>,
  /** Cerberus: a mouth on fire. */
  hellbite: () => <Jaws gum="#c2260c" tooth="#fff0d0" mouth="canine" flames size={0.86} />,
  /** Its special: both heads, one after the other. */
  /** Shiva's: the two mouths of the hounds, and no fire in them. */
  feralfangs: () => <><Jaws gum="#a4672a" tooth="#fffdf6" mouth="canine" size={0.78} turn={-26} /><Jaws gum="#6d3d14" tooth="#fff2d6" mouth="canine" size={0.88} turn={24} at={0.26} /></>,
  twinbite: () => <><Jaws gum="#c2260c" tooth="#fff0d0" mouth="canine" flames size={0.76} turn={-26} /><Jaws gum="#7a1a03" tooth="#ffe3ad" mouth="canine" flames size={0.86} turn={24} at={0.3} /></>,
  /** Thunder Mane: teeth of lightning. */
  zapbite: () => <Jaws gum="#1c8fdc" tooth="#fff06a" jagged />,
  /** Its special: two fangs of lightning, one from above and one from below. */
  boltfang: () => <><g className="fx-fangs" fill="#fff06a" stroke="#14548c" strokeWidth="6" strokeLinejoin="round"><path d="M70 0 34 58 58 56 38 116 96 44 68 46 104 0Z" /></g><g className="fx-fangs fx-fangs--low" fill="#fff06a" stroke="#14548c" strokeWidth="6" strokeLinejoin="round"><path d="M110 180 146 122 122 124 142 64 84 136 112 134 76 180Z" /></g><Scatter shape={SPARKLE} count={6} far={92} size={1.15} fill={['#fff27a', '#8fd8ff']} /></>,
  /** Ice Mane: teeth of ice, and splinters. */
  frostbite: () => <><Jaws gum="#0e7490" tooth="#e8fdff" jagged /><Scatter shape={CRYSTAL} count={6} far={90} size={0.8} fill={[ICE.light, ICE.body, ICE.dark]} stroke={ICE.edge} /></>,
  /** Its special: two fangs of ice, and a frozen ring that bursts. */
  icefang: () => <><g className="fx-fangs" fill={ICE.light} stroke={ICE.edge} strokeWidth="6" strokeLinejoin="round"><path d="M52 0 76 6 60 100Z" /><path d="M128 0 104 6 120 100Z" /></g><g className="fx-fangs fx-fangs--low" fill={ICE.body} stroke={ICE.edge} strokeWidth="6" strokeLinejoin="round"><path d="M78 180 90 92 102 180Z" /></g><Scatter shape={CRYSTAL} count={9} far={104} size={1.1} fill={[ICE.light, ICE.body, ICE.dark]} stroke={ICE.edge} spin={260} /></>,
  /** Cream Hog: a heart that bursts into little ones. */
  smitten: () => <><path className="fx-pow" d="M90 164C16 108 6 78 14 52 24 22 64 16 90 54 116 16 156 22 166 52 174 78 164 108 90 164ZM90 130C136 94 142 76 137 62 130 46 106 50 90 80 74 50 50 46 43 62 38 76 44 94 90 130Z" fill="#ff7fbf" fillRule="evenodd" stroke="#8a1f57" strokeWidth="6" strokeLinejoin="round" /><Scatter shape={HEART} count={7} far={90} size={0.95} fill={['#ff9fd2', '#ffd6ea', '#f0559f']} stroke="#8a1f57" spin={40} /></>,
  /** Fish Sticks' special: the wave goes right through, and leaves drops in the air. */
  wash: () => <><g className="fx-tusks" fill="none" strokeLinecap="round">{[[26, 58], [68, 72], [110, 84]].map(([x, tall]) => <g key={x}><path d={`M${x} ${90 - tall}Q${x + 46} 90 ${x} ${90 + tall}`} stroke="#0c4a6e" strokeWidth="17" /><path d={`M${x} ${90 - tall}Q${x + 46} 90 ${x} ${90 + tall}`} stroke="#7dd3fc" strokeWidth="8.500" /></g>)}</g><Scatter shape={DROPLET} count={7} far={92} size={1.1} fill={['#a5e3ff', '#e0f6ff']} stroke="#0c4a6e" /></>,
  /** Lovey and Dovey: a bubble bursts, in the colour of whoever blew it. */
  pop: () => <><g className="fx-pow" fill="none" strokeLinecap="round"><circle cx="90" cy="90" r="66" stroke="#12324a" strokeWidth="13" strokeDasharray="46 23" /><circle cx="90" cy="90" r="66" stroke="currentColor" strokeWidth="6.500" strokeDasharray="46 23" /><path d="M52 62Q64 44 84 40" stroke="#fff" strokeWidth="7" /></g><Scatter shape={DROPLET} count={7} far={90} size={1.15} fill={['currentColor', '#fff']} stroke="#12324a" /></>,
  /** Ironback Badger: claws like steel, and plates that ring. */
  steel: () => <><g transform="rotate(-24 90 90)"><Rakes count={4} colour="#eef4fa" edge="#475569" /></g><Scatter shape={PLATE} count={5} far={88} size={1.1} fill={['#cbd5e1', '#94a3b8']} stroke="#334155" /></>,
  /** Man Boar Pig: a whole pet, at full speed. The largest burst there is. */
  bowled: () => <><Pow points={15} far={128} near={88} open={66} fill="#fff7e8" /><Pow points={15} far={108} near={78} open={62} fill="#ff8a3c" /><Scatter shape={CHUNK} count={11} far={128} size={1.6} fill={['#c79a5c', '#8f6a39', '#fff7e8']} spin={320} /></>,
  /** Honey Buddy Bear: the honey lands, and that is harmless. The bees that come for it are not (BeeSwarm in Worn.jsx). */
  stung: () => <><path className="fx-splat" d={SPLAT} fill={HONEY.body} fillRule="evenodd" stroke={HONEY.edge} strokeWidth="6" strokeLinejoin="round" /><Scatter shape={DROPLET} count={5} far={92} size={1.2} fill={[HONEY.body, HONEY.light]} stroke={HONEY.edge} spin={40} /></>,
  /** Honey Badger: a cell of comb that bursts, and honey everywhere. */
  honeyed: () => <><path className="fx-pow" d="M90 8 161 49V131L90 172 19 131V49ZM90 46 52 68V112L90 134 128 112V68Z" fill={HONEY.body} fillRule="evenodd" stroke={HONEY.edge} strokeWidth="6" strokeLinejoin="round" /><Scatter shape={DROPLET} count={8} far={94} size={1.35} fill={[HONEY.body, HONEY.light, HONEY.dark]} stroke={HONEY.edge} /></>,
  /** Solar Mane: a small sun, open in the middle. */
  sunburst: () => <><g className="fx-pow" strokeLinejoin="round"><path d={`${star(14, 88, 60, 0.1)}M90 48a42 42 0 1 0 .1 0Z`} fill={FIRE.inner} fillRule="evenodd" stroke={FIRE.edge} strokeWidth="6" /><circle cx="90" cy="90" r="49" fill="none" stroke={FIRE.core} strokeWidth="6" /></g><Scatter shape={SPARKLE} count={5} far={92} size={1.1} fill={[FIRE.core, FIRE.outer]} stroke={FIRE.edge} /></>,
  /** Royal Grouse and its Goons: the point of a leek, and bits of green. */
  speared: () => <><g className="fx-tusks" stroke="#1f4a17" strokeWidth="6" strokeLinejoin="round"><path d="M0 72C52 70 108 76 176 90 108 104 52 110 0 108 18 96 18 84 0 72Z" fill="#7ed957" /><path d="M12 82C60 82 104 86 146 90 104 94 60 98 12 98Z" fill="#f4fbe6" stroke="none" /></g><Scatter shape={LEAF} count={6} far={90} size={1.15} fill={['#4d9b3a', '#b6ef8a', '#f4fbe6']} stroke="#1f4a17" /></>,
  /** Jackalope: two feet at once, and off again. */
  thump: () => <><Pow points={10} far={78} near={52} open={42} fill="#e2fbff" /><Scatter shape={TUFT} count={6} far={92} size={1.35} fill={['#fffaf0', '#e9cf9c', '#bfeaf5']} spin={120} /></>,
  /** Clay Pigeon: a clay disc, in pieces. */
  shard: () => <><g className="fx-pow" fill="none"><circle cx="90" cy="90" r="60" stroke={INK} strokeWidth="33" strokeDasharray="50 12.800" /><circle cx="90" cy="90" r="60" stroke="#f08a3c" strokeWidth="21" strokeDasharray="44 18.800" strokeDashoffset="-3" /><circle cx="90" cy="90" r="60" stroke="#ffc08a" strokeWidth="5" strokeDasharray="44 18.800" strokeDashoffset="-3" /></g><Scatter shape={CHUNK} count={7} far={94} size={1.35} fill={['#f08a3c', '#c75f1c', '#ffc08a']} spin={280} /></>,
  /** Cockatrice: a crust of stone that cracks as it sets. */
  stoned: () => <><path className="fx-pow" d={`${star(9, 86, 62, 0.3)}${star(9, 52, 40, 0.1)}`} fill="#a8a29e" fillRule="evenodd" stroke={INK} strokeWidth="6" strokeLinejoin="round" /><Scatter shape={CHUNK} count={6} far={90} size={1.2} fill={['#d6d3d1', '#8a837c', '#b9b48a']} /></>,
  /** Its special: the last thing they see. */
  gazed: () => <><g className="fx-pow" strokeLinejoin="round"><path d="M4 90C34 40 62 24 90 24S146 40 176 90C146 140 118 156 90 156S34 140 4 90ZM26 90C46 124 68 138 90 138S134 124 154 90C134 56 112 42 90 42S46 56 26 90Z" fill="#facc15" fillRule="evenodd" stroke={INK} strokeWidth="6" /><path d="M90 52C100 74 100 106 90 128 80 106 80 74 90 52Z" fill={INK} /></g><Scatter shape={CHUNK} count={6} far={96} size={1.25} fill={['#d6d3d1', '#8a837c']} /></>,
  /** Stellar Peacock: a star that opens. */
  starlit: () => <><path className="fx-pow" d="M90 4 108 72 176 90 108 108 90 176 72 108 4 90 72 72ZM90 56 82 82 56 90 82 98 90 124 98 98 124 90 98 82Z" fill="#8be9ff" fillRule="evenodd" stroke="#12476b" strokeWidth="6" strokeLinejoin="round" /><Scatter shape={SPARKLE} count={7} far={92} size={1.1} fill={['#fff', '#f0abfc', '#8be9ff']} stroke="#12476b" /></>,
  /** Terror Terrier: it bites and does not let go. */
  chomp: () => <g className="fx-shake"><Jaws gum="#7c3aed" mouth="canine" size={0.84} /></g>,
  /** Gnollbacabra: crooked yellow teeth. */
  gnash: () => <Jaws gum="#4b3a45" tooth="#f6d774" mouth="crooked" turn={-16} size={0.92} />,
  /** Chupacabra: four long fangs. */
  fangs: () => <><g className="fx-fangs" fill="#fff7e8" stroke="#5b0f1e" strokeWidth="6" strokeLinejoin="round"><path d="M48 12C66 34 66 66 58 96 46 72 36 42 48 12Z" /><path d="M132 12C114 34 114 66 122 96 134 72 144 42 132 12Z" /></g><g className="fx-fangs fx-fangs--low" fill="#fff7e8" stroke="#5b0f1e" strokeWidth="6" strokeLinejoin="round"><path d="M66 168C78 146 78 124 72 98 62 118 56 146 66 168Z" /><path d="M114 168C102 146 102 124 108 98 118 118 124 146 114 168Z" /></g></>,
  /** Balto: three claws, and for its special five of them in red. */
  claws: () => <Rakes count={3} colour="#fff" edge="#a2660f" />,
  rend: () => <Rakes count={5} colour="#fff" edge="#c81e33" />,
  /** Mad Cat: a swat, and for its special it takes hold. */
  swat: Swipes,
  grab: Hooks,
  /** Gore Boar: two gashes, all the way through. */
  tusks: () => <g className="fx-tusks" fill="#fffaf0" stroke="#a3142b" strokeWidth="7" strokeLinejoin="round"><path d="M2 74C54 80 112 70 172 42 122 80 62 96 2 86Z" /><path d="M2 118C54 112 112 118 172 142 118 136 58 136 2 130Z" /></g>,
  /** Disaster Duck: three quick pecks, and a few feathers. */
  /** Darkwing Duck: pecks out of the dark, and feathers with a violet edge. */
  nightpeck: () => <>{[[58, 60], [124, 82], [76, 124]].map(([x, y], i) => <g key={y} transform={`translate(${x} ${y})`}><path className="fx-tap" d={SPARKLE} fill="#c084fc" stroke="#1e0b36" strokeWidth="2.400" strokeLinejoin="round" style={{ '--n': i }} /></g>)}<Scatter shape={FEATHER} count={7} far={92} size={1.4} fill={['#3b1a63', '#7c3aed', '#1e0b36']} stroke="#c084fc" spin={260} /></>,
  peck: () => <>{[[60, 62], [122, 84], [74, 122]].map(([x, y], i) => <g key={y} transform={`translate(${x} ${y})`}><path className="fx-tap" d={SPARKLE} fill="#ffc02e" stroke={INK} strokeWidth="2.200" strokeLinejoin="round" style={{ '--n': i }} /></g>)}<Scatter shape={FEATHER} count={4} far={84} size={1.3} fill={['#fff', '#f1d9d9']} spin={260} /></>,
  /** Emboar: it goes straight through, and the fire comes out on the other side. */
  flare: () => <g className="fx-flare">{[[14, 1.4], [166, 1.4], [46, 1.8], [134, 1.8], [90, 2.4]].map(([turn, size]) => <g key={turn} transform={`rotate(${turn} 74 92) translate(74 ${66 - size * 10}) scale(${size * 0.82} ${size})`} stroke={FIRE.edge} strokeWidth={5 / size} strokeLinejoin="round"><path d={FLAME} fill={FIRE.outer} /><path d={FLAME_IN} fill={FIRE.inner} stroke="none" /></g>)}</g>,
  /** Hunting Fox: a thrown rock breaks. */
  rock: () => <><circle className="sq-hit__ring" cx="90" cy="90" r="42" stroke="#fffaf0" /><Scatter shape={CHUNK} count={7} far={78} size={1.5} fill={['#a08d78', '#7d6b57', '#c4b29b']} /></>,
  /** Dragon Turtle: its shell, plate against bone. */
  shell: () => <><g className="fx-pow"><path d={`${hexagon(82)}${hexagon(52)}`} fill="#8b5cf6" fillRule="evenodd" stroke={INK} strokeWidth="6" strokeLinejoin="round" /><path d={range(6).map((i) => { const [a, b] = [around(i, 6, 52, 0.5236), around(i, 6, 82, 0.5236)]; return `M${90 + a.x} ${90 + a.y}L${90 + b.x} ${90 + b.y}`; }).join('')} stroke={INK} strokeWidth="5" /></g><Scatter shape={PLATE} count={6} far={92} size={1.15} fill={['#a78bfa', '#ddd6fe']} /></>,
  /** Scruffy: a headbutt, mostly fur. */
  butt: () => <><path className="fx-pow" d={`${star(15, 86, 60, 0.1)}${star(13, 50, 38, 0.4)}`} fill="#efe9df" fillRule="evenodd" stroke="#4d453c" strokeWidth="6" strokeLinejoin="round" /><Scatter shape={TUFT} count={6} far={92} size={1.5} fill={['#cfc7ba', '#8a847b']} stroke="#4d453c" spin={90} /></>,
  /** The sand jumps under Ground Pound. */
  crater: () => <Scatter shape={CHUNK} count={9} far={92} size={1.35} fill={['#c79a5c', '#8f6a39', '#e3c08a']} />,
  /** Mosstiff: a ball of moss, that sticks in clumps. */
  moss: () => <><g className="fx-splat">{[[54, 74, 0.86, -20], [126, 62, 0.78, 30], [100, 126, 1.05, 8]].map(([x, y, size, turn]) => <g key={x} transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}><path d="M0-32C12-34 18-24 28-22 38-14 30-4 36 6 34 20 22 20 14 30 2 36-6 26-18 28-32 26-28 12-36 4-38-10-26-12-24-24-14-34-8-28 0-32Z" fill="#4d9b3a" stroke="#1f4a17" strokeWidth="6" strokeLinejoin="round" /><path d="M-18-6c2-10 14-12 18-4M4 12c4-8 16-6 16 2M-14 14c2-5 8-5 11-1" fill="none" stroke="#a5e07c" strokeWidth="5" strokeLinecap="round" /></g>)}</g><Scatter shape={LEAF} count={6} far={90} size={1.2} fill={['#7ed957', '#b6ef8a']} stroke="#1f4a17" /></>,
  /** Milk Truck: a splash. */
  milk: () => <><path className="fx-splat" d={SPLAT} fill="#fff" fillRule="evenodd" stroke="#7f8fb8" strokeWidth="6" strokeLinejoin="round" /><Scatter shape={DROPLET} count={7} far={94} size={1.25} fill="#fff" stroke="#7f8fb8" /></>,
  /** Weasler: the dark curls in. */
  shadow: () => <g className="fx-swirl" fill="#4c1d95" stroke={INK} strokeWidth="5" strokeLinejoin="round">{range(5).map((i) => <path key={i} transform={`rotate(${i * 72} 90 90)`} d="M88 92C90 54 124 34 158 46 126 54 112 74 98 96Z" />)}<circle cx="90" cy="90" r="13" fill="#c4b5fd" /></g>,
  /** Quillbacabra: they stay in. */
  quilled: () => range(5).map((i) => <g key={i} transform={`translate(${66 + (i % 3) * 26} ${66 + Math.floor(i / 3) * 40}) scale(1.150)`}><path className="fx-stick" d="M0 0-58-7-70 0-58 7Z" fill={QUILL.light} stroke={QUILL.edge} strokeWidth="4" strokeLinejoin="round" style={{ '--n': i }} /></g>),
  /** Terror Terrier's special: a fight in a cloud of dust, that is as high as their bellies. */
  tussle: () => (
    <><g className="fx-limbs" stroke={INK} strokeLinecap="round" strokeWidth="5" strokeLinejoin="round">{[[22, 88, -52], [158, 84, 44]].map(([x, y, turn]) => <path key={turn} transform={`translate(${x} ${y}) rotate(${turn})`} d="M-9 24V-8C-13-20 13-20 9-8V24Z" fill="#6d5a86" />)}</g><g className="fx-cloud">{range(7).map((i) => <circle key={i} cx={24 + i * 22} cy={126 - Math.sin((i / 6) * 3.14) * 9 + (i % 2) * 7} r={17 + (i % 3) * 3} fill="#f3e3c3" stroke={INK} strokeWidth="6" />)}<path d="M20 126h140v18H20Z" fill="#f3e3c3" /></g><Scatter shape={SPARKLE} count={5} far={92} size={1.2} fill="#ffd83d" /></>
  ),
};

/** The mark a blow leaves. `kind` is a `strike` in looks.js. */
/** `late` is how much later than usual the blow lands, and `swing` which one of several it is. */
export const Strike = ({ kind, late = 0, swing = 0 }) => MARKS[kind]({ late, swing });

/* ── WHAT CROSSES THE SAND ───────────────────────────────────────── */

const LOBBED = {
  rock: <path d="M6 26 2 12 14 2 30 4 38 16 34 30 20 36Z" fill="#a08d78" stroke={INK} strokeWidth="4" strokeLinejoin="round" />,
  moss: <><circle cx="20" cy="20" r="16" fill="#4d9b3a" stroke="#1f4a17" strokeWidth="4" /><path d="M8 14c6 4 10 0 12-6M22 32c0-6 6-10 12-9M10 26c4-2 8 0 10 4" fill="none" stroke="#a5e07c" strokeWidth="4" strokeLinecap="round" /></>,
  glob: <g stroke={VENOM.edge} strokeWidth="4" strokeLinejoin="round"><path d="M20 1C28 8 40 12 38 24 36 38 22 40 13 36 2 32 1 20 7 12 11 7 16 8 20 1Z" fill={VENOM.body} /><circle cx="15" cy="17" r="5" fill={VENOM.light} strokeWidth="2.500" /><circle cx="27" cy="27" r="3.500" fill={VENOM.light} strokeWidth="2.500" /></g>,
  toxglob: <g stroke={TOXIN.edge} strokeWidth="4" strokeLinejoin="round"><path d="M20 1C28 8 40 12 38 24 36 38 22 40 13 36 2 32 1 20 7 12 11 7 16 8 20 1Z" fill={TOXIN.body} /><circle cx="15" cy="17" r="5" fill={TOXIN.light} strokeWidth="2.500" /><circle cx="27" cy="27" r="3.500" fill={TOXIN.light} strokeWidth="2.500" /></g>,
  honey: <g stroke={HONEY.edge} strokeWidth="4" strokeLinejoin="round"><path d="M20 1C30 4 40 10 38 22 37 32 30 34 29 39 27 43 23 41 23 36 20 38 12 38 7 32 0 24 2 12 9 6 13 3 16 2 20 1Z" fill={HONEY.body} /><path d="M11 16C13 11 17 8 22 8" fill="none" stroke={HONEY.shine} strokeLinecap="round" /></g>,
  milk: <><path d="M20 2C30 14 36 20 36 26A16 14 0 0 1 4 26C4 20 10 14 20 2Z" fill="#fff" stroke="#7f8fb8" strokeWidth="4" /><path d="M12 26c0 5 4 7 8 7" fill="none" stroke="#c9d3ea" strokeWidth="4" strokeLinecap="round" /></>,
};
/** Something thrown, in a curve. */
function Lob({ from, to, kind }) {
  return <span className="fx-lob" style={{ left: from.x, top: from.y - 24, '--tx': `${to.x - from.x}px`, '--ty': `${to.y - from.y}px` }}><svg viewBox="0 0 40 40">{LOBBED[kind]}</svg></span>;
}
/** Five quills at once. */
function Volley({ from, to }) {
  const turn = Math.atan2(to.y - from.y, to.x - from.x);
  return range(5).map((i) => <svg key={i} className="fx-dart" viewBox="0 0 80 14" style={{ left: from.x, top: from.y - 24 + (i - 2) * 15, '--tx': `${to.x - from.x}px`, '--ty': `${to.y - from.y}px`, '--turn': `${turn}rad`, '--late': `${(i % 3) * 0.03}s` }}><path d="M2 7 58 2 78 7 58 12Z" fill={QUILL.light} stroke={QUILL.edge} strokeWidth="2.500" strokeLinejoin="round" /></svg>);
}
/** A heart that floats across, swelling as it goes. */
function Hearts({ from, to }) {
  return <span className="fx-shade" style={{ left: from.x, top: from.y - 20, '--tx': `${to.x - from.x}px`, '--ty': `${to.y - from.y}px` }}><svg className="is-floating" viewBox="-18 -16 36 32"><path d={HEART} fill="#ff7fbf" stroke="#8a1f57" strokeWidth="2.600" strokeLinejoin="round" /><path d="M-8.500-5C-7.500-8-5-8.500-3.500-7" fill="none" stroke="#fff" strokeWidth="2.400" strokeLinecap="round" /></svg></span>;
}
/** A bubble in the colour of whoever blew it, wobbling as it goes. */
const Bubble = ({ colour }) => <><circle r="15" fill={colour} fillOpacity="0.4" stroke="#12324a" strokeWidth="2.600" /><circle r="12.500" fill="none" stroke={colour} strokeWidth="2.600" /><path d="M-7.500-4C-6-8-3-9.500 0-9.500" fill="none" stroke="#fff" strokeWidth="2.800" strokeLinecap="round" /></>;
function Bubbles({ beat, from, to }) {
  return <span className="fx-shade" style={{ left: from.x, top: from.y - 20, '--tx': `${to.x - from.x}px`, '--ty': `${to.y - from.y}px` }}><svg className="is-floating" viewBox="-18 -16 36 32"><Bubble colour={beat.move.tint} /></svg></span>;
}
/** Something that flies straight, with its tail behind it. Drawn pointing right, its head at 0 0. */
const Straight = ({ from, to, children }) => (
  <svg className="fm-comet" viewBox="-150 -40 190 80" style={{ left: from.x, top: from.y - 20, '--tx': `${to.x - from.x}px`, '--ty': `${to.y - from.y}px`, '--turn': `${Math.atan2(to.y - from.y, to.x - from.x)}rad` }} strokeLinejoin="round">{children}</svg>
);
/** Fluffy: a bolt of fire. */
const Comet = (props) => <Straight {...props}><path d="M34 0C34 20 14 30-8 28-34 30-44 16-70 22-58 10-88 8-118 10-92 0-100-4-124-14-92-10-72-16-62-26-46-16-30-30-6-28 16-30 34-20 34 0Z" fill={FIRE.outer} stroke={FIRE.edge} strokeWidth="5" /><path d="M26 0C26 14 10 20-8 18-28 18-40 8-68 8-54 0-64-4-78-8-48-10-30-20-8-18 10-20 26-14 26 0Z" fill={FIRE.inner} /><circle cx="6" r="11" fill={FIRE.core} /></Straight>;
/** Sprinkles: a star that pulls a rainbow along. */
const Rainbow = (props) => <Straight {...props}><path d="M0-23H-142L-122 0-142 23H0Z" fill={INK} />{PARTY.map((hex, i) => <path key={hex} d={`M0 ${-18 + i * 6}H${-128 + Math.abs(i - 2.5) * -3}V${-12 + i * 6}H0Z`} fill={hex} />)}<circle r="27" fill="#fffaf0" stroke={INK} strokeWidth="5" /><path d="M0-19 5-6 18-6 8 3 12 16 0 8-12 16-8 3-18-6-5-6Z" fill="#ffd23f" stroke={INK} strokeWidth="3" /></Straight>;
/** Stellar Peacock: a ray that thins out behind its star. */
const Starlight = (props) => <Straight {...props}><path d="M4-15-146-3V3L4 15Z" fill="#8be9ff" stroke="#12476b" strokeWidth="4" /><path d="M4-7-120-1V1L4 7Z" fill="#fff" /><path d="M8-32 16-8 38 0 16 8 8 32 0 8-22 0 0-8Z" fill="#fff" stroke="#12476b" strokeWidth="4.500" /></Straight>;
/** Cockatrice: puffs of stone dust that swell on their way to every cell it breathes on. */
function Plume({ arena, beat, from }) {
  const cells = beat.cells.map((cell) => arena.centre(beat.cellSide, cell));
  return range(12).map((i) => {
    const to = cells[i % cells.length];
    const [dx, dy] = [((i * 37) % 64) - 32, ((i * 23) % 44) - 22];
    return <i key={i} className="nw-puff" style={{ left: from.x, top: from.y - 34, '--tx': `${to.x + dx - from.x}px`, '--ty': `${to.y + dy + 20 - from.y}px`, '--late': `${(i * 0.017).toFixed(3)}s`, '--tone': ['#b9b48a', '#8d8a78', '#d6d2b4'][i % 3] }} />;
  });
}
/** Foxy: it floats across, and turns as it goes. */
function Charm({ from, to }) {
  return <span className="fx-shade" style={{ left: from.x, top: from.y - 20, '--tx': `${to.x - from.x}px`, '--ty': `${to.y - from.y}px` }}><svg className="is-floating" viewBox="-18 -18 36 36"><path d={GEM} fill="#ff4fa0" fillRule="evenodd" stroke="#6b0f45" strokeWidth="2.600" strokeLinejoin="round" /></svg></span>;
}
/** Fuzzy's own shadow, twice, one on each side of it. They are there first. */
function Pack({ beat, byUid, from, to }) {
  const { id, side } = byUid.get(beat.actor);
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const long = Math.hypot(dx, dy) || 1;
  return [-1, 1].map((way) => <span key={way} className="fm-shadow" style={{ left: from.x, top: from.y, '--ox': `${((-dy / long) * way * 92).toFixed(0)}px`, '--oy': `${((dx / long) * way * 62).toFixed(0)}px`, '--tx': `${(dx * (1 - 60 / long)).toFixed(0)}px`, '--ty': `${(dy * (1 - 60 / long)).toFixed(0)}px`, '--late': `${way > 0 ? 0.06 : 0}s` }}><Sprite def={unitDef(id)} side={side} /></span>);
}
/** Lovey's special: a large one, that comes down on the free cell. */
function Bomb({ beat, from, to }) {
  return <span className="fx-lob fx-lob--big" style={{ left: from.x, top: from.y - 24, '--tx': `${to.x - from.x}px`, '--ty': `${to.y - from.y + 30}px` }}><svg viewBox="-18 -18 36 36"><Bubble colour={beat.move.tint} /></svg></span>;
}
/** Royal Grouse sends a goose. It runs up, leek first, and is gone. */
function Goose({ from, to, beat }) {
  const side = 1 - beat.cellSide;
  const long = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const stop = 74 / long;
  return <span className="fx-goose" style={{ left: from.x, top: from.y, '--tx': `${(to.x - from.x) * (1 - stop)}px`, '--ty': `${(to.y - from.y) * (1 - stop)}px` }}><Sprite def={MINIONS.goose_goon} side={side} /></span>;
}
/** A dark bolt that spins as it flies. */
function Shade({ from, to }) {
  return <span className="fx-shade" style={{ left: from.x, top: from.y - 20, '--tx': `${to.x - from.x}px`, '--ty': `${to.y - from.y}px` }}><svg viewBox="0 0 80 80">{range(4).map((i) => <path key={i} transform={`rotate(${i * 90} 40 40)`} d="M38 16C48 0 68 0 80 12 64 12 56 20 54 32Z" fill="#6d28d9" stroke={INK} strokeWidth="3.500" strokeLinejoin="round" />)}<circle cx="40" cy="40" r="22" fill="#4c1d95" stroke={INK} strokeWidth="4" /><circle cx="40" cy="40" r="9" fill="#c4b5fd" /></svg></span>;
}

/** The cells of a line, from the one nearest to whoever attacks it. */
const inLine = (arena, { cells, cellSide }, from) => cells.map((cell) => arena.centre(cellSide, cell)).sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y));
/** A spear of fire. It turns in front of the row, and goes down the whole of it. */
function Lance({ arena, beat, from }) {
  const line = inLine(arena, beat, from);
  const [near, far] = [line[0], line.at(-1)];
  const long = Math.hypot(far.x - near.x, far.y - near.y) || 1;
  const [ux, uy] = [(far.x - near.x) / long, (far.y - near.y) / long];
  const start = { x: near.x - ux * 150 - from.x, y: near.y - uy * 150 - from.y };
  const down = Math.atan2(uy, ux);
  const out = Math.atan2(start.y, start.x);
  /** The short way round, so it never spins. */
  const turn = down + Math.atan2(Math.sin(out - down), Math.cos(out - down));
  return (
    <span className="fx-lance" style={{ left: from.x, top: from.y - 6, '--sx': `${start.x}px`, '--sy': `${start.y}px`, '--tx': `${far.x + ux * 60 - from.x}px`, '--ty': `${far.y + uy * 60 - from.y}px`, '--out': `${turn}rad`, '--down': `${down}rad` }}>
      <svg viewBox="-6 -4 332 98" strokeLinejoin="round"><path d="M0 45C30 34 34 14 66 20 100 2 160 12 224 22L318 45 224 68C160 78 100 88 66 70 34 76 30 56 0 45Z" fill={FIRE.outer} stroke={FIRE.edge} strokeWidth="6" /><path d="M50 45C110 24 180 28 232 33L300 45 232 57C180 62 110 66 50 45Z" fill={FIRE.inner} /><path d="M120 45 236 39 288 45 236 51Z" fill={FIRE.core} /></svg>
    </span>
  );
}
/** Fish Sticks: waves of sound, one after another, down the whole row and out behind it. */
function Sonar({ arena, beat, from }) {
  const line = inLine(arena, beat, from);
  const far = line.at(-1);
  const [dx, dy] = [far.x - from.x, far.y - from.y];
  const long = Math.hypot(dx, dy) || 1;
  return range(4).map((i) => (
    <svg key={i} className="fx-wave" viewBox="-30 -70 60 140" fill="none" strokeLinecap="round" style={{ left: from.x, top: from.y - 8, '--tx': `${dx + (dx / long) * 90}px`, '--ty': `${dy + (dy / long) * 90}px`, '--turn': `${Math.atan2(dy, dx)}rad`, '--late': `${i * 0.08}s` }}>
      <path d="M-14-58Q26 0-14 58" stroke="#0c4a6e" strokeWidth="17" /><path d="M-14-58Q26 0-14 58" stroke={i % 2 ? '#e0f6ff' : '#38bdf8'} strokeWidth="9" />
    </svg>
  ));
}
/** Dragon Turtle's shell, down the row and back again. */
function Shell({ arena, beat, from }) {
  const line = inLine(arena, beat, from);
  const [near, far] = [line[0], line.at(-1)];
  return (
    <span className="fx-roll" style={{ left: from.x, top: from.y + 6, '--nx': `${near.x - from.x}px`, '--ny': `${near.y - from.y}px`, '--tx': `${far.x - from.x}px`, '--ty': `${far.y - from.y}px` }}>
      <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" fill="#5b2ea6" stroke={INK} strokeWidth="6" /><path d="M60 22 88 40V76L60 96 32 76V40Z" fill="#8b5cf6" stroke={INK} strokeWidth="5" strokeLinejoin="round" />{range(6).map((i) => <path key={i} transform={`rotate(${i * 60} 60 60)`} d="M60 22V4M52 8 60-6 68 8Z" fill="#fde68a" stroke={INK} strokeWidth="4" strokeLinejoin="round" />)}</svg>
    </span>
  );
}
const LANDED = star(11, 88, 54, 0.2);
/** A boxing glove for every cell of the grid, from above. Where someone stands, it lands with a burst. */
function Gloves({ arena, beat }) {
  /** On their backs, not in their faces. */
  const back = beat.cellSide === 0 ? -26 : 26;
  return beat.cells.map((cell, i) => {
    const { x, y, scale } = arena.centre(beat.cellSide, cell);
    const hits = beat.units.some((u) => u.side === beat.cellSide && u.cell === cell && beat.hits.some((h) => h.uid === u.uid));
    return (
      <span key={cell} style={{ '--late': `${((i * 5) % 9) * 0.024}s` }}>
        {hits && <svg className="fx-landed" viewBox="0 0 180 180" width={118 * scale} height={118 * scale} style={{ left: x - (59 - back) * scale, top: y - 54 * scale }}><path d={LANDED} fill="#ffb020" stroke={INK} strokeWidth="8" strokeLinejoin="round" /></svg>}
        <svg className="fx-drop" viewBox="0 0 90 120" width={52 * scale} height={70 * scale} style={{ left: x - (26 - back) * scale, top: y - 34 * scale }}>
          <g stroke={INK} strokeWidth="6" strokeLinejoin="round"><path d="M22 4h44v30H22Z" fill="#fff6e6" /><path d="M14 34h60c10 14 12 34 6 52-8 22-30 30-48 24C14 104 8 86 8 66c0-14 2-24 6-32Z" fill="#e5322d" /><path d="M22 58c-2 12 0 22 6 30" fill="none" stroke="#ffb1a8" strokeWidth="6" strokeLinecap="round" /></g>
        </svg>
      </span>
    );
  });
}

/** Special charge, pulled out of everyone who had any. */
function Siphon({ beat, byUid, arena, from }) {
  return beat.hits.filter((h) => byUid.get(h.uid).side === beat.cellSide).flatMap((h, n) => range(4).map((i) => {
    const at = arena.unit(byUid.get(h.uid));
    return <i key={`${h.uid}${i}`} className="fx-mote" style={{ left: at.x + ((i * 37) % 60) - 30, top: at.y + 20 - ((i * 23) % 50), '--tx': `${from.x - at.x}px`, '--ty': `${from.y - at.y}px`, '--late': `${n * 0.03 + i * 0.06}s` }} />;
  }));
}

/** Every passage in looks.js: what it needs is where it starts, where it is going, and the beat. */
const PASSAGES = {
  rock: ({ from, to }) => <Lob from={from} to={to} kind="rock" />,
  moss: ({ from, to }) => <Lob from={from} to={to} kind="moss" />,
  milk: ({ from, to }) => <Lob from={from} to={to} kind="milk" />,
  glob: ({ from, to }) => <Lob from={from} to={to} kind="glob" />,
  toxglob: ({ from, to }) => <Lob from={from} to={to} kind="toxglob" />,
  /** One for every cell, from a plant of the swamp. */
  globs: ({ from, arena, beat }) => beat.cells.map((cell) => <Lob key={cell} from={from} to={arena.centre(beat.cellSide, cell)} kind="glob" />),
  toxglobs: ({ from, arena, beat }) => beat.cells.map((cell) => <Lob key={cell} from={from} to={arena.centre(beat.cellSide, cell)} kind="toxglob" />),
  /** One that missed brings no bees. */
  honey: ({ from, to, beat }) => <><Lob from={from} to={to} kind="honey" />{waitOf(beat) > 0 && <BeeSwarm at={to} late={0.38} count={4} />}</>,
  bloodarrows: Arrows, plume: Plume, starlight: Starlight,
  comet: Comet, rainbow: Rainbow, charm: Charm, pack: Pack,
  volley: Volley, shade: Shade, heart: Hearts, bubble: Bubbles, bomb: Bomb, goose: Goose, lance: Lance, sonar: Sonar, shell: Shell, gloves: Gloves, siphon: Siphon,
};
export function Passage({ kind, arena, beat, byUid }) {
  const Piece = PASSAGES[kind] ?? SwampPassage;
  return <Piece {...(!PASSAGES[kind] && { kind })} arena={arena} beat={beat} byUid={byUid} from={arena.unit(byUid.get(beat.actor))} to={beat.target ? arena.unit(byUid.get(beat.target)) : arena.centre(beat.cellSide, beat.cells[0])} />;
}

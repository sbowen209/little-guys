/**
 * The statue of Reinhart in the middle of the lawn, on a round stone in a ring of fire, with now and
 * then a crackle of lightning. Drawn round 0, 0, the middle of the stone, where the ring is 100 wide
 * either way; course.js says where it goes and how large.
 *
 * Every part that moves is a layer of its own that only turns, grows or fades (loops.js).
 */

import { assetUrl } from '../../utils/assets.js';
import { smallArt } from '../../SquadBattler/ui/art.js';
import Loop from './Loop.jsx';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const f = (n) => n.toFixed(1);
const at = (radius, angle) => `${f(radius * Math.cos(angle))} ${f(radius * Math.sin(angle))}`;

/** Tongues of fire that lick outwards from a ring, leaning back as it turns. */
const tongues = (count, inside, reach) => {
  const wide = (Math.PI * 2) / count;
  const each = range(count).map((i) => {
    const from = i * wide;
    const tip = inside + reach * (0.55 + ((i * 5) % 7) / 14);
    return `Q${at(inside + reach * 0.5, from + wide * 0.02)} ${at(tip, from - wide * 0.35)}Q${at(inside + reach * 0.35, from + wide * 0.5)} ${at(inside, from + wide)}`;
  });
  return `M${at(inside, 0)}${each.join('')}Z`;
};
const OUTER = tongues(15, 72, 62);
const INNER = tongues(11, 70, 40);

const BOLTS = [
  ['M-20 2L-41-7L-38 6L-63-3L-70 11L-104 4', 'M-46-8L-59-35L-45-44L-62-78'],
  ['M24 6L44 16L51 5L72 17L82 6L108 15'],
  ['M44-6L58-38L43-50L61-84L50-96L64-124', 'M58-38L74-46'],
];

/** `size` is how tall the statue is, `ring` how wide the ring of fire is from its middle. */
export default function Shrine({ x, y, ring, size }) {
  return (
    <div className="rc-shrine" style={{ left: x, top: y, '--k': ring / 100 }}>
      <svg width="0" height="0">
        <defs>
          <radialGradient id="rcGlow"><stop offset="0.35" stopColor="#ff8a2a" stopOpacity="0.85" /><stop offset="0.7" stopColor="#ff7a1f" stopOpacity="0.4" /><stop offset="1" stopColor="#ff7a1f" stopOpacity="0" /></radialGradient>
          <radialGradient id="rcFire" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="130"><stop offset="0.56" stopColor="#ffc23d" /><stop offset="0.74" stopColor="#f8741f" /><stop offset="1" stopColor="#d5280f" stopOpacity="0.7" /></radialGradient>
          <radialGradient id="rcEmber" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="106"><stop offset="0.66" stopColor="#fff3b8" /><stop offset="1" stopColor="#ffc93f" /></radialGradient>
          <linearGradient id="rcStone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8f8a86" /><stop offset="1" stopColor="#b8b2ab" /></linearGradient>
        </defs>
      </svg>
      <div className="rc-shrine__ground">
        <Loop as="svg" of="glow" viewBox="-160 -160 320 320"><circle r="158" fill="url(#rcGlow)" /></Loop>
        <Loop as="svg" of="turn" viewBox="-160 -160 320 320"><path d={OUTER} fill="url(#rcFire)" /></Loop>
        <Loop as="svg" of="turn" late={0.4} viewBox="-160 -160 320 320"><path d={INNER} fill="url(#rcEmber)" /></Loop>
      </div>
      <svg className="rc-shrine__stone" viewBox="-90 -40 180 90">
        <path d="M-68-4v8a68 25 0 0 0 136 0v-8z" fill="#5f5a55" />
        <ellipse cy="-4" rx="68" ry="25" fill="url(#rcStone)" />
        <ellipse cy="1" rx="50" ry="13" fill="#2a2320" opacity="0.4" />
      </svg>
      <img className="rc-shrine__statue" src={assetUrl(smallArt('/images/characters/Reinhart_Statue.webp'))} alt="" draggable={false} style={{ height: size }} />
      {BOLTS.map((paths, i) => (
        <Loop key={i} as="svg" of="bolt" late={[0, 0.37, 0.71][i]} className="rc-shrine__bolt" viewBox="-120 -130 240 160">
          {[['#8f3df0', 8, 0.4], ['#c99bff', 4, 0.9], ['#fff', 1.8, 1]].map(([stroke, strokeWidth, opacity]) => <path key={stroke} d={paths.join('')} fill="none" strokeLinecap="round" strokeLinejoin="round" {...{ stroke, strokeWidth, opacity }} />)}
        </Loop>
      ))}
    </div>
  );
}

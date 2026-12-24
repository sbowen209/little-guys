/**
 * The coliseum at midday: the Pet Battler's arena (src/Pets/ui/ArenaBackdrop.jsx), bent
 * round into a bowl. The same sky, trees, crowd, sandstone, teal band and sand, with
 * arches above the stands, awnings, gates in the wall and a banner for each side.
 *
 * Drawn once. With `cover` it fills whatever it is in, as on the home page. The crowd jumps when the fight screen has the class
 * is-roar, which is plain CSS.
 *
 * Bands, measured in the middle. Everything curves down towards the sides, because the
 * wall there is closer to you:
 *    0-84   sky, trees and the upper arches     84-158  stands
 *  158-168  parapet                            168-240  wall             240-900  sand
 */

import { memo } from 'react';
import { assetUrl } from '../../utils/assets.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
/** The height of a curved line at x. `sag` is how much lower it is at the sides. */
const bow = (x, y, sag) => y + sag * ((x - 800) / 800) ** 2;
const line = (y, sag) => `M0 ${y + sag}Q800 ${y - sag} 1600 ${y + sag}`;
/** The area between two curved lines, each as [y, sag]. */
const band = ([top, topSag], [low, lowSag]) => `${line(top, topSag)}V${low + lowSag}Q800 ${low - lowSag} 0 ${low + lowSag}Z`;
const arch = (x, half, top, low) => `M${x - half} ${low}V${top + half}A${half} ${half} 0 0 1 ${x + half} ${top + half}V${low}Z`;

const ARCADE = [30, 12];
const STANDS = [84, 18];
const PARAPET = [158, 34];
const WALL = [168, 37];
const SAND = [240, 62];
/** A line part of the way down the wall: 0 is its top, 1 the sand. */
const onWall = (t) => [WALL[0] + (SAND[0] - WALL[0]) * t, WALL[1] + (SAND[1] - WALL[1]) * t];

/** The cast of the original arena, in the good seats. The parapet crops them. */
const CAST = [
  { src: '/images/characters/Gil.webp', x: 548, y: 76, w: 96, h: 104 },
  { src: '/images/characters/Castellan.webp', x: 612, y: 74, w: 84, h: 110 },
  { src: '/images/characters/shiva.webp', x: 916, y: 76, w: 94, h: 108, flip: true },
];
const SHIRTS = ['#8f8877', '#7c7565', '#a08d6d', '#9c9583', '#6a6354', '#b09a78'];
const ROWS = [{ y: 103, sag: 20, scale: 0.42 }, { y: 124, sag: 25, scale: 0.47 }, { y: 146, sag: 30, scale: 0.52 }];

function Crowd() {
  return ROWS.map(({ y, sag, scale }, row) => (
    <g key={y} className={`sq-crowd sq-crowd--${row}`}>
      {range(44).map((i) => {
        const x = 8 + i * 37 + (row % 2) * 18;
        const shirt = SHIRTS[(i * 5 + row * 2) % SHIRTS.length];
        return (
          <g key={i} transform={`translate(${x} ${bow(x, y, sag).toFixed(1)}) scale(${scale})`}>
            {(i * 7 + row) % 6 === 0 && <path d="M-19 34l-11-30M19 34l11-30" stroke="#b9ad95" strokeWidth="8" strokeLinecap="round" />}
            <path d="M-25 64c0-30 10-43 25-43s25 13 25 43z" fill={shirt} />
            <circle r="16" fill="#b9ad95" />
            <path d="M-16-3a16 16 0 0 1 32 0z" fill={(i + row) % 3 ? '#4c463b' : '#6e5a3c'} />
          </g>
        );
      })}
    </g>
  ));
}

function Gate({ x, half }) {
  const low = bow(x, ...SAND) + 1;
  const top = bow(x, ...onWall(0.14));
  const bars = range(5).map((i) => x - half + (half * 2 * (i + 0.5)) / 5);
  return (
    <g>
      <path d={arch(x, half + 9, top - 9, low)} fill="#c9b589" stroke="#96855f" strokeWidth="2" />
      <path d={arch(x, half, top, low)} fill="#2a1f13" />
      <g stroke="#6b5a42" strokeWidth="4">
        {bars.map((bar) => <path key={bar} d={`M${bar} ${top + half * 0.35}V${low - 6}`} />)}
        <path d={`M${x - half} ${top + half + 6}H${x + half}M${x - half} ${low - 16}H${x + half}`} />
      </g>
    </g>
  );
}

function Banner({ x, colour, dark }) {
  const top = bow(x, ...onWall(0.04));
  const long = 50 + bow(x, 0, 14);
  return (
    <g>
      <path d={`M${x - 24} ${top}h48`} stroke="#6b5434" strokeWidth="5" strokeLinecap="round" />
      <path d={`M${x - 19} ${top + 2}h38v${long}l-19-13-19 13z`} fill={colour} />
      <path d={`M${x - 19} ${top + 2}h38v7h-38z`} fill={dark} />
      <path d={`M${x} ${top + 17}l9 10-9 10-9-10z`} fill="#fbe7b0" />
    </g>
  );
}

function Coliseum({ cover = false }) {
  return (
    <svg className="sq-backdrop" viewBox="0 0 1600 900" preserveAspectRatio={cover ? 'xMidYMin slice' : undefined} aria-hidden="true">
      <defs>
        <linearGradient id="sqSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6fc4ee" /><stop offset="1" stopColor="#cfeaf5" /></linearGradient>
        <linearGradient id="sqArcade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#efe4c6" /><stop offset="1" stopColor="#cbb98f" /></linearGradient>
        <linearGradient id="sqStands" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8b8069" /><stop offset="1" stopColor="#b3a788" /></linearGradient>
        <linearGradient id="sqWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ecdfbf" /><stop offset="0.7" stopColor="#d8c8a2" /><stop offset="1" stopColor="#bba67c" /></linearGradient>
        <linearGradient id="sqColumn"><stop offset="0" stopColor="#cdbb92" /><stop offset="0.35" stopColor="#f6ecd2" /><stop offset="1" stopColor="#b5a077" /></linearGradient>
        <linearGradient id="sqSand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d6b888" /><stop offset="0.4" stopColor="#ead0a4" /><stop offset="1" stopColor="#f3dfbb" /></linearGradient>
        <radialGradient id="sqEdge" cx="50%" cy="56%" r="66%"><stop offset="0.62" stopColor="#5a3d18" stopOpacity="0" /><stop offset="1" stopColor="#5a3d18" stopOpacity="0.4" /></radialGradient>
      </defs>

      <rect width="1600" height="130" fill="url(#sqSky)" />
      {range(40).map((i) => <circle key={i} cx={i * 41 + (i % 3) * 13} cy={74 + (i % 4) * 5} r={20 + (i % 5) * 5} fill={['#4a8f38', '#5aa544', '#3f7a2e', '#68b84e'][i % 4]} />)}

      {/* Upper arches. The openings are cut out, so the trees and sky show through. */}
      <path
        fill="url(#sqArcade)" fillRule="evenodd"
        d={band(ARCADE, STANDS) + range(21).map((i) => { const x = i * 80; return arch(x, 24, bow(x, ARCADE[0] + 9, ARCADE[1]), bow(x, STANDS[0] - 4, STANDS[1])); }).join('')}
      />
      <path d={line(...ARCADE)} fill="none" stroke="#fbf3dc" strokeWidth="7" />
      <path d={line(ARCADE[0] + 5, ARCADE[1])} fill="none" stroke="#a8956a" strokeWidth="2" />

      {/* Stands, crowd and awnings, with the cast in front */}
      <path d={band(STANDS, PARAPET)} fill="url(#sqStands)" />
      {[[109, 23], [131, 28]].map(([y, sag]) => <path key={y} d={line(y, sag)} fill="none" stroke="#756b55" strokeWidth="3" opacity="0.6" />)}
      <Crowd />
      {range(27).map((i) => {
        const [from, to] = [i * 60, i * 60 + 60];
        const [a, b] = [bow(from, 82, 18), bow(to, 82, 18)];
        return <path key={i} d={`M${from} ${a}L${to} ${b}v11q-30 17-60 ${a - b}z`} fill={i % 2 ? '#f4ead0' : '#2f9c8f'} stroke="#1f5f58" strokeOpacity="0.25" />;
      })}

      {CAST.map(({ src, x, y, w, h, flip }) => (
        <image key={src} href={assetUrl(src)} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMax meet" style={flip ? { transformBox: 'fill-box', transformOrigin: 'center', transform: 'scaleX(-1)' } : undefined} />
      ))}

      {/* Wall */}
      <path d={band(PARAPET, WALL)} fill="#dccfab" />
      <path d={line(PARAPET[0] + 1, PARAPET[1])} fill="none" stroke="#fbf3dc" strokeWidth="4" />
      <path d={band(WALL, SAND)} fill="url(#sqWall)" />
      <path d={line(...WALL)} fill="none" stroke="#8f7e58" strokeWidth="4" opacity="0.7" />
      {[0.25, 0.62, 0.81].map((t) => <path key={t} d={line(...onWall(t))} fill="none" stroke="#b0a07b" strokeWidth="2" />)}
      <path d={band(onWall(0.4), onWall(0.52))} fill="#2f9c8f" opacity="0.75" />
      {range(17).map((i) => i * 100).filter((x) => x % 200).map((x) => {
        const [top, low] = [bow(x, ...WALL), bow(x, ...SAND)];
        return (
          <g key={x}>
            <rect x={x - 10} y={top} width="20" height={low - top + 2} fill="url(#sqColumn)" />
            <path d={`M${x - 15} ${top + 3}h30v7h-30zM${x - 15} ${low - 7}h30v9h-30z`} fill="#e9dcb9" stroke="#a8956a" />
          </g>
        );
      })}
      <Gate x={800} half={44} />
      <Gate x={200} half={34} />
      <Gate x={1400} half={34} />
      {[400, 600].map((x) => <Banner key={x} x={x} colour="#2f8fe0" dark="#1b5f9c" />)}
      {[1000, 1200].map((x) => <Banner key={x} x={x} colour="#d8432e" dark="#8f2413" />)}

      {/* Sand: a chalk ring round the fight, and a mark in the middle */}
      <path d={`${line(...SAND)}V900H0Z`} fill="url(#sqSand)" />
      <path d={line(SAND[0] + 9, SAND[1])} fill="none" stroke="#7d5f36" strokeWidth="20" opacity="0.26" />
      <g fill="none" stroke="#cfae7c" opacity="0.6">
        {range(12).map((i) => { const t = i / 11; return <path key={i} d={line(276 + t * t * 590, 56 * (1 - t))} strokeWidth={1.5 + t * 2.5} strokeDasharray={`${220 + i * 37} ${60 + i * 11}`} strokeDashoffset={i * 83} />; })}
      </g>
      <g fill="none" stroke="#fff8e6">
        <ellipse cx="800" cy="545" rx="786" ry="282" strokeWidth="6" opacity="0.55" />
        <path d="M800 300V480M800 604V784" strokeWidth="5" strokeDasharray="22 16" opacity="0.6" />
        <ellipse cx="800" cy="542" rx="66" ry="42" strokeWidth="5" opacity="0.75" />
      </g>
      <g stroke="#fff8e6" strokeWidth="7" strokeLinecap="round" opacity="0.75"><path d="M776 522L826 564M824 522L774 564M779 553l10 10M821 553l-10 10" /></g>
      <rect width="1600" height="900" fill="url(#sqEdge)" />
    </svg>
  );
}

export default memo(Coliseum);

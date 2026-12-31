/** Things that have no picture of their own yet are drawn, in the colours of the friend's badges. */
import { THINGS } from '../data/things.js';
import { picture } from './looks.js';

const edge = { stroke: '#1d1208', strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' };
const DRAWN = {
  map: <><path d="M6 15 23 8 41 15 58 8V49L41 56 23 49 6 56Z" fill="#ecd6a4" {...edge} /><path d="M23 8V49M41 15V56" stroke="#a5793f" strokeWidth="2.500" /><path d="M13 42c6-10 12 0 18-9s8-2 10-8" fill="none" stroke="#a3261b" strokeWidth="3" strokeDasharray="5 4" /><path d="M45 18l7 7M52 18l-7 7" stroke="#a3261b" strokeWidth="4" strokeLinecap="round" /></>,
  spear: <><path d="M10 58 42 22" {...edge} stroke="#1d1208" strokeWidth="9" /><path d="M10 58 42 22" stroke="#96602c" strokeWidth="5" strokeLinecap="round" /><path d="M58 6 52 28 42 24 37 13Z" fill="#c3ccd6" {...edge} /><path d="M54 10 44 21" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" /></>,
  arrow: <><path d="M8 56 46 18" {...edge} stroke="#1d1208" strokeWidth="8" /><path d="M8 56 46 18" stroke="#96602c" strokeWidth="4" strokeLinecap="round" /><path d="M58 6 52 26 38 12Z" fill="#8fd42f" {...edge} /><path d="M6 46 16 48 18 58 8 60 4 56Z" fill="#cfd6dd" {...edge} /><path d="M50 32c0 4 5 6 5 10a5 5 0 0 1-10 0c0-4 5-6 5-10Z" fill="#8fd42f" {...edge} /></>,
  /* The made-up ones of 31 December 2026. */
  drum: <><path d="M10 22V46c0 7 44 7 44 0V22Z" fill="#a3261b" {...edge} /><path d="M10 26 21 48 32 28 43 48 54 26" fill="none" stroke="#f2d28a" strokeWidth="3" strokeLinejoin="round" /><ellipse cx="32" cy="22" rx="22" ry="8" fill="#f3e3c2" {...edge} /><path d="M6 6 28 18M58 6 38 17" stroke="#1d1208" strokeWidth="7" strokeLinecap="round" /><path d="M6 6 28 18M58 6 38 17" stroke="#b98548" strokeWidth="3.500" strokeLinecap="round" /></>,
  bark: <><path d="M32 4 56 12V32C56 48 46 56 32 61 18 56 8 48 8 32V12Z" fill="#7a5228" {...edge} /><path d="M32 11 49 17V32C49 43 42 50 32 54 22 50 15 43 15 32V17Z" fill="#a9b1ba" {...edge} strokeWidth="2" /><path d="M24 20c4 8-3 14 2 26M34 16c-3 10 5 18 0 32M42 22c-2 8 2 12-1 20" fill="none" stroke="#5b4326" strokeWidth="2.600" strokeLinecap="round" /></>,
  jar_thunder: <><path d="M20 14h24v8c8 5 12 11 12 20 0 12-8 18-24 18S8 54 8 42c0-9 4-15 12-20Z" fill="#cfe6f2" {...edge} /><path d="M36 26 22 44h9l-4 13 15-19h-9l5-12Z" fill="#ffd23f" {...edge} strokeWidth="2.400" /><path d="M18 6h28v9H18Z" fill="#8a5a2b" {...edge} /></>,
  jar_fire: <><path d="M20 14h24v8c8 5 12 11 12 20 0 12-8 18-24 18S8 54 8 42c0-9 4-15 12-20Z" fill="#dccbb4" {...edge} /><path d="M32 24c6 7 12 11 12 20a12 12 0 0 1-24 0c0-5 3-8 5-11 1 3 2 4 4 5 2-5 2-9 3-14Z" fill="#f2662b" {...edge} strokeWidth="2.400" /><path d="M32 38c3 4 5 5 5 9a5 5 0 0 1-10 0c0-3 3-5 5-9Z" fill="#ffd23f" /><path d="M18 6h28v9H18Z" fill="#8a5a2b" {...edge} /></>,
  jar_spark: <><path d="M25 12h14v12l11 22c4 9-2 14-8 14H22c-6 0-12-5-8-14l11-22Z" fill="#cfe6f2" {...edge} /><path d="M19 40h26l5 9c2 5-2 8-6 8H20c-4 0-8-3-6-8Z" fill="#4db4ff" /><path d="M32 30l2.600 6.400 6.400 2.600-6.400 2.600L32 48l-2.600-6.400L23 39l6.400-2.600ZM43 46l1.500 3.500L48 51l-3.500 1.500L43 56l-1.500-3.500L38 51l3.500-1.500Z" fill="#fffbe0" /><path d="M23 5h18v8H23Z" fill="#8a5a2b" {...edge} /></>,
  cake: <><path d="M8 34c0-8 48-8 48 0v16c0 9-48 9-48 0Z" fill="#c9780a" {...edge} /><path d="M8 34c0-8 48-8 48 0v4c-3 6-7-1-10 3-3 5-6 0-9 0-4 0-4 7-8 4-3-2-4-5-7-4-4 1-5 5-9 2-3-2-4-3-5-5Z" fill="#ffd35c" {...edge} /><path d="M32 6l8 4.500v9L32 24l-8-4.500v-9Z" fill="#f5a623" {...edge} /></>,
  salts: <><path d="M22 20h20l6 8v26c0 4-3 6-6 6H22c-3 0-6-2-6-6V28Z" fill="#e6d3f2" {...edge} /><path d="M16 40h32v14c0 4-3 6-6 6H22c-3 0-6-2-6-6Z" fill="#fffaf0" {...edge} /><path d="M24 10h16v10H24Z" fill="#8a5a2b" {...edge} /><path d="M46 14c5-2 3-8 8-9M50 22c4-1 5-5 9-5M14 12c-4-2-3-6-7-8" fill="none" stroke="#d9b8f0" strokeWidth="3.500" strokeLinecap="round" /></>,
  cloak: <><path d="M32 5c9 0 13 6 13 14 8 8 12 22 13 40-7-4-11 2-16-1-4-3-7 3-10 3s-6-6-10-3c-5 3-9-3-16 1 1-18 5-32 13-40 0-8 4-14 13-14Z" fill="#64748b" {...edge} /><path d="M32 12c5 0 7 4 7 9s-3 9-7 9-7-4-7-9 2-9 7-9Z" fill="#141a24" {...edge} strokeWidth="2.400" /><path d="M20 36c-2 6-3 11-3 17M44 36c2 6 3 11 3 17M32 34v20" fill="none" stroke="#a9b8cc" strokeWidth="2.800" strokeLinecap="round" /></>,
};
export default function Icon({ of, className = '' }) {
  const { art } = THINGS[of];
  if (!art.startsWith('icon:')) return <img src={picture(art)} alt="" draggable="false" className={className} />;
  return <svg viewBox="0 0 64 64" className={className} aria-hidden="true">{DRAWN[art.slice(5)]}</svg>;
}

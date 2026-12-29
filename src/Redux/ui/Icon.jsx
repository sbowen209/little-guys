/** Things that have no picture of their own yet are drawn, in the colours of the friend's badges. */
import { THINGS } from '../data/things.js';
import { picture } from './looks.js';

const edge = { stroke: '#1d1208', strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' };
const DRAWN = {
  hammer: <><path d="M27 26 9 55l7 4 18-29Z" fill="#8a5a2b" {...edge} /><path d="M20 8 46 6 58 16 52 26 40 22 38 32 18 28Z" fill="#a9b1ba" {...edge} /><path d="M22 12 45 10" stroke="#eef2f6" strokeWidth="3" strokeLinecap="round" /></>,
  bandaid: <g transform="rotate(-38 32 32)"><rect x="4" y="21" width="56" height="22" rx="11" fill="#e8b98a" {...edge} /><rect x="22" y="21" width="20" height="22" fill="#f7e2c8" {...edge} /><g fill="#b98552"><circle cx="28" cy="28" r="2" /><circle cx="36" cy="28" r="2" /><circle cx="28" cy="36" r="2" /><circle cx="36" cy="36" r="2" /></g></g>,
  smoke: <><circle cx="30" cy="40" r="18" fill="#3d4650" {...edge} /><path d="M42 26 50 17" {...edge} stroke="#8a5a2b" strokeWidth="5" /><path d="M50 17c4-6 9-2 7 2s-9 3-7-2Z" fill="#ffb02e" {...edge} /><path d="M20 36c1-6 5-9 10-9" fill="none" stroke="#9aa5b1" strokeWidth="4" strokeLinecap="round" /></>,
  scroll: <><path d="M14 10h32v36c0 6 6 8 6 8H22c-6 0-8-4-8-9Z" fill="#ecd6a4" {...edge} /><path d="M46 46H22c4 2 0 8 0 8h30s-6-1-6-8Z" fill="#cda86a" {...edge} /><path d="M21 19h18M21 27h18M21 35h12" stroke="#7a4e22" strokeWidth="3" strokeLinecap="round" /></>,
  map: <><path d="M6 15 23 8 41 15 58 8V49L41 56 23 49 6 56Z" fill="#ecd6a4" {...edge} /><path d="M23 8V49M41 15V56" stroke="#a5793f" strokeWidth="2.500" /><path d="M13 42c6-10 12 0 18-9s8-2 10-8" fill="none" stroke="#a3261b" strokeWidth="3" strokeDasharray="5 4" /><path d="M45 18l7 7M52 18l-7 7" stroke="#a3261b" strokeWidth="4" strokeLinecap="round" /></>,
  spear: <><path d="M10 58 42 22" {...edge} stroke="#1d1208" strokeWidth="9" /><path d="M10 58 42 22" stroke="#96602c" strokeWidth="5" strokeLinecap="round" /><path d="M58 6 52 28 42 24 37 13Z" fill="#c3ccd6" {...edge} /><path d="M54 10 44 21" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" /></>,
  arrow: <><path d="M8 56 46 18" {...edge} stroke="#1d1208" strokeWidth="8" /><path d="M8 56 46 18" stroke="#96602c" strokeWidth="4" strokeLinecap="round" /><path d="M58 6 52 26 38 12Z" fill="#8fd42f" {...edge} /><path d="M6 46 16 48 18 58 8 60 4 56Z" fill="#cfd6dd" {...edge} /><path d="M50 32c0 4 5 6 5 10a5 5 0 0 1-10 0c0-4 5-6 5-10Z" fill="#8fd42f" {...edge} /></>,
};
export default function Icon({ of, className = '' }) {
  const { art } = THINGS[of];
  if (!art.startsWith('icon:')) return <img src={picture(art)} alt="" draggable="false" className={className} />;
  return <svg viewBox="0 0 64 64" className={className} aria-hidden="true">{DRAWN[art.slice(5)]}</svg>;
}

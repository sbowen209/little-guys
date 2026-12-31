/** The way through the swamp: Start, twelve zones with a Rest after every third, and the Temple. Where you have been has the colour of what it was, and so has what you know of the zones ahead. */
import { memo } from 'react';
import { RESTS, ZONES } from '../data/finds.js';

/** Upright there is room for this many stops, so only those round where you are show (depths.css). */
const ROOM = 9;
const NAMES = { combat: 'Fight', explore: 'Explore', treasure: 'Treasure' };
function Path({ zone, trail, fate, rested, isResting = null, isTemple = false, big = false }) {
  const stops = [{ key: 'start', label: 'Start', at: 0 }];
  for (let i = 1; i <= ZONES; i += 1) {
    if (RESTS.includes(i)) stops.push({ key: `rest${i}`, label: 'Rest', rest: i });
    stops.push({ key: i, label: String(i), at: i });
  }
  stops.push({ key: 'temple', label: 'Temple', temple: true });
  const here = stops.findIndex(({ at, rest, temple }) => (isResting ? rest === isResting : isTemple ? temple : at === zone));
  const from = Math.max(0, Math.min(stops.length - ROOM, here - Math.floor(ROOM / 2)));
  return (
    <ol className={`rx-path ${big ? 'is-big' : ''}`} aria-label={zone ? `Zone ${zone} of ${ZONES}` : 'Before zone 1'}>
      {stops.map(({ key, label, at, rest, temple }, i) => {
        const isHere = isResting ? rest === isResting : isTemple ? Boolean(temple) : at === zone;
        const isPast = rest ? rested.includes(rest) : at !== undefined && (at < zone || isTemple);
        const kind = at && (at <= zone ? trail[at] : fate[at]);
        return (
          <li key={key} className={`${rest ? 'is-rest' : temple ? 'is-temple' : at === 0 ? 'is-start' : ''} ${kind ? `is-${kind}` : ''} ${isHere ? 'is-here' : ''} ${isPast ? 'is-past' : ''} ${i < from || i >= from + ROOM ? 'is-far' : ''}`} title={kind ? `Zone ${at}: ${NAMES[kind]}` : temple ? 'The Temple, past the last zone' : undefined} aria-current={isHere ? 'step' : undefined}>
            <span>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
export default memo(Path);

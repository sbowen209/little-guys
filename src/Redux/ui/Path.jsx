/** The way through the swamp: Start, twelve zones with a Rest after every third, and the Temple. Where you have been has the colour of what it was, and so has what you know of the zones ahead. */
import { memo } from 'react';
import { LAST, RESTS, ZONES } from '../data/finds.js';

const NAMES = { combat: 'Fight', explore: 'Explore', treasure: 'Treasure' };
function Path({ zone, trail, fate, rested, isResting = null, big = false }) {
  const stops = [{ key: 'start', label: 'Start', at: 0 }];
  for (let i = 1; i <= ZONES; i += 1) {
    if (RESTS.includes(i)) stops.push({ key: `rest${i}`, label: 'Rest', rest: i });
    stops.push({ key: i, label: String(i), at: i });
  }
  stops.push({ key: 'temple', label: 'Temple', temple: true });
  return (
    <ol className={`rx-path ${big ? 'is-big' : ''}`} aria-label={zone ? `Zone ${zone} of ${ZONES}` : 'Before zone 1'}>
      {stops.map(({ key, label, at, rest, temple }) => {
        const isHere = isResting ? rest === isResting : at === zone;
        const isPast = rest ? rested.includes(rest) : at !== undefined && at < zone;
        const kind = at && (at <= zone ? trail[at] : fate[at]);
        const isLater = temple || at > LAST || rest > LAST + 1;
        return (
          <li key={key} className={`${rest ? 'is-rest' : temple ? 'is-temple' : at === 0 ? 'is-start' : ''} ${kind ? `is-${kind}` : ''} ${isHere ? 'is-here' : ''} ${isPast ? 'is-past' : ''} ${isLater ? 'is-later' : ''}`} title={kind ? `Zone ${at}: ${NAMES[kind]}` : isLater ? `${label}: not in this beta yet` : undefined} aria-current={isHere ? 'step' : undefined}>
            <span>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
export default memo(Path);

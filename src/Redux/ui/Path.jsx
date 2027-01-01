/**
 * The way through the swamp: Start, twelve zones with a Rest after every third, and the Temple. Where you have been has the colour of what it was, and so has what you know of the zones ahead.
 * Point at a zone, or press it, and it says what is known of it: of a fight how hard it is, where, and who stands there (the friend, 31 December 2026).
 */
import { memo } from 'react';
import { RESTS, ZONES, levelOf } from '../data/finds.js';
import { CHAMPIONS, GROUNDS, championsOf } from '../data/teams.js';
import { nameOf } from './words.js';

/** Upright there is room for this many stops, so only those round where you are show (depths.css). */
const ROOM = 9;
const NAMES = { combat: 'Fight', explore: 'Explore', treasure: 'Treasure' };
const GRADES = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

/** Everybody there, one line for each kind and level: "2 Brambles" are one. */
const crowdOf = (foes) => {
  const all = new Map();
  for (const { id, level, ace, phage } of foes) { const key = `${id} ${level} ${ace} ${phage}`; const had = all.get(key); all.set(key, { id, level, ace, phage, n: (had?.n ?? 0) + 1 }); }
  return [...all.values()];
};
/** What is known of a zone. `fight` is there once you stand in front of it. */
function About({ at, kind, fight, isHere }) {
  return (
    <span className="rx-path__about" role="tooltip">
      <strong>{`Zone ${at}: ${NAMES[kind]}`}</strong>
      {fight ? (
        <>
          <em className={fight.grade ? `is-${fight.grade}` : ''}>{[fight.boss ? 'Boss' : GRADES[fight.grade], `level ${fight.level}`].filter(Boolean).join(', ')}{fight.won ? ', won' : isHere ? '' : ', not fought'}</em>
          <span>{`${fight.name}, in the ${GROUNDS[fight.ground].name}`}</span>
          {championsOf(fight).map((one, i) => <span key={i}>{`Champion of ${CHAMPIONS[one].name}`}</span>)}
          <span className="rx-path__crowd">{crowdOf(fight.foes).map(({ id, level, ace, phage, n }) => <span key={`${id}${level}${ace}${phage}`}>{`${n > 1 ? `${n} x ` : ''}${nameOf(id)}, level ${level}${ace ? ', Ace' : ''}${phage ? `, with a ${nameOf(phage)}` : ''}`}</span>)}</span>
        </>
      ) : <span>{`Level ${levelOf(at)}`}</span>}
    </span>
  );
}

function Path({ zone, trail, fights = {}, fate, rested, isResting = null, isTemple = false, big = false }) {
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
        /** The card of a stop near the end of the screen opens towards the middle of it. */
        const side = i < 4 ? 'is-left' : i > stops.length - 5 ? 'is-right' : '';
        return (
          <li key={key} className={`${rest ? 'is-rest' : temple ? 'is-temple' : at === 0 ? 'is-start' : ''} ${kind ? `is-${kind}` : ''} ${isHere ? 'is-here' : ''} ${isPast ? 'is-past' : ''} ${i < from || i >= from + ROOM ? 'is-far' : ''} ${i === from || i === from + 1 ? 'is-first' : i > from + ROOM - 3 ? 'is-last' : ''}`} aria-current={isHere ? 'step' : undefined}>
            {kind ? <button type="button" className={side} aria-label={`Zone ${at}: ${NAMES[kind]}`} onPointerDown={(e) => e.stopPropagation()}><span>{label}</span><About at={at} kind={kind} fight={fights[at]} isHere={at === zone} /></button> : <span title={temple ? 'The Temple, past the last zone' : undefined}>{label}</span>}
          </li>
        );
      })}
    </ol>
  );
}
export default memo(Path);

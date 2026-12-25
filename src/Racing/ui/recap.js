/** A race in numbers, for the page after it. */

const LOOK_AT = {
  turns: { label: 'Turns' },
  average: { label: 'Spaces per turn', best: 'high' },
  cleared: { label: 'Jumps cleared', best: 'high' },
  falls: { label: 'Falls', best: 'low' },
  lost: { label: 'Spaces lost at turns', best: 'low' },
};

/** For both mounts: [{ turns, average, cleared, falls, lost }]. */
export const recapOf = ({ beats, racers }) => racers.map((racer, side) => {
  const mine = beats.filter((beat) => beat.actor === side);
  const many = (type) => mine.filter((beat) => beat.type === type);
  return {
    turns: racer.turns,
    average: Math.round((racer.at / Math.max(1, racer.turns)) * 10) / 10,
    cleared: many('over').length,
    falls: many('fall').length,
    lost: many('corner').reduce((n, beat) => n + beat.lost, 0),
  };
});

/** Rows for a table: { label, values, best }. `best` is the side that did better, or null. */
export const recapRows = (race) => {
  const [a, b] = recapOf(race);
  return Object.entries(LOOK_AT).map(([key, { label, best }]) => ({
    key, label, values: [a[key], b[key]],
    best: !best || a[key] === b[key] ? null : (a[key] > b[key]) === (best === 'high') ? 0 : 1,
  }));
};

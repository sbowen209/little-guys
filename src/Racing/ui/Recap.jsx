/** What both racers did in a race, side by side. */

import Mount from './Mount.jsx';

/** A few numbers of one racer's race, from its beats. */
const summary = (beats, racer) => {
  const mine = beats.filter((b) => b.racer === racer);
  const jumps = mine.filter((b) => b.type === 'jump');
  return {
    turns: mine.filter((b) => b.type === 'roll').length,
    cleared: jumps.filter((b) => b.result === 'clear' || b.result === 'tunnel').length, tried: jumps.length,
    lost: mine.reduce((sum, b) => sum + (b.lost ?? 0), 0),
  };
};

export default function Recap({ race: { racers, positions, beats } }) {
  return (
    <div className="rc-recap">
      {racers.map((racer, lane) => {
        const { turns, cleared, tried, lost } = summary(beats, lane);
        return (
          <section key={lane} className={`rc-recap__side rc-recap__side--${lane ? 'foe' : 'own'}`}>
            <Mount racer={racer} looks={lane ? -1 : 1} shown={180} />
            <div>
              <h2>{racer.name}</h2>
              <dl>
                <div><dt>{positions[lane] >= 150 ? 'Finished' : 'Reached'}</dt><dd>{positions[lane]}</dd></div><div><dt>Turns</dt><dd>{turns}</dd></div>
                <div><dt>Jumps cleared</dt><dd>{cleared} of {tried}</dd></div><div title="Spaces rolled but not moved, at a turn or after a fall"><dt>Spaces lost</dt><dd>{lost}</dd></div>
              </dl>
            </div>
          </section>
        );
      })}
    </div>
  );
}

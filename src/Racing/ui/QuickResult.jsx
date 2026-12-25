/** After a quick heat: who won, by how much, and how it usually goes. */

import { Timelines } from './Parts.jsx';
import Recap from './Recap.jsx';

export default function QuickResult({ race, onAgain, onWatch, onChange }) {
  const { racers, winner, positions, rounds } = race;
  const by = Math.abs(positions[0] - positions[1]);
  return (
    <main className={`sq-page sq-page--result ${winner === 0 ? 'is-win' : 'is-loss'}`}>
      <header className="sq-verdict">
        <h1>{racers[winner].name} wins</h1>
        <div>
          <p className="sq-headline">By {by} {by === 1 ? 'space' : 'spaces'}, in {rounds} rounds</p>
          <Timelines racers={racers} />
        </div>
        <div className="sq-verdict__actions">
          <button type="button" className="sq-btn sq-btn--go" onClick={onAgain}>Race again</button>
          <button type="button" className="sq-btn sq-btn--quiet" onClick={onWatch}>Watch it again</button>
          <button type="button" className="sq-btn sq-btn--quiet" onClick={onChange}>Change mounts</button>
        </div>
      </header>
      <Recap race={race} />
    </main>
  );
}

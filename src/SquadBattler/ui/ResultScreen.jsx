/** Who won, and the recap. The buttons for where to go next are its children. */

import { useEffect, useState } from 'react';
import { umbraOddsSoon } from '../rules/odds.js';
import { recapLine } from './describe.js';
import { RecapBoards, Timelines } from './Recap.jsx';

/** `fight` is a finished simulation plus the two line-ups it was given, as `sides`. */
export default function ResultScreen({ fight, team, title = 'Your squad', headline, children }) {
  const won = fight.winner === 0;
  const [odds, setOdds] = useState(null);
  useEffect(() => umbraOddsSoon(fight.sides, setOdds), [fight.sides]);
  return (
    <main className={`sq-page sq-page--result ${won ? 'is-win' : 'is-loss'}`}>
      <header className="sq-verdict">
        <h1>{won ? 'Victory' : 'Defeat'}</h1>
        <div>
          {headline && <p className="sq-headline">{headline}</p>}
          <p>{recapLine({ stats: fight.stats, rounds: fight.rounds, won }, team.name)}</p>
          <Timelines odds={odds} />
        </div>
        <div className="sq-verdict__actions">{children}</div>
      </header>
      <RecapBoards stats={fight.stats} rounds={fight.rounds} titles={[title, team.name]} />
    </main>
  );
}

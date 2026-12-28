/**
 * The Adventure: one hero climbs the Swamp, on dice. Rules are in rules/, numbers from the sheet in data/, the run
 * in progress is kept by save/, and everything visible is in ui/. The plan and what is decided: docs/swamp/PLAN.md.
 *
 * The land you are in fills the screen on every page, and the pages lie over it. So a fight begins where you stand.
 */

import { HEROES } from './data/heroes.js';
import { LEVELS } from './data/swamp.js';
import { useClimb } from './ui/useClimb.js';
import Climb from './ui/Climb.jsx';
import Ending from './ui/Ending.jsx';
import Fight from './ui/Fight.jsx';
import HeroPick from './ui/HeroPick.jsx';
import Scene from './ui/Scene.jsx';
import './ui/base.css';
import './ui/scene.css';
import './ui/climb.css';
import './ui/fight.css';

const placeOf = (run) => {
  if (!run || run.level === 0 || run.end === 'home') return 'start';
  return run.level > LEVELS ? 'goal' : `${run.level}${run.zone}`;
};

export default function Adventure({ onBack }) {
  const climb = useClimb();
  const { run } = climb;
  const place = placeOf(run);
  /** A fight has an audience: the four who are not climbing. */
  const bench = run?.fight ? Object.keys(HEROES).filter((id) => id !== run.hero) : [];

  return (
    <main className="ad-root">
      <Scene key={place} place={place} bench={bench} faded={run?.end === 'lost'} />
      {!run && <HeroPick onPick={climb.begin} onBack={onBack} />}
      {run?.end && <Ending run={run} last={climb.last} onAgain={climb.leave} onBack={onBack} />}
      {/* Another enemy starts a fight of its own, so it comes in like the first one did. */}
      {run?.fight && <Fight key={run.wins} {...climb} onBack={onBack} />}
      {run && !run.end && !run.fight && <Climb {...climb} onBack={onBack} />}
    </main>
  );
}

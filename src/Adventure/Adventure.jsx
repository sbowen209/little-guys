/**
 * The Adventure: one hero climbs the Swamp, on dice. Rules are in rules/, numbers from the sheet in data/, the run
 * in progress is kept by save/, and everything visible is in ui/. The plan and what is decided: docs/swamp/PLAN.md.
 */

import { useClimb } from './ui/useClimb.js';
import Climb from './ui/Climb.jsx';
import Ending from './ui/Ending.jsx';
import HeroPick from './ui/HeroPick.jsx';
import './ui/adventure.css';

export default function Adventure({ onBack }) {
  const climb = useClimb();
  const { run } = climb;
  if (!run) return <HeroPick onPick={climb.begin} onBack={onBack} />;
  if (run.end) return <Ending run={run} last={climb.last} onAgain={climb.leave} onBack={onBack} />;
  return <Climb {...climb} onBack={onBack} />;
}

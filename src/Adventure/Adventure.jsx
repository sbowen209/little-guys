/**
 * The Adventure: one hero climbs the Swamp, on dice. Rules are in rules/, numbers from the sheet in data/, the run
 * in progress is kept by save/, and everything visible is in ui/. The plan and what is decided: docs/swamp/PLAN.md.
 *
 * The friend's map fills the screen from beginning to end, and one camera moves over it (ui/stage/). Everything that shows itself lies on top.
 * How it should go, screen by screen, is the friend's list in docs/swamp/REDESIGN.md.
 */

import { useMemo, useState } from 'react';
import { useClimb } from './ui/useClimb.js';
import { useSound } from './ui/useSound.js';
import { isCycleOver } from './rules/book.js';
import Climb from './ui/Climb.jsx';
import Cycle from './ui/Cycle.jsx';
import Ending from './ui/Ending.jsx';
import Fight from './ui/Fight.jsx';
import HeroPick from './ui/HeroPick.jsx';
import Net from './ui/Net.jsx';
import Records from './ui/Records.jsx';
import Stage from './ui/Stage.jsx';
import './ui/kit/kit.css';
import './ui/base.css';
import './ui/climb.css';
import './ui/show.css';
import './ui/fight.css';

/** The net is under everything, so that a run that breaks the page can always be let go. Without `onBack` there is no menu to go to: see src/swamp.jsx. */
export default function Adventure({ onBack }) {
  return <Net onBack={onBack}><Game onBack={onBack} /></Net>;
}

function Game({ onBack }) {
  const climb = useClimb();
  const { run, moment, last, book } = climb;
  /** What lies open over the clearing: 'cycle', 'records' or nothing. */
  const [shows, setShows] = useState(null);
  const [picked, setPicked] = useState('gil');
  const [looking, setLooking] = useState(false);

  const page = !run ? 'pick' : run.fight ? 'fight' : run.end ? 'end' : 'climb';
  const sound = useSound(moment, page, run?.level ?? 0);
  const told = useMemo(() => ({ page, run, moment, picked, looking, book }), [page, run, moment, picked, looking, book]);

  return (
    <main className="ad-root" data-page={page} data-moment={moment?.kind}>
      <Stage told={told} />
      {page === 'pick' && <HeroPick book={book} picked={picked} setPicked={setPicked} onPick={climb.begin} onDifficulty={climb.setDifficulty} onPardon={climb.forgive} onShow={setShows} sound={sound} onBack={onBack} />}
      {page === 'pick' && shows === 'records' && <Records book={book} onClose={() => setShows(null)} />}
      {page === 'pick' && shows !== 'records' && (shows === 'cycle' || isCycleOver(book)) && <Cycle key={book.cycle} book={book} onNext={() => { climb.turnOver(); setShows(null); }} onPardon={climb.forgive} onClose={() => setShows(null)} />}
      {page === 'end' && <Ending run={run} last={last} onAgain={climb.leave} onBack={onBack} />}
      {/* Another enemy starts a fight of its own, so it comes in like the first one did. */}
      {page === 'fight' && <Fight key={run.wins} {...climb} sound={sound} onBack={onBack} />}
      {page === 'climb' && <Climb {...climb} looking={looking} setLooking={setLooking} sound={sound} onBack={onBack} />}
    </main>
  );
}

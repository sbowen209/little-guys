/** At the water without a run: the same pages as at the fishing hole, and what came of it. Chosen in FreeFishing.jsx, played by rules/pond.js. */
import { Loot } from '../../Adventure/ui/Parts.jsx';
import { Carved, Panel, Plaque } from '../../Adventure/ui/kit/Kit.jsx';
import { useScreen } from '../../Adventure/ui/kit/screen.js';
import Water from './Water.jsx';
import { backOf } from './looks.js';

export default function Pond({ book, go, onAgain, onBack }) {
  const { pond } = book;
  const { isNarrow, isLow } = useScreen();
  const isSmall = isNarrow || isLow;
  const isReal = pond.mode === 'canon';
  const { fishing } = pond.here;
  const size = isSmall ? 22 : 30;
  return (
    <div className="rx-pond" style={{ backgroundImage: `url(${backOf('poison')})` }}>
      <header><p>{isReal ? 'Canon fishing' : 'Practice: nothing of this counts'}</p>{!pond.isOver && <Plaque size={isSmall ? 14 : 18} onClick={onBack}>{isReal && fishing.nth ? 'Stop here' : 'Back'}</Plaque>}</header>
      {pond.isOver ? (
        <Panel className="rx-talk" role="status">
          <Carved as="h2" size={size * 1.4}>{fishing.got.length ? (isReal ? 'A good day' : 'You got it') : isReal ? 'Not a single one' : 'It got away'}</Carved>
          {isReal ? (fishing.got.length > 0 ? <Loot entries={Object.entries(pond.haul)} words /> : <p>Nothing bit for long.</p>) : <p>{fishing.got.length ? 'And back into the water with it.' : 'It is only practice.'}</p>}
          <nav><Plaque size={size} onClick={onBack}>Back</Plaque><Plaque color="green" size={size} autoFocus onClick={() => onAgain(pond.mode, { lure: fishing.lure, fish: fishing.on?.fish ?? fishing.prev })}>Once more</Plaque></nav>
        </Panel>
      ) : <Water run={pond} go={go} />}
    </div>
  );
}

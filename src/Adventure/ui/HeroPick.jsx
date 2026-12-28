import { useMemo, useState } from 'react';
import { HEROES, powerAt, topLevel } from '../data/heroes.js';
import { Carved, Plaque, Round } from './kit/Kit.jsx';
import { useScreen } from './kit/screen.js';
import { Hearts, Power } from './Parts.jsx';
import { onScreen, pickSpots, restToPick } from './stage/layout.js';

/** The front page: his clearing, with the five of them in it. The stage draws them, and these are the places you can press. */
export default function HeroPick({ picked, setPicked, onPick, onBack }) {
  const { width, height, isNarrow, isLow } = useScreen();
  const [isGoing, setGoing] = useState(false);
  const places = useMemo(() => Object.entries(pickSpots(width, height)).map(([id, at]) => {
    const isPicked = id === picked;
    const { x, y, scale } = onScreen('start', isPicked ? at.front : at, width, height, restToPick(width, height));
    const tall = at.h * (isPicked ? 1.24 : 1) * scale;
    return { id, isPicked, style: { left: x, top: y - tall, width: tall * 0.72, height: tall } };
  }), [picked, width, height]);
  const { name, hearts } = HEROES[picked];
  return (
    <div className="pk-page">
      <header><Round icon="back" label="Menu" onClick={onBack} /><Carved as="h1" size={isNarrow ? 58 : isLow ? 34 : 92}>The Swamp</Carved></header>
      <div role="radiogroup" aria-label="Who climbs?">
        {places.map(({ id, isPicked, style }) => <button key={id} type="button" role="radio" aria-checked={isPicked} aria-label={`${HEROES[id].name}, level ${topLevel(id)}, ${powerAt(id, topLevel(id))} Power`} className="pk-hero" style={style} onClick={() => setPicked(id)} />)}
      </div>
      <footer className="cl-bar pk-bar">
        <div className="cl-hero">
          <Power value={powerAt(picked, topLevel(picked))} size={isLow ? 54 : isNarrow ? 66 : 78} />
          <div><Carved as="h2" size={isNarrow || isLow ? 24 : 32}>{name}</Carved><span className="pk-level">Level {topLevel(picked)}</span><Hearts now={hearts} full={hearts} whose={name} /></div>
        </div>
        {!isNarrow && <p>Five levels, three zones on each, and a temple at the top. Go home whenever a zone is clear, or lose your last Heart and your haul with it.</p>}
        <nav className="cl-actions"><Plaque color="red" size={isNarrow || isLow ? 24 : 30} className="is-main" disabled={isGoing} onClick={() => { setGoing(true); onPick(picked); }}>Climb</Plaque></nav>
      </footer>
    </div>
  );
}

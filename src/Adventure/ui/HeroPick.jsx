import { useMemo, useState } from 'react';
import { HEROES, LEVEL_COST, PASSIVES } from '../data/heroes.js';
import { HERO_IDS, standing } from '../rules/book.js';
import Difficulty from './Difficulty.jsx';
import { Carved, Medal, Panel, Plaque, Round } from './kit/Kit.jsx';
import { useScreen } from './kit/screen.js';
import { HERO_ICONS, HERO_LOOKS } from './looks.js';
import { Hearts, Power, Sound } from './Parts.jsx';
import { onScreen, pickSpots, restToPick } from './stage/layout.js';

const WHY_NOT = { went: 'has climbed in this cycle', out: 'was knocked out, and sits this cycle out' };

/** What one can do, as medallions. Press one to read it. */
function Passives({ hero, size }) {
  const [open, setOpen] = useState(null);
  const one = PASSIVES[hero][open];
  return (
    <div className="pk-passives">
      {PASSIVES[hero].map(({ does, name }, i) => does && (
        <button key={name} type="button" aria-label={name} aria-expanded={open === i} className={open === i ? 'is-open' : ''} onClick={() => setOpen(open === i ? null : i)}>
          <Medal color={HERO_LOOKS[does].medal} size={size} className="fi-emblem"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={HERO_ICONS[does]} /><path d={HERO_ICONS[does]} /></svg></Medal>
        </button>
      ))}
      {one && <Panel className="pk-says"><Carved as="h3" size={24}>{one.name}</Carved><p>{one.says}</p></Panel>}
    </div>
  );
}

/** The front page: his clearing, with the five of them in it. The stage draws them, and these are the places you can press. */
export default function HeroPick({ book, picked, setPicked, onPick, onDifficulty, onPardon, onShow, sound, onBack }) {
  const { width, height, isNarrow, isLow } = useScreen();
  const places = useMemo(() => Object.entries(pickSpots(width, height)).map(([id, at]) => {
    const isPicked = id === picked;
    const { x, y, scale } = onScreen(isPicked ? at.front : at, width, height, restToPick(width, height));
    const tall = at.h * (isPicked ? 1.24 : 1) * scale;
    return { id, isPicked, style: { left: x, top: y - tall, width: tall * 0.72, height: tall } };
  }), [picked, width, height]);
  const { name, hearts } = HEROES[picked];
  const { level, power, exp } = book.heroes[picked];
  const how = standing(book, picked);
  const left = HERO_IDS.filter((id) => standing(book, id) === 'ready').length;
  return (
    <div className="pk-page">
      <header>
        {onBack && <Round icon="back" label="Menu" onClick={onBack} />}
        <Carved as="h1" size={isNarrow ? 58 : isLow ? 34 : width < 1320 ? 68 : 92}>The Swamp</Carved>
        <div className="pk-cycle"><Sound sound={sound} /><Round icon="book" label="The record book" onClick={() => onShow('records')} />{isNarrow || isLow ? <Round icon="bag" label="All cycles, and what each hero brought home" onClick={() => onShow('cycle')} /> : <Plaque size={19} color="brown" onClick={() => onShow('cycle')}>Cycles and loot</Plaque>}<span>Cycle {book.cycle}<small>{left} left to climb</small></span></div>
      </header>
      <div role="radiogroup" aria-label="Who climbs?">
        {places.map(({ id, isPicked, style }) => <button key={id} type="button" role="radio" aria-checked={isPicked} aria-label={`${HEROES[id].name}, level ${book.heroes[id].level}, ${book.heroes[id].power} Power${WHY_NOT[standing(book, id)] ? `, ${WHY_NOT[standing(book, id)]}` : ''}`} className="pk-hero" style={style} onClick={() => setPicked(id)} />)}
      </div>
      <footer className="cl-bar pk-bar">
        <div className="cl-hero">
          <Power value={power} size={isLow ? 54 : isNarrow ? 66 : 78} />
          <div>
            <Carved as="h2" size={isNarrow || isLow ? 24 : 32}>{name}</Carved>
            <span className="pk-level">Level {level}<i aria-label={`${exp} of ${LEVEL_COST} EXP`} style={{ '--much': exp / LEVEL_COST }} />{exp}/{LEVEL_COST}</span>
            <Hearts now={hearts + book.bonus} full={hearts} whose={name} />
          </div>
        </div>
        <Passives key={picked} hero={picked} size={isLow ? 46 : isNarrow ? 50 : 64} />
        <nav className="cl-actions">
          <Difficulty open={book.difficulty} chosen={book.chosen} onChoose={onDifficulty} size={isLow ? 54 : isNarrow ? 58 : 78} small={isLow || isNarrow} />
          {how === 'ready' ? <Plaque color="red" size={isNarrow || isLow ? 24 : 30} className="is-main" onClick={() => onPick(picked)}>Climb</Plaque> : <p className="pk-not">{name} {WHY_NOT[how]}.</p>}
          {/* If the story allows it (the friend's notes, 29 December 2026). */}
          {how === 'out' && <Plaque color="green" size={isNarrow || isLow ? 18 : 22} onClick={() => onPardon(picked)}>Un-knockout</Plaque>}
        </nav>
      </footer>
    </div>
  );
}

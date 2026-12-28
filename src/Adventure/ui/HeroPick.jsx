import { useState } from 'react';
import { HEROES, powerAt, topLevel } from '../data/heroes.js';
import { wideOf } from './art.js';
import { HeroImage, MenuButton } from './Parts.jsx';

/** The front page: the title, and the five of them in the clearing. */
export default function HeroPick({ onPick, onBack }) {
  const [hero, setHero] = useState('gil');
  return (
    <div className="pk-page">
      <header>
        <MenuButton onBack={onBack} />
        <h1 className="ad-title">The Swamp</h1>
      </header>
      <div className="pk-heroes" role="radiogroup" aria-label="Who climbs?">
        {Object.entries(HEROES).map(([id, { name }]) => (
          <button key={id} type="button" role="radio" aria-checked={id === hero} className={id === hero ? 'is-chosen' : ''} style={{ '--wide': wideOf(id) }} onClick={() => setHero(id)}>
            <HeroImage id={id} />
            <span><b>{name}</b><small>Level {topLevel(id)}</small><em>{powerAt(id, topLevel(id))}<small> Power</small></em></span>
          </button>
        ))}
      </div>
      <footer>
        <p>Five levels, three zones on each, and a temple at the top. Go home whenever a zone is clear, or lose your last Heart and your haul with it.</p>
        <button type="button" className="ad-btn is-large" onClick={() => onPick(hero)}>Climb with {HEROES[hero].name}</button>
      </footer>
    </div>
  );
}

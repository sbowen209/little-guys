import { useState } from 'react';
import { HEROES, powerAt, topLevel } from '../data/heroes.js';
import { WIDE, zoneArt } from './art.js';
import { BackButton, HeroImage } from './Parts.jsx';

export default function HeroPick({ onPick, onBack }) {
  const [hero, setHero] = useState('gil');
  return (
    <main className="ad-root ad-pick" style={{ '--ground': `url(${zoneArt('start')})` }}>
      <header>
        <BackButton onBack={onBack} />
        <h1>Who climbs the Swamp?</h1>
      </header>
      <div className="ad-heroes" role="radiogroup" aria-label="Heroes">
        {Object.entries(HEROES).map(([id, { name }]) => (
          <button key={id} type="button" role="radio" aria-checked={id === hero} className={id === hero ? 'is-chosen' : ''} style={{ '--wide': WIDE[id] }} onClick={() => setHero(id)}>
            <HeroImage id={id} />
            <span><b>{name}</b><small>Level {topLevel(id)}, {powerAt(id, topLevel(id))} Power</small></span>
          </button>
        ))}
      </div>
      <footer>
        <p>Five levels, three zones on each, and a temple at the top. Go home whenever a zone is clear, or lose your last Heart and your haul with it.</p>
        <button type="button" className="ad-btn" onClick={() => onPick(hero)}>Climb with {HEROES[hero].name}</button>
      </footer>
    </main>
  );
}

/** The tier list: every pet by how strong they measured at level 1 (data/measured.js). */

import { useEffect, useState } from 'react';
import { unitDef } from '../rules/simulate.js';
import { PETS } from '../data/pets.js';
import { MEASURED } from '../data/measured.js';
import { useMedia } from './media.js';
import { Sprite } from './Parts.jsx';
import PetTip, { PetPlace } from './PetTip.jsx';
import Sheet from './Sheet.jsx';

/** Each tier starts at this power. */
const TIERS = [
  { name: 'S', from: 9, colour: '#f2b632' },
  { name: 'A', from: 7, colour: '#e8793a' },
  { name: 'B', from: 5, colour: '#35a596' },
  { name: 'C', from: 4, colour: '#5f8fd0' },
  { name: 'D', from: 0, colour: '#9a8766' },
];
const FILTERS = [['all', 'All pets'], ['own', 'Farm pets'], ['wild', 'Kongan'], ['variant', 'Variants']];
const PAIR = { lovey: 'Dovey', dovey: 'Lovey' };

const RANKED = Object.entries(MEASURED.pets)
  .map(([id, measured]) => ({ id, ...measured, def: unitDef(id), kind: Object.hasOwn(PETS, id) ? 'own' : unitDef(id).variantOf ? 'variant' : 'wild' }))
  .sort((a, b) => b.wins - a.wins)
  .map((pet, i) => ({ ...pet, rank: i + 1 }));
const TIP = 'sq-pet-tip';
/** Where there is nothing to hover with, or no room beside a pet, a tap opens its card in a sheet. */
const NO_HOVER = '(hover: none), (max-width: 760px)';

const inTier = (pets, i) => pets.filter(({ power }) => power >= TIERS[i].from && (i === 0 || power < TIERS[i - 1].from));

/** `onPoint` gets the tile's place on screen, or null when you leave it. */
function Pet({ pet, shown, onPoint, onPress }) {
  const { id, def, power, kind } = pet;
  const point = (e) => onPoint(e.currentTarget.getBoundingClientRect());
  return (
    <button
      type="button"
      className={`sq-rated is-${kind} ${shown ? 'is-shown' : ''}`}
      aria-describedby={shown ? TIP : undefined}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') point(e); }}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') onPoint(null); }}
      onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) point(e); }}
      onBlur={() => onPoint(null)}
      onClick={() => onPress(id)}
    >
      <Sprite def={def} side={0} />
      <strong>{power.toFixed(1)}</strong>
      <span>{def.name}</span>
      {PAIR[id] && <small>{MEASURED.pair.toFixed(1)} with {PAIR[id]}</small>}
    </button>
  );
}

/** `onOpen(id)` shows a pet in the unit guide. */
export default function TierScreen({ onOpen }) {
  const [filter, setFilter] = useState('all');
  /** The pet being pointed at: { id, rect }. */
  const [tip, setTip] = useState(null);
  const tapping = useMedia(NO_HOVER);
  /** The pet whose card is in the sheet. */
  const [tapped, setTapped] = useState(null);
  const placeOf = (id) => {
    const { rank, power } = RANKED.find((pet) => pet.id === id);
    return { id, rank, tier: TIERS.find(({ from }) => power >= from) };
  };

  useEffect(() => {
    // The card is placed once, so it goes away when the page moves under it.
    const hide = () => setTip(null);
    window.addEventListener('scroll', hide, { passive: true });
    window.addEventListener('resize', hide);
    return () => { window.removeEventListener('scroll', hide); window.removeEventListener('resize', hide); };
  }, []);
  const shown = RANKED.filter(({ kind }) => filter === 'all' || kind === filter);
  return (
    <main className="sq-page">
      <header className="sq-pagehead">
        <h1>Tier list</h1>
        <div className="sq-tabs sq-tabs--end" role="radiogroup" aria-label="Which pets to show">
          {FILTERS.map(([key, label]) => <button key={key} type="button" role="radio" aria-checked={filter === key} className={`is-${key}`} onClick={() => setFilter(key)}>{label}</button>)}
        </div>
      </header>
      <p className="sq-tiers__about">How strong each pet is when everyone is level 1, out of 10. Measured in {MEASURED.fights.toLocaleString('en')} fights between mixed teams: each point is about 4% more wins for the team. {tapping ? 'Tap' : 'Point at'} a pet to see why it is there.</p>
      <div className="sq-tiers">
        {TIERS.map(({ name, from, colour }, i) => {
          const pets = inTier(shown, i);
          return pets.length > 0 && (
            <section key={name} style={{ '--tier': colour }} aria-label={`Tier ${name}`}>
              <h2>{name}<span>{i === TIERS.length - 1 ? `under ${TIERS[i - 1].from}` : `${from} and up`}</span></h2>
              <div>{pets.map((pet) => <Pet key={pet.id} pet={pet} shown={tip?.id === pet.id} onPoint={(rect) => setTip(rect && !tapping ? { id: pet.id, rect } : null)} onPress={tapping ? setTapped : onOpen} />)}</div>
            </section>
          );
        })}
      </div>
      {tip && !tapping && <PetTip key={tip.id} tipId={TIP} rect={tip.rect} {...placeOf(tip.id)} />}
      {tapped && (
        <Sheet label={unitDef(tapped).name} onClose={() => setTapped(null)} footer={<button type="button" className="sq-btn sq-btn--go" onClick={() => onOpen(tapped)}>Open its card in the unit guide</button>}>
          <PetPlace {...placeOf(tapped)} />
        </Sheet>
      )}
    </main>
  );
}

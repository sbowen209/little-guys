/** The tier list: every pet by how strong they measured at level 1 (data/measured.js). Variants have a tab of their own, and are in none of the others. */

import { useEffect, useState } from 'react';
import { unitDef } from '../rules/simulate.js';
import { PETS } from '../data/pets.js';
import { MEASURED } from '../data/measured.js';
import { ROLES } from '../data/roles.js';
import { ROLE } from '../../Pets/data/constants.js';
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
/** Both kinds of Attacker are one here, and so are both kinds of Tank: nobody looks for only half of them. */
const JOBS = [
  { key: 'attacker', label: 'Attackers', roles: [ROLE.ATTACKER, ROLE.AFF_ATTACKER] },
  { key: 'tank', label: 'Tanks', roles: [ROLE.TANK, ROLE.AFF_TANK] },
  { key: 'stunner', label: 'Stunners', roles: [ROLE.STUNNER] },
  { key: 'healer', label: 'Healers', roles: [ROLE.HEALER] },
  { key: 'support', label: 'Supports', roles: [ROLE.SUPPORT] },
];
const PAIR = { lovey: 'Dovey', dovey: 'Lovey' };

const RANKED = Object.entries(MEASURED.pets)
  .map(([id, measured]) => ({ id, ...measured, def: unitDef(id), kind: Object.hasOwn(PETS, id) ? 'own' : unitDef(id).variantOf ? 'variant' : 'wild' }))
  .sort((a, b) => b.wins - a.wins);
/** Everyone is ranked among those they are listed with, so a variant takes nobody's place. */
const LISTS = { main: RANKED.filter(({ kind }) => kind !== 'variant'), variant: RANKED.filter(({ kind }) => kind === 'variant') };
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
  /** One of JOBS, or null for every role. */
  const [job, setJob] = useState(null);
  /** The pet being pointed at: { id, rect }. */
  const [tip, setTip] = useState(null);
  const tapping = useMedia(NO_HOVER);
  /** The pet whose card is in the sheet. */
  const [tapped, setTapped] = useState(null);
  const placeOf = (id) => {
    const { kind, power } = RANKED.find((pet) => pet.id === id);
    const list = LISTS[kind] ?? LISTS.main;
    return { id, rank: list.findIndex((pet) => pet.id === id) + 1, of: list.length, tier: TIERS.find(({ from }) => power >= from) };
  };

  useEffect(() => {
    // The card is placed once, so it goes away when the page moves under it.
    const hide = () => setTip(null);
    window.addEventListener('scroll', hide, { passive: true });
    window.addEventListener('resize', hide);
    return () => { window.removeEventListener('scroll', hide); window.removeEventListener('resize', hide); };
  }, []);
  const listed = LISTS[filter] ?? LISTS.main.filter(({ kind }) => filter === 'all' || kind === filter);
  const having = ({ roles }) => listed.filter(({ def }) => roles.includes(def.role));
  const shown = job ? having(job) : listed;
  return (
    <main className="sq-page">
      <header className="sq-pagehead">
        <h1>Tier list</h1>
        <div className="sq-tabs sq-tabs--end" role="radiogroup" aria-label="Which pets to show">
          {FILTERS.map(([key, label]) => <button key={key} type="button" role="radio" aria-checked={filter === key} className={`is-${key}`} onClick={() => setFilter(key)}>{label}</button>)}
        </div>
      </header>
      <div className="sq-tabs sq-tabs--roles" role="radiogroup" aria-label="Which role to show">
        <button type="button" role="radio" aria-checked={!job} onClick={() => setJob(null)}>All roles</button>
        {JOBS.map((each) => <button key={each.key} type="button" role="radio" aria-checked={job === each} style={{ '--role': ROLES[each.roles[0]].hex }} onClick={() => setJob(job === each ? null : each)}>{each.label}<b>{having(each).length}</b></button>)}
      </div>
      <p className="sq-tiers__about">How strong each pet is when everyone is level 1, out of 10. Measured in {MEASURED.fights.toLocaleString('en')} fights between mixed teams, with every pet standing where it does best: each point is about 4% more wins for the team. {tapping ? 'Tap' : 'Point at'} a pet to see why it is there.</p>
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
      {!shown.length && <p className="sq-tiers__none">There are no {job.label.toLowerCase()} among these.</p>}
      {tip && !tapping && <PetTip key={tip.id} tipId={TIP} rect={tip.rect} {...placeOf(tip.id)} />}
      {tapped && (
        <Sheet label={unitDef(tapped).name} onClose={() => setTapped(null)} footer={<button type="button" className="sq-btn sq-btn--go" onClick={() => onOpen(tapped)}>Open its card in the unit guide</button>}>
          <PetPlace {...placeOf(tapped)} />
        </Sheet>
      )}
    </main>
  );
}

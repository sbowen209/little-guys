/**
 * The tier list and the unit guide, for all games: everybody in one list (data/everybody.js), in the same groups on both pages. They are in the bar on top of every page, by these names
 * (the owner could not find them before), and what is open is in the address (routes.js).
 */
import { useEffect, useState } from 'react';
import Bar from '../Front/Bar.jsx';
import { nowAt } from '../Front/routes.js';
import { placeOf, unitLink } from './routes.js';
import Guide from './ui/Guide.jsx';
import Tiers from './ui/Tiers.jsx';
import '../SquadBattler/ui/squad.css';
import '../SquadBattler/ui/pages.css';
import './ui/units.css';

const here = () => placeOf(nowAt(window.location.hash));
const open = (id) => { window.location.hash = unitLink(id); };

export default function Units() {
  const [place, setPlace] = useState(here);
  useEffect(() => {
    const follow = () => setPlace(here());
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);
  /** From one to the next in the guide. Back then leads to where you came from, and not through all of them. */
  const turn = (id) => { window.history.replaceState(null, '', unitLink(id)); setPlace(here()); };
  return (
    <div className="sq-root un">
      <Bar now={place.view} />
      {place.view === 'tiers' ? <Tiers key={place.group} group={place.group} onOpen={open} /> : <Guide place={place} onTurn={turn} onOpen={open} />}
    </div>
  );
}

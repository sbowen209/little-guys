/**
 * Dark Stalkers, all of it: the front page, the four games, and the places that belong to all of them. This file only says which is on screen, and the
 * address says which (src/Front/routes.js).
 */
import { Suspense, lazy, useEffect, useState } from 'react';
import Catch from './Front/Catch.jsx';
import Front from './Front/Front.jsx';
import { HandOver, MoveIn } from './Front/Move.jsx';
import Shelf from './Front/Shelf.jsx';
import { hasMoved, isBrought, whereIs } from './Front/address.js';
import { nowAt, shellOf } from './Front/routes.js';

// Each game is loaded when you open it, so a phone does not wait for the others.
const CharacterSheet = lazy(() => import('./views/CharacterSheet'));
const PetBattler = lazy(() => import('./Pets').then((game) => ({ default: game.PetBattler })));
const Racing = lazy(() => import('./Racing').then((game) => ({ default: game.Racing })));
const Adventure = lazy(() => import('./Adventure').then((game) => ({ default: game.Adventure })));
const Redux = lazy(() => import('./Redux').then((game) => ({ default: game.Redux })));
const Units = lazy(() => import('./Units').then((game) => ({ default: game.Units })));
const SquadBattler = lazy(() => import('./SquadBattler').then((game) => ({ default: game.SquadBattler })));

/** What shows for the moment a game takes to arrive: the same as index.html shows before it. */
const Loading = () => <div className="arriving" role="status">Dark Stalkers</div>;
const home = () => { window.location.hash = ''; };

const SHELLS = {
  front: () => <Front />,
  units: () => <Units />,
  records: () => <Shelf />,
  redux: () => <Redux isHub onBack={home} />,
  pets: () => <SquadBattler />,
  racing: () => <Racing />,
  gil: () => <div className="min-h-screen bg-stone-950 font-sans text-stone-100"><CharacterSheet /></div>,
  oldSwamp: () => <Adventure onBack={home} />,
  oldPets: () => <div className="min-h-screen bg-stone-950 font-sans text-stone-100"><PetBattler onBack={home} /></div>,
};

const WHERE = whereIs(window.location.origin);

/** At the new address whoever comes for the first time is asked about the old one. At the old one nothing is left but the page that hands over (main.jsx). */
export default function App() {
  const [isHere, setHere] = useState(() => WHERE !== 'new' || (hasMoved() && !isBrought(window.location.hash)));
  return <Catch>{WHERE === 'old' ? <HandOver /> : isHere ? <Games /> : <MoveIn onDone={() => setHere(true)} />}</Catch>;
}

/** An address from before becomes the one of today, without a step for Back. */
function arrive() {
  const { hash } = window.location;
  if (nowAt(hash) !== hash) window.history.replaceState(null, '', nowAt(hash));
  return shellOf(hash);
}

function Games() {
  const [shell, setShell] = useState(arrive);
  useEffect(() => {
    const follow = () => { setShell(arrive()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);
  return <Catch key={shell}><Suspense fallback={<Loading />}>{SHELLS[shell]()}</Suspense></Catch>;
}

/**
 * Dark Stalkers, all of it: the front page, the four games, and the places that belong to all of them. This file only says which is on screen, and the
 * address says which (src/Front/routes.js).
 */
import { Suspense, lazy, useEffect, useState } from 'react';
import Front from './Front/Front.jsx';
import Shelf from './Front/Shelf.jsx';
import { shellOf } from './Front/routes.js';

// Each game is loaded when you open it, so a phone does not wait for the others.
const CharacterSheet = lazy(() => import('./views/CharacterSheet'));
const PetBattler = lazy(() => import('./Pets').then((game) => ({ default: game.PetBattler })));
const Racing = lazy(() => import('./Racing').then((game) => ({ default: game.Racing })));
const Adventure = lazy(() => import('./Adventure').then((game) => ({ default: game.Adventure })));
const Redux = lazy(() => import('./Redux').then((game) => ({ default: game.Redux })));
const SquadBattler = lazy(() => import('./SquadBattler').then((game) => ({ default: game.SquadBattler })));

/** What shows for the moment a game takes to arrive: the same as index.html shows before it. */
const Loading = () => <div className="arriving" role="status">Dark Stalkers</div>;
const home = () => { window.location.hash = ''; };

const SHELLS = {
  front: () => <Front />,
  codex: () => <Shelf of="codex" />,
  records: () => <Shelf of="records" />,
  redux: () => <Redux isHub onBack={home} />,
  pets: () => <SquadBattler />,
  racing: () => <Racing />,
  gil: () => <div className="min-h-screen bg-stone-950 font-sans text-stone-100"><CharacterSheet /></div>,
  oldSwamp: () => <Adventure onBack={home} />,
  oldPets: () => <div className="min-h-screen bg-stone-950 font-sans text-stone-100"><PetBattler onBack={home} /></div>,
};

export default function App() {
  const [shell, setShell] = useState(() => shellOf(window.location.hash));
  useEffect(() => {
    const follow = () => { setShell(shellOf(window.location.hash)); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);
  return <Suspense fallback={<Loading />}>{SHELLS[shell]()}</Suspense>;
}

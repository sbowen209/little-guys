/**
 * Mount racing: two mounts, one lap, and a die for every move. This file holds what is saved and
 * moves between the pages (routes.js). The rules are in rules/, what is kept in save/, and
 * everything visible in ui/.
 */

import { useCallback, useEffect, useState } from 'react';
import { clearCircuits, editMount, removeCircuit } from './save/deviceSave.js';
import { useDeviceSave } from './save/useDeviceSave.js';
import { PAGES, pageOf } from './routes.js';
import Circuit from './Circuit.jsx';
import QuickHeat from './QuickHeat.jsx';
import HistoryPage from './ui/HistoryPage.jsx';
import HomePage from './ui/HomePage.jsx';
import RaceNav from './ui/RaceNav.jsx';
import StablePage from './ui/StablePage.jsx';
import '../SquadBattler/ui/squad.css';
import '../SquadBattler/ui/pages.css';
import './ui/pages.css';

export default function Racing({ onBack }) {
  const { device, change, cloudStatus } = useDeviceSave();
  /** `visit` changes on every move, so each page starts fresh. */
  const [place, setPlace] = useState(() => ({ page: pageOf(window.location.hash), visit: 0 }));
  /** The circuit you are in, and the two of your last quick heat. They outlive a look at another page. */
  const [circuit, setCircuit] = useState(null);
  const [quick, setQuick] = useState(null);

  const go = useCallback((page) => {
    setPlace(({ visit }) => ({ page, visit: visit + 1 }));
    window.location.hash = PAGES[page];
  }, []);
  useEffect(() => {
    // Back, Forward and typed links. A move made by go() is already there.
    const follow = () => setPlace((now) => { const page = pageOf(window.location.hash); return page === now.page ? now : { page, visit: now.visit + 1 }; });
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [place]);

  const { page, visit } = place;
  return (
    <>
      <RaceNav page={page} onGo={go} onLeave={onBack} cloudStatus={cloudStatus} inCircuit={Boolean(circuit?.running) && circuit.done < circuit.races.length} />
      <div className="sq-root rc-root" key={visit}>
        {page === 'home' && <HomePage device={device} circuit={circuit} onGo={go} onLeave={onBack} cloudStatus={cloudStatus} />}
        {page === 'circuit' && <Circuit device={device} circuit={circuit} onCircuit={setCircuit} onChange={change} onGo={go} />}
        {page === 'quick' && <QuickHeat quick={quick} onQuick={setQuick} />}
        {page === 'stable' && <StablePage device={device} onEdit={(id, edit) => change((d) => editMount(d, id, edit))} shared={Boolean(cloudStatus)} />}
        {page === 'history' && <HistoryPage device={device} onRemove={(id) => change((d) => removeCircuit(d, id))} onClear={() => change((d) => clearCircuits(d))} onGo={go} shared={Boolean(cloudStatus)} />}
      </div>
    </>
  );
}

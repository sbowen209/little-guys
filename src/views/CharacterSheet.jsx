// src/views/CharacterSheet.jsx
// Virgil's play sheet. This file is the frame: the top bar, which tab is open,
// and the Arden Veil state that recolours the whole page. The look lives in
// components/gil/gil.css, the drawn parts in components/gil/art.jsx.
import { useEffect, useState } from 'react';
import { useGilSheet } from '../hooks/useGilSheet';
import PlayTab from '../components/gil/PlayTab';
import SchoolsTab from '../components/gil/SchoolsTab';
import AlliesTab from '../components/gil/AllySheet';
import { ALLIES } from '../data/gil/allies';
import '../components/gil/gil.css';

const FONTS = 'https://fonts.googleapis.com/css2?family=Alegreya+Sans:ital,wght@0,400;0,500;0,700;0,800;1,400&family=Grenze+Gotisch:wght@500;700&display=swap';

const TABS = [
  { id: 'play', label: 'Virgil' },
  { id: 'schools', label: 'Schools' },
  { id: 'allies', label: 'Allies' },
];

const JUMPS = [['schools', 'Spells'], ['actions', 'Actions'], ['garden', 'Garden'], ['passives', 'Passives'], ['items', 'Items']];

// Resetting wipes every tracker, so it asks once before it does.
function NewFight({ onReset }) {
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    if (!asking) return undefined;
    const t = setTimeout(() => setAsking(false), 4000);
    return () => clearTimeout(t);
  }, [asking]);
  return (
    <button type="button" className={`g-button ${asking ? 'warn' : ''}`} onClick={() => { if (asking) onReset(); setAsking(!asking); }}>
      {asking ? 'Reset trackers?' : 'New fight'}
    </button>
  );
}

export default function CharacterSheet({ onBack }) {
  const gil = useGilSheet();
  const [tab, setTab] = useState('play');
  const [allyId, setAllyId] = useState(ALLIES[0].id);
  const [full, setFull] = useState(() => localStorage.getItem('gil-sheet-rules') !== 'names');

  const go = (id) => { setTab(id); window.scrollTo(0, 0); };
  const setRules = (on) => {
    setFull(on);
    try { localStorage.setItem('gil-sheet-rules', on ? 'full' : 'names'); } catch { /* ignore */ }
  };

  return (
    <div className="gil" data-veil={gil.state.ardenvale ? 'on' : 'off'} data-tab={tab}>
      <link rel="stylesheet" href={FONTS} />
      <header className="g-top">
        <button type="button" className="back" onClick={onBack} aria-label="Back to the main menu">←</button>
        <nav aria-label="Sheet">
          {TABS.map((t) => <button key={t.id} type="button" aria-current={tab === t.id ? 'page' : undefined} onClick={() => go(t.id)}>{t.label}</button>)}
        </nav>
        {tab === 'play' && (
          <div className="jumps">
            {JUMPS.map(([id, label]) => <button key={id} type="button" onClick={() => document.getElementById(id)?.scrollIntoView({ block: 'start' })}>{label}</button>)}
          </div>
        )}
        <div className="end">
          {tab !== 'schools' && (
            <button type="button" className="g-button rules" aria-pressed={full} onClick={() => setRules(!full)}>{full ? 'Names only' : 'Show rules'}</button>
          )}
          <NewFight onReset={gil.resetTrackers} />
        </div>
      </header>

      <main>
        {tab === 'play' && <PlayTab key={full ? 'full' : 'names'} gil={gil} full={full} onRules={setRules} onManage={() => go('schools')} />}
        {tab === 'schools' && <SchoolsTab gil={gil} />}
        {tab === 'allies' && <AlliesTab key={full ? 'full' : 'names'} gil={gil} full={full} allyId={allyId} onPick={setAllyId} />}
      </main>
    </div>
  );
}

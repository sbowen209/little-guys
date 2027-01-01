/**
 * Pet Battling, which was called the Squad Battler until 2027: two squads fight on 3x3 grids. This file holds what is saved and moves
 * between the pages (routes.js). Rules are in rules/, the pets, teams and lords in data/,
 * saved fights in codex/, and everything visible in ui/.
 */

import { useCallback, useEffect, useState } from 'react';
import { newMatch } from './rules/league.js';
import { cleanSave } from './cloud/saveData.js';
import { useCloudSave } from './cloud/useCloudSave.js';
import { useCodex } from './codex/useCodex.js';
import { useLeagueStore } from './useLeagueStore.js';
import { useWorkshop } from './useWorkshop.js';
import { PAGES, pageOf } from './routes.js';
import SingleFights from './SingleFights.jsx';
import FreeBuild from './FreeBuild.jsx';
import League from './League.jsx';
import NavBar from './ui/NavBar.jsx';
import HomeScreen from './ui/HomeScreen.jsx';
import CodexScreen from './ui/CodexScreen.jsx';
import TierScreen from './ui/TierScreen.jsx';
import RulesScreen from './ui/RulesScreen.jsx';
import UnitsScreen from './ui/UnitsScreen.jsx';
import './ui/squad.css';
import './ui/pages.css';
import './ui/mvp.css';
import './ui/build.css';

const SAVE_KEY = 'squad_battler_v2';

const load = () => {
  try {
    return cleanSave(JSON.parse(localStorage.getItem(SAVE_KEY)));
  } catch {
    return cleanSave(null);
  }
};

const save = (state) => {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch { /* Storage can be off; the game still works. */ }
};

/** One more fight in a tally of { id: { won, fought } }. */
const addFight = (tally, id, won) => {
  const old = tally[id] ?? { won: 0, fought: 0 };
  return { ...tally, [id]: { won: old.won + (won ? 1 : 0), fought: old.fought + 1 } };
};

export default function SquadBattler() {
  // First of all, because it puts your own versions of the lords in the league that everything else reads.
  const workshop = useWorkshop();
  const [saved, setSaved] = useState(load);
  const league = useLeagueStore();
  const codex = useCodex();
  /** `visit` changes on every move, so each page starts fresh. `about` is what it should open: a lord, a Codex entry or a pet. */
  const [place, setPlace] = useState(() => ({ page: pageOf(window.location.hash), visit: 0, about: null }));

  const adopt = useCallback((next) => { setSaved(next); save(next); }, []);
  const cloudStatus = useCloudSave(saved, adopt);

  const change = useCallback((edit) => setSaved((old) => {
    const next = { ...old, ...edit(old) };
    save(next);
    return next;
  }), []);
  const countFight = useCallback((id, won) => change((old) => ({ record: addFight(old.record, id, won) })), [change]);

  const go = useCallback((page, about = null) => {
    setPlace(({ visit }) => ({ page, about, visit: visit + 1 }));
    window.location.hash = PAGES[page];
  }, []);
  useEffect(() => {
    // Back, Forward and typed links. A move made by go() is already there.
    const follow = () => setPlace((now) => {
      const page = pageOf(window.location.hash);
      return page === now.page ? now : { page, about: null, visit: now.visit + 1 };
    });
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [place]);

  const challenge = (lordId) => {
    if (!league.open[lordId]) league.keep(newMatch(lordId, (Math.random() * 0xffffffff) >>> 0));
    go('league', lordId);
  };
  const saveMatch = (made, won) => {
    codex.add(made);
    change((old) => ({ league: addFight(old.league, made.entry.lord, won) }));
  };
  const reset = (everything) => {
    league.clear();
    codex.clear(everything ? null : 'league');
    change(() => ({ league: {}, ...(everything && { record: {} }) }));
  };
  const openRecap = (id) => go('codex', id);

  const { page, visit, about } = place;
  const nav = <NavBar page={page} onGo={go} cloudStatus={cloudStatus} openMatches={Object.keys(league.open).length} />;

  // The unit guide has its own look, borrowed from the Little Guys menu, so it sits outside .sq-root.
  if (page === 'units') return <>{nav}<UnitsScreen key={visit} first={about} /></>;
  return (
    <>
      {nav}
      <div className="sq-root" key={visit}>
        {page === 'home' && <HomeScreen saved={saved} open={league.open} entries={codex.entries} onGo={go} onChallenge={challenge} cloudStatus={cloudStatus} />}
        {page === 'fights' && <SingleFights saved={saved} onChange={(patch) => change(() => patch)} onCount={countFight} onSave={codex.add} onRecap={openRecap} />}
        {page === 'build' && <FreeBuild workshop={workshop} />}
        {page === 'league' && <League store={league} workshop={workshop} results={saved.league} entries={codex.entries} challenge={about} onSave={saveMatch} onReset={reset} onRecap={openRecap} shared={Boolean(cloudStatus)} />}
        {page === 'codex' && <CodexScreen codex={codex} first={about} />}
        {page === 'tiers' && <TierScreen onOpen={(id) => go('units', id)} />}
        {page === 'rules' && <RulesScreen onOpen={(id) => go('units', id)} />}
      </div>
    </>
  );
}

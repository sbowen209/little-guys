/**
 * Mount racing: two mounts race one lap of The Oval, on dice. This file moves between the pages
 * (routes.js) and runs the races. Rules are in rules/, mounts and abilities in data/, what is kept in
 * save/, and everything visible in ui/.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { PAGES, pageOf } from './routes.js';
import { entrantOf, newRivals, rivalsFor } from './data/mounts.js';
import { LONGEST, newCircuit, nextHeat, runHeat } from './rules/circuit.js';
import { diceFrom, newSeed, seeded } from './rules/dice.js';
import { runRace } from './rules/race.js';
import { loadPlan, loadSpeed, storePlan, storeSpeed } from './save/device.js';
import { useRacing } from './save/useRacing.js';
import { artOf, fetchArt } from './ui/looks.js';
import { SPEEDS } from '../SquadBattler/ui/usePlayback.js';
import TopNav from '../SquadBattler/ui/TopNav.jsx';
import '../SquadBattler/ui/squad.css';
import '../SquadBattler/ui/pages.css';
import './ui/pages.css';
import HomeScreen from './ui/HomeScreen.jsx';
import CircuitScreen from './ui/CircuitScreen.jsx';
import CircuitBoard, { QuickResult } from './ui/ResultScreen.jsx';
import QuickScreen from './ui/QuickScreen.jsx';
import StableScreen from './ui/StableScreen.jsx';
import CodexScreen from './ui/CodexScreen.jsx';
import RaceScreen from './ui/RaceScreen.jsx';

const TABS = [
  { page: 'circuit', label: 'Wager circuit', short: 'Circuit', icon: 'M6 22V3h12.500L15.500 8l3 5H6' },
  { page: 'quick', label: 'Quick race', short: 'Quick', icon: 'M4 5l7 7-7 7M12.500 5l7 7-7 7' },
  { page: 'stable', label: 'Stable', icon: 'M3 11L12 4l9 7M5.500 9.500V20h13V9.500M9.500 20v-6.500h5V20' },
  { page: 'codex', label: 'Codex', icon: 'M12 7v5.500l3.500 2M3.800 9.500a8.700 8.700 0 1 1-.3 5M3.500 4.500v5h5' },
].map((tab) => ({ ...tab, href: PAGES[tab.page] }));

const BET = 100;
/** Each heat starts with a different mount. */
const FIRST = ['plum', 'fudgedale', 'beefcake'];
/**
 * A plan always has rivals, mounts and bets for the longest circuit (save/device.js), and shows as many as
 * you want heats. So asking for fewer heats, and then for more, brings back what was there. New rivals
 * leave your mounts and bets as they are.
 */
const newPlan = (before) => ({
  practice: before?.practice ?? false,
  count: before?.count ?? LONGEST,
  drawn: newRivals(LONGEST),
  picks: before?.picks ?? FIRST.map((mount) => ({ mount, stake: BET })),
});
/** The heats of a plan: { practice, rivals, picks }. */
const heatsOf = ({ practice, count, drawn, picks }, mounts) => ({
  practice, rivals: rivalsFor(drawn, count),
  picks: picks.slice(0, count).map(({ mount, stake }, i) => ({ mount: mounts[mount] ? mount : FIRST[i], stake })),
});

export default function Racing({ onBack }) {
  const store = useRacing();
  const { saved, mounts, open, cloudStatus } = store;
  /** `visit` changes on every move, so each page starts fresh. */
  const [place, setPlace] = useState(() => ({ page: pageOf(window.location.hash), visit: 0 }));
  const [plan, setPlan] = useState(() => loadPlan() ?? newPlan());
  useEffect(() => { storePlan(plan); }, [plan]);
  const heats = useMemo(() => heatsOf(plan, mounts), [plan, mounts]);
  /** A circuit with heats still to run. One that is over stays only until you go to another page: it is in the Codex. */
  const inPlay = open && nextHeat(open) >= 0 ? open : null;
  useEffect(() => { if (open && !inPlay && place.page !== 'circuit') store.closeCircuit(); }, [open, inPlay, place.page, store]);
  const [pair, setPair] = useState(() => [entrantOf('bolt_bison'), entrantOf('perseus')]);
  /** The race on screen, and the one that was just run: { kind, race, racers }. One you watch again has `again`. */
  const [running, setRunning] = useState(null);
  const [last, setLast] = useState(null);
  const [speed, setSpeed] = useState(() => loadSpeed(SPEEDS));
  const keepSpeed = useCallback((used) => { setSpeed(used); storeSpeed(used); }, []);

  const go = useCallback((page) => {
    setPlace(({ visit }) => ({ page, visit: visit + 1 }));
    setRunning(null);
    setLast(null);
    window.location.hash = PAGES[page];
  }, []);
  useEffect(() => {
    // Back, Forward and typed links. A move made by go() is already there.
    const follow = () => {
      const page = pageOf(window.location.hash);
      setPlace((now) => (page === now.page ? now : { page, visit: now.visit + 1 }));
      if (page !== place.page) { setRunning(null); setLast(null); }
    };
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, [place.page]);
  useEffect(() => { window.scrollTo(0, 0); }, [place, running, last]);

  /** Whoever could be racing next from this page. */
  const coming = place.page === 'quick' ? pair.map((e) => e.look) : place.page !== 'circuit' ? [] : open ? open.heats.flatMap((h) => [h.player.look, h.rival.look]) : [...Object.values(mounts), ...plan.drawn].map((m) => m.look);
  const looks = [...new Set(coming)].join(' ');
  useEffect(() => { if (looks) fetchArt(looks.split(' ')); }, [looks]);

  const runNext = (circuit) => {
    const heat = circuit.heats[nextHeat(circuit)];
    setLast(null);
    setRunning({ kind: 'circuit', heat: circuit.results.length, race: runHeat(heat), racers: [heat.player, heat.rival] });
  };
  const startCircuit = () => {
    const circuit = newCircuit(heats.picks.map(({ mount, stake }, i) => ({ mount: { id: mount, ...mounts[mount] }, rival: heats.rivals[i], stake })), plan.practice);
    store.startCircuit(circuit);
    // These rivals have been met. The next plan has others.
    setPlan(newPlan);
    runNext(circuit);
  };
  const endCircuit = () => {
    store.closeCircuit();
    setLast(null);
  };
  const runQuick = () => {
    setLast(null);
    setRunning({ kind: 'quick', race: runRace(pair, diceFrom(seeded(newSeed()))), racers: pair });
  };
  const done = () => {
    if (running.kind === 'circuit' && !running.again) store.finishHeat(running.race);
    if (running.kind !== 'codex') setLast(running);
    setRunning(null);
  };
  const watch = () => setRunning({ ...last, again: true });
  /** Leaving a race you watch again takes you back to its result. */
  const leave = () => setRunning(null);

  const { page, visit } = place;
  const heat = running?.kind === 'circuit' ? open?.heats[running.heat] : null;
  return (
    <>
      <TopNav
        className="rc-nav" game={{ name: 'Mount Racing', picture: artOf('buoffolaunt.plum'), href: PAGES.home }}
        tabs={TABS.map((tab) => (tab.page === 'circuit' && inPlay ? { ...tab, badge: 1, hint: 'A circuit in play' } : tab))}
        page={page} onGo={go} onLeave={onBack} cloudStatus={cloudStatus}
      />
      <div className="sq-root rc-root" key={visit}>
        {running ? (
          <RaceScreen
            race={running.race} racers={running.racers} startSpeed={speed} onSpeed={keepSpeed} onDone={done} onLeave={leave}
            note={running.note ?? (heat && open.heats.length > 1 ? `Heat ${running.heat + 1} of ${open.heats.length}` : null)} bet={heat && !open.practice && heat.stake ? `Bet $${heat.stake}` : null}
          />
        ) : (
          <>
            {page === 'home' && <HomeScreen saved={saved} mounts={mounts} open={inPlay} onGo={go} onLeave={onBack} cloudStatus={cloudStatus} />}
            {page === 'circuit' && (open
              ? <CircuitBoard circuit={open} last={last?.kind === 'circuit' ? last : null} onRun={() => runNext(open)} onWatch={watch} onEnd={endCircuit} />
              : <CircuitScreen plan={heats} mounts={mounts} onPlan={(patch) => setPlan((old) => ({ ...old, ...patch }))} onPick={(index, patch) => setPlan((old) => ({ ...old, picks: old.picks.map((p, i) => (i === index ? { ...heats.picks[i], ...patch } : p)) }))} onNewRivals={() => setPlan(newPlan)} onStart={startCircuit} onStable={() => go('stable')} />)}
            {page === 'quick' && (last?.kind === 'quick'
              ? <QuickResult last={last} onAgain={runQuick} onWatch={watch} onChange={() => setLast(null)} />
              : <QuickScreen pair={pair} onPair={setPair} onStart={runQuick} />)}
            {page === 'stable' && <StableScreen mounts={mounts} onEdit={store.editMount} />}
            {page === 'codex' && <CodexScreen saved={saved} replays={store.replays} onWatch={(race) => setRunning({ kind: 'codex', ...race })} onRemove={store.removeRace} onClear={store.clearRaces} onCircuit={() => go('circuit')} />}
          </>
        )}
      </div>
    </>
  );
}

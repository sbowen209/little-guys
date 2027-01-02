/**
 * A free battle, from the camp or in the middle of a run, which waits: your team, theirs, and the fight. The grids, the list and all that is done by hand are
 * the Squad Battler's team builder, with everybody there is here. The rules are in rules/battle.js.
 */
import { useCallback, useMemo, useState } from 'react';
import { sizeOf } from '../../SquadBattler/rules/formation.js';
import { shiftLevels } from '../../SquadBattler/rules/builder.js';
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import FightScreen from '../../SquadBattler/ui/FightScreen.jsx';
import TeamBuilder, { Stepper } from '../../SquadBattler/ui/TeamBuilder.jsx';
import Grounds from '../../Front/Grounds.jsx';
import { Carved } from '../../Adventure/ui/kit/Kit.jsx';
import { useScreen } from '../../Adventure/ui/kit/screen.js';
import { ENCOUNTERS, FIGHT_IDS, canLead, change, clear, drawFoes, drawOwn, fight as begin, isReady, kindOf } from '../rules/battle.js';
import { LEGENDS } from '../data/creatures.js';
import Backdrop from './Backdrop.jsx';
import { swampArena } from './looks.js';
import { roll } from './useRedux.js';

const SEED = 0x7fffffff;
const ROSTER = {
  everyone: FIGHT_IDS.map(unitDef), kindOf,
  filters: [['all', 'Everyone'], ['hero', 'Dark Stalkers'], ['farm', 'Farm pets'], ['swamp', 'Swamp'], ['poacher', 'Poachers'], ['tame', 'Tame'], ['kongan', 'Kongan pets']],
  noteOf: (def) => (kindOf(def) === 'tame' ? 'Tame' : null),
};
const GROUPS = [...new Set(ENCOUNTERS.map(({ group }) => group))];
/** Those Vex hunts have an emblem of their own behind them. */
const swampWith = ([own, theirs]) => function Swamp({ arena }) { return <Backdrop arena={arena} ground="poison" emblems={own} theirs={theirs} />; };

/** `onChange` gets a function that makes a new book of the old one. `isPage` is for when it has an address of its own, and does not lie over a run. */
export default function FreeBattle({ book, onChange, onBack, isWaiting = false, isPage = false }) {
  const { isNarrow, isLow } = useScreen();
  const [fight, setFight] = useState(null);
  const [speed, setSpeed] = useState(1);
  /** How often these two teams have met, and how the last time went. A change to either starts it over. */
  const [score, setScore] = useState(null);
  const { sides } = book.battle;
  const set = (how) => { setScore(null); onChange(how); };

  const over = useCallback((last) => {
    setSpeed(last);
    setScore((old) => ({ won: (old?.won ?? 0) + Number(fight.winner === 0), of: (old?.of ?? 0) + 1, last: fight }));
    setFight(null);
  }, [fight]);
  const behind = useMemo(() => swampWith(sides.map(({ cells }) => Object.values(cells).filter((id) => LEGENDS.includes(id)))), [sides]);
  if (fight) return <FightScreen key={fight.seed} fight={fight} team={{ name: 'Enemies' }} title="Your team" startSpeed={speed} layout={swampArena} backdrop={behind} onDone={over} onLeave={() => setFight(null)} />;

  const start = () => { const seed = roll(SEED); setFight({ ...begin(book, seed), seed }); };
  const levels = (side, name) => <span className="sq-controls__level">All levels <Stepper label={`Level of ${name}`} value={sides[side].level} onChange={(by) => set((it) => change(it, side, shiftLevels(it.battle.sides[side], by)))} /></span>;
  const none = (side) => <button type="button" className="sq-btn sq-btn--quiet" disabled={!sizeOf(sides[side].cells)} onClick={() => set((it) => clear(it, side))}>Clear</button>;
  const boards = [
    { side: 0, team: sides[0], label: 'Your team', called: 'your team', tools: <><button type="button" className="sq-btn sq-btn--quiet" onClick={() => set((it) => drawOwn(it, roll))}>Random team</button>{levels(0, 'your team')}{none(0)}</> },
    {
      side: 1, team: sides[1], label: 'Enemies', called: 'the enemy team',
      tools: (
        <>
          <select className="rx-select" aria-label="Random enemies from the swamp" value="" onChange={(e) => { const { value } = e.target; if (value) set((it) => drawFoes(it, value, roll)); }}>
            <option value="">Random enemies</option>
            {GROUPS.map((group) => <optgroup key={group} label={group}>{ENCOUNTERS.filter((one) => one.group === group).map(({ id, name }) => <option key={id} value={id}>{name}</option>)}</optgroup>)}
          </select>
          {levels(1, 'the enemies')}{none(1)}
        </>
      ),
    },
  ];
  const ready = isReady(book);
  const said = score
    ? `${score.last.winner === 0 ? 'You won' : 'They won'} in ${score.last.rounds} ${score.last.rounds === 1 ? 'round' : 'rounds'}.${score.of > 1 ? ` These two teams have met ${score.of} times, and you won ${score.won}.` : ''}`
    : `Anybody, at any level, on both sides. Nothing here counts.${isWaiting ? ' Your run waits.' : ''}`;
  return (
    <div className="rx-page rx-battle">
      <header><Carved as="h1" size={isLow ? 24 : isNarrow ? 30 : 42}>Free battle</Carved>{isPage && <Grounds now="swamp" />}<p role="status">{said}</p></header>
      <main>
        <TeamBuilder
          swamp
          roster={ROSTER}
          canLead={canLead}
          boards={boards}
          onChange={(side, team) => set((it) => change(it, side, team))}
          status={!ready ? 'Each side needs at least one. Press somebody in the list to add them.' : Object.values(sides[0].cells).some((id) => !canLead(id)) ? 'As in a run, the fight is lost when your hero falls.' : ''}
          actions={(
            <>
              <button type="button" className="sq-btn sq-btn--quiet" onClick={onBack}>Back</button>
              <button type="button" className="sq-btn sq-btn--go" disabled={!ready} onClick={start}>{score ? 'Fight again' : 'Fight'}</button>
            </>
          )}
        />
      </main>
    </div>
  );
}

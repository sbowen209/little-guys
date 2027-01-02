/**
 * One level more for a mount, by the owner's rule (rules/levels.js). At an even level the dice choose, and what they say is saved at once, so that closing the page is no second throw.
 * At an odd level you choose, and at level 5 an ability as well.
 */

import { useEffect, useState } from 'react';
import Sheet from '../../SquadBattler/ui/Sheet.jsx';
import { PASSIVES } from '../data/passives.js';
import { diceFrom } from '../rules/dice.js';
import { abilitiesAt, isChosenAt, levelUp, risesOf } from '../rules/levels.js';
import { STATS, STAT_IDS } from './describe.js';
import Mount from './Mount.jsx';
import RaceIcon from './RaceIcon.jsx';

const dice = diceFrom(Math.random);
/** How long the dice run past the three before they show where they stopped, in milliseconds. As long as rcPass in pages.css. */
const ROLL = 1100;
const isCalm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A number, which goes up by 1 when `isUp`. With `onPick` it can be chosen. */
function Tile({ stat, value, isUp, isPicked, onPick, isDisabled }) {
  const { label, hex, text } = STATS[stat];
  const inside = <><span><RaceIcon of={stat} /> {label}</span><b>{isUp || isPicked ? <>{value}<i aria-label="to">→</i>{value + 1}</> : value}</b></>;
  const look = { className: `${isUp ? 'is-up' : ''} ${isPicked ? 'is-picked' : ''}`, style: { '--stat': hex }, title: text };
  return onPick ? <button type="button" role="radio" aria-checked={isPicked} disabled={isDisabled} onClick={onPick} {...look}>{inside}</button> : <div {...look}>{inside}</div>;
}

/** `onSave(mount)` keeps it. */
export default function LevelUp({ mount, onSave, onClose }) {
  /** As it was: the one in the stable changes once it is saved. */
  const [before] = useState(mount);
  const [stat, setStat] = useState(null);
  const [ability, setAbility] = useState(null);
  const [done, setDone] = useState(null);
  const [isRolling, setRolling] = useState(false);
  useEffect(() => {
    if (!isRolling) return undefined;
    const timer = setTimeout(() => setRolling(false), ROLL);
    return () => clearTimeout(timer);
  }, [isRolling]);
  const level = before.level + 1;
  const isChosen = isChosenAt(level);
  const open = risesOf(before);
  const abilities = abilitiesAt(level, before);
  const go = () => { const next = levelUp(before, { dice, stat, ability }); if (!next) return; setDone(next); setRolling(!isChosen && !isCalm()); onSave(next.mount); };

  const isWaiting = isChosen && open.length > 0 && !stat;
  const says = isRolling ? 'The dice are rolling.' : done
    ? `${before.name} is level ${level} now.${done.stat ? ` ${STATS[done.stat].label} goes from ${before[done.stat]} to ${before[done.stat] + 1}.` : ''}${done.mount.passives.length > before.passives.length ? ` ${PASSIVES[ability].name} is new.` : ''}`
    : isChosen ? `Level ${level} is odd, so you choose what goes up by 1.` : `Level ${level} is even, so the dice choose what goes up by 1.`;
  const act = isWaiting ? 'Choose a number' : !isChosen ? 'Roll for it' : abilities.length && !ability ? 'Level up, ability later' : 'Level up';
  return (
    <Sheet
      label={`Level up ${before.name}`} onClose={onClose} className="rc-edit rc-rise"
      footer={done ? <button type="button" className="sq-btn sq-btn--go" disabled={isRolling} onClick={onClose}>Done</button>
        : <><button type="button" className="sq-btn sq-btn--quiet" onClick={onClose}>Cancel</button><button type="button" className="sq-btn sq-btn--go" disabled={isWaiting} onClick={go}>{act}</button></>}
    >
      <header>
        <Mount look={before.look} className="sq-panel__art" />
        <div><h2>{before.name}</h2><p>Level {before.level}<i aria-label="to">→</i><b>{level}</b></p></div>
      </header>
      <p className="rc-rise__says" role="status">{says}</p>
      <div className={`rc-rise__stats ${isRolling ? 'is-rolling' : ''}`} {...(isChosen && !done && { role: 'radiogroup', 'aria-label': 'What goes up by 1' })}>
        {STAT_IDS.map((id) => <Tile key={id} stat={id} value={before[id]} isUp={!isRolling && done?.stat === id} isPicked={!done && stat === id} isDisabled={!open.includes(id)} onPick={isChosen && !done ? () => setStat(id) : null} />)}
      </div>
      {abilities.length > 0 && !done && (
        <section>
          <h3>An ability for level {level}</h3>
          <div className="rc-rise__abilities" role="group" aria-label={`An ability for level ${level}`}>
            {abilities.map((id) => <button key={id} type="button" aria-pressed={ability === id} onClick={() => setAbility(ability === id ? null : id)}><b><RaceIcon of={id} /> {PASSIVES[id].name}</b> {PASSIVES[id].text}</button>)}
          </div>
        </section>
      )}
    </Sheet>
  );
}

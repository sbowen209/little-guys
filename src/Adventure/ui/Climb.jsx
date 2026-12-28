/** The page of a run: the board, the zone you are in, and what you can do. */

import { useRef } from 'react';
import { says } from '../data/abilities.js';
import { HEROES } from '../data/heroes.js';
import { LEVELS, ZONES } from '../data/swamp.js';
import { enemyPower, heroPower } from '../rules/fight.js';
import { choices } from '../rules/run.js';
import { NIGHT, smallZoneArt } from './art.js';
import Board from './Board.jsx';
import { BackButton, Hearts, Loot } from './Parts.jsx';
import Stage from './Stage.jsx';
import { aloud, blows, story, victory } from './words.js';

const WAITING = {
  start: { title: 'The clearing', lines: ['Three paths lead into the Swamp. You never know which one you will end up on.'], loot: [] },
  zone: { title: 'What is here?', lines: ['Roll for Fight, Explore or Treasure.'], loot: [] },
  clear: { title: 'Zone clear', lines: ['Where to now?'], loot: [] },
};

const labelOf = (choice, run) => ({
  roll: 'Roll',
  attack: 'Attack',
  across: 'Another zone here',
  home: 'Go home',
  advance: run.level === 0 ? 'Enter the Swamp' : run.level === LEVELS ? 'Go to the temple' : `Climb to level ${run.level + 1}`,
}[choice]);

function Side({ who, name, power, value, hearts, full, children }) {
  return (
    <div className={`ad-side is-${who}`}>
      <div className="ad-side__top"><h2>{name}</h2>{full && <Hearts now={hearts} full={full} whose={name} />}</div>
      <div className="ad-bar"><i style={{ width: `${value ? (value / power) * 100 : 0}%` }} /><span>{value ? `${value} of ${power}` : `Rolls up to ${power}`}</span></div>
      {children}
    </div>
  );
}

export default function Climb({ run, last, moment, choose, onBack }) {
  const map = useRef(null);
  const { fight } = run;
  const round = last?.choice === 'attack' ? blows(last) : null;
  /** The enemy that fell in the last round, if no other came. */
  const fallen = round && !fight ? last.before.fight.enemy : null;
  const tale = round
    ? (fight ? null : { badge: run.clear, ...victory(last) })
    : (last && story(last)) ?? (fight ? null : WAITING[run.level === 0 ? 'start' : run.clear ? 'clear' : 'zone']);

  const open = choices(run);
  const main = open.includes('advance') ? 'advance' : open[0];
  const rest = open.filter((choice) => choice !== main);
  const striking = moment?.kind === 'striking';
  const attack = striking ? null : round?.attack;
  const power = fight ? heroPower(fight) : run.power;
  const hearts = fight ? fight.hero.hearts : run.hearts;
  const haul = Object.entries(run.haul);
  const row = run.level ? ZONES.map((zone) => `${run.level}${zone}`) : ['start'];

  return (
    <main className="ad-root ad-climb" style={{ '--night': `url(${NIGHT})` }}>
      <aside><Board run={run} /></aside>

      <header>
        <BackButton onBack={onBack} />
        <div className="ad-who"><h1>{HEROES[run.hero].name}</h1><Hearts now={hearts} full={HEROES[run.hero].hearts} whose="You" /></div>
        <div className="ad-power"><b>{power}</b><span>Power</span></div>
        <div className="ad-states">
          {fight?.hero.toxic && <span className="is-toxic" title="After each round, 1 time in 4 you lose a Heart">Toxic</span>}
          {(run.vulnerable || fight?.vulnerable) && <span className="is-vulnerable" title="The next harm outside a fight costs 1 more Heart">Vulnerable</span>}
        </div>
      </header>

      <Stage run={run} moment={moment} fight={fight} round={round} tale={tale} fallen={fallen} />

      <p className="ad-hide" aria-live="polite">{moment ? '' : round ? aloud({ title: `${round.attack.mine.value} against ${round.attack.theirs.value}`, lines: round.lines }) : tale ? aloud(tale) : ''}</p>

      {fight ? (
        <div className="ad-fight">
          <Side who="hero" name="You" power={attack?.mine.power ?? power} value={attack?.mine.value}>
            <p>{round && !striking ? round.lines.slice(0, 3).join(' ') : 'The higher roll takes a Heart.'}</p>
          </Side>
          <Side who="enemy" name={fight.enemy.name} power={attack?.theirs.power ?? enemyPower(fight)} value={attack?.theirs.value} hearts={fight.enemy.hearts} full={fight.enemy.full}>
            <p>{says(fight.enemy.ability)}</p>
          </Side>
        </div>
      ) : (
        <div className="ad-bag" aria-label="Your haul"><h2>Haul</h2>{haul.length ? <Loot entries={haul} /> : <p>Nothing yet</p>}</div>
      )}

      <nav className="ad-actions" aria-label="What to do">
        {rest.map((choice) => <button key={choice} type="button" className="ad-btn is-quiet" aria-disabled={Boolean(moment)} onClick={() => choose(choice)}>{labelOf(choice, run)}</button>)}
        <button key="main" type="button" className="ad-btn" aria-disabled={Boolean(moment)} onClick={() => choose(main)}>{labelOf(main, run)}</button>
      </nav>

      <button type="button" className="ad-strip" onClick={() => map.current.showModal()}>
        <span>{run.level ? `Level ${run.level} of ${LEVELS}` : 'The clearing'}</span>
        {row.map((id) => <i key={id} className={id === `${run.level}${run.zone}` || id === 'start' ? 'is-here' : run.seen.includes(id) ? 'is-seen' : ''} style={{ backgroundImage: `url(${smallZoneArt(id)})` }} />)}
        <b>Map</b>
      </button>
      <dialog ref={map} className="ad-map" aria-label="Map" onClick={() => map.current.close()}>
        <Board run={run} />
        <button type="button" className="ad-btn">Back to the climb</button>
      </dialog>
    </main>
  );
}

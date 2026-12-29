/**
 * The fight, in the cave. The stage draws the cave, the two who fight and what happens to them. This is what lies over it: names,
 * Hearts and Power, the two rolls, and what the enemy can do. It plays by itself, or a round at a time when you pause it. A round
 * comes in as scenes (scenes.js), one after the other. In between rounds it shows how things stand.
 */

import { useEffect, useState } from 'react';
import { nameOf, says } from '../data/abilities.js';
import { HEROES } from '../data/heroes.js';
import { SPEEDS } from '../save/device.js';
import { Carved, Medal, Panel, Plaque, Round } from './kit/Kit.jsx';
import { useScreen } from './kit/screen.js';
import { ICONS, LOOKS } from './looks.js';
import { choices } from '../rules/run.js';
import { isBlow } from './moments.js';
import { Hearts, Power, Sound, State, Toxic, Vulnerable } from './Parts.jsx';
import { lying, standing } from './scenes.js';
import { OPENING } from './stage/cave.js';
import { ringIn } from './stage/layout.js';
import { Clash, War } from './War.jsx';
import { aloud, blows, shortName } from './words.js';

/** The breath between two rounds. */
const BREATH = 1000;
const HERO_CUTS = { lightning: 'White Lightning', last_stand: 'Last Stand', second_life: 'Second Life', rage_potion: 'Rage' };
/** What you can do before the first blow, besides waiting for it. */
const FIRST = { bloom: ['Draw the blade', 'green', 'Blade'], rage: ['Drink Rage', 'violet', 'Rage'] };
/** An ability has one name, whichever of its dice is rolling. */
const abilityOf = (why) => (why === 'overgrowth_heal' ? 'overgrowth' : why);

function Plate({ who, name, hearts, full, power, lost, gained, size, children }) {
  return (
    <div className={`fi-plate is-${who}`}>
      <Power value={power} size={size * 2.5} color={who === 'mine' ? 'blue' : 'red'} />
      <div>
        <Carved as="h2" size={size}>{name}</Carved>
        <span className="fi-hearts"><Hearts now={hearts} full={full} lost={lost} whose={name} />{gained > 0 && <em key={hearts}>+{gained}</em>}</span>
        {children && <span className="fi-states">{children}</span>}
      </div>
    </div>
  );
}

export const AbilityMedal = ({ id, size, isActive }) => (
  <Medal color={LOOKS[id].medal} size={size} className={`fi-emblem${isActive ? ' is-active' : ''}`}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[id]} /><path d={ICONS[id]} /></svg>
  </Medal>
);

/** Every round so far, the newest on top. */
const Log = ({ log, onClose }) => (
  <Panel className="fi-log" role="dialog" aria-label="Log">
    <header><Carved as="h3" size={24}>What happened</Carved><Round icon="close" label="Close" onClick={onClose} /></header>
    <ol>
      {log.length === 0 && <li>Nothing yet.</li>}
      {log.map((entry) => {
        const { attack, lines } = blows(entry);
        const { fight } = entry.before;
        return <li key={`${entry.before.wins}-${fight.round}-${entry.choice}`}><b>{shortName(fight.enemy.name)}, round {fight.round + 1}</b>{attack && <span className={attack.winner === 'hero' ? 'is-won' : 'is-lost'}>{attack.mine.value} : {attack.theirs.value}</span>}<p>{lines.join(' ')}</p></li>;
      })}
    </ol>
  </Panel>
);

export default function Fight({ run, last, log, moment, pace, setPace, choose, rush, sound, onBack }) {
  const { fight } = run;
  const { enemy } = fight;
  const { ability } = enemy;
  const { width, height, isNarrow, isLow } = useScreen();
  const [showLog, setShowLog] = useState(false);
  const scene = moment?.scene ?? null;
  const now = scene?.now ?? standing(fight);
  const name = shortName(enemy.name);
  const fresh = fight.round === 0 && !scene;

  /** The last round of this fight. After an ambush the last round was somebody else's. */
  const isMine = isBlow(last?.choice) && last.before.wins === run.wins;
  const round = isMine && (fight.round > 0 || last.choice !== 'attack') ? blows(last) : null;
  const came = isBlow(last?.choice) && !isMine;
  const roll = scene ? scene.roll : round?.attack && lying(round.attack);
  const say = scene?.say || (scene ? '' : round ? round.lines.slice(-2).join(' ') : came ? blows(last).lines.at(-1) : `${name} attacks!`);

  /** Gil may draw his blade first, and anybody may drink a potion. That is a choice, so the fight waits for it. */
  const first = choices(run).filter((choice) => FIRST[choice]);
  const canDraw = first.length > 0;
  useEffect(() => {
    if (pace.byHand || moment || canDraw) return undefined;
    const timer = setTimeout(() => choose('attack'), (fight.round ? BREATH : OPENING) / pace.speed);
    return () => clearTimeout(timer);
  }, [pace, moment, choose, fight.round, canDraw]);

  const why = scene?.why && abilityOf(scene.why);
  const loses = (side) => (scene && ['hit', 'hurt'].includes(scene.type) && scene.side === side ? scene.n : 0);
  const isHidden = scene && (['dice', 'loot', 'meet', 'clash'].includes(scene.type) || (scene.cut && scene.type !== 'verdict'));
  const isActive = why === ability.id || (why === 'toxic' && ability.id === 'plague');
  const ring = ringIn(width, height);
  const letters = isNarrow ? 19 : isLow ? 20 : 30;
  const heart = isLow ? 19 : isNarrow ? Math.min(23, (width / 2 - 16) / Math.max(5, enemy.full)) : 30;

  return (
    <div className="fi-page" data-scene={scene?.type} data-why={scene?.why} style={{ '--ms': `${moment?.ms ?? 0}ms`, '--x': `${ring.medals.x}px`, '--y': `${ring.medals.y}px`, '--heart': `${heart}px` }}>
      <header>
        <Plate who="mine" name={HEROES[run.hero].name} hearts={now.mine} full={HEROES[run.hero].hearts} power={now.power} lost={loses('hero')} size={letters}>
          {(now.toxic || now.vulnerable || run.vulnerable || fight.hero.shell) && <>{fight.hero.shell && scene?.type !== 'shell' && <State kind="shell" title="Takes the first blow of a fight for you">Shell</State>}{now.toxic && <Toxic />}{(now.vulnerable || run.vulnerable) && <Vulnerable />}</>}
        </Plate>
        <Plate who="theirs" name={isNarrow || isLow ? name : enemy.name} hearts={now.theirs} full={enemy.full} power={now.against} lost={loses('enemy')} gained={scene?.type === 'gain' ? scene.n : 0} size={letters} />
      </header>

      {!fresh && <div className={`fi-rolls${isHidden ? ' is-hidden' : ''}`}><War now={now} roll={roll} scene={scene} ability={ability} size={ring.medal} ms={moment?.ms ?? 0} /></div>}
      {scene?.type === 'clash' && <div className="fi-rolls" key={scene.i}><Clash {...scene} size={ring.medal * 0.74} /></div>}

      <footer>
        <div className="fi-tools">
          {onBack && <Round icon="back" label="Menu" onClick={onBack} />}
          <Round icon={pace.byHand ? 'play' : 'pause'} label={pace.byHand ? 'Play' : 'Pause, and start each round yourself'} onClick={() => setPace({ ...pace, byHand: !pace.byHand })} />
          <button type="button" className="kt-round" aria-label={`Speed ${pace.speed}`} title="How fast it goes" onClick={() => setPace({ ...pace, speed: SPEEDS[(SPEEDS.indexOf(pace.speed) + 1) % SPEEDS.length] })}><Carved size={18}>{pace.speed}×</Carved></button>
          <Round icon="skip" label="Skip to the end of the fight" onClick={rush} />
          <Round icon="log" label="What happened" aria-expanded={showLog} onClick={() => setShowLog(!showLog)} />
          <Sound sound={sound} />
        </div>
        <Panel className={`fi-ability${isActive ? ' is-active' : ''}`} style={{ '--color': LOOKS[ability.id].color }}>
          <AbilityMedal id={ability.id} size={isLow ? 50 : isNarrow ? 62 : 84} isActive={isActive} />
          <div><Carved as="h3" size={isNarrow || isLow ? 19 : 25}>{nameOf(ability.id)}</Carved><p>{says(ability)}</p></div>
          <p className="fi-say" key={say}>{say}</p>
        </Panel>
        <div className={`fi-hand${pace.byHand || canDraw ? '' : ' is-away'}`} aria-hidden={!pace.byHand && !canDraw}>
          {first.map((choice) => <Plaque key={choice} color={FIRST[choice][1]} size={isNarrow || isLow ? 18 : 22} aria-disabled={Boolean(moment)} aria-label={FIRST[choice][0]} onClick={() => choose(choice)}>{FIRST[choice][isNarrow && first.length > 1 ? 2 : 0]}</Plaque>)}
          <Plaque color="red" size={isNarrow || isLow ? 22 : 28} className="is-main" tabIndex={pace.byHand || canDraw ? 0 : -1} aria-disabled={Boolean(moment)} onClick={() => choose('attack')}>Attack</Plaque>
        </div>
      </footer>
      <p className="ad-hide" aria-live="polite">{moment ? '' : round ? aloud({ title: round.attack ? `${round.attack.mine.value} against ${round.attack.theirs.value}` : name, lines: round.lines }) : `${say} ${nameOf(ability.id)}.`}</p>

      {scene?.cut && <div className="fi-cut" key={`c${scene.i}`} aria-hidden="true"><Carved size={isNarrow ? 50 : isLow ? 54 : 104}>{nameOf(scene.cut) ?? HERO_CUTS[scene.cut]}</Carved></div>}
      {fresh && <div className="fi-cut is-arrival" aria-hidden="true" style={{ '--ms': `${OPENING / pace.speed}ms` }}><Carved size={isNarrow ? 40 : isLow ? 44 : 84}>{name}</Carved></div>}
      {showLog && <Log log={log} onClose={() => setShowLog(false)} />}
    </div>
  );
}

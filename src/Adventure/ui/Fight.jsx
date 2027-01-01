/**
 * The fight. The stage draws the place and the two who fight. This is what lies over it: names, Hearts and Power, what the enemy can do,
 * and the two rolls. A button starts it, and then it goes on by itself, or a round at a time if you like. A round comes in as scenes, see scenes.js.
 */

import { useEffect, useState } from 'react';
import { nameOf, says } from '../data/abilities.js';
import { HEROES } from '../data/heroes.js';
import { itemArt } from './art.js';
import { SPEEDS } from '../save/device.js';
import { Carved, Medal, Panel, Plaque, Round } from './kit/Kit.jsx';
import { useScreen } from './kit/screen.js';
import { ICONS, LOOKS } from './looks.js';
import { ITEMS } from '../data/items.js';
import { choices } from '../rules/run.js';
import { isBlow } from './moments.js';
import { heroPicture } from './props.js';
import { Plate, Sound } from './Parts.jsx';
import { Roulette, Token } from './Roulette.jsx';
import { dramaOf, lying, standing } from './scenes.js';
import { Defeated, Onward, Won } from './Show.jsx';
import Side from './Side.jsx';
import { ringIn } from './stage/layout.js';
import { War } from './War.jsx';
import { signOf, titleOf } from './wheels.js';
import { aloud, blows, shortName } from './words.js';

/** Between a blow that has been shown and the next roll. */
const BREATH = 500;
/** What you can do before the first blow. */
const FIRST = { bloom: ['Draw the blade', 'red'], rage: ['Drink Rage', 'violet'] };
/** These have no roll of their own, so they say what they are. */
const GOES_OFF = ['stand', 'revive', 'shell', 'rage', 'weaken', 'afflict'];
/** An ability has one name, whatever it does. */
const abilityOf = (why) => (why === 'overgrowth_heal' ? 'overgrowth' : why);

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

export default function Fight({ run, last, log, moment, pace, setPace, choose, hurry, goOn, rush, sound, onBack }) {
  const { fight } = run;
  const { enemy } = fight;
  const { ability } = enemy;
  const { width, height, isNarrow, isLow } = useScreen();
  const [showLog, setShowLog] = useState(false);
  const scene = moment?.scene ?? null;
  const { kind } = moment ?? {};
  const now = scene?.now ?? (kind === 'won' || kind === 'defeated' ? { ...standing(fight), mine: kind === 'won' ? moment.now.hearts : 0, theirs: 0 } : standing(fight));
  const name = shortName(enemy.name);

  /** The last round of this fight. After an ambush the last round was somebody else's. */
  const isMine = isBlow(last?.choice) && last.before.wins === run.wins;
  const round = isMine ? blows(last) : null;
  const roll = scene ? scene.roll : round?.attack && lying(round.attack);
  const say = scene ? scene.say : round ? round.lines.slice(-2).join(' ') : '';

  /** It begins when you say so. After a refresh in the middle it waits for you as well. */
  const isWaiting = !moment && (!round || pace.byHand);
  const first = choices(run).filter((choice) => FIRST[choice]);
  useEffect(() => {
    if (moment || isWaiting || !round?.attack) return undefined;
    const timer = setTimeout(() => choose('attack'), BREATH / pace.speed);
    return () => clearTimeout(timer);
  }, [moment, isWaiting, round?.attack, choose, pace.speed]);
  /** Whoever drew a blade or drank a potion has not struck yet. */
  const isReady = !moment && (isWaiting || !round?.attack);

  const why = scene?.why && abilityOf(scene.why);
  const loses = (side) => (scene && ['hit', 'hurt'].includes(scene.type) && scene.side === side ? scene.n : 0);
  const gains = (side) => (scene && (scene.type === 'gain' ? scene.side === side : scene.type === 'revive' && side === 'hero') ? scene.n : 0);
  const isActive = why === ability.id || (why === 'toxic' && ability.id === 'plague');
  const ring = ringIn(width, height);
  const isSmall = isNarrow || isLow;
  const letters = isNarrow ? 19 : isLow ? 20 : 30;
  const heart = isLow ? 19 : isNarrow ? Math.min(23, (width / 2 - 16) / Math.max(5, enemy.full, now.mine)) : 30;
  /** Something of yours or of the enemy's goes off: its name and its sign stand where the rolls were, and what comes of it. */
  const goesOff = GOES_OFF.includes(scene?.type) ? scene : null;
  const hasRolls = roll && !goesOff && !['check', 'loot', 'meet', 'fall'].includes(scene?.type) && !isReady && !['won', 'defeated'].includes(kind);
  /** With few Hearts left everything round the two rolls goes darker. */
  const drama = scene && ['spin', 'land'].includes(scene.type) && !roll.label ? dramaOf(scene.now.mine, scene.now.theirs) : 0;

  return (
    <div className="fi-page" data-scene={scene?.type} data-kind={kind} data-drama={drama} style={{ '--ms': `${moment?.ms ?? 0}ms`, '--x': `${ring.medals.x}px`, '--y': `${ring.medals.y}px`, '--heart': `${heart}px` }}>
      <header>
        <Plate who="mine" name={HEROES[run.hero].name} hearts={now.mine} full={HEROES[run.hero].hearts} power={now.power} lost={loses('hero')} gained={gains('hero')} size={letters} />
        <Plate who="theirs" name={isSmall ? name : enemy.name} hearts={now.theirs} full={enemy.full} power={now.against} lost={loses('enemy')} gained={gains('enemy')} size={letters} />
      </header>

      {hasRolls && <div className="fi-rolls">{roll.label && <Carved size={isSmall ? 24 : 38}>{roll.label}</Carved>}<War now={now} roll={roll} ability={ability} size={ring.medal * (roll.label ? 0.86 : 1)} ms={moment?.ms ?? 0} /></div>}
      {scene?.type === 'check' && <><div className="sh-veil is-light" /><Roulette key={scene.i} wheel={scene.wheel} ms={moment.ms} isSmall><p className={`ro-verdict${scene.hits ? (scene.wheel.isGood ? ' is-good' : ' is-bad') : ''}`}>{scene.wheel.verdict ?? scene.say}</p></Roulette></>}
      {goesOff && <div className="fi-told" key={goesOff.i}><Token token={signOf(goesOff.why)} size={isSmall ? 74 : 124} /><Carved as="h2" size={isSmall ? 28 : 46}>{titleOf(goesOff.why)}</Carved><p>{goesOff.say}</p></div>}
      {scene?.type === 'loot' && <div className="fi-left"><img src={itemArt(ITEMS[scene.item].art)} alt="" /><p>{scene.n > 1 ? scene.n : ''}</p></div>}
      {scene?.type === 'meet' && <div className="fi-next"><Carved size={isSmall ? 34 : 60}>{`${shortName(scene.enemy)}!`}</Carved></div>}

      {isReady && (
        <div className="fi-begin">
          <Plaque color="red" size={isSmall ? 28 : 40} className="is-main" autoFocus onClick={() => choose('attack')}>{fight.round ? 'Go on' : 'Begin'}</Plaque>
          {first.length > 0 && <span>{first.map((choice) => <Plaque key={choice} color={FIRST[choice][1]} size={isSmall ? 18 : 22} onClick={() => choose(choice)}>{FIRST[choice][0]}</Plaque>)}</span>}
        </div>
      )}

      {kind !== 'won' && kind !== 'defeated' && (
        <Panel className={`fi-ability${isActive ? ' is-active' : ''}`} style={{ '--color': LOOKS[ability.id].color }}>
          <AbilityMedal id={ability.id} size={isLow ? 46 : isNarrow ? 54 : 84} isActive={isActive} />
          <div><Carved as="h3" size={isSmall ? 19 : 25}>{nameOf(ability.id)}</Carved><p>{says(ability)}</p></div>
          <p className="fi-say" key={say}>{goesOff ? '' : say}</p>
        </Panel>
      )}
      {kind === 'won' && <><div className="sh-veil" /><Won page={moment.page}>{moment.waits && <Onward onGo={goOn} />}</Won></>}
      {kind === 'defeated' && <Defeated picture={heroPicture(run, moment)} inFight ms={moment.ms} />}
      {moment && !moment.waits && <button type="button" className="cl-tap" onClick={hurry} aria-label="Go on" tabIndex={-1} />}

      <Side run={run} haul={moment?.now?.haul ?? run.haul} exp={moment?.now?.exp ?? run.exp} open={moment ? [] : choices(run)} onUse={choose} />
      <div className="cl-tools fi-tools">
        {onBack && <Round icon="back" label="Menu" onClick={onBack} />}
        <Sound sound={sound} />
        <Round icon="log" label="What happened" aria-expanded={showLog} onClick={() => setShowLog(!showLog)} />
        <Round icon={pace.byHand ? 'play' : 'pause'} label={pace.byHand ? 'Let it go on by itself' : 'Pause, and start each round yourself'} onClick={() => setPace({ ...pace, byHand: !pace.byHand })} />
        <button type="button" className="kt-round" aria-label={`Speed ${pace.speed}`} title="How fast it goes" onClick={() => setPace({ ...pace, speed: SPEEDS[(SPEEDS.indexOf(pace.speed) + 1) % SPEEDS.length] })}><Carved size={18}>{pace.speed}×</Carved></button>
        <Round icon="skip" label="Skip to the end of the fight" onClick={rush} />
      </div>
      <p className="av-hide" aria-live="polite">{moment?.waits ? [moment.page.title, ...moment.page.lines].join('. ') : moment ? '' : round ? aloud({ title: round.attack ? `${round.attack.mine.value} against ${round.attack.theirs.value}` : name, lines: round.lines }) : `${name}. ${nameOf(ability.id)}: ${says(ability)}`}</p>
      {showLog && <Log log={log} onClose={() => setShowLog(false)} />}
    </div>
  );
}

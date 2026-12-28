/**
 * The fight, on the whole screen. It plays by itself, like the battlers, or a round at a time when you pause it. A
 * round comes in as scenes (scenes.js), one after the other, and this shows the one that is now. In between rounds it
 * shows how things stand.
 */

import { useEffect, useState } from 'react';
import { nameOf } from '../data/abilities.js';
import { HEROES } from '../data/heroes.js';
import { enemyArt, floats, wideOf } from './art.js';
import { Ability, Clash, Controls, CutIn, Dice, Duel, Hit, Log, Particles, Versus } from './FightParts.jsx';
import { LOOKS } from './looks.js';
import { HeroImage, Loot, Medal, MenuButton, Plate, Stand, Toxic, Vulnerable } from './Parts.jsx';
import { lying, standing } from './scenes.js';
import { aloud, blows, shortName } from './words.js';

/** How long a new enemy has the stage to itself, and the breath between two rounds. */
const OPENING = 1500;
const BREATH = 300;

/** An ability has one name, whichever of its dice is rolling. */
const abilityOf = (why) => (why === 'overgrowth_heal' ? 'overgrowth' : why);

/** How both stand in this scene. */
function poses(scene) {
  if (!scene) return ['', ''];
  const { type, side, heavy, lost, why } = scene;
  if (type === 'spin' || type === 'land') return ['is-ready', 'is-ready'];
  if (type === 'hit') return side === 'enemy' ? ['is-lunging', 'is-hurt'] : [heavy ? 'is-hurt is-crushed' : 'is-hurt', heavy ? 'is-lunging is-crushing' : 'is-lunging'];
  if (type === 'hurt') return why === 'toxic' ? ['is-hurt', ''] : ['is-hurt', 'is-casting'];
  if (type === 'weaken' || type === 'afflict') return ['is-cursed', 'is-casting'];
  if (type === 'gain') return ['', why === 'rise' ? 'is-rising' : 'is-healing'];
  if (type === 'rage') return ['', 'is-raging'];
  if (type === 'clash' && why === 'brambles') return [lost ? '' : 'is-lunging', ''];
  if (type === 'fall') return side === 'hero' ? ['is-falling', ''] : ['', 'is-falling'];
  return ['', ''];
}

export default function Fight({ run, last, log, moment, pace, setPace, choose, rush, onBack }) {
  const { fight } = run;
  const { enemy } = fight;
  const { ability } = enemy;
  const [showLog, setShowLog] = useState(false);
  const scene = moment?.scene ?? null;
  const now = scene?.now ?? standing(fight);
  const art = enemyArt(enemy.name);
  const name = shortName(enemy.name);
  const fresh = fight.round === 0 && !scene;

  /** The last round of this fight. After an ambush the last round was somebody else's. */
  const round = last?.choice === 'attack' && fight.round > 0 ? blows(last) : null;
  const came = last?.choice === 'attack' && fight.round === 0;
  const roll = scene ? scene.roll : round && lying(round.attack);
  const say = scene?.say || (scene ? '' : round ? round.lines.slice(-2).join(' ') : came ? blows(last).lines.at(-1) : `${name} attacks!`);

  useEffect(() => {
    if (pace.byHand || moment) return undefined;
    const timer = setTimeout(() => choose('attack'), (fight.round ? BREATH : OPENING) / pace.speed);
    return () => clearTimeout(timer);
  }, [pace, moment, choose, fight.round]);

  const [mine, theirs] = poses(scene);
  const beat = scene?.i ?? 'still';
  const why = scene?.why && abilityOf(scene.why);
  const seen = why && ['hurt', 'gain', 'weaken', 'afflict', 'rage'].includes(scene.type) ? why : scene?.heavy && scene.type === 'hit' ? 'heavy' : null;
  const loses = (side) => (scene && ['hit', 'hurt'].includes(scene.type) && scene.side === side ? scene.n : 0);
  const inMiddle = scene && ['dice', 'clash', 'loot'].includes(scene.type);

  return (
    <div className={`fs-page${scene?.heavy && scene.type === 'hit' ? ' is-shaken' : ''}`} data-scene={scene?.type} data-why={scene?.why} style={{ '--sp': pace.speed, '--seen': LOOKS[seen]?.color }}>
      <header className="fs-top">
        <MenuButton onBack={onBack} />
        <Medal word="Round" n={fight.round + (scene || fresh ? 1 : 0)} />
        <button type="button" className="ad-pill" aria-expanded={showLog} onClick={() => setShowLog(!showLog)}>Log</button>
      </header>

      <section className="fs-arena">
        <Stand who="hero" wide={wideOf(run.hero)} plate={
          <Plate name={HEROES[run.hero].name} hearts={now.mine} full={HEROES[run.hero].hearts} power={now.power} lost={loses('hero')}>
            {now.toxic && <Toxic />}{(now.vulnerable || run.vulnerable) && <Vulnerable />}
            {loses('hero') > 0 && <span key={beat} className="fs-loss ad-ink">−{loses('hero')}</span>}
          </Plate>
        }>
          <div key={mine ? beat : 'still'} className={`fs-body ${mine}`}><HeroImage id={run.hero} className="does-breathe" /></div>
        </Stand>
        <Stand who="enemy" tall={art.tall} className={`${fresh ? 'is-coming' : ''}${now.down && scene?.type !== 'fall' ? ' is-down' : ''}${ability.id === 'rage' && now.against > enemy.power ? ' has-rage' : ''}`} plate={
          <Plate name={enemy.name} short={name} hearts={now.theirs} full={enemy.full} power={now.against} lost={loses('enemy')}>
            {loses('enemy') > 0 && <span key={beat} className="fs-loss ad-ink">−{loses('enemy')}</span>}
            {scene?.type === 'gain' && <span key={`g${beat}`} className="fs-loss is-gain ad-ink">+{scene.n}</span>}
          </Plate>
        }>
          <div key={theirs ? beat : 'still'} className={`fs-body ${theirs}`}><img className={`${art.turned ? 'is-turned ' : ''}${floats(enemy.name) ? 'does-float' : 'does-breathe'}`} src={art.src} alt={enemy.name} draggable="false" /></div>
        </Stand>

        {!inMiddle && <Duel now={now} roll={roll} ability={ability} />}
        {scene?.type === 'dice' && <Dice key={beat} why={why} sides={scene.sides} rolls={scene.rolls} label={nameOf(why)} />}
        {scene?.type === 'clash' && <Clash key={beat} {...scene} />}
        {scene?.type === 'loot' && <div key={beat} className="fs-found"><Loot entries={[[scene.item, scene.n]]} words /></div>}
        {loses('hero') > 0 && <Hit key={`h${beat}`} side="hero" heavy={scene.heavy} />}
        {loses('enemy') > 0 && <Hit key={`e${beat}`} side="enemy" />}
        {seen && <Particles key={`p${beat}`} id={seen} side={scene.type === 'gain' || scene.type === 'rage' ? 'enemy' : 'hero'} />}
      </section>

      <footer className="fs-foot">
        <Controls pace={pace} setPace={setPace} onSkip={rush} />
        <div className="fs-dock">
          <Ability ability={ability} active={why === ability.id || (why === 'toxic' && ability.id === 'plague')} />
          <p className="fs-say" key={say}>{say}</p>
        </div>
        <button type="button" className={`ad-btn is-large${pace.byHand ? '' : ' is-away'}`} aria-hidden={!pace.byHand} tabIndex={pace.byHand ? 0 : -1} aria-disabled={Boolean(moment)} onClick={() => choose('attack')}>Attack</button>
      </footer>
      <p className="ad-hide" aria-live="polite">{moment ? '' : round ? aloud({ title: `${round.attack.mine.value} against ${round.attack.theirs.value}`, lines: round.lines }) : `${say} ${nameOf(ability.id)}.`}</p>

      {scene?.cut && <CutIn key={`c${beat}`} id={scene.cut} src={art.src} turned={art.turned} />}
      {fresh && <Versus mine={{ name: HEROES[run.hero].name, power: now.power }} theirs={{ name, power: now.against }} />}
      {showLog && <Log log={log} onClose={() => setShowLog(false)} />}
    </div>
  );
}

/**
 * What shows itself over the map, one thing at a time: large words, the bush, the treasure map, the chest, whoever was beaten, and Hearts that break.
 * When each of them comes is in moments.js. How it moves is in show.css, and with reduced motion it is there at once.
 */

import { useEffect, useState } from 'react';
import { BADGES } from '../data/badges.js';
import { TURNED, badgeArt, enemyArt, heroArt, kitArt, pictureUrl, showArt } from './art.js';
import { Carved, Plaque } from './kit/Kit.jsx';
import { useScreen } from './kit/screen.js';
import { Loot } from './Parts.jsx';
import { onScreen, restIn, feetIn, ringIn, standIn } from './stage/layout.js';
import { shortName } from './words.js';

/** "Level 2 - Poison Swamp", or the danger that is in the air. */
export function Banner({ title, lines = [], ms }) {
  const { isNarrow, isLow } = useScreen();
  const parts = isNarrow && title.includes(' - ') ? title.split(' - ') : isNarrow && title.length > 14 ? [title.slice(0, title.lastIndexOf(' ')), title.slice(title.lastIndexOf(' ') + 1)] : [title];
  return (
    <div className="sh-banner" style={{ '--ms': `${ms}ms` }}>
      {parts.map((part) => <Carved key={part} as={part === parts[0] ? 'h2' : 'span'} size={isNarrow ? 50 : isLow ? 50 : 96}>{part}</Carved>)}
      {lines.map((line) => <p key={line}>{line}</p>)}
    </div>
  );
}

/** Hearts that are lost now, or that come back. */
export const BigHearts = ({ n, isGain }) => <div className={`sh-hearts ad-hearts${isGain ? ' is-gain' : ''}`} aria-hidden="true">{Array.from({ length: n }, (_, i) => <i key={i} className={isGain ? '' : 'is-gone is-breaking'} style={{ '--i': i }} />)}</div>;

export const Note = ({ title, children, isBad, isGood }) => <div className={`sh-note${isBad ? ' is-bad' : ''}${isGood ? ' is-good' : ''}`}>{title && <Carved as="h2" size={40}>{title}</Carved>}{children}</div>;

/** The special badge of the zone comes forward, and says what it does. */
export const Affix = ({ id }) => <div className="sh-affix"><img src={badgeArt(id)} alt="" draggable="false" /><p>{BADGES[id].says}</p></div>;

/** It shakes, and then whoever was behind it stands there. What a Mimic hides in is a chest. */
export function Bush({ enemy, ms }) {
  const { isNarrow, isLow } = useScreen();
  const { src, turned } = enemyArt(enemy);
  const isChest = enemy === 'Mimic';
  return (
    <div className={`sh-bush${isChest ? ' is-chest' : ''}`} style={{ '--ms': `${ms}ms` }}>
      <div><img src={src} alt="" className={`sh-behind${turned ? ' is-turned' : ''}`} draggable="false" />{isChest ? <Lidded /> : <img src={showArt('bush')} alt="" className="sh-front" draggable="false" />}</div>
      <Carved as="h2" size={isNarrow ? 40 : isLow ? 34 : 64}>{`${shortName(enemy)}!`}</Carved>
    </div>
  );
}

/** The chest and its lid, one over the other in the same frame. */
const Lidded = () => <span className="sh-lidded sh-front"><img src={showArt('chest_base')} alt="" draggable="false" /><img src={showArt('chest_lid')} alt="" className="sh-lid" draggable="false" /></span>;

/** Loot, large, with its words. It counts up when it has come into sight, `after` so many milliseconds. */
const Found = ({ loot, after = 0 }) => loot.length > 0 && <Loot entries={loot.map(({ item, n }) => [item, n])} words counts={after} className={loot.length > 3 ? 'is-many' : ''} />;

/** What lies under what was found: one button to go on, and what else can be done about it. */
export function Onward({ again = [], labelOf, onAgain, onGo, label = 'Go on' }) {
  const { isNarrow, isLow } = useScreen();
  const size = isNarrow || isLow ? 20 : 24;
  return (
    <nav className="sh-onward">
      {again.map((choice) => <Plaque key={choice} color={choice === 'sacrifice' ? 'red' : 'gold'} size={size * 0.8} onClick={() => onAgain(choice)}>{labelOf(choice)}</Plaque>)}
      <Plaque color="green" size={size} className="is-main" autoFocus onClick={onGo}>{label}</Plaque>
    </nav>
  );
}

/** So long the treasure map takes to unfold. The styles have the same. */
const UNFOLDS = 1700;
/** The treasure map. It unfolds, blank, and then what there is to know appears on it. `children` is the button at its foot, or a question. */
export function Sheet({ page, just = [], children, isAsking, className = '' }) {
  const { isNarrow } = useScreen();
  /** While it unfolds nothing is on it. What comes later is there at once. */
  const [isNew, setNew] = useState(true);
  useEffect(() => { const timer = setTimeout(() => setNew(false), UNFOLDS); return () => clearTimeout(timer); }, []);
  const { title, picture, intro, lines, loot, tokens } = page;
  return (
    <div className={`sh-sheet${isNew ? ' is-new' : ''}${isNarrow ? ' is-tall' : ''}${isAsking ? ' is-asking' : ''} ${className}`}>
      <div className="sh-paper" aria-hidden="true" style={{ '--paper': `url(${showArt(isNarrow ? 'map_tall' : 'map')})` }}><i /><i /><i /></div>
      <div className="sh-ink">
        {/* What is asked is new each time, and appears like the first did. */}
        <div className="sh-told" key={title}>
          {picture && <img src={pictureUrl(picture.art)} alt="" draggable="false" className="sh-picture" />}
          <h2>{title}</h2>
          {just.map((line) => <p key={line} className="is-just">{line}</p>)}
          {intro && <p>{intro}</p>}
          {lines.map((line) => <p key={line}>{line}</p>)}
          {tokens && <div className="sh-comes">{tokens.map((kind, i) => <img key={i} src={badgeArt(kind)} alt="" draggable="false" />)}</div>}
          <Found loot={loot} after={isNew ? 1300 : 0} />
        </div>
        {children}
      </div>
    </div>
  );
}

/** A large chest. It opens, light comes out of it, and the light becomes what you got. */
export function Chest({ page, children, isOpen }) {
  const { title, picture, intro, lines, loot } = page;
  return (
    <div className={`sh-chest${isOpen ? ' is-open' : ''}`}>
      <div className="sh-box">
        <span className="sh-glow" />
        <Lidded />
        <div className="sh-got">
          {loot.length ? <Found loot={loot} after={1800} /> : picture && <img src={pictureUrl(picture.art)} alt="" draggable="false" className="sh-picture" />}
        </div>
      </div>
      <div className="sh-words">
        {title !== 'Treasure' && <Carved as="h2" size={34}>{title}</Carved>}
        {intro && <p>{intro}</p>}
        {lines.map((line) => <p key={line}>{line}</p>)}
        {children}
      </div>
    </div>
  );
}

/** Somebody fell, and this is what is left. */
export function Won({ page: { title, picture, intro, lines, loot }, children }) {
  const { isNarrow, isLow } = useScreen();
  return (
    <div className="sh-won">
      <span className="sh-beaten"><img src={pictureUrl(picture.art)} alt="" draggable="false" /><i style={{ backgroundImage: `url(${kitArt('stroke-1')})` }} /><i style={{ backgroundImage: `url(${kitArt('stroke-2')})` }} /></span>
      <Carved as="h2" size={isNarrow ? 38 : isLow ? 30 : 60}>{title}</Carved>
      {intro && <p>{intro}</p>}
      {lines.map((line) => <p key={line}>{line}</p>)}
      <Found loot={loot} />
      {children}
    </div>
  );
}

/** CLEAR or FULL CLEAR, as he puts it on his map. */
export const Cleared = ({ how }) => <div className="sh-affix is-stamp"><img src={badgeArt(how)} alt="" draggable="false" /><p>{how === 'full' ? 'Fight, Explore and Treasure are all done: a full clear.' : 'You had this one already, so this zone is clear.'}</p></div>;

/** What the light stayed on becomes small, and goes to its place in the bottom left. */
export function Mini({ token, ms }) {
  return <img src={pictureUrl(token.art)} alt="" className="sh-mini" style={{ '--ms': `${ms}ms` }} draggable="false" />;
}

/** From where you stood to the middle, while everything else goes black. */
export function Defeated({ picture, place, inFight, ms }) {
  const { width, height, isNarrow, isLow } = useScreen();
  const from = inFight ? ringIn(width, height).hero : { ...onScreen(feetIn(place), width, height, restIn(place, width, height)), tall: standIn(width, height).tall };
  return (
    <div className="sh-defeated" style={{ '--ms': `${ms}ms`, '--x': `${from.x - width / 2}px`, '--y': `${from.y - height * 0.54}px`, '--from': from.tall / (height * 0.36) }}>
      <img src={heroArt(picture)} alt="" className={TURNED.includes(picture) ? 'is-turned' : ''} draggable="false" />
      <Carved as="h1" tone="red" size={isNarrow ? 60 : isLow ? 56 : 120}>Defeated</Carved>
    </div>
  );
}


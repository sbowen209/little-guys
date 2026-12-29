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
import { GUST, turnsAt } from './roulette.js';
import { Token } from './Roulette.jsx';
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

/** Loot, large, with its words. It counts up when it has come into sight, `after` so many milliseconds, or is there at once when that is null. */
export const Found = ({ loot, after = 0 }) => loot.length > 0 && <Loot entries={loot.map(({ item, n }) => [item, n])} words counts={after} className={loot.length > 3 ? 'is-many' : ''} />;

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
export const Cleared = ({ how, exp }) => <div className="sh-affix is-stamp"><img src={badgeArt(how)} alt="" draggable="false" /><p>{how === 'full' ? 'Fight, Explore and Treasure are all done: a full clear.' : 'You had this one already, so this zone is clear.'}</p>{exp > 0 && <p className="sh-exp">{`+${exp} EXP`}</p>}</div>;

/** The three lie there, a gust goes through them, and those that are done turn over like a coin, and are clear (the friend's notes, 29 December 2026). */
export function Whirl({ tokens, slots, ms }) {
  const { width, height, isNarrow, isLow } = useScreen();
  const size = Math.round(Math.min((width - (isNarrow ? 16 : 80)) / 3 - (isNarrow ? 8 : 16), 236, height * (isLow ? 0.375 : 0.30)));
  return (
    <div className="ro-page sh-whirl" style={{ '--wait': '0ms', '--ms': `${ms}ms`, '--size': `${size}px` }}>
      <Carved as="h2" size={isNarrow ? 34 : isLow ? 28 : 50}>Whirlwind</Carved>
      <div className="ro-row" style={{ '--row': tokens.length }}>
        {tokens.map((token, i) => {
          const turns = slots.some(({ slot, isDone }) => slot === i && isDone);
          return <span key={i} className={turns ? 'sh-turns is-turning' : 'sh-turns'} style={{ '--at': `${ms * turnsAt(i)}ms`, '--i': i }}><span><Token token={token} size={size} />{turns && <Token token={{ art: ['badge', 'clear'] }} size={size} />}</span><b>{token.say}</b></span>;
        })}
      </div>
      <svg className="sh-gust" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ '--from': `${ms * (GUST[0] - 0.06)}ms`, '--long': `${ms * (GUST[1] - GUST[0])}ms` }}>
        {['M-300 70C-60 20 120 120 340 80S700 20 860 90c60 30 50 90 0 92s-70-50-30-66', 'M-360 170C-80 120 160 220 420 170S860 130 1120 190', 'M-260 250C0 210 200 300 480 250s330-20 420 30c50 34 34 84-12 82s-54-46-20-58', 'M-340 330C-60 290 180 370 460 326S900 300 1160 350', 'M-300 20C0-10 260 60 520 16S900 0 1140 30'].map((d, i) => <path key={i} d={d} pathLength="100" style={{ '--i': i }} />)}
      </svg>
      <p className="ro-verdict is-good" style={{ animationDelay: `${ms * 0.76}ms` }}>{slots.some(({ isDone }) => isDone) ? 'What turned over is done.' : 'Nothing turned over.'}</p>
    </div>
  );
}

/** A bottle of milk, emptied to the last drop, and the Heart it gives. */
export function Milk({ n, text, ms }) {
  return (
    <div className="sh-note is-good sh-milk" style={{ '--ms': `${ms}ms` }}>
      <svg viewBox="0 0 200 300" aria-hidden="true">
        <defs>
          <clipPath id="milk-in"><path d="M84 66h32v26c0 14 44 26 44 70v88c0 18-10 26-28 26H68c-18 0-28-8-28-26v-88c0-44 44-56 44-70z" /></clipPath>
          <linearGradient id="milk-glass" x1="0" x2="1"><stop offset="0" stopColor="#dff3ff" stopOpacity=".75" /><stop offset=".22" stopColor="#bfe3f5" stopOpacity=".18" /><stop offset=".75" stopColor="#9fcbe4" stopOpacity=".12" /><stop offset="1" stopColor="#e9f8ff" stopOpacity=".6" /></linearGradient>
          <linearGradient id="milk-white" x1="0" x2="1"><stop offset="0" stopColor="#e2e4ea" /><stop offset=".3" stopColor="#fffef8" /><stop offset="1" stopColor="#d3d6e2" /></linearGradient>
          <linearGradient id="milk-cork" x1="0" x2="1"><stop offset="0" stopColor="#7a4a22" /><stop offset=".4" stopColor="#c98f50" /><stop offset="1" stopColor="#6b3d19" /></linearGradient>
        </defs>
        <g className="sh-tilts">
          <path d="M84 66h32v26c0 14 44 26 44 70v88c0 18-10 26-28 26H68c-18 0-28-8-28-26v-88c0-44 44-56 44-70z" fill="#0d2230" fillOpacity=".55" />
          <g clipPath="url(#milk-in)"><g className="sh-drains"><path d="M-120 100q30-11 60 0t60 0 60 0 60 0 60 0 60 0 60 0v260h-420z" fill="url(#milk-white)" /><path d="M-120 100q30-11 60 0t60 0 60 0 60 0 60 0 60 0 60 0" fill="none" stroke="#fff" strokeWidth="5" /></g></g>
          <path d="M84 66h32v26c0 14 44 26 44 70v88c0 18-10 26-28 26H68c-18 0-28-8-28-26v-88c0-44 44-56 44-70z" fill="url(#milk-glass)" stroke="#cfeaf8" strokeWidth="4" />
          <path d="M56 158c4-22 16-32 26-42M52 178v52" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".8" />
          <path d="M78 58h44a7 7 0 0 1 0 14H78a7 7 0 0 1 0-14z" fill="#cfe9f6" fillOpacity=".85" stroke="#eefaff" strokeWidth="2" />
        </g>
        <path className="sh-cork" d="M83 34h34l-4 28H87z" fill="url(#milk-cork)" stroke="#3b1d08" strokeWidth="3" strokeLinejoin="round" />
      </svg>
      <div className="sh-milked"><BigHearts n={n} isGain /><p>{text}</p></div>
    </div>
  );
}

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


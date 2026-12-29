/**
 * Chance, the same everywhere: tokens in a row, and a light that goes along them, slower and slower, until it stays on one. When it stays is
 * decided in roulette.js, and what lies on the tokens in wheels.js. With reduced motion the light is there already.
 */

import { useMemo } from 'react';
import { BADGES } from '../data/badges.js';
import { badgeArt, kitArt, pictureUrl } from './art.js';
import { Carved } from './kit/Kit.jsx';
import { useScreen } from './kit/screen.js';
import { HERO_ICONS, ICONS, SUPPORT_ICONS } from './looks.js';
import { useLight } from './useLight.js';

export function Token({ token: { medal, art, say, isGone, affix }, size, state = '', caption }) {
  const [where, id] = art ?? [];
  const lines = where === 'icon' && (ICONS[id] ?? HERO_ICONS[id] ?? SUPPORT_ICONS[id]);
  return (
    <span className={`ro-token${state ? ` is-${state}` : ''}${isGone ? ' is-gone' : ''}`} style={{ '--size': `${size}px` }}>
      <i className={where === 'folk' ? 'is-folk' : ''} style={{ backgroundImage: `url(${where === 'badge' ? badgeArt(id) : kitArt(`medal-${medal}`)})` }}>
        {lines ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d={lines} /><path d={lines} /></svg> : where === 'text' ? <u>{id}</u> : where && where !== 'badge' && <img src={pictureUrl(art)} alt="" draggable="false" />}
      </i>
      {affix && <em><img src={badgeArt(affix)} alt="" draggable="false" />{BADGES[affix].name}</em>}
      {caption && say && !affix && <b>{say}</b>}
    </span>
  );
}

function Row({ row: { tokens, pick }, ms, isSettled, size, caption }) {
  const { on, isStill: stays } = useLight(ms, tokens.length, pick, isSettled);
  return <div className={`ro-row${stays ? ' is-over' : ''}`}>{tokens.map((token, i) => <Token key={i} token={token} size={size} caption={caption} state={i !== on ? '' : stays ? 'chosen' : 'lit'} />)}</div>;
}

/** So large that they fit, and as many in a row as there is room for. */
function sizeOf(count, rows, isSmall, { width, height, isNarrow, isLow }) {
  const inRow = count > 6 || (count > 4 && isNarrow && count % 2 === 0) ? Math.ceil(count / 2) : count;
  const room = (width - (isNarrow ? 16 : 80)) / inRow - (isNarrow ? 8 : 16);
  const lines = Math.ceil(count / inRow);
  // One row for every Heart: they share the height there is.
  if (rows > 1) return Math.round(Math.min(room, 58, (isLow ? 172 : height * 0.4) / rows - 6));
  const most = count === 3 ? [236, 0.30] : isSmall ? [84, 0.14] : count > 6 ? [128, 0.17] : [164, 0.23];
  return Math.round(Math.min(room, most[0], height * most[1] * (isLow ? 1.25 / (lines > 1 ? 1.35 : 1) : 1)));
}

/** `wheel` is from wheels.js, `ms` its time. Without `ms` it lies there, and with `isSettled` the light has stayed already. */
export function Roulette({ wheel, ms, isSettled = false, isSmall = false, caption = false, children }) {
  const screen = useScreen();
  const { title, rule, rows, verdict, isHit, isGood } = wheel;
  const count = rows[0].tokens.length;
  const size = sizeOf(count, rows.length, isSmall, screen);
  const style = useMemo(() => ({ '--wait': `${(ms ?? 0) * 0.72}ms` }), [ms]);
  return (
    <div className={`ro-page${isSmall ? ' is-small' : ''}${count > 6 ? ' is-many' : ''}${isSettled ? ' is-settled' : ''}`} style={style}>
      {title && <Carved as="h2" size={isSmall ? (screen.isNarrow || screen.isLow ? 24 : 32) : screen.isNarrow ? 34 : screen.isLow ? 28 : 50}>{title}</Carved>}
      {rule && <p className="ro-rule">{rule}</p>}
      <div className="ro-rows" aria-hidden="true" style={{ '--row': count > 6 || (count > 4 && screen.isNarrow && count % 2 === 0) ? Math.ceil(count / 2) : count }}>{rows.map((row, i) => <Row key={i} row={row} ms={ms} isSettled={isSettled} size={size} caption={caption} />)}</div>
      {children ?? (verdict && <p className={`ro-verdict${isHit ? (isGood ? ' is-good' : ' is-bad') : ''}`}>{verdict}</p>)}
    </div>
  );
}

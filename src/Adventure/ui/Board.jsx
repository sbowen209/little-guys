/**
 * The whole map, before you go and whenever a zone is clear: over the friend's map, which the stage draws, lie the affix of each zone, the three who
 * live there, what it came to, and your hero. Press a zone to read what it can have in store. When the next zone is decided, the light goes along here too.
 */

import { BADGES } from '../data/badges.js';
import { TOKENS_SHEET } from '../data/maps.js';
import { FIGHTS, LEVELS, ZONE_NAMES, ZONES, nameOfZone } from '../data/swamp.js';
import { levelAbove, mayAdvance, unseen } from '../rules/run.js';
import { TINY, TURNED, badgeArt, enemyArt, heroArt } from './art.js';
import { useScreen } from './kit/screen.js';
import { heroPicture } from './props.js';
import { LEVELS_AT, ZONE, centreOf, onScreen, roomBeside, smallIn, wholeIn } from './stage/layout.js';
import { useLight } from './useLight.js';
import { shortName } from './words.js';

/** One enemy from the sheet with all of them, in a box of one by one. They look at your hero, who comes from below: it does not matter which way. */
export function Tiny({ name, className = '' }) {
  const [x, y, w, h] = TOKENS_SHEET.at[enemyArt(name).token];
  const much = Math.min(1 / w, 1 / h);
  return <i className={`bd-tiny ${className}`} style={{ '--w': w * much, '--h': h * much, backgroundImage: `url(${TINY})`, backgroundSize: `${(TOKENS_SHEET.width / w) * 100}% ${(TOKENS_SHEET.height / h) * 100}%`, backgroundPosition: `${(x / (TOKENS_SHEET.width - w)) * 100}% ${(y / (TOKENS_SHEET.height - h)) * 100}%` }} />;
}

/** Where chance can take you from here. */
const nextFrom = (run) => (run.end ? [] : [...(run.level ? unseen(run).map((zone) => `${run.level}${zone}`) : []), ...(mayAdvance(run) && !(run.mustStay && unseen(run).length) && levelAbove(run) <= LEVELS ? unseen(run, levelAbove(run)).map((zone) => `${levelAbove(run)}${zone}`) : [])]);

export default function Board({ run, moment, place, reading, onRead, isLeaving }) {
  const { width, height, isNarrow, isLow } = useScreen();
  const camera = wholeIn(width, height);
  /** Where the side is narrow a number has to do, or it lies under your loot. */
  const isShort = isNarrow || (!isLow && !roomBeside(width, height));
  const at = (spot) => { const { x, y } = onScreen(spot, width, height, camera); return { left: x, top: y }; };
  const paths = moment?.kind === 'paths' ? moment : null;
  const { on, isStill } = useLight(paths?.ms, paths?.options.length ?? 1, paths?.pick ?? 0, paths?.isSettled);
  const walk = moment?.kind === 'walk' ? moment : null;
  const [from, to] = [smallIn(walk ? walk.from : place), smallIn(walk ? walk.to : place)];
  const next = moment ? [] : nextFrom(run);
  const [wide, high] = [ZONE.w * camera.scale, ZONE.h * camera.scale];
  const [a, b] = [at(from), at(to)];
  return (
    <div className={`bd-page${run.helpers ? ' is-new' : ''}${isLeaving ? ' is-leaving' : ''}${paths ? ' is-choosing' : ''}`} style={{ '--ms': `${moment?.ms ?? 0}ms` }}>
      {!isLow && ZONES.map((zone, i) => <span key={zone} className="bd-column" style={at({ x: centreOf(`5${zone}`).x, y: centreOf(`5${zone}`).y - ZONE.h / 2 - (i === 1 ? 26 : 34) })}>{ZONE_NAMES[zone]}</span>)}
      {Array.from({ length: LEVELS }, (_, i) => i + 1).map((level) => <span key={level} className="bd-level" style={at({ x: centreOf(`${level}A`).x - ZONE.w / 2 - (isNarrow ? -12 : LEVELS_AT), y: centreOf(`${level}A`).y })}>{isShort ? level : `Level ${level}`}</span>)}
      {Array.from({ length: LEVELS }, (_, i) => ZONES.map((zone) => `${i + 1}${zone}`)).flat().map((id) => {
        const centre = at(centreOf(id));
        const affix = run.badges?.[id];
        const how = run.cleared[id];
        const beaten = run.fallen?.[id];
        const enemies = FIGHTS[run.as && id === place ? run.as : id].map(({ name }) => name);
        const lit = paths && paths.options[on] === id;
        return (
          <button key={id} type="button" aria-expanded={reading === id} aria-label={`Level ${id[0]} - ${nameOfZone(id)}${affix ? `, ${BADGES[affix].name}` : ''}${how ? (how === 'full' ? ', full clear' : ', clear') : ''}. Enemies: ${enemies.map(shortName).join(', ')}`}
            className={`bd-zone${how ? ' is-done' : ''}${next.includes(id) ? ' is-next' : ''}${reading === id ? ' is-read' : ''}${lit ? (isStill ? ' is-chosen' : ' is-lit') : ''}`}
            style={{ left: centre.left - wide / 2, top: centre.top - high / 2, width: wide, height: high, fontSize: wide / 100 }} onClick={() => onRead?.(reading === id ? null : id)}>
            {affix && <img src={badgeArt(affix)} alt="" className="bd-affix" draggable="false" />}
            {how && <img src={badgeArt(how)} alt="" className="bd-how" draggable="false" />}
            {id === '3B' && <b>{nameOfZone(id)}</b>}
            {how ? beaten && beaten !== 'Mimic' && <span className="bd-three"><Tiny name={beaten} className="is-beaten" /></span> : <span className="bd-three">{enemies.map((name) => <Tiny key={name} name={name} />)}</span>}
          </button>
        );
      })}
      {/* The chest at the temple keeps its secret. */}
      <img key={walk ? 'walks' : 'stands'} src={heroArt(heroPicture(run))} alt="" className={`bd-hero${walk ? ' is-walking' : ''}${TURNED.includes(run.hero) ? ' is-turned' : ''}`} style={{ left: b.left, top: b.top, height: to.h * camera.scale * (isLow ? 0.9 : 1), '--x': `${a.left - b.left}px`, '--y': `${a.top - b.top}px` }} draggable="false" />
    </div>
  );
}

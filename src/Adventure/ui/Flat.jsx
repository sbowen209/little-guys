/** What shows where the graphics card cannot draw the stage: his flat maps, and whoever is there. Nothing moves. All that lies over it is the same. */

import { useEffect } from 'react';
import { HERO_IDS, standing } from '../rules/book.js';
import { TURNED, backdropArt, enemyArt, fetchArt, heroArt, smallZoneArt } from './art.js';
import { useScreen } from './kit/screen.js';
import { isFishing, isWide, placeOf } from './moments.js';
import { heroPicture, otherPicture } from './props.js';
import { PLACES, ZONE, centreOf, feetIn, onScreen, pickSpots, restIn, restToPick, standIn, wholeIn } from './stage/layout.js';

/** Everybody in the clearing, where HeroPick.jsx has the places to press. */
function Clearing({ picked, book }) {
  const { width, height } = useScreen();
  return HERO_IDS.map((id) => {
    const at = pickSpots(width, height)[id];
    const { x, y, scale } = onScreen(id === picked ? at.front : at, width, height, restToPick(width, height));
    return <img key={id} src={heroArt(id)} alt="" className={`${id === picked ? 'is-picked' : ''}${book && standing(book, id) !== 'ready' ? ' is-out' : ''}`} style={{ left: x, top: y, height: at.h * (id === picked ? 1.24 : 1) * scale }} />;
  });
}

/** All his maps, or only the one you are in, as the camera would see them. */
function Maps({ camera, only = null }) {
  const { width, height } = useScreen();
  return PLACES.filter((id) => !only || id === only).map((id) => {
    const { x, y, scale } = onScreen(centreOf(id), width, height, camera);
    const [w, h] = [ZONE.w * scale, ZONE.h * scale];
    return x + w / 2 < 0 || x - w / 2 > width || y + h / 2 < 0 || y - h / 2 > height ? null : <i key={id} className="fl-map" style={{ left: x - w / 2, top: y - h / 2, width: w, height: h, backgroundImage: `url(${smallZoneArt(id)})` }} />;
  });
}

export default function Flat({ told: { page, run, moment, looking, picked, book } }) {
  const { width, height } = useScreen();
  const other = run && otherPicture(run.hero);
  useEffect(() => { if (other) fetchArt(heroArt(other)); }, [other]);
  if (page === 'pick' || !run) return <div className="fl-page"><Maps camera={restToPick(width, height)} only="start" /><Clearing picked={picked} book={book} /></div>;
  const place = moment?.now?.place ?? placeOf(run);
  const mine = heroArt(heroPicture(run, moment));
  if (page === 'fight') {
    const { src, turned } = enemyArt(run.fight.enemy.name);
    return <div className="fl-page is-fight" style={{ backgroundImage: `url(${backdropArt(place[1])})` }}>{moment?.kind !== 'defeated' && <img src={mine} alt="" className={`fl-mine${TURNED.includes(run.hero) ? ' is-turned' : ''}`} />}{!['won', 'defeated'].includes(moment?.kind) && !moment?.scene?.now.down && <img src={src} alt="" className={`fl-theirs${turned ? ' is-turned' : ''}`} />}</div>;
  }
  if (page === 'climb' && isFishing(run, moment)) return <div className="fl-page is-wet" />;
  const wide = looking || (moment ? moment.wide : isWide(run));
  const camera = wide ? wholeIn(width, height) : restIn(place, width, height, page === 'end');
  const at = onScreen(feetIn(place), width, height, camera);
  return <div className="fl-page"><Maps camera={camera} only={wide ? null : place} />{!wide && run.end !== 'lost' && <img src={mine} alt="" className={TURNED.includes(run.hero) ? 'is-turned' : ''} style={{ left: at.x, top: at.y, height: standIn(width, height, page === 'end').tall }} />}</div>;
}

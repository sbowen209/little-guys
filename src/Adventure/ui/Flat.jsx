/** What shows where the graphics card cannot draw the stage: his flat map, whoever is there, and the badge that was rolled. Nothing moves. */

import { useEffect } from 'react';
import { HERO_IDS } from '../rules/book.js';
import { ALLIES_RIGHT, TURNED, badgeArt, enemyArt, fetchArt, folkArt, heroArt, itemArt, smallZoneArt } from './art.js';
import { useScreen } from './kit/screen.js';
import { placeOf } from './moments.js';
import { findPicture, heroPicture, otherPicture, standingPicture } from './props.js';
import { onScreen, pickSpots, restToPick } from './stage/layout.js';

const SOURCES = { badge: badgeArt, item: itemArt, folk: folkArt, enemy: (id) => folkArt(id).replace('/folk/', '/enemies/') };

/** Everybody in the clearing, where HeroPick.jsx has the places to press. */
function Clearing({ picked }) {
  const { width, height } = useScreen();
  return HERO_IDS.map((id) => {
    const at = pickSpots(width, height)[id];
    const { x, y, scale } = onScreen('start', id === picked ? at.front : at, width, height, restToPick(width, height));
    return <img key={id} src={heroArt(id)} alt="" className={id === picked ? 'is-picked' : ''} style={{ left: x, top: y, height: at.h * (id === picked ? 1.24 : 1) * scale }} />;
  });
}

export default function Flat({ told: { page, run, moment, last, picked } }) {
  const other = run && otherPicture(run.hero);
  useEffect(() => { if (other) fetchArt(heroArt(other)); }, [other]);
  const place = moment?.now?.place ?? placeOf(run);
  const map = <i className="fl-map" style={{ backgroundImage: `url(${smallZoneArt(place)})` }} />;
  if (page === 'pick' || !run) return <div className="fl-page">{map}<Clearing picked={picked} /></div>;
  if (page === 'fight') {
    const { src, turned } = enemyArt(run.fight.enemy.name);
    return <div className="fl-page is-fight">{map}<img src={heroArt(heroPicture(run, moment?.scene))} alt="" className={`fl-mine${TURNED.includes(run.hero) ? ' is-turned' : ''}`} /><img src={src} alt="" className={`fl-theirs${turned ? ' is-turned' : ''}`} /></div>;
  }
  const picture = moment?.kind === 'reveal' ? findPicture(moment.find) : moment ? null : standingPicture(run, last);
  const badge = moment?.over ?? moment?.what ?? (moment?.kind === 'stamp' ? moment.id : moment?.kind === 'slam' ? moment.how : null);
  return (
    <div className="fl-page">
      {map}
      <img src={heroArt(heroPicture(run))} alt="" className={`fl-hero${TURNED.includes(run.hero) ? ' is-turned' : ''}`} />
      {run.ally && <img src={folkArt(run.ally)} alt="" className={`fl-friend${ALLIES_RIGHT.includes(run.ally) ? ' is-turned' : ''}`} />}
      {picture ? <img src={SOURCES[picture.art[0]](picture.art[1])} alt="" className="fl-found" /> : badge && <img src={badgeArt(badge)} alt="" className="fl-found" />}
    </div>
  );
}

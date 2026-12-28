/** The zone you are in, opened up: its three badges, you, whoever you fight, and what just happened. */

import { useEffect, useState } from 'react';
import { KINDS } from '../rules/run.js';
import { WIDE, badgeArt, enemyArt, zoneArt } from './art.js';
import { HeroImage, Loot } from './Parts.jsx';

/** A number that changes quickly while something rolls. */
function useFlicker(on, sides) {
  const [value, setValue] = useState(1);
  useEffect(() => {
    if (!on) return undefined;
    const timer = setInterval(() => setValue((now) => 1 + ((now + Math.floor(Math.random() * (sides - 1))) % sides)), 75);
    return () => clearInterval(timer);
  }, [on, sides]);
  return value;
}

function Spinner({ landed }) {
  const at = useFlicker(!landed, KINDS.length);
  return <div className={`ad-spin${landed ? ' has-landed' : ''}`}><img src={badgeArt(landed ?? KINDS[at - 1])} alt="" /></div>;
}

function Numbers({ striking, attack, powers }) {
  const mine = useFlicker(striking, powers[0]);
  const theirs = useFlicker(striking, powers[1]);
  if (!striking && !attack) return null;
  const won = attack?.winner === 'hero';
  return (
    <div className={`ad-numbers${striking ? ' is-rolling' : ''}`} aria-hidden="true">
      <b className={!striking && !won ? 'is-lower' : ''}>{striking ? mine : attack.mine.value}</b>
      <i>{striking ? 'against' : won ? 'beats' : attack.heavy && attack.mine.value >= attack.theirs.value ? 'crushed by' : 'loses to'}</i>
      <b className={!striking && won ? 'is-lower' : ''}>{striking ? theirs : attack.theirs.value}</b>
    </div>
  );
}

export default function Stage({ run, moment, fight, round, tale, fallen }) {
  const enemy = fight?.enemy ?? fallen;
  const art = enemy && enemyArt(enemy.name);
  const id = run.level ? `${run.level}${run.zone}` : 'start';
  const rolling = moment?.kind === 'rolling' || moment?.kind === 'landed';
  const striking = moment?.kind === 'striking';
  const hit = !moment && round?.attack?.winner;
  return (
    <section key={id} className={`ad-stage${moment?.kind === 'walking' ? ' is-leaving' : ''}${fight || fallen ? ' in-fight' : ''}`} style={{ backgroundImage: `linear-gradient(#0b2a2e80, #07180f59), url(${zoneArt(id)})` }}>
      {run.level > 0 && KINDS.map((kind, i) => {
        const done = run.done.includes(kind);
        const place = KINDS.slice(0, i).filter((other) => run.done.includes(other) === done).length;
        return <img key={kind} className={`ad-badge${done ? ' is-done' : ''}`} style={{ '--place': place }} src={badgeArt(kind)} alt={`${kind}${done ? ', done' : ''}`} />;
      })}

      <div className={`ad-hero${striking ? ' is-striking' : ''}${hit === 'enemy' ? ' is-hit' : ''}`} style={{ '--wide': WIDE[run.hero] }} key={`h${hit ? `${fight?.round}${run.hearts}` : ''}`}><HeroImage id={run.hero} /></div>
      {art && (
        <div className={`ad-enemy${striking ? ' is-striking' : ''}${hit === 'hero' && !fallen ? ' is-hit' : ''}${fallen ? ' is-fallen' : ''}`} style={{ '--tall': art.tall }} key={`${enemy.name}${fight?.round ?? 'x'}`}>
          <img className={art.turned ? 'is-turned' : ''} src={art.src} alt={enemy.name} draggable="false" />
        </div>
      )}

      {rolling && <Spinner landed={moment.what} />}
      {fight && !rolling && <Numbers striking={striking} attack={round?.attack} powers={[fight.hero.power, fight.enemy.power]} />}
      {!moment && tale?.cry && <p className="ad-cry">{tale.title}</p>}
      {!moment && tale && !tale.cry && (
        <div className="ad-tale" key={tale.title + tale.lines.join()}>
          {tale.badge && <img src={badgeArt(tale.badge)} alt="" />}
          <h2>{tale.title}</h2>
          {tale.lines.map((line) => <p key={line}>{line}</p>)}
          {tale.loot.length > 0 && <Loot entries={tale.loot.map(({ item, n }) => [item, n])} words />}
          {tale.note && <p className="ad-note">{tale.note}</p>}
        </div>
      )}
      {run.clear && !moment && <img className="ad-cleared" src={badgeArt(run.clear)} alt={run.clear === 'full' ? 'Full clear' : 'Clear'} />}
    </section>
  );
}

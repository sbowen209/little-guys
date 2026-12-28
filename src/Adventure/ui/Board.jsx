/** The whole Swamp, as on the table: the clearing at the bottom, five levels of three zones, and the temple at the top. */

import { LEVELS, ZONES, ZONE_NAMES } from '../data/swamp.js';
import { badgeArt, smallZoneArt } from './art.js';
import { HeroImage } from './Parts.jsx';

const LEVELS_DOWN = Array.from({ length: LEVELS }, (_, i) => LEVELS - i);
const STATE = { clear: 'clear', full: 'full clear' };

function Zone({ id, label, run, here, away }) {
  const cleared = run.cleared[id];
  const state = [here && 'you are here', cleared && STATE[cleared], !here && !cleared && 'not seen yet'].filter(Boolean).join(', ');
  return (
    <li className={`bd-zone${here ? ' is-here' : ''}${away ? ' is-away' : ''}${id.length > 2 ? ' is-middle' : ''}`} style={{ backgroundImage: `url(${smallZoneArt(id)})` }} aria-label={`${label}: ${state}`} aria-current={here ? 'location' : undefined}>
      {here && <HeroImage id={run.hero} className="bd-token" />}
      {cleared && <img className="bd-stamp" src={badgeArt(cleared)} alt="" />}
    </li>
  );
}

export default function Board({ run }) {
  return (
    <ol className="bd-board" aria-label="The Swamp">
      <Zone id="goal" label="The temple" run={run} here={run.level > LEVELS} away={run.level <= LEVELS} />
      {LEVELS_DOWN.map((level) => ZONES.map((zone) => {
        const id = `${level}${zone}`;
        return <Zone key={id} id={id} label={`Level ${level}, ${ZONE_NAMES[zone]}`} run={run} here={run.level === level && run.zone === zone} away={level > run.level || (level < run.level && !run.seen.includes(id))} />;
      }))}
      <Zone id="start" label="The clearing" run={run} here={run.level === 0} away={false} />
    </ol>
  );
}

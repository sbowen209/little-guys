/** The card that explains a pet's place on the tier list. It shows beside whatever you point at, or in a sheet. */

import { unitDef } from '../rules/simulate.js';
import { MEASURED } from '../data/measured.js';
import { PLACEMENTS } from '../data/placements.js';
import { RoleChip, Sprite } from './Parts.jsx';

const ALL = Object.values(MEASURED.pets);
const METRICS = [
  { key: 'dealt', label: 'Damage dealt' },
  { key: 'soaked', label: 'Damage taken' },
  { key: 'helped', label: 'Healing and shields' },
  { key: 'turns', label: 'Turns survived' },
].map((m) => ({ ...m, most: Math.max(...ALL.map((p) => p[m.key])), usual: ALL.reduce((n, p) => n + p[m.key], 0) / ALL.length }));
/** Mixed teams rarely stand these two side by side, so the measured partner would miss the obvious. */
const PAIR = { lovey: 'dovey', dovey: 'lovey' };
const MATCHUPS = [['partner', 'Best with', 0], ['beats', 'Good against', 1], ['fears', 'Struggles against', 1]];

const WIDTH = 384;
const TALLEST = 590;
const GAP = 12;
const BAR = 76;
/** Beside the tile, on whichever side has room, below the navigation and above the bottom edge. */
const beside = (rect) => {
  const right = rect.right + GAP + WIDTH <= window.innerWidth;
  const left = right ? rect.right + GAP : Math.max(GAP, rect.left - GAP - WIDTH);
  return { left, top: Math.max(BAR, Math.min(rect.top, window.innerHeight - TALLEST - GAP)) };
};

function Metric({ label, value, most, usual }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        <span className="sq-tip__bar"><span style={{ width: `${(value / most) * 100}%` }} /><i style={{ left: `${(usual / most) * 100}%` }} /></span>
        <b>{value % 1 || most < 10 ? value.toFixed(1) : value}</b>
      </dd>
    </div>
  );
}

/** `tier` is { name, colour }, and `rank` its place among the `of` pets it is listed with. */
export function PetPlace({ id, rank, of, tier }) {
  const def = unitDef(id);
  const measured = MEASURED.pets[id];
  const { up, down } = PLACEMENTS[id];
  const partner = PAIR[id] ? unitDef(PAIR[id]) : null;
  const matchups = MATCHUPS.map(([key, label, side]) => ({ key, label, side, other: key === 'partner' && partner ? partner : measured[key] && unitDef(measured[key][0]) })).filter(({ other }) => other);
  return (
    <div className="sq-place" style={{ '--tier': tier.colour }}>
      <header>
        <Sprite def={def} side={0} />
        <div>
          <h3>{def.name}</h3>
          <p>{def.variantOf ? `Variant of ${unitDef(def.variantOf).name} from ${def.region}` : def.species === def.name ? `From ${def.region}` : `${def.species} from ${def.region}`} <RoleChip role={def.role} /></p>
        </div>
        <p className="sq-tip__score"><strong>{measured.power.toFixed(1)}</strong><span>Tier {tier.name}, #{rank} of {of}{def.variantOf ? ' variants' : ''}</span></p>
      </header>
      <p className="sq-tip__wins">Teams with {def.name} win <b>{Math.round(measured.wins)}%</b> of their fights{partner ? <>. Next to {partner.name}, its power is <b>{MEASURED.pair.toFixed(1)}</b></> : ''}.</p>
      <dl className="sq-tip__why">
        <div className="is-up"><dt>What lifts it</dt><dd>{up}</dd></div>
        <div className="is-down"><dt>What holds it back</dt><dd>{down}</dd></div>
      </dl>
      <dl className="sq-tip__metrics">
        {METRICS.map(({ key, ...m }) => <Metric key={key} {...m} value={measured[key]} />)}
      </dl>
      <p className="sq-tip__key"><i /> Average pet, per fight</p>
      {matchups.length > 0 && (
        <ul className="sq-tip__matchups">
          {matchups.map(({ key, label, side, other }) => (
            <li key={key} className={`is-${key}`}>
              <span>{label}</span>
              <Sprite def={other} side={side} />
              <b>{other.name}</b>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** `rect` is where the tile is on screen. */
export default function PetTip({ rect, tipId, ...pet }) {
  return (
    <aside id={tipId} role="tooltip" className="sq-tip" style={{ '--tier': pet.tier.colour, ...beside(rect) }}>
      <PetPlace {...pet} />
      <p className="sq-tip__more">Click for its full card</p>
    </aside>
  );
}

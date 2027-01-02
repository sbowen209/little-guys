/** Why somebody is where they are on the tier list. In a card beside whoever you point at, in a sheet on a phone, and on their page in the unit guide. */

import { RoleChip, Sprite } from '../../SquadBattler/ui/Parts.jsx';
import { FIGHTS, GROUP, METRICS, PAIR, RANKED, UNIT, amongPets, markText, matchupsOf, rankOf, variantOf } from '../data/everybody.js';

const IT = { lovey: 'him', dovey: 'her', poacher: 'them' };
/** The words of a hero say who it is: "he" or "she". */
const WHO = { he: 'him', she: 'her' };

const WIDTH = 470;
const TALLEST = 632;
const GAP = 12;
const BAR = 76;
/** Beside the tile, on whichever side has room, below the navigation and above the bottom edge. */
const beside = (rect) => {
  const right = rect.right + GAP + WIDTH <= window.innerWidth;
  const left = right ? rect.right + GAP : Math.max(GAP, rect.left - GAP - WIDTH);
  return { left, top: Math.max(BAR, Math.min(rect.top, window.innerHeight - TALLEST - GAP)) };
};

/** Nobody is ranked in what they do not do at all. */
function Metric({ label, value, most, usual, placeOf }) {
  return (
    <div>
      <dt>{label}{value > 0 && <span>#{placeOf(value)}</span>}</dt>
      <dd>
        <span className="sq-tip__bar"><span style={{ width: `${(value / most) * 100}%` }} /><i style={{ left: `${(usual / most) * 100}%` }} /></span>
        <b>{value % 1 || most < 20 ? value.toFixed(1) : value}</b>
      </dd>
    </div>
  );
}

/** The reasons alone. With `onOpen` the three it is compared with can be pressed. */
export function Why({ unit, onOpen = null }) {
  const { id, mark, words, group, isHome, isSwamp } = unit;
  const partner = UNIT[PAIR[id]];
  const matchups = matchupsOf(unit);
  const Other = onOpen ? 'button' : 'div';
  return (
    <>
      <p className="sq-tip__verdict"><b>Why tier {mark.tier.name}{partner ? `, and ${FIGHTS.pair.toFixed(1)} next to ${partner.name}` : ''}.</b> {words.why}</p>
      {onOpen && isSwamp && <p className="un-among"><b>Among the pets:</b> {amongPets(unit)}.</p>}
      <dl className="sq-tip__why">
        <div className="is-up"><dt>What is good</dt><dd>{words.good}</dd></div>
        <div className="is-down"><dt>What is bad</dt><dd>{words.bad}</dd></div>
        <div className="is-tip"><dt>{isHome ? 'How to use' : 'How to beat'} {WHO[words.who] ?? IT[id] ?? IT[group] ?? 'it'}</dt><dd>{words.tip}</dd></div>
      </dl>
      <dl className="sq-tip__metrics">{METRICS.map(({ key, ...metric }) => <Metric key={key} {...metric} value={mark[key]} />)}</dl>
      <p className="sq-tip__key"><i /> Average pet, per fight. # is the place among all {RANKED.length}</p>
      {matchups.length > 0 && (
        <ul className="sq-tip__matchups">
          {matchups.map(({ key, label, other, by }) => (
            <li key={key} className={`is-${key}`}>
              <span>{label}</span>
              <Other {...(onOpen && { type: 'button', onClick: () => onOpen(other.id) })}>
                <Sprite def={other.def} side={key === 'partner' ? 0 : 1} />
                <p><b>{other.name}</b>{by && <small>{by > 0 ? '+' : '−'}{Math.abs(Math.round(by))} in 100</small>}</p>
              </Other>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

const fromOf = (unit) => (unit.isSwamp ? GROUP[unit.group].label : unit.variantOf ? `Variant of ${variantOf(unit)} from ${unit.region}` : unit.species === unit.name ? `From ${unit.region}` : `${unit.species} from ${unit.region}`);

export function Place({ unit }) {
  const { mark, planned } = unit;
  return (
    <div className="sq-place" style={{ '--tier': mark.tier.colour }}>
      <header>
        <Sprite def={unit.def} side={0} />
        <div><h3>{unit.name}</h3><p>{fromOf(unit)} <RoleChip role={unit.role} /></p></div>
        <p className="sq-tip__score"><strong>{markText(mark.power)}</strong><span>{rankOf(unit)}</span><span>wins {Math.round(mark.wins)}%{planned && `, planned ${planned}`}</span></p>
      </header>
      <Why unit={unit} />
    </div>
  );
}

/** `rect` is where the tile is on screen. */
export default function Tip({ unit, rect, id }) {
  return (
    <aside id={id} role="tooltip" className="sq-tip" style={{ '--tier': unit.mark.tier.colour, ...beside(rect) }}>
      <Place unit={unit} />
      <p className="sq-tip__more">Click for the full card</p>
    </aside>
  );
}

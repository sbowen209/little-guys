/**
 * The most valuable pet of a league match (rules/mvp.js): the pet on its podium, what it did, and how it
 * compares with the two behind it. Shown when a match ends, and with the match in the Codex.
 */

import { unitDef } from '../rules/simulate.js';
import { MVP, PARTS } from '../rules/mvp.js';
import { gameTitle, percent } from './describe.js';
import { AceTag, Sprite } from './Parts.jsx';

/** The colours were checked against each other and against the card, for colour-blind eyes too. Keep their order. */
const LOOK = {
  damage: { label: 'Damage', hex: '#d9583a', text: 'All the damage it did, with Burn, Poison and Bleed.' },
  kos: { label: 'Knockouts', hex: '#c4951c', text: `Each one is worth ${MVP.KNOCKOUT} average actions.` },
  hindered: { label: 'Control', hex: '#8f6ae0', text: 'Every turn it cost the enemy, and debuffs such as Weaken, Rend and Curse.' },
  helped: { label: 'Helping allies', hex: '#2f9f62', text: `Healing and shields for ${percent(MVP.HEALED)} of their size, and buffs for its allies.` },
  held: { label: 'Toughness', hex: '#3d8fe0', text: 'The damage it took, so that nobody else had to, and what it blocked or dodged.' },
  won: { label: 'Winning', hex: '#d0679c', text: `${MVP.WIN} points for everyone on the side that won the match.` },
};

const number = (n) => n.toLocaleString('en-US');
const plural = (n, word) => `${number(n)} ${word}${n === 1 ? '' : 's'}`;

/** What it did, by the keys of `did`, and the part of its points each belongs to. */
const FEATS = {
  damage: { part: 'damage', say: (n) => `${number(n)} damage` },
  kos: { part: 'kos', say: (n) => plural(n, 'knockout') },
  turns: { part: 'hindered', say: (n) => `Cost the enemy ${plural(n, 'turn')}` },
  helped: { part: 'helped', say: (n) => `${number(n)} healed or shielded` },
  taken: { part: 'held', say: (n) => `${number(n)} damage taken` },
};
const MOST_FEATS = 4;
/** What nobody did more of comes first, and then whatever earned it the most. */
const featsOf = ({ did, led, parts }) => Object.keys(FEATS)
  .filter((key) => did[key] > 0)
  .sort((a, b) => led.includes(b) - led.includes(a) || parts[FEATS[b].part] - parts[FEATS[a].part])
  .slice(0, MOST_FEATS);

const ordinal = (n) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] ?? 'th'}`;
const gamesText = (games) => games.map((g) => (g === 2 ? 'the tiebreaker' : gameTitle(g).toLowerCase())).join(' and ');

/* ── THE PODIUM ──────────────────────────────────────────────────── */

const LEAF = 'M0 0C9-7 11-20 0-32C-11-20-9-7 0 0Z';
/** One branch of the wreath, from the bottom up along a circle: a leaf outwards and one inwards at every step. */
const BRANCH = Array.from({ length: 8 }, (_, i) => {
  const turn = 168 - i * 18;
  const at = (turn * Math.PI) / 180;
  return { x: 110 + 88 * Math.sin(at), y: 110 - 88 * Math.cos(at), turn, scale: 1 - i * 0.045 };
});

function Wreath() {
  const branch = BRANCH.map(({ x, y, turn, scale }) => (
    <g key={turn} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(2)})`}>
      <path d={LEAF} transform={`rotate(${turn - 118})`} fill="#c98a14" />
      <path d={LEAF} transform={`rotate(${turn - 58})`} fill="#f2b632" />
    </g>
  ));
  return (
    <svg className="sq-mvp__wreath" viewBox="0 0 220 220" stroke="#5a3a08" strokeWidth="3" strokeLinejoin="round">
      <g>{branch}</g>
      <g transform="matrix(-1 0 0 1 220 0)">{branch}</g>
    </svg>
  );
}

/** Golden leaves that come down once, as [from the left in %, delay in s, size in px]. */
const FALLING = [[8, 0.5, 13], [19, 0.95, 10], [31, 0.35, 12], [43, 1.15, 9], [55, 0.6, 13], [66, 0.25, 10], [76, 0.85, 12], [88, 0.45, 11], [94, 1.05, 9]];

function Podium({ row, celebrate }) {
  return (
    <div className="sq-mvp__stage" aria-hidden="true">
      <i className="sq-mvp__rays" />
      <Wreath />
      <span className="sq-mvp__pet"><Sprite def={unitDef(row.id)} side={0} shown={190} /></span>
      <b className="sq-mvp__podium">MVP</b>
      {celebrate && FALLING.map(([left, delay, size]) => <i key={left} className="sq-mvp__leaf" style={{ left: `${left}%`, width: size, height: size, animationDelay: `${delay}s` }} />)}
    </div>
  );
}

/* ── THE POINTS ──────────────────────────────────────────────────── */

/** One pet's points as a bar, as long as they are next to the MVP's. */
function PointsRow({ row, place, most }) {
  const { name } = unitDef(row.id);
  return (
    <li className={`sq-mvp__row ${row.side === 0 ? 'is-own' : 'is-foe'}`}>
      <span className="sq-mvp__place">{place}</span>
      <span className="sq-mvp__face"><Sprite def={unitDef(row.id)} side={0} /></span>
      <span className="sq-mvp__name">{name}</span>
      <span className="sq-mvp__bar" aria-hidden="true">
        <span style={{ width: `${(row.points / most) * 100}%` }}>
          {PARTS.filter((key) => row.parts[key] > 0).map((key) => <i key={key} style={{ flexGrow: row.parts[key], '--part': LOOK[key].hex }} title={`${name}, ${LOOK[key].label}: ${plural(row.parts[key], 'point')}`} />)}
        </span>
      </span>
      <b>{row.points}</b>
    </li>
  );
}

/** How points are worked out. Also on the rules page. */
export function MvpRules() {
  return (
    <>
      <p>Every pet in the match gets points for what it did, on both sides. An average pet gets {MVP.AVERAGE} for a game, so a long fight counts for no more than a short one.</p>
      <dl className="sq-mvp__rules">
        {PARTS.map((key) => <div key={key}><dt><i style={{ '--part': LOOK[key].hex }} />{LOOK[key].label}</dt><dd>{LOOK[key].text}</dd></div>)}
      </dl>
      <p>A pet that played two games gets its better one in full, and {percent(MVP.SECOND_GAME)} of the other one. What a minion or a decoy does counts for whoever brought it.</p>
    </>
  );
}

function PointsTable({ rows }) {
  return (
    <div className="sq-mvp__scroll">
      <table className="sq-mvp__table">
        <thead><tr><th scope="col">Points</th>{PARTS.map((key) => <th key={key} scope="col">{LOOK[key].label}</th>)}<th scope="col">Total</th></tr></thead>
        <tbody>{rows.map((row) => <tr key={`${row.side}${row.id}`}><th scope="row">{unitDef(row.id).name}</th>{PARTS.map((key) => <td key={key}>{row.parts[key] || '–'}</td>)}<td><b>{row.points}</b></td></tr>)}</tbody>
      </table>
    </div>
  );
}

/**
 *   mvp         what matchMvp() returned
 *   foe         the lord's name
 *   times       how many times this pet of yours has been an MVP, this one counted
 *   celebrate   lets it make an entrance: for the end of a match, not for reading it again
 */
export default function MvpCard({ mvp, foe, times, celebrate = false }) {
  const { ranking, own } = mvp;
  const [best] = ranking;
  const mine = best.side === 0;
  const rows = own ? [...ranking, own] : ranking;
  return (
    <section className={`sq-mvp ${mine ? 'is-own' : 'is-foe'} ${celebrate ? 'is-new' : ''}`} aria-labelledby="sq-mvp-title">
      <Podium row={best} celebrate={celebrate && mine} />
      <div className="sq-mvp__body">
        <header>
          <div>
            <p className="sq-mvp__what">Most valuable pet of the match</p>
            <h2 id="sq-mvp-title">{unitDef(best.id).name} {best.ace && <AceTag />}</h2>
            <p className="sq-mvp__who">
              <span>{mine ? 'Your pet' : `${foe}'s pet`}, in {gamesText(best.games)}</span>
              {mine && times > 0 && <span>{times === 1 ? 'Its first MVP award' : `Its ${ordinal(times)} MVP award`}</span>}
            </p>
          </div>
          <p className="sq-mvp__score"><strong>{best.points}</strong><span>points</span></p>
        </header>
        <ul className="sq-mvp__feats">
          {featsOf(best).map((key) => (
            <li key={key} className={best.led.includes(key) ? 'is-most' : ''}>{FEATS[key].say(best.did[key])}{best.led.includes(key) && <small>Most in the match</small>}</li>
          ))}
        </ul>
        <ol className="sq-mvp__rows">
          {ranking.map((row, i) => <PointsRow key={`${row.side}${row.id}`} row={row} place={i + 1} most={best.points} />)}
          {own && <PointsRow row={own} place="Yours" most={best.points} />}
        </ol>
        <ul className="sq-mvp__key" aria-hidden="true">
          {PARTS.filter((key) => rows.some((row) => row.parts[key] > 0)).map((key) => <li key={key}><i style={{ '--part': LOOK[key].hex }} />{LOOK[key].label}</li>)}
        </ul>
        <details className="sq-mvp__how">
          <summary>How the points are worked out</summary>
          <PointsTable rows={rows} />
          <MvpRules />
        </details>
      </div>
    </section>
  );
}

/** Your pets with the most MVP awards, for the top of the Codex. `awards` is what mvpAwards() returned. */
export function MvpShelf({ awards }) {
  if (!awards.length) return null;
  return (
    <div className="sq-shelf">
      <h3>MVP awards</h3>
      <ul>
        {awards.slice(0, 5).map(([id, times]) => {
          const text = `${unitDef(id).name}, ${plural(times, 'MVP award')}`;
          return <li key={id} title={text}><Sprite def={unitDef(id)} side={0} /><b aria-hidden="true">{times}</b><span className="sq-hidden">{text}</span></li>;
        })}
      </ul>
    </div>
  );
}

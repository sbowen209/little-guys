/** What everybody did, in one run or in all of them (rules/tally.js), on the Squad Battler's recap board. */
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { Sprite } from '../../SquadBattler/ui/Parts.jsx';
import { CHAMPIONS } from '../data/teams.js';
import { BOSS_IDS, bestAt, careerOf, ranked, sumOf } from '../rules/tally.js';
import { nameOf } from './words.js';

const many = (n) => n.toLocaleString('en');
const times = (n) => (n > 1 ? ` × ${n}` : '');
/** Somebody who is not in the game any more is not shown. */
const known = ([id]) => Boolean(unitDef(id));

export function Units({ tally, title = 'Your units' }) {
  const rows = ranked(tally).filter(({ id }) => unitDef(id));
  const most = Math.max(1, ...rows.map(({ damage }) => damage));
  if (!rows.length) return <p className="is-note">Nobody has fought yet.</p>;
  return (
    <section className="sq-table sq-table--own rx-units">
      <h2>{title}</h2>
      <table>
        <thead><tr><th scope="col">Unit</th><th scope="col">Damage</th><th scope="col">Healing</th><th scope="col">Shielded</th><th scope="col">Taken</th><th scope="col">KOs</th><th scope="col">Knocked out</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <th scope="row"><Sprite def={unitDef(r.id)} side={0} /><span>{nameOf(r.id)}<i>{r.fights} {r.fights === 1 ? 'fight' : 'fights'}</i></span></th>
              <td className="sq-table__damage" data-label="Damage"><span style={{ '--share': r.damage / most }} /><b>{many(r.damage)}</b></td>
              <td data-label="Healing">{r.healing ? many(r.healing) : '–'}</td><td data-label="Shielded">{r.shielding ? many(r.shielding) : '–'}</td><td data-label="Taken">{r.taken ? many(r.taken) : '–'}</td><td data-label="KOs">{r.kos ? many(r.kos) : '–'}</td>
              <td data-label="Down">{r.falls ? many(r.falls) : '–'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/** The bosses and champions of a run, in a line of words. */
const beatenIn = ({ bosses, champions }) => [...Object.entries(bosses).filter(known).map(([id, n]) => `${nameOf(id)}${times(n)}`), ...Object.entries(champions).map(([type, n]) => `Champion of ${CHAMPIONS[type].name}${times(n)}`)].join(', ');

/** Of one run: the best of it in a line or two, and everybody if you open it. A run from before anything was counted has nothing to show. */
export function RunTally({ tally, isShort = false }) {
  if (!tally || !Object.keys(tally.units).length) return null;
  const beaten = beatenIn(tally);
  const lines = [['damage', 'Most damage'], ['kos', 'Most KOs'], ['healing', 'Most healing']].map(([key, says]) => { const best = bestAt(tally, key); return best && `${says}: ${nameOf(best.id)}, ${many(best[key])}`; }).filter(Boolean);
  return (
    <div className="rx-tally">
      {beaten && <p className="rx-tally__beaten">{`Beaten: ${beaten}`}</p>}
      {!isShort && lines.length > 0 && <p>{lines.join('. ')}.</p>}
      <details><summary>What everybody did</summary><Units tally={tally} title="In this run" /></details>
    </div>
  );
}

const Beaten = ({ id, n }) => <li className={n ? '' : 'is-none'}><Sprite def={unitDef(id)} side={1} /><b>{nameOf(id)}</b><small>{n ? many(n) : 'Not yet'}</small></li>;
/** The page on the home screen: all runs together. */
export default function Records({ book }) {
  const career = careerOf(book);
  const { runs, older, wins, clears, bosses, champions, foes } = career;
  const tiles = [['Runs', runs], ['Fights won', wins], ['Enemies knocked out', sumOf(foes)], ['Bosses beaten', sumOf(bosses)], ['Champions beaten', sumOf(champions)], ['All the way', clears]];
  const beaten = Object.entries(champions).map(([type, n]) => `${CHAMPIONS[type].name}${times(n)}`).join(', ');
  const others = Object.entries(foes).filter(known).filter(([id]) => !BOSS_IDS.includes(id)).sort((a, b) => b[1] - a[1]);
  return (
    <div className="rx-records">
      <dl>{tiles.map(([name, n]) => <div key={name}><dt>{name}</dt><dd>{many(n)}</dd></div>)}</dl>
      {older > 0 && <p className="is-note">{`Units, enemies, bosses and champions are counted since 31 December 2026. ${older === 1 ? 'One run is' : `${older} runs are`} older, and only in the runs, the fights won and those who went all the way.`}</p>}
      <h2>Bosses</h2>
      <ul className="rx-beaten">{BOSS_IDS.map((id) => <Beaten key={id} id={id} n={bosses[id] ?? 0} />)}</ul>
      {beaten && <p>{`Champions: ${beaten}.`}</p>}
      <Units tally={career} title="Your units, in all runs" />
      {others.length > 0 && <><h2>Enemies knocked out</h2><ul className="rx-beaten">{others.map(([id, n]) => <Beaten key={id} id={id} n={n} />)}</ul></>}
      <p className="is-note">A run is added when it is over. Free battles do not count.</p>
    </div>
  );
}

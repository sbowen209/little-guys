import { ALLIES } from '../data/allies.js';
import { saysAt } from '../data/difficulty.js';
import { HEROES } from '../data/heroes.js';
import { isEmptyHanded } from '../rules/run.js';
import { Carved, Panel, Plaque } from './kit/Kit.jsx';
import { useScreen } from './kit/screen.js';
import { Loot } from './Parts.jsx';
import { defeat } from './words.js';

const ENDS = {
  temple: { title: 'The temple', tone: 'gold', text: (name) => `${name} opens the black chest at the top of the Swamp, and carries it all home.` },
  home: { title: 'Home safe', tone: 'gold', text: (name) => `${name} turns back while the going is good, and keeps everything.` },
  catastrophe: { title: 'Swept away', tone: 'red', text: (name) => `The swamp rises and carries ${name} home. Everything found on the way is gone.` },
  proud: { title: 'Home with nothing', tone: 'red', text: (name) => `${name} won no fight on this level, and is too proud to carry anything home from it.` },
  detour: { title: 'Home safe', tone: 'gold', text: (name, run) => `${name} takes the detour home. Whoever climbs next starts with ${run.bonus} more ${run.bonus === 1 ? 'Heart' : 'Hearts'}.` },
  saved: { title: 'Carried home', tone: 'red', text: (name, run) => `${name} is knocked out, but ${ALLIES[run.ally].name} sees to the wounds at the home base. Most of the haul is safe, and ${name} climbs again in the next cycle.` },
  lost: { title: 'Knocked out', tone: 'red', text: (name) => `${name} is out for the next cycle, and the haul is lost to the Swamp.` },
};

/** The end of a run, on the map where it ended. A haul that is lost gets a red X over every piece, as he does it. */
export default function Ending({ run, last, moment, onHurry, onAgain, onBack }) {
  const { isNarrow, isLow } = useScreen();
  if (moment) return <button type="button" className="cl-tap" onClick={onHurry} aria-label="Go on" tabIndex={-1} />;
  const { title, tone, text } = ENDS[run.saved ? 'saved' : run.why ?? run.end];
  const how = run.end === 'lost' && last ? defeat(last) : null;
  const isAllLost = isEmptyHanded(run);
  const haul = Object.entries((isAllLost ? run.lost : run.haul) ?? {});
  const left = run.saved ? Object.entries(run.lost ?? {}) : [];
  const zones = Object.keys(run.cleared).length;
  return (
    <div className={`en-page is-${run.end}`}>
      <Carved as="h1" size={isNarrow ? 54 : isLow ? 40 : 84} tone={tone}>{title}</Carved>
      <Panel>
        <p>{text(HEROES[run.hero].name, run)}</p>
        {how && <p className="is-note">{how}</p>}
        {haul.length > 0 && <Loot entries={haul} words crossed={isAllLost} />}
        {left.length > 0 && <Loot entries={left} words crossed />}
        {run.news?.levels.map(({ level, power }) => <p key={level} className="en-level">Level {level}, and {power} more Power!</p>)}
        {run.news?.difficulty && <p className="en-harder"><b>Difficulty {run.news.difficulty} is open.</b> {saysAt(run.news.difficulty)}</p>}
        <p><b>{zones}</b> {zones === 1 ? 'zone' : 'zones'} cleared, <b>{run.wins}</b> {run.wins === 1 ? 'fight' : 'fights'} won.</p>
      </Panel>
      <nav className="cl-actions">{onBack && <Plaque size={20} onClick={onBack}>Menu</Plaque>}<Plaque color="red" size={26} className="is-main" autoFocus onClick={onAgain}>Who is next?</Plaque></nav>
    </div>
  );
}

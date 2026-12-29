import { ALLIES } from '../data/allies.js';
import { saysAt } from '../data/difficulty.js';
import { HEROES } from '../data/heroes.js';
import { isEmptyHanded } from '../rules/run.js';
import { TURNED, heroArt } from './art.js';
import { Carved, Panel, Plaque } from './kit/Kit.jsx';
import { useScreen } from './kit/screen.js';
import { heroPicture } from './props.js';
import { Loot } from './Parts.jsx';
import { defeat } from './words.js';

const ENDS = {
  temple: { title: 'The Temple', tone: 'gold', text: (name) => `${name} opens the black chest at the top of the Swamp, and carries it all home.` },
  home: { title: 'Home safe', tone: 'gold', text: (name) => `${name} turns back while the going is good, and keeps everything.` },
  catastrophe: { title: 'Swept away', tone: 'red', text: (name) => `The swamp rises and carries ${name} home. Everything found on the way is gone.` },
  proud: { title: 'Home with nothing', tone: 'red', text: (name) => `${name} won no fight on this level, and is too proud to carry anything home from it.` },
  detour: { title: 'Home safe', tone: 'gold', text: (name, run) => `${name} takes the detour home. Whoever climbs next starts with ${run.bonus} more ${run.bonus === 1 ? 'Heart' : 'Hearts'}.` },
  saved: { title: 'Defeated', tone: 'red', text: (name, run) => `${ALLIES[run.ally].name} sees to the wounds at the home base. Most of what ${name} found is safe, and ${name} climbs again in the next cycle.` },
  lost: { title: 'Defeated', tone: 'red', text: (name) => `${name} sits out the next cycle, and everything found on the way is lost. Only EXP stays.` },
};

/** The end of a climb. Whoever was defeated lies in the dark, and everything that is lost gets a red X, as he does it. */
export default function Ending({ run, last, onAgain, onBack }) {
  const { isNarrow, isLow } = useScreen();
  const { title, tone, text } = ENDS[run.saved ? 'saved' : run.why ?? run.end];
  const isAllLost = isEmptyHanded(run);
  const haul = Object.entries(isAllLost ? run.lost ?? {} : run.haul);
  /** EXP comes home whatever happens. */
  const exp = [['exp', run.exp]];
  const how = run.end === 'lost' && last ? defeat(last) : null;
  const left = run.saved ? Object.entries(run.lost ?? {}) : [];
  const zones = Object.keys(run.cleared).length;
  const picture = heroPicture(run);
  return (
    <div className={`en-page is-${run.end}`}>
      {run.end === 'lost' && <img src={heroArt(picture)} alt="" className={`en-fallen${TURNED.includes(run.hero) ? ' is-turned' : ''}`} />}
      <Carved as="h1" size={isNarrow ? 54 : isLow ? 40 : 84} tone={tone}>{title}</Carved>
      <Panel>
        <p>{text(HEROES[run.hero].name, run)}</p>
        {how && <p className="is-note">{how}</p>}
        {isAllLost ? <Loot entries={exp} words /> : <Loot entries={[...exp, ...haul]} words />}
        {isAllLost && haul.length > 0 && <Loot entries={haul} words crossed />}
        {left.length > 0 && <Loot entries={left} words crossed />}
        {run.news?.levels.map(({ level, power }) => <p key={level} className="en-level">Level {level}, and {power} more Power!</p>)}
        {run.news?.difficulty && <p className="en-harder"><b>Difficulty {run.news.difficulty} is open.</b> {saysAt(run.news.difficulty)}</p>}
        <p><b>{zones}</b> {zones === 1 ? 'zone' : 'zones'} cleared, <b>{run.wins}</b> {run.wins === 1 ? 'fight' : 'fights'} won.</p>
      </Panel>
      <nav className="cl-actions">{onBack && <Plaque size={20} onClick={onBack}>Menu</Plaque>}<Plaque color="green" size={26} className="is-main" autoFocus onClick={onAgain}>Who is next?</Plaque></nav>
    </div>
  );
}

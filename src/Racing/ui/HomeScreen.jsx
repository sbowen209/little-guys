/** The front page: the course with mounts on it, and the way to everything else. */

import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { SharedStatus } from '../../SquadBattler/ui/Basics.jsx';
import { plainClick } from '../../SquadBattler/ui/plainClick.js';
import { nextHeat, profitOf } from '../rules/circuit.js';
import { heatsIn, rateOf, tallyOf } from '../rules/tally.js';
import { MOUNTS } from '../data/mounts.js';
import { PAGES } from '../routes.js';
import { courseFor } from './course.js';
import { percent, plural } from './describe.js';
import { heightOf } from './looks.js';
import { Money, Pair } from './Parts.jsx';
import Course from './Course.jsx';
import Mount from './Mount.jsx';

/** Who is out on the track: a look, the step it has reached and its lane. */
const FIELD = [['harehorse', 122, 0], ['tauros', 153, 1], ['perseus', 86, 0], ['goraffe', 68, 1]];
const MINE = [[3, 0], [13, 1], [40, 1]];
/** The oval keeps its shape on a narrow screen, which then shows the middle of it. */
const SHAPE = 1.4;

/** Room above the hills, for the title. Less where there is little to spare, and more on a narrow screen, where the course is small under it. */
const headroom = (width, height) => Math.round(width < 760 ? Math.max(26, Math.min(112, height * 0.125)) : Math.max(26, Math.min(76, height * 0.085)));

/** Works out the course for the space above the menu. */
function useCover() {
  const frame = useRef(null);
  const menu = useRef(null);
  const [course, setCourse] = useState(null);
  useLayoutEffect(() => {
    let before = '';
    const fit = () => {
      const { clientWidth, clientHeight: height } = frame.current;
      const bottom = menu.current.offsetHeight;
      const width = Math.max(clientWidth, (height - bottom) * SHAPE);
      const now = `${clientWidth} ${height} ${bottom}`;
      if (now !== before) setCourse({ ...courseFor({ width, height, top: headroom(clientWidth, height), bottom, tall: false }), left: (clientWidth - width) / 2 });
      before = now;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(frame.current);
    observer.observe(menu.current);
    return () => observer.disconnect();
  }, []);
  return { frame, menu, course };
}

function Cover({ course, mounts }) {
  const field = [...Object.values(mounts).slice(0, MINE.length).map((m, i) => [m.look, ...MINE[i]]), ...FIELD];
  return (
    <div className="rc-cover__course" style={{ left: course.left, width: course.width, height: course.height, transform: `scale(${course.scale})` }}>
      <Course course={course} />
      {field.map(([look, step, lane]) => {
        const { x, y, size, faces } = course.spot(step, lane);
        return <span key={look} className="rc-cover__mount" style={{ left: x, top: y, zIndex: Math.round(y), '--k': size }}><i /><Mount look={look} faces={faces} style={{ height: heightOf(look) * 1.1 }} /></span>;
      })}
    </div>
  );
}

const Tile = ({ page, onGo, title, children }) => <a className="sq-tilecard" href={PAGES[page]} onClick={plainClick(() => onGo(page))}><strong>{title}</strong>{children}</a>;

export default function HomeScreen({ saved, mounts: kept, open, onGo, onLeave, cloudStatus }) {
  const { frame, menu, course } = useCover();
  const mounts = Object.values(kept);
  const next = open ? nextHeat(open) : -1;
  const heat = open?.heats[next];
  const [last] = saved.races;
  const tally = useMemo(() => tallyOf(saved.races), [saved.races]);
  const total = (race) => race.heats.reduce((n, h) => n + h[6], 0);
  return (
    <main className="sq-home rc-home">
      <div ref={frame} className="rc-cover" aria-hidden="true">{course && <Cover course={course} mounts={saved.mounts} />}</div>
      <div className="sq-home__top">
        <button type="button" onClick={onLeave}>‹ All games</button>
        <SharedStatus status={cloudStatus} />
      </div>
      <h1>Mount Racing</h1>
      <div className="rc-home__space" />
      <div className="sq-menu rc-menu" ref={menu}>
        <section className="sq-next">
          <span className="rc-menu__art"><Mount look={(heat?.player ?? mounts[0]).look} /></span>
          <div className="sq-next__text">
            <span>{open ? (next < 0 ? 'Circuit complete' : `Circuit in play, ${open.results.length} of ${open.heats.length} heats run`) : 'Up to three heats, with bets'}</span>
            <h2>{heat ? `${heat.player.name} against ${heat.rival.name}` : 'Wager circuit'}</h2>
            <p>{open ? (open.results.length ? <>So far <Money of={profitOf(open)} /></> : 'Nothing has been run yet.') : 'Choose a mount for each rival and bet on it. Records and winnings count.'}</p>
          </div>
          <button type="button" className="sq-btn sq-btn--go" onClick={() => onGo('circuit')}>{open ? (next < 0 ? 'See how it went' : 'Continue') : 'Plan a circuit'}</button>
        </section>
        <Tile page="quick" onGo={onGo} title="Quick race">
          <span className="sq-faces">{['perseus', 'goraffe', 'warhog', 'tunnel_viper'].map((look) => <span key={look}><Mount look={look} /></span>)}</span>
          <span>Any two of {Object.keys(MOUNTS).length} mounts, with any numbers</span>
        </Tile>
        <Tile page="stable" onGo={onGo} title="Stable">
          <span className="sq-faces">{mounts.map((m) => <span key={m.look}><Mount look={m.look} /></span>)}</span>
          <span>{mounts.map((m) => `${m.name} ${m.won}–${m.lost}`).join(', ')}</span>
        </Tile>
        <Tile page="codex" onGo={onGo} title="Codex">
          {last ? <><Pair own={last.heats.at(-1)[0]} rival={last.heats.at(-1)[3]} won={last.heats.at(-1)[2] === 150} /><span>Last circuit <Money of={total(last)} />. {percent(rateOf(tally))} of {plural(heatsIn(tally), 'heat')} won</span></> : <span>Every circuit you run is saved here</span>}
        </Tile>
      </div>
    </main>
  );
}
